// Builds the public GitHub Pages site (site/) from the map tool's data.
//   node site/build.js                 -> _site/
//   node site/build.js out/dir
//   node site/build.js --serve         -> builds, then serves it on http://localhost:5175
//
// The site reads the same files as app/ (app/data/map-data.json, app/data/photos,
// the Ape Squad maps) plus the published Shorts (shorts/youtube_uploads.csv,
// shorts/tiktok_uploads.csv and each Short's spec), but only publishes what a
// visitor needs: spawns, vaults and Cashout Stations with their screenshots, the Shorts,
// the creators' tagged matches, and the station views (screenshots from a creator's Cashout
// Defend or Attack that show where the station is, placed where the creator was, from the user's review
// notes: "player location x 997, y 3631 facing south"). Drills, notes, enemy icons and Claude's station
// predictions stay in the tool.
// Channel links and the promo slot are set in site/site.json.

const fs = require('fs');
const path = require('path');
const http = require('http');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const SRC = __dirname;
const APP = path.join(ROOT, 'app');
const DATA_FILE = path.join(APP, 'data', 'map-data.json');
const PHOTO_DIR = path.join(APP, 'data', 'photos');
const MAP_DIR = path.join(ROOT, 'maps', 'ape_squad_map');
const PICKER_DIR = path.join(APP, 'public', 'picker');
const LOGO_DIR = path.join(ROOT, 'vod_review', 'logos');
const SHORTS_DIR = path.join(ROOT, 'shorts');

const args = process.argv.slice(2);
const serve = args.includes('--serve');
const OUT = path.resolve(args.find((a) => !a.startsWith('--')) || path.join(ROOT, '_site'));

const POI_TYPES = ['spawn', 'vault', 'cashout_station'];
const ICONS = { 'vault.png': MAP_DIR, 'cashout_station.png': MAP_DIR, 'spawn.svg': path.join(APP, 'public', 'icons'),
  'arena_suspended_structures.png': path.join(APP, 'public', 'icons'), 'arena_moving_platforms.png': path.join(APP, 'public', 'icons') };
const VARIANTS = { suspended_structures: 'Suspended Structures', moving_platforms: 'Moving Platforms' };

const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
const siteConfig = JSON.parse(fs.readFileSync(path.join(SRC, 'site.json'), 'utf8'));
const mapName = (id) => id.replace(/\.[^.]+$/, '');
const isStart = (ts) => /^start$/i.test((ts.text || '').trim());
const isFinish = (ts) => /^finish$/i.test((ts.text || '').trim());
const photos = new Set(); // photo files the site uses

// ------- CSV (the upload sheets): quoted fields, "" escapes, newlines inside quotes
function readCsv(file) {
  if (!fs.existsSync(file)) return [];
  const text = fs.readFileSync(file, 'utf8');
  const rows = [];
  let row = [], field = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') field += '"', i++;
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') row.push(field), field = '';
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field), rows.push(row), row = [], field = '';
    } else field += c;
  }
  if (field || row.length) row.push(field), rows.push(row);
  const [head, ...body] = rows.filter((r) => r.some(Boolean));
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}

// "2026-12-02" + "11:00 AM PT" -> a Date (PT is taken as UTC-8, or UTC-7 in summer).
function publishTime(date, time) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)/i.exec(time || '') || [null, '12', '00', 'AM'];
  const h = (Number(m[1]) % 12) + (/pm/i.test(m[3]) ? 12 : 0);
  const month = Number(date.slice(5, 7));
  const offset = month >= 4 && month <= 10 ? 7 : 8; // close enough for a once-a-day rebuild
  return new Date(Date.UTC(+date.slice(0, 4), month - 1, +date.slice(8, 10), h + offset, Number(m[2])));
}

// The app's grid coordinates (the cursor readout: (0,0) south-west, y up, after the
// north rotation) -> image px, as gridToImage in app/public/app.js.
function gridToImage(m, gx, gy) {
  const rad = (m.rotation * Math.PI) / 180, cos = Math.cos(rad), sin = Math.sin(rad);
  const ac = Math.abs(cos) < 1e-9 ? 0 : Math.abs(cos), as = Math.abs(sin) < 1e-9 ? 0 : Math.abs(sin);
  const W = m.width, H = m.height, gridW = W * ac + H * as, gridH = W * as + H * ac;
  const x = gx - gridW / 2, y = gridH / 2 - gy;
  return { x: x * cos + y * sin + W / 2, y: -x * sin + y * cos + H / 2 };
}
// "facing north east" / "looking south" / "facing north slight west" -> a bearing (0 = north), or null.
// A cone aimed in the app adds the exact bearing: "facing south slight east (165°)".
const BEARING = { north: [0, 1], south: [0, -1], east: [1, 0], west: [-1, 0], souh: [0, -1] };
function facingOf(text) {
  const m = /(?:facing|looking)\s+((?:(?:north|south|souh|east|west|slight(?:ly)?|-)\s*)+)(?:\(\s*(\d+)\s*°\s*\))?/i.exec(text || '');
  if (!m) return null;
  if (m[2] != null) return { deg: +m[2] % 360, text: m[1].trim() };
  let dx = 0, dy = 0, k = 1;
  for (const w of m[1].toLowerCase().split(/[\s-]+/).filter(Boolean)) {
    if (w.startsWith('slight')) k = 0.4;
    else if (BEARING[w]) dx += BEARING[w][0] * k, dy += BEARING[w][1] * k, k = 1;
  }
  if (!dx && !dy) return null;
  return { deg: Math.round(((Math.atan2(dx, dy) * 180) / Math.PI + 360) % 360), text: m[1].trim().replace(/souh/i, 'south') };
}
// The player's positions in a review note, each with the facing near it. A note also gives
// landmarks' positions ("the urn … is x 3998, y 2238"): only a position in a sentence about the
// player (or "possible location") counts. The facing is the first one after the position, up to
// the next position, else the last one before it in the same stretch.
function playerPositions(note) {
  const all = [...note.matchAll(/\bx\s*(-?\d+(?:\.\d+)?)\s*,?\s*y\s*(-?\d+(?:\.\d+)?)/gi)];
  return all.flatMap((f, i) => {
    const sentence = note.slice(0, f.index).split(/\.\s|\n/).pop();
    if (!/player|position|possible location/i.test(sentence)) return [];
    const after = note.slice(f.index + f[0].length, all[i + 1]?.index);
    const before = note.slice(all[i - 1] ? all[i - 1].index + all[i - 1][0].length : 0, f.index);
    const lastBefore = [...before.matchAll(/(?:facing|looking)\s+\w+(?:\s+(?:north|south|east|west|slight(?:ly)?))*/gi)].pop()?.[0];
    return [{ gx: +f[1], gy: +f[2], facing: facingOf(after) || facingOf(lastBefore) }];
  });
}

// Screenshots on VOD timestamps linked to a spawn, vault or station ("Round 1 Spawn").
// A reviewed Cashout Defend's or Attack's are left out when its note gives the player's
// position: they're the station views' (below).
const VIEW_TAGS = { cashout_defend: 'defend', cashout_attack: 'attack' };
const linkedShots = new Map();
for (const v of Object.values(data.vods || {})) {
  for (const x of v.timestamps || []) {
    if (!x.photos?.length || !x.link || x.link.child) continue;
    if (VIEW_TAGS[x.tag] && x.howFound?.note && playerPositions(x.howFound.note).length) continue;
    if (!linkedShots.has(x.link.poi)) linkedShots.set(x.link.poi, []);
    linkedShots.get(x.link.poi).push(...x.photos);
  }
}

// ------- maps: only spawns, vaults and stations, named after the zone they're in
function inPolygon(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function zoneOf(m, p) {
  const { x, y } = p.imagePos;
  const zone = (m.zones || []).find((z) => z.polygons.some((poly) => inPolygon(x, y, poly)));
  if (zone) return { name: zone.name, inside: true };
  // Outside every zone: the nearest zone label.
  let best = null;
  for (const z of m.zones || []) {
    const d = Math.hypot(z.label.x - x, z.label.y - y);
    if (!best || d < best.d) best = { name: z.name, d };
  }
  return best && { name: best.name, inside: false };
}

const maps = Object.entries(data.maps)
  .filter(([id]) => fs.existsSync(path.join(MAP_DIR, id)))
  .map(([id, m]) => {
    const pois = m.pois.filter((p) => POI_TYPES.includes(p.type)).map((p) => {
      const zone = zoneOf(m, p);
      // The POI's photos, its secondary icons' (the screenshots taken there), and its timestamps'.
      const shots = [...new Set([...(p.photos || []), ...p.children.flatMap((c) => c.photos || []), ...(linkedShots.get(p.id) || [])])];
      shots.forEach((f) => photos.add(f));
      return {
        id: p.id, type: p.type, x: p.imagePos.x, y: p.imagePos.y,
        ...(p.label && { label: p.label }),
        ...(zone && { zone: zone.name, near: !zone.inside }),
        ...(VARIANTS[p.variant] && { variant: VARIANTS[p.variant] }),
        ...(shots.length && { photos: shots }),
      };
    });
    // "Cybercafe Cashout Station", or "… Station 2" when a zone has more than one.
    const label = { spawn: 'Spawn', vault: 'Vault', cashout_station: 'Cashout Station' };
    for (const p of pois) {
      if (p.label) continue;
      const same = pois.filter((q) => q.type === p.type && q.zone === p.zone && !q.label);
      const base = p.zone ? `${p.near && p.type !== 'cashout_station' ? 'near ' : ''}${p.zone}` : mapName(id);
      p.name = same.length > 1 ? `${base} ${label[p.type]} ${same.indexOf(p) + 1}` : `${base} ${label[p.type]}`;
      p.name = p.name[0].toUpperCase() + p.name.slice(1);
    }
    for (const p of pois) if (p.label) p.name = p.label;
    return {
      id, name: mapName(id), image: 'maps/' + id, art: 'art/' + mapName(id) + '.jpg',
      rotation: m.rotation || 0, width: m.imageSize?.width, height: m.imageSize?.height, grid: m.gridSize,
      zones: (m.zones || []).map((z) => ({ name: z.name, label: z.label, polygons: z.polygons })),
      pois,
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));
const poiIndex = new Map(maps.flatMap((m) => m.pois.map((p) => [p.id, { map: m, poi: p }])));

// ------- Shorts: a row in youtube_uploads.csv whose publish time has passed. Its spec's
// highlighted station (`hilite`) puts it on the map; the spawns it shows are linked too.
const now = new Date();
const tiktok = new Map(readCsv(path.join(SHORTS_DIR, 'tiktok_uploads.csv')).map((r) => [path.basename(r.file), r.tiktok_url]));
const shorts = [];
for (const r of readCsv(path.join(SHORTS_DIR, 'youtube_uploads.csv'))) {
  const when = publishTime(r.publish_date, r.publish_time);
  if (!r.youtube_id || !when || when > now) continue; // not public yet
  const file = path.basename(r.file);
  const folder = path.join(SHORTS_DIR, path.basename(path.dirname(r.file)));
  const key = path.parse(file).name; // 001_Nozomi-Citadel_Cybercafe_Defend
  const specFile = path.join(folder, key + '.json');
  const spec = fs.existsSync(specFile) ? JSON.parse(fs.readFileSync(specFile, 'utf8')) : {};
  const text = JSON.stringify(spec.scenes || []);
  const station = /"hilite":\s*"([^"]+)"/.exec(text)?.[1];
  const ids = new Set(text.match(/m[wx][a-z0-9]{10,12}/g) || []);
  const spawns = [...ids].filter((id) => poiIndex.get(id)?.poi.type === 'spawn');
  const [, num, , zone, side] = /^(\d+)_(.+?)_(.+)_(Defend|Attack)$/.exec(key) || [];
  const thumb = path.join(folder, 'thumbnail.png');
  shorts.push({
    id: key, num, title: r.title, side, zone: zone?.replace(/-/g, ' '),
    date: r.publish_date, youtube: r.youtube_id, tiktok: tiktok.get(file) || null,
    map: spec.map || null, station: poiIndex.has(station) ? station : null, spawns,
    thumb: fs.existsSync(thumb) ? 'thumbs/' + key + '.jpg' : null,
  });
}
shorts.sort((a, b) => b.date.localeCompare(a.date) || b.num.localeCompare(a.num));

// ------- creators' VODs, tagged matches and the Defends linked to a station
const logos = fs.existsSync(LOGO_DIR) ? fs.readdirSync(LOGO_DIR).map((f) => path.parse(f).name) : [];
const vods = {};
const matches = [];
const views = []; // the station views
for (const [key, v] of Object.entries(data.vods || {})) {
  const url = v.source === 'twitch' ? v.twitch : v.source === 'youtube' ? v.youtube : null;
  if (!url) continue; // the user's own recordings aren't online
  const ts = [...(v.timestamps || [])].sort((a, b) => a.t - b.t);
  let used = false;
  ts.forEach((start, i) => {
    if (!isStart(start) || !start.match?.class || !start.map) return;
    const next = ts.slice(i + 1).find((x) => isStart(x) || isFinish(x));
    const finish = next && isFinish(next) ? next : null;
    const n = {};
    for (const x of ts) if (x.tag && x.t >= start.t && x.t <= (finish?.t ?? Infinity)) n[x.tag] = (n[x.tag] || 0) + 1;
    const m = start.match;
    matches.push({
      vod: key, t: Math.floor(start.t), map: start.map, variant: m.variant || null, round: m.round || null,
      mode: m.gameMode || null, class: m.class, spec: m.specialization || null, weapon: m.weapon || null,
      gadgets: (m.gadgets || []).filter(Boolean), unsure: m.unsure || [], result: finish?.result || null,
      n: { def: n.cashout_defend || 0, att: n.cashout_attack || 0, wipes: n.team_wipe_enemy || 0, wiped: n.team_wipe_ours || 0 },
    });
    used = true;
  });
  for (const x of ts) {
    // A Cashout Defend or Attack the user reviewed: each "x …, y …" in the note is where the
    // creator was, with the facing after it; the screenshots go to the positions in order.
    const note = x.howFound?.note;
    if (!VIEW_TAGS[x.tag] || !note || !x.photos?.length) continue;
    const start = ts.filter((y) => isStart(y) && y.t <= x.t).pop();
    const mapId = (x.link && !x.link.child && x.link.map) || x.map || start?.map;
    const map = maps.find((m) => m.id === mapId);
    if (!map) continue;
    const station = x.link && !x.link.child && poiIndex.has(x.link.poi) ? x.link.poi : null;
    const found = playerPositions(note);
    found.forEach(({ gx, gy, facing }, i) => {
      const at = gridToImage(map, gx, gy);
      if (at.x < 0 || at.y < 0 || at.x > map.width || at.y > map.height) return;
      const photo = x.photos[Math.min(i, x.photos.length - 1)];
      photos.add(photo);
      views.push({
        id: `v${x.id}${found.length > 1 ? '-' + i : ''}`, side: VIEW_TAGS[x.tag], map: map.id, x: Math.round(at.x), y: Math.round(at.y),
        deg: facing?.deg ?? null, facing: facing?.text || null, photo, vod: key,
        t: Math.floor(x.howFound.moments?.[i] ?? x.howFound.moments?.[0] ?? x.t), station,
        kit: start?.match ? [start.match.class, start.match.specialization, start.match.weapon].filter(Boolean) : [],
      });
      used = true;
    });
  }
  if (!used) continue;
  const creator = v.creator || null;
  vods[key] = {
    source: v.source, url: url.replace(/[?&]t=\d+s?$/, ''), date: key.slice(0, 10),
    author: v.author || creator, authorUrl: v.authorUrl || null,
    logo: creator && logos.includes(creator) ? 'logos/' + creator + '.png' : null,
  };
}
for (const p of photos) if (!fs.existsSync(path.join(PHOTO_DIR, p))) photos.delete(p);
for (const m of maps) for (const p of m.pois) if (p.photos) p.photos = p.photos.filter((f) => photos.has(f));

// ------- write _site/
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
for (const f of ['site.js', 'style.css', 'the-finals-logo.png']) fs.copyFileSync(path.join(SRC, f), path.join(OUT, f));
// The page asks for this build's site.js and style.css, so a browser that cached the last ones fetches the new.
const stamp = now.getTime().toString(36);
fs.writeFileSync(path.join(OUT, 'index.html'), fs.readFileSync(path.join(SRC, 'index.html'), 'utf8')
  .replace('href="style.css"', `href="style.css?v=${stamp}"`).replace('src="site.js"', `src="site.js?v=${stamp}"`));
if (fs.existsSync(path.join(SRC, 'promo'))) fs.cpSync(path.join(SRC, 'promo'), path.join(OUT, 'promo'), { recursive: true });

const copyInto = (dir, files, from) => {
  fs.mkdirSync(path.join(OUT, dir), { recursive: true });
  for (const f of files) {
    const src = typeof from === 'function' ? from(f) : path.join(from, f);
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(OUT, dir, path.basename(f)));
  }
};
copyInto('maps', maps.map((m) => m.id), MAP_DIR);
copyInto('icons', Object.keys(ICONS), (f) => path.join(ICONS[f], f));
copyInto('art', maps.map((m) => m.name + '.jpg'), path.join(PICKER_DIR, 'maps'));
copyInto('photos', [...photos], PHOTO_DIR);
fs.cpSync(PICKER_DIR, path.join(OUT, 'picker'), { recursive: true }); // the Matches tab's loadout icons
if (fs.existsSync(LOGO_DIR)) copyInto('logos', logos.map((l) => l + '.png'), LOGO_DIR);

// The Shorts' thumbnails are 1080×1920 PNGs: a 360-wide JPEG when ffmpeg is there.
fs.mkdirSync(path.join(OUT, 'thumbs'), { recursive: true });
let ffmpeg = true;
for (const s of shorts.filter((s) => s.thumb)) {
  const src = path.join(SHORTS_DIR, s.id, 'thumbnail.png');
  const out = path.join(OUT, s.thumb);
  try {
    if (!ffmpeg) throw new Error();
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', src, '-vf', 'scale=360:-2', '-q:v', '4', out]);
  } catch {
    ffmpeg = false;
    s.thumb = s.thumb.replace(/\.jpg$/, '.png');
    fs.copyFileSync(src, path.join(OUT, s.thumb));
  }
}

const site = { built: now.toISOString(), ...siteConfig, preview: serve, maps, shorts, vods, matches, views };
fs.writeFileSync(path.join(OUT, 'site-data.json'), JSON.stringify(site));
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
console.log(`Built ${maps.length} maps, ${shorts.length} Shorts, ${matches.length} matches, ${views.length} station views, ${photos.size} photos -> ${OUT}`);

if (serve) {
  const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
    '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.gif': 'image/gif' };
  const PORT = Number(process.env.PORT) || 5175;
  http.createServer((req, res) => {
    const url = decodeURIComponent(req.url.split('?')[0]);
    const file = path.normalize(path.join(OUT, url.endsWith('/') ? url + 'index.html' : url));
    if (!file.startsWith(OUT)) return res.writeHead(403).end();
    fs.readFile(file, (err, buf) => {
      if (err) return res.writeHead(404).end('not found');
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      res.end(buf);
    });
  }).listen(PORT, () => console.log(`Serving ${OUT} on http://localhost:${PORT}`));
}
