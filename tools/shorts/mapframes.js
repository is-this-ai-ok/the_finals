// Runs inside the read-only map app (headless Chrome) after map-my-vod's setup.js.
// Draws the map with the zone overlay, no grid and only CFG.types' POIs, and
// defines window.shortFrame(view, opts) → PNG data URL of one frame:
//   view: {x0, x1, y0, y1} in frame px (north-up, origin at the image centre).
//     It fills the canvas width; rows above/below it are painted CFG.bg, so a
//     wider-than-canvas rect gets letterboxed.
//   opts.hilite: POI id drawn with a highlighted ring.
//   opts.arrows: [{from: [x, y], to: [x, y], p, glow, dim}] in frame px: p = 0..1
//     drawn, glow 0..1 a highlight pulse, dim to fade it behind a highlighted one.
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

  window.drawPois = function (g) {
    const r = settings().iconSize / 2 * (CFG.iconScale || 1);
    for (const p of visiblePois()) {
      const hot = p.id === opts.hilite;
      const s = poiScreenPos(g, p);
      if (hot) {
        ctx.beginPath();
        ctx.arc(s.x, s.y, r * 1.5 + 8, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(245,197,24,0.3)';
        ctx.fill();
      }
      drawIcon(p, s, hot ? r * 1.5 : r, hot ? '#f5c518' : 'rgba(255,255,255,0.85)', hot ? 4 : 2);
    }
    for (const a of opts.arrows || []) arrow(a);
  };

  // A thick enemy-red arrow, drawn from `from` up to fraction `p` of its length.
  function arrow({ from, to, p = 1, glow = 0, dim = false }) {
    if (p <= 0) return;
    ctx.save();
    if (dim) ctx.globalAlpha = 0.3;
    if (glow > 0) {
      ctx.shadowColor = '#f5c518';
      ctx.shadowBlur = 12 + 22 * glow;
    }
    const a = frameToScreen(...from), b0 = frameToScreen(...to);
    const b = { x: a.x + (b0.x - a.x) * p, y: a.y + (b0.y - a.y) * p };
    const ang = Math.atan2(b.y - a.y, b.x - a.x);
    const grow = 1 + 0.25 * glow;
    const head = 26 * grow, width = 9 * grow;
    const neck = { x: b.x - Math.cos(ang) * head * 0.8, y: b.y - Math.sin(ang) * head * 0.8 };
    ctx.lineCap = 'round';
    for (const [lw, col] of [[width + 5, 'rgba(17,19,23,0.9)'], [width, ENEMY_COLOR]]) {
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(neck.x, neck.y);
      ctx.lineWidth = lw;
      ctx.strokeStyle = col;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(b.x, b.y);
    for (const s of [1, -1]) {
      const t = ang + Math.PI - s * 0.5;
      ctx.lineTo(b.x + Math.cos(t) * head * 1.15, b.y + Math.sin(t) * head * 1.15);
    }
    ctx.closePath();
    ctx.fillStyle = ENEMY_COLOR;
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(17,19,23,0.9)';
    ctx.stroke();
    ctx.fill();
    ctx.restore();
  }

  window.shortFrame = (view, o = {}) => {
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
    return canvas.toDataURL('image/png');
  };
  await new Promise((r) => setTimeout(r, 300)); // icons
  return { W, H };
})()
