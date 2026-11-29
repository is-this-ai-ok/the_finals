// Spawn points from Ape Squad strat images (maps/ape_squad_map/spawn_location/),
// which mark spawns as green (or, on light maps, pink) dots on a differently
// cropped/rotated/scaled copy of the Ape Squad map. Finds the dots, registers
// the strat image onto the app's map image (similarity transform, NCC search)
// and adds each dot to app/data/map-data.json as a `spawn` POI. Existing spawn
// POIs are kept (VOD timestamps link to them); every dot is added, even one that
// lands near an existing spawn, unless --skip-near.
//   node spawns.js [--dry] [--skip-near] [<strat file> ...]   (default: all of spawn_location/)
// Writes a check image per map to /tmp/spawns-<map>.png.
const fs = require('fs');
const path = require('path');
const { read, write } = require('./img');
const { lcn, warp, score, makeTarget } = require('./register');

const ROOT = path.join(__dirname, '..', '..');
const STRAT_DIR = path.join(ROOT, 'maps', 'ape_squad_map', 'spawn_location');
const DATA = path.join(ROOT, 'app', 'data', 'map-data.json');
const CACHE = path.join(__dirname, 'spawn-transforms.json'); // registrations, by strat key
const MIN_DOT = 150;   // px (strat res); dots are ~40 px across
const NEAR = 150;      // app px; a dot this close to an existing spawn is that spawn (hand-placed ones are off by ~70–130)
const COARSE_W = 160, FINE_W = 448;

// Strat file name -> app map id.
const MAPS = {
  Bernal: 'Bernal.webp', Citadel: 'Nozomi-Citadel.webp', Fortune: 'Fortune Stadium.webp',
  Monaco: 'Monaco.webp', Seoul: 'Seoul.webp', Skyway: 'Skyway Stadium.webp',
  SysHorizon: 'SYS-HORIZON.webp', Vegas: 'Las Vegas.webp',
};

const isDot = (r, g, b) =>
  (g > 170 && r < 110 && b < 110 && g - Math.max(r, b) > 110) || // green
  (r > 190 && b > 150 && g < 90 && Math.min(r, b) - g > 120);    // pink

function findDots(im) {
  const { w, h, data } = im;
  const mask = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) if (isDot(data[i * 3], data[i * 3 + 1], data[i * 3 + 2])) mask[i] = 1;
  const dots = [], stack = [];
  for (let p = 0; p < w * h; p++) {
    if (mask[p] !== 1) continue;
    let n = 0, sx = 0, sy = 0;
    mask[p] = 2;
    stack.push(p);
    while (stack.length) {
      const q = stack.pop(), x = q % w, y = (q / w) | 0;
      n++; sx += x; sy += y;
      for (const nq of [x > 0 ? q - 1 : -1, x < w - 1 ? q + 1 : -1, q - w, q + w]) {
        if (nq >= 0 && nq < w * h && mask[nq] === 1) (mask[nq] = 2), stack.push(nq);
      }
    }
    if (n >= MIN_DOT) dots.push({ x: sx / n, y: sy / n, n });
  }
  return { dots, mask };
}

// Luminance feature at `f` × full res; `bad(x, y)` (full-res px) masks pixels out.
function feature(full, f, bad) {
  const w = Math.max(1, Math.round(full.w * f)), h = Math.max(1, Math.round(full.h * f));
  const I = new Float64Array(w * h), V = new Float64Array(w * h), C = new Float64Array(w * h);
  for (let y = 0; y < full.h; y++) {
    const oy = Math.min(h - 1, (y * f) | 0);
    for (let x = 0; x < full.w; x++) {
      const j = oy * w + Math.min(w - 1, (x * f) | 0), i = (y * full.w + x) * 3;
      C[j]++;
      if (bad(x, y)) continue;
      V[j]++;
      I[j] += full.data[i] + full.data[i + 1] + full.data[i + 2];
    }
  }
  for (let j = 0; j < w * h; j++) {
    I[j] = V[j] ? I[j] / V[j] : 0;
    V[j] = V[j] / (C[j] || 1) > 0.9 ? 1 : 0;
  }
  return { w, h, f, I: lcn(I, V, w, h, 4), V };
}

function crop(im, x0, y0, x1, y1) {
  const w = x1 - x0, h = y1 - y0, data = Buffer.alloc(w * h * 3);
  for (let y = 0; y < h; y++) im.data.copy(data, y * w * 3, ((y + y0) * im.w + x0) * 3, ((y + y0) * im.w + x1) * 3);
  return { w, h, data };
}

const pow2 = (n) => 2 ** Math.ceil(Math.log2(n));

// Similarity strat px -> app px: app = s·R(θ)·(strat - o) + c.
// Returns { theta (deg), s, ncc, o: [x, y], c: [x, y] }.
function registerStrat(strat, stratMask, app) {
  // Template = strat cropped to the dots' bbox (+15%): that's the map, minus the fog.
  let x0 = strat.w, y0 = strat.h, x1 = 0, y1 = 0;
  for (let i = 0; i < strat.w * strat.h; i++) if (stratMask[i]) {
    const x = i % strat.w, y = (i / strat.w) | 0;
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  const mx = 0.15 * (x1 - x0), my = 0.15 * (y1 - y0);
  [x0, y0, x1, y1] = [Math.max(0, x0 - mx), Math.max(0, y0 - my), Math.min(strat.w, x1 + mx), Math.min(strat.h, y1 + my)].map(Math.round);
  const sc = crop(strat, x0, y0, x1, y1);
  const R = 30; // mask a ring around each dot too (anti-aliased edge)
  const near = new Uint8Array(sc.w * sc.h);
  for (let y = 0; y < sc.h; y++) for (let x = 0; x < sc.w; x++) if (stratMask[(y + y0) * strat.w + x + x0]) {
    for (let dy = -R; dy <= R; dy += 6) for (let dx = -R; dx <= R; dx += 6) {
      const xx = x + dx, yy = y + dy;
      if (xx >= 0 && yy >= 0 && xx < sc.w && yy < sc.h) near[yy * sc.w + xx] = 1;
    }
  }
  const stratBad = (x, y) => near[y * sc.w + x] === 1;
  // App images carry the Ape Squad logo bottom-right.
  const appBad = (x, y) => x > 0.84 * app.w && y > 0.8 * app.h;

  const run = (A, thetas, scales, fo) => {
    const O = feature(sc, fo, stratBad);
    const kMax = (Math.max(...scales) * A.f) / fo;
    const tgt = makeTarget(A, pow2(Math.max(A.w, A.h) + Math.hypot(O.w, O.h) * kMax + 2));
    let best = null;
    for (const th of thetas) for (const s of scales) {
      const r = score(O, A, tgt, (th * Math.PI) / 180, (s * A.f) / fo);
      if (r && (!best || r.ncc > best.ncc)) best = { ...r, th, s };
    }
    return best;
  };

  // Coarse: every 10°, scales 0.45–2.4.
  const A = feature(app, COARSE_W / app.w, appBad);
  const scales = [];
  for (let s = 0.45; s <= 2.4; s *= 1.04) scales.push(s);
  const thetas = Array.from({ length: 36 }, (_, i) => i * 10);
  let cur = run(A, thetas, scales, 1.1 * A.f);
  // Mid: ±6° at 1°, ±5% at 1%.
  const range = (c, step, n) => Array.from({ length: 2 * n + 1 }, (_, i) => c + (i - n) * step);
  cur = run(A, range(cur.th, 1, 6), range(cur.s, cur.s * 0.01, 5), cur.s * A.f);
  // Fine.
  const A2 = feature(app, FINE_W / app.w, appBad);
  for (const [dT, dS] of [[0.5, 0.008], [0.2, 0.003], [0.08, 0.0012]]) {
    cur = run(A2, range(cur.th, dT, 3), [cur.s], cur.s * A2.f);
    cur = run(A2, [cur.th], range(cur.s, cur.s * dS, 3), cur.s * A2.f);
  }
  // Template centre (fine target px) <-> crop centre.
  return { theta: cur.th, s: cur.s, ncc: cur.ncc, o: [x0 + sc.w / 2, y0 + sc.h / 2], c: [cur.cx / A2.f, cur.cy / A2.f] };
}

function withApply(reg) {
  const t = (reg.theta * Math.PI) / 180, c = Math.cos(t) * reg.s, sn = Math.sin(t) * reg.s;
  const [ox, oy] = reg.o, [cx, cy] = reg.c;
  return { ...reg, apply: (x, y) => ({ x: cx + c * (x - ox) - sn * (y - oy), y: cy + sn * (x - ox) + c * (y - oy) }) };
}

// Check image: strat warped onto the app image (50/50); squares: red = new spawn,
// yellow = dot matched an existing spawn, cyan = existing spawn with no dot.
function preview(file, app, strat, reg, added, kept, stray) {
  const f = 1600 / app.w, w = 1600, h = Math.round(app.h * f);
  const data = Buffer.alloc(w * h * 3);
  const t = (reg.theta * Math.PI) / 180;
  const inv = (X, Y) => { // app px -> strat px
    const o = reg.apply(0, 0), dx = X - o.x, dy = Y - o.y, c = Math.cos(t) / reg.s, s = Math.sin(t) / reg.s;
    return { x: c * dx + s * dy, y: -s * dx + c * dy };
  };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const ax = Math.min(app.w - 1, (x / f) | 0), ay = Math.min(app.h - 1, (y / f) | 0);
    const i = (ay * app.w + ax) * 3, o = (y * w + x) * 3;
    const p = inv(ax, ay), sx = Math.round(p.x), sy = Math.round(p.y);
    const inS = sx >= 0 && sy >= 0 && sx < strat.w && sy < strat.h;
    for (let k = 0; k < 3; k++) data[o + k] = inS ? (app.data[i + k] + strat.data[(sy * strat.w + sx) * 3 + k]) >> 1 : app.data[i + k] >> 1;
  }
  const mark = (p, rgb) => {
    for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
      const x = Math.round(p.x * f) + dx, y = Math.round(p.y * f) + dy;
      if (x >= 0 && y >= 0 && x < w && y < h && (Math.abs(dx) > 2 || Math.abs(dy) > 2)) data.set(rgb, (y * w + x) * 3);
    }
  };
  for (const p of added) mark(p, [255, 0, 0]);
  for (const p of kept) mark(p, [255, 255, 0]);
  for (const p of stray) mark(p, [0, 255, 255]);
  write(file, { w, h, data });
}

const round1 = (n) => Math.round(n * 10) / 10;

// Same as the app's imageToGrid (app/public/app.js).
function imageToGrid({ w: W, h: H }, rotation, { x: u, y: v }) {
  const rad = (rotation * Math.PI) / 180, cos = Math.cos(rad), sin = Math.sin(rad);
  const ac = Math.abs(cos) < 1e-9 ? 0 : Math.abs(cos), as = Math.abs(sin) < 1e-9 ? 0 : Math.abs(sin);
  const gridW = W * ac + H * as, gridH = W * as + H * ac;
  const dx = u - W / 2, dy = v - H / 2;
  return { x: round1(dx * cos - dy * sin + gridW / 2), y: round1(gridH / 2 - (dx * sin + dy * cos)) };
}
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const args = process.argv.slice(2);
const dry = args.includes('--dry'), skipNear = args.includes('--skip-near');
const files = args.filter((a) => !a.startsWith('--'));
const strats = files.length ? files : fs.readdirSync(STRAT_DIR).filter((f) => f.endsWith('.webp')).map((f) => path.join(STRAT_DIR, f));

const readJson = (f, dflt) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : dflt);
const jobs = [];
for (const file of strats) {
  const key = path.basename(file).replace(/^ApeSquad-Strat-|(_spawn_location)?\.(png|webp)$/g, '');
  const id = MAPS[key];
  if (!id) { console.error(`${key}: no map for this strat image, skipped`); continue; }
  const strat = read(file);
  const app = read(path.join(ROOT, 'maps', 'ape_squad_map', id));
  const { dots, mask } = findDots(strat);
  let reg = readJson(CACHE, {})[key];
  if (!reg) {
    reg = registerStrat(strat, mask, app);
    const cache = readJson(CACHE, {}); // re-read: other runs may have added maps
    cache[key] = reg;
    fs.writeFileSync(CACHE, JSON.stringify(cache, null, 2) + '\n');
  }
  reg = withApply(reg);
  jobs.push({ key, id, app: { w: app.w, h: app.h }, points: dots.map((d) => reg.apply(d.x, d.y)), reg, strat, appIm: app });
}

// Merge into the current map data (read last: the app may have saved meanwhile).
const data = readJson(DATA);
for (const { key, id, app, points, reg, strat, appIm } of jobs) {
  const m = data.maps[id];
  const existing = m.pois.filter((p) => p.type === 'spawn').map((p) => p.imagePos);
  // Pair dots with existing spawns one-to-one, closest pairs first.
  const pairs = [];
  points.forEach((p, i) => existing.forEach((e, j) => {
    const d = Math.hypot(e.x - p.x, e.y - p.y);
    if (d < NEAR) pairs.push({ i, j, d });
  }));
  const dotTaken = new Set(), spawnTaken = new Set();
  for (const { i, j } of pairs.sort((a, b) => a.d - b.d)) {
    if (dotTaken.has(i) || spawnTaken.has(j)) continue;
    dotTaken.add(i); spawnTaken.add(j);
  }
  const added = [], kept = existing.filter((_, j) => spawnTaken.has(j));
  for (const [i, p] of points.entries()) {
    if (skipNear && dotTaken.has(i)) continue;
    if (p.x < 0 || p.y < 0 || p.x >= app.w || p.y >= app.h) console.error(`  ${key}: dot off the app image at ${p.x | 0}, ${p.y | 0}`);
    else added.push(p);
  }
  const stray = existing.filter((e) => !kept.includes(e));
  console.log(`${id}: ${points.length} dots, θ ${reg.theta.toFixed(2)}° s ${reg.s.toFixed(4)} ncc ${reg.ncc.toFixed(3)}; ` +
    `${added.length} new, ${kept.length} near an existing spawn${skipNear ? " (skipped)" : ""}, ${stray.length} existing spawns with no dot`);
  for (const e of stray) {
    const d = Math.min(...points.map((p) => Math.hypot(e.x - p.x, e.y - p.y)));
    console.log(`  existing spawn at ${e.x | 0}, ${e.y | 0}: nearest dot ${d | 0} px`);
  }
  preview(`/tmp/spawns-${key}.png`, appIm, strat, reg, added, kept, stray);
  if (dry) continue;
  for (const p of added) {
    const imagePos = { x: round1(p.x), y: round1(p.y) };
    m.pois.push({ id: newId(), type: 'spawn', imagePos, gridPos: imageToGrid(app, m.rotation, imagePos), children: [] });
  }
}
if (!dry) fs.writeFileSync(DATA, JSON.stringify(data, null, 2)); // as app/server.js writes it
