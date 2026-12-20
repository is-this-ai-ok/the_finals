// Runs inside the read-only map app (app.js EMBED, ?shortframes: in the renderer's headless
// Chrome, or a hidden frame of the Shorts tab's preview) after map-my-vod's setup.js.
// Draws the map with the zone overlay, no grid and only CFG.types' POIs, and
// defines window.shortFrame(view, opts) → PNG data URL of one frame (shortDraw: the canvas):
//   view: {x0, x1, y0, y1} in frame px (north-up, origin at the image centre).
//     It fills the canvas width; rows above/below it are painted CFG.bg, so a
//     wider-than-canvas rect gets letterboxed.
//   opts.hilite: POI id (or a list of ids) drawn with a highlighted ring.
//   opts.show: POI or secondary-icon ids drawn whatever their type (a secondary one
//     smaller, in the app's child colour, tethered to its parent); opts.iconLabels:
//     {id: text} names drawn under them.
//   opts.arrows: [{from: [x, y], to: [x, y], p, glow, dim, color}] in frame px: p = 0..1
//     drawn, glow 0..1 a highlight pulse, dim to fade it behind a highlighted one,
//     color in place of the enemy red; path: [[x, y], …] in place of from/to for a
//     route with corners; cross: [x, y] and crossK 0..1 an X there with the rest
//     faded and dashed; marks: [{at: [x, y], icon: 'up'}] badges along it,
//     markGlow 0..1 highlighting the first.
//   opts.rings: [{c: [x, y], rx, ry, color, p}] ellipses in frame px (yellow unless
//     `color`), drawn round to fraction p.
//   opts.cones: [{c: [x, y], to: [x, y], color, p}] a player's 90° view in frame px
//     (purple unless `color`) from c towards `to`, as long as c → to, grown to fraction p.
//   opts.shapes: [{pts: [[x, y], …], color, p}] closed outlines (boxes, polygons) in frame
//     px (yellow unless `color`), traced round from the first point to fraction p.
//   opts.iconsOnTop: draw the icons over the arrows, rings, cones and shapes (default under).
//   opts.labels: {zone name: [x, y]} frame px to draw a zone's name at instead of
//     its usual spot (for zones only partly in view); opts.labelMix 0..1 blends there
//     from opts.labelsFrom (a zoom's starting view) or the usual spot.
(async () => {
  await mmvSetup();
  settings().showZones = true;
  const zones = mapData().zones || [];
  const home = Object.fromEntries(zones.map((z) => [z.name, { ...z.label }]));
  const gm = geometry();
  const keep = new Set(CFG.types);
  settings().hiddenTypes = state.poiTypes.map((t) => t.id).filter((id) => !keep.has(id));
  state.selectedPoi = state.selectedChild = state.hoverPoi = null;

  const W = canvas.clientWidth, H = canvas.clientHeight;
  const dpr = window.devicePixelRatio || 1;
  let opts = {};

  // Every POI and secondary icon by id, with its parent for the secondary ones.
  const byId = new Map();
  for (const p of mapData().pois) {
    byId.set(p.id, { p });
    for (const c of p.children || []) byId.set(c.id, { p: c, parent: p });
  }

  window.drawPois = function (g) {
    const r = settings().iconSize / 2 * (CFG.iconScale || 1);
    const shown = (opts.show || []).map((id) => byId.get(id)).filter(Boolean);
    // Tethers from a shown secondary icon to its parent sit under the icons, as in the app.
    for (const { p, parent } of shown) {
      if (!parent) continue;
      const a = poiScreenPos(g, parent), b = poiScreenPos(g, p);
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 2;
      ctx.strokeStyle = CHILD_COLOR;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    const ids = new Set(shown.map((x) => x.p.id));
    if (opts.iconsOnTop) drawMarks();
    for (const { p, parent } of [...visiblePois().filter((p) => !ids.has(p.id)).map((p) => ({ p })), ...shown]) {
      const hot = [].concat(opts.hilite ?? []).includes(p.id);
      const s = poiScreenPos(g, p);
      const size = parent ? r * 1.2 : hot ? r * 1.5 : r;
      if (hot) {
        ctx.beginPath();
        ctx.arc(s.x, s.y, size + 8, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(245,197,24,0.3)';
        ctx.fill();
      }
      drawIcon(p, s, size, hot ? '#f5c518' : parent ? CHILD_COLOR : 'rgba(255,255,255,0.85)', hot ? 4 : parent ? 3 : 2);
      const label = opts.iconLabels?.[p.id];
      if (label) iconLabel(label, s.x, s.y + size + 6, parent ? CHILD_COLOR : '#fff');
    }
    if (!opts.iconsOnTop) drawMarks();
  };

  // In drawing order (`z`, when each starts to draw in): a later mark covers the earlier
  // ones. Marks that don't draw in come first, arrows under rings, cones and shapes.
  function drawMarks() {
    const marks = [
      ...(opts.arrows || []).map((m) => [m, arrow]),
      ...(opts.rings || []).map((m) => [m, ring]),
      ...(opts.cones || []).map((m) => [m, cone]),
      ...(opts.shapes || []).map((m) => [m, shape]),
    ];
    for (const [m, draw] of marks.sort((a, b) => (a[0].z ?? -1) - (b[0].z ?? -1))) draw(m);
  }

  // A closed outline with a dark edge, traced from its first point up to fraction p.
  function shape({ pts, color = '#f5c518', p = 1 }) {
    if (p <= 0) return;
    const loop = [...pts, pts[0]].map((q) => frameToScreen(...q));
    const lens = loop.slice(1).map((q, k) => Math.hypot(q.x - loop[k].x, q.y - loop[k].y));
    const total = lens.reduce((a, b) => a + b, 0);
    ctx.save();
    ctx.lineCap = ctx.lineJoin = 'round';
    for (const [lw, col] of [[9, 'rgba(17,19,23,0.9)'], [5, color]]) {
      let left = total * p;
      ctx.beginPath();
      ctx.moveTo(loop[0].x, loop[0].y);
      for (let k = 0; k < lens.length && left > 0; k++) {
        const f = Math.min(1, left / (lens[k] || 1));
        ctx.lineTo(loop[k].x + (loop[k + 1].x - loop[k].x) * f, loop[k].y + (loop[k + 1].y - loop[k].y) * f);
        left -= lens[k];
      }
      if (p >= 1) ctx.closePath();
      ctx.lineWidth = lw;
      ctx.strokeStyle = col;
      ctx.stroke();
    }
    ctx.restore();
  }

  // A player's view: a see-through 90° wedge with a dark outline and a dot where they
  // stand, growing out to fraction p of its length.
  function cone({ c, to, color = '#c06bff', p = 1 }) {
    if (p <= 0) return;
    const s = frameToScreen(...c), e = frameToScreen(...to);
    const r = Math.hypot(e.x - s.x, e.y - s.y) * p, a = Math.atan2(e.y - s.y, e.x - s.x);
    ctx.save();
    ctx.globalAlpha = Math.min(1, p * 2);
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.arc(s.x, s.y, r, a - Math.PI / 4, a + Math.PI / 4);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.globalAlpha *= 0.32;
    ctx.fill();
    ctx.globalAlpha = Math.min(1, p * 2);
    ctx.lineJoin = 'round';
    for (const [lw, col] of [[9, 'rgba(17,19,23,0.9)'], [5, color]]) {
      ctx.lineWidth = lw;
      ctx.strokeStyle = col;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(s.x, s.y, 9, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(17,19,23,0.9)';
    ctx.stroke();
    ctx.restore();
  }

  // An ellipse (frame px) with a dark outline, drawn clockwise from the top up to fraction p.
  function ring({ c, rx, ry, color = '#f5c518', p = 1 }) {
    if (p <= 0) return;
    const s = frameToScreen(...c), z = state.view.zoom;
    ctx.save();
    ctx.lineCap = 'round';
    for (const [lw, col] of [[9, 'rgba(17,19,23,0.9)'], [5, color]]) {
      ctx.beginPath();
      ctx.ellipse(s.x, s.y, rx * z, ry * z, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p);
      ctx.lineWidth = lw;
      ctx.strokeStyle = col;
      ctx.stroke();
    }
    ctx.restore();
  }

  // A name under a shown icon, larger than the app's labels so it reads on a phone.
  function iconLabel(text, x, y, color) {
    ctx.font = '700 14px -apple-system, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const w = ctx.measureText(text).width + 12;
    ctx.fillStyle = 'rgba(17,19,23,0.88)';
    ctx.fillRect(x - w / 2, y, w, 21);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y + 3.5);
  }

  // A thick arrow (enemy red unless `color`) along `path` (or `from` → `to`), drawn up
  // to fraction `p` of its length. With `cross` (a point on it) and `crossK` > 0, an X
  // grows there and the rest of the arrow fades to a dashed line: the route was
  // stopped there. `marks` ([{ at, icon: 'up' }]) are drawn once the arrow reaches them.
  function arrow({ from, to, path, p = 1, glow = 0, dim = false, color = ENEMY_COLOR, cross, crossK = 0, marks = [], markGlow = 0 }) {
    if (p <= 0) return;
    ctx.save();
    if (dim) ctx.globalAlpha = 0.3;
    if (glow > 0) {
      ctx.shadowColor = '#f5c518';
      ctx.shadowBlur = 12 + 22 * glow;
    }
    const pts = (path || [from, to]).map((q) => frameToScreen(...q));
    const lens = pts.slice(1).map((q, i) => Math.hypot(q.x - pts[i].x, q.y - pts[i].y));
    const total = lens.reduce((n, l) => n + l, 0);
    // The point `d` px along the path, and the length up to the projection of a point onto it.
    const at = (d) => {
      for (const [i, l] of lens.entries()) {
        if (d <= l || i === lens.length - 1) {
          const k = l ? Math.min(d / l, 1) : 0;
          return { x: pts[i].x + (pts[i + 1].x - pts[i].x) * k, y: pts[i].y + (pts[i + 1].y - pts[i].y) * k };
        }
        d -= l;
      }
    };
    const along = (q) => {
      let best = { e: Infinity, d: 0 }, d0 = 0;
      for (const [i, l] of lens.entries()) {
        const a = pts[i], b = pts[i + 1];
        const k = l ? Math.max(0, Math.min(1, ((q.x - a.x) * (b.x - a.x) + (q.y - a.y) * (b.y - a.y)) / (l * l))) : 0;
        const e = Math.hypot(a.x + (b.x - a.x) * k - q.x, a.y + (b.y - a.y) * k - q.y);
        if (e < best.e) best = { e, d: d0 + k * l };
        d0 += l;
      }
      return best.d;
    };
    const end = total * p;
    const grow = 1 + 0.25 * glow;
    const head = 26 * grow, width = 9 * grow;
    const cut = cross && crossK > 0 ? along(frameToScreen(...cross)) : Infinity;
    // The polyline between lengths d0 and d1, through the corners in between.
    const line = (d0, d1) => {
      ctx.beginPath();
      const a = at(d0);
      ctx.moveTo(a.x, a.y);
      let d = 0;
      for (const [i, l] of lens.entries()) {
        d += l;
        if (d > d0 && d < d1) ctx.lineTo(pts[i + 1].x, pts[i + 1].y);
      }
      const b = at(d1);
      ctx.lineTo(b.x, b.y);
    };
    const stroke = (d0, d1, faded) => {
      if (d1 <= d0) return;
      ctx.save();
      if (faded) {
        ctx.globalAlpha *= 1 - 0.6 * crossK;
        ctx.setLineDash([16, 12]);
      }
      for (const [lw, col] of [[width + 5, 'rgba(17,19,23,0.9)'], [width, color]]) {
        line(d0, d1);
        ctx.lineWidth = lw;
        ctx.strokeStyle = col;
        ctx.stroke();
      }
      ctx.restore();
    };
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const neck = Math.max(end - head * 0.8, 0);
    stroke(0, Math.min(neck, cut), false);
    stroke(Math.max(0, cut), neck, true);
    const b = at(end), n = at(Math.max(end - head, 0));
    const ang = Math.atan2(b.y - n.y, b.x - n.x);
    ctx.save();
    if (end > cut) {
      ctx.globalAlpha *= 1 - 0.6 * crossK;
      ctx.setLineDash([8, 6]);
    }
    ctx.beginPath();
    ctx.moveTo(b.x, b.y);
    for (const s of [1, -1]) {
      const t = ang + Math.PI - s * 0.5;
      ctx.lineTo(b.x + Math.cos(t) * head * 1.15, b.y + Math.sin(t) * head * 1.15);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(17,19,23,0.9)';
    ctx.stroke();
    ctx.fill();
    ctx.restore();
    for (const m of marks) {
      const q = frameToScreen(...m.at);
      if (along(q) <= end + 0.5) mark(q, m.icon, color, m === marks[0] ? markGlow : 0);
    }
    if (cut < Infinity && cut <= end) crossMark(at(cut), crossK);
    ctx.restore();
  }

  // A round badge on a route; 'up' (an up arrow) marks where the player took a lift up.
  // glow 0..1 enlarges it in yellow with a halo (the arrow stopping there).
  function mark(q, icon, color, glow = 0) {
    const r = 17 * (1 + 0.35 * glow);
    ctx.save();
    ctx.setLineDash([]);
    if (glow > 0) {
      ctx.shadowColor = '#f5c518';
      ctx.shadowBlur = 24 * glow;
      ctx.beginPath();
      ctx.arc(q.x, q.y, r + 8, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(245,197,24,${0.35 * glow})`;
      ctx.fill();
      color = '#f5c518';
    }
    ctx.beginPath();
    ctx.arc(q.x, q.y, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(17,19,23,0.92)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = color;
    ctx.stroke();
    if (icon === 'up') {
      const k = r / 17;
      ctx.beginPath();
      ctx.moveTo(q.x, q.y - 10 * k);
      ctx.lineTo(q.x + 9 * k, q.y);
      ctx.lineTo(q.x + 3.5 * k, q.y);
      ctx.lineTo(q.x + 3.5 * k, q.y + 10 * k);
      ctx.lineTo(q.x - 3.5 * k, q.y + 10 * k);
      ctx.lineTo(q.x - 3.5 * k, q.y);
      ctx.lineTo(q.x - 9 * k, q.y);
      ctx.closePath();
      ctx.fillStyle = '#fff';
      ctx.fill();
    }
    ctx.restore();
  }

  // The X where a route was stopped, popping in as k goes 0 → 1.
  function crossMark(q, k) {
    const s = 16 * (k < 1 ? 0.6 + 0.4 * k + 0.25 * Math.sin(k * Math.PI) : 1);
    ctx.save();
    ctx.setLineDash([]);
    ctx.globalAlpha = Math.min(1, k * 2);
    ctx.lineCap = 'round';
    for (const [lw, col] of [[13, 'rgba(17,19,23,0.95)'], [7, '#ff3b30']]) {
      ctx.beginPath();
      ctx.moveTo(q.x - s, q.y - s);
      ctx.lineTo(q.x + s, q.y + s);
      ctx.moveTo(q.x + s, q.y - s);
      ctx.lineTo(q.x - s, q.y + s);
      ctx.lineWidth = lw;
      ctx.strokeStyle = col;
      ctx.stroke();
    }
    ctx.restore();
  }

  // shortDraw draws the frame on the app's canvas and returns it (the Shorts tab's preview
  // copies it from there); shortFrame returns it as a PNG (the renderer).
  window.shortDraw = (view, o = {}) => {
    opts = o;
    // Zone labels are stored in image px; move them in frame px.
    const mix = o.labelMix ?? 1;
    for (const z of zones) {
      const f = imageToFrame(gm, home[z.name].x, home[z.name].y);
      const from = o.labelsFrom?.[z.name] || [f.x, f.y], to = o.labels?.[z.name] || [f.x, f.y];
      const at = frameToImage(gm, from[0] + (to[0] - from[0]) * mix, from[1] + (to[1] - from[1]) * mix);
      z.label = { x: at.u, y: at.v };
    }
    const zoom = W / (view.x1 - view.x0);
    const hView = zoom * (view.y1 - view.y0);
    state.view = { zoom, panX: -zoom * view.x0, panY: H / 2 - zoom * (view.y0 + view.y1) / 2 };
    draw();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const top = (H - hView) / 2;
    if (top > 0) {
      ctx.fillStyle = CFG.bg;
      ctx.fillRect(0, 0, W, top);
      ctx.fillRect(0, H - top, W, top);
    }
    return canvas;
  };
  window.shortFrame = (view, o) => shortDraw(view, o).toDataURL('image/png');
  await new Promise((r) => setTimeout(r, 300)); // icons
  return { W, H };
})()
