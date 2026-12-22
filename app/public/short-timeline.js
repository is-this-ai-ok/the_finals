'use strict';

// A Short's timeline and drawing, shared by the renderer (tools/shorts/make-short.mjs, which
// also runs the drawing functions in headless Chrome) and the Shorts tab's preview in the app,
// so the preview plays what the render will be. The spec format is in make-short.mjs's header.
//   Node: require('app/public/short-timeline.js') · browser: window.ShortTimeline
(function (exports) {
  const FPS = 30;
  const W = 1080, H = 1920;
  const BAND = { top: 352, h: 1352 };     // content area (169/240 of the height)
  const CH = (W * 5) / 4;                  // a clip's 4:5 crop, filling the band's width
  const CLIP_TOP = BAND.top + (BAND.h - CH) / 2;
  const MAP = { w: 540, h: 608, dpr: 2 };  // map canvas in CSS px → 1080×1216
  const MAP_TOP = BAND.top + (BAND.h - MAP.h * MAP.dpr) / 2;
  const BG = '#111317';
  const MUSIC_GAP = 1.5, MUSIC_RAMP = 0.4; // voice pauses the music rises in; its ease (s)
  const MUSIC_XFADE = 2;                   // crossfade where a spec.musicLoop stretch repeats (s)
  const ARROW_DRAW = 0.4;                  // how long a clip freeze's arrow (and a still's ring, arrow, shape) takes to draw in (s)
  const SMALL_WORDS = new Set(['a', 'an', 'the', 'to', 'in', 'on', 'at', 'of', 'and', 'or', 'from', 'for', 'is', 'he', 'they', 'so', 'when', 'how', 'this']);
  const YELLOW = '#f5c518', ENEMY = '#ff6b81', VIEW = '#c06bff';
  const DARK = 'rgba(17,19,23,0.9)';
  const CARD_DIM = 0.7, CARD_BLUR = 4;      // a card over a clip: the clip under BG at this opacity, blurred (px)

  const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
  const lerp = (a, b, k) => a + (b - a) * k;

  // The strip between the header and the band holds the captions; text sits on its bottom.
  // spec.captionTop moves them (e.g. into the band's bottom third), and the header then drops
  // into their old strip, right above the band; spec.captionSize (px) scales the text.
  // Below y 728 TikTok's buttons cover x ≥ 936, so captions there stay centred but no wider
  // than twice the room left of it (776 px); higher up they may span W − 120.
  function layout(spec) {
    const caption = { top: 282, h: 64, size: 52, words: 4, chars: 24, linger: 0.6 };
    if (spec.captionTop != null) caption.top = spec.captionTop;
    if (spec.captionSize) Object.assign(caption, { size: spec.captionSize, h: Math.round((spec.captionSize * 64) / 52) });
    caption.width = caption.top + caption.h > 728 ? 2 * (936 - 8 - W / 2) : W - 120;
    const headerTop = caption.top > BAND.top ? BAND.top - 6 - (282 - 152 - 6) : 152;
    return { caption, headerTop };
  }

  // How much a clip's freezes, cuts and end hold add to its pre + post (s).
  const clipExtra = (s) => (s.hold || 0) + (s.freeze || []).reduce((n, f) => n + f.dur, 0) - (s.cut || []).reduce((n, [a, b]) => n + b - a, 0);

  // Scene lengths from the voiceover. Walks every scene's `vo` ranges in order: a
  // range that doesn't start where the previous one ended had a pause cut before
  // it, which becomes `gap` s of quiet at the end of the previous range. Sets each
  // scene's length (and `start`) and returns the cut list plus a recording → Short time map.
  function voiceTimeline(spec) {
    const { gap = 0.15, tail = 0.8 } = spec.voiceover;
    const { linger } = layout(spec).caption;
    // `voDelay` s of quiet open a scene before its voice (`lead` of its first range).
    if (spec.scenes.some((s) => !s.vo || (!s.vo.length && s.type !== 'clip'))) {
      throw new Error('with a voiceover, every scene needs `vo` ranges (`[]` only on a silent clip)');
    }
    // A silent clip (`vo: []`) is one empty range where the recording left off, held for the whole clip.
    let at0 = 0;
    const all = spec.scenes.flatMap((s, i) => {
      if (!s.vo.length) {
        s.full = true;
        return [{ a: at0, b: at0, scene: i, lead: s.voDelay || 0, silent: true }];
      }
      at0 = s.vo.at(-1)[1];
      return s.vo.map(([a, b], j) => ({ a, b, scene: i, lead: j ? 0 : s.voDelay || 0 }));
    });
    // A "line" is a run of ranges with no pause cut between them; captions flow
    // across scene changes within one.
    let line = 0;
    all.forEach((r, k) => {
      const next = all[k + 1];
      r.joined = !!next && !r.silent && !next.silent && !next.lead && Math.abs(next.a - r.b) < 1e-6; // the recording runs on into the next range
      // A `full` clip plays to its end (a `full` map keeps its `dur`): when its voice is shorter, the rest is quiet.
      const s = spec.scenes[r.scene];
      const hold = next?.scene !== r.scene && s.full
        ? (s.type === 'clip' ? s.pre + s.post + clipExtra(s) : s.dur) - all.filter((x) => x.scene === r.scene && x !== r).reduce((n, x) => n + x.lead + x.b - x.a + x.pad, 0) - (r.lead + r.b - r.a)
        : 0;
      if (hold > 0) r.joined = false;
      r.hold = hold > 0;
      r.pad = Math.max(!next ? tail : r.joined ? 0 : gap, hold);
      r.line = line;
      if (!r.joined) line++;
      // Scenes are encoded one by one, so each must be whole frames long or the
      // picture drifts from the voice. A scene ending mid-recording moves its cut
      // point to the next frame; one ending in a pause pads it.
      if (next?.scene !== r.scene) {
        const len = all.filter((x) => x.scene === r.scene).reduce((n, x) => n + x.lead + x.b - x.a + x.pad, 0);
        const extra = Math.ceil(len * FPS - 1e-6) / FPS - len;
        if (r.joined) r.b = next.a = r.b + extra;
        else r.pad += extra;
      }
    });
    let at = 0;
    for (const r of all) {
      r.out = at + r.lead;
      at += r.lead + r.b - r.a + r.pad;
    }
    spec.scenes.forEach((s, i) => {
      const rs = all.filter((r) => r.scene === i);
      s.start = rs[0].out - rs[0].lead;
      const dur = rs.reduce((n, r) => n + r.lead + r.b - r.a + r.pad, 0);
      if (s.type === 'clip') s.post = dur - s.pre - clipExtra(s);
      else s.dur = dur;
      if (s.type === 'zoom') s.move = Math.min(s.move ?? 2, dur);
    });
    // A word said a little before its range (recognisers start words early) is shown at the range start.
    const toShort = (t) => {
      const r = all.find((r) => t < r.b) || all.at(-1);
      return r.out + Math.min(Math.max(t - r.a, 0), r.b - r.a);
    };
    const rangeAt = (t) => all.find((r) => t < r.b) || all.at(-1);
    const lines = [...new Set(all.map((r) => r.line))].map((l) => {
      const rs = all.filter((r) => r.line === l);
      // A `full` clip's quiet hold has no caption: the line ends shortly after the voice.
      const last = rs.at(-1);
      return { start: rs[0].out, end: last.out + last.b - last.a + (last.hold ? Math.min(last.pad, linger) : last.pad) };
    });
    return { ranges: all, toShort, lines, lineOf: (t) => rangeAt(t).line };
  }

  // Every scene's `start` and `len` (s in the Short), the voice's lengths when there is one
  // (spec.voiceover: call after voiceTimeline), else a clip's pre + post (+ freezes, cuts,
  // hold) and a map's or zoom's `dur`. Returns the Short's length.
  function sceneTimes(spec) {
    let at = 0;
    for (const s of spec.scenes) {
      s.len = s.type === 'clip' ? s.pre + s.post + clipExtra(s) : s.dur;
      if (!spec.voiceover) s.start = at;
      at = s.start + s.len;
    }
    return at;
  }

  // Caption chunks: up to caption.words words / caption.chars characters, broken
  // after sentence ends (and commas, colons once a chunk has two words), never
  // across a cut pause. A chunk shows from its first word (or its line's start)
  // until the next chunk or the line's end; the word being said is highlighted.
  // words: [{ t (s in the recording), w }]. Returns cues [{ at, text: [words], hot } | { at, blank }].
  function captionCues(spec, voice, words) {
    const { caption } = layout(spec);
    words = words.map((x) => ({ ...x, out: voice.toShort(x.t), scene: voice.lineOf(x.t) }));
    const chunks = [];
    let cur = null;
    for (const x of words) {
      const len = cur ? cur.words.map((y) => y.w).join(' ').length + 1 + x.w.length : 0;
      if (!cur || cur.scene !== x.scene || cur.done || cur.words.length >= caption.words || len > caption.chars) {
        // A full chunk doesn't end on a little word ("in the"): those move on with the next word.
        const carry = [];
        while (cur && !cur.done && cur.scene === x.scene && cur.words.length > 1 + carry.length &&
          SMALL_WORDS.has(cur.words.at(-1 - carry.length).w.toLowerCase())) carry.unshift(cur.words.at(-1 - carry.length));
        if (carry.length) cur.words.splice(-carry.length);
        cur = { scene: x.scene, words: carry };
        chunks.push(cur);
      }
      cur.words.push(x);
      if (/[.?!]$/.test(x.w) || (/[,:]$/.test(x.w) && cur.words.length >= 2)) cur.done = true;
    }
    const cues = [];
    chunks.forEach((c, k) => {
      const first = !k || chunks[k - 1].scene !== c.scene;
      const end = chunks[k + 1]?.scene === c.scene ? chunks[k + 1].words[0].out : voice.lines[c.scene].end;
      c.words.forEach((x, j) => {
        const from = j === 0 && first ? voice.lines[c.scene].start : x.out;
        cues.push({ at: from, text: c.words.map((y) => y.w), hot: j });
        if (j === c.words.length - 1) cues.push({ at: end, blank: true });
      });
    });
    return cues;
  }

  // The stretches the voice speaks (s in the Short), pauses shorter than MUSIC_GAP s joined.
  function voiceSpans(voice) {
    const spans = [];
    for (const r of voice.ranges.filter((x) => !x.silent)) {
      const [a, b] = [r.out, r.out + r.b - r.a];
      if (spans.length && a - spans.at(-1)[1] < MUSIC_GAP) spans.at(-1)[1] = b;
      else spans.push([a, b]);
    }
    return spans;
  }

  // The soundtrack's volume at t: spec.musicVolume under the voice, rising to
  // spec.musicGapVolume (if set) wherever the voice pauses for MUSIC_GAP s or more,
  // easing down MUSIC_RAMP s before it speaks again. (The renderer builds the same
  // curve as an ffmpeg expression from voiceSpans.)
  function musicVolumeAt(spec, voice, t) {
    const low = spec.musicVolume ?? 1, high = spec.musicGapVolume;
    if (!voice || high == null) return low;
    const duck = Math.max(0, ...voiceSpans(voice).map(([a, b]) => Math.min(1, Math.max(0, Math.min((t - (a - MUSIC_RAMP)) / MUSIC_RAMP, (b + MUSIC_RAMP - t) / MUSIC_RAMP)))));
    return high - (high - low) * duck;
  }

  // A zoom eases the view's centre linearly and its size geometrically, so the
  // zoom speed looks constant.
  function mapView(spec, s, t) {
    if (s.type !== 'zoom') return spec.views[s.view];
    const a = spec.views[s.from], b = spec.views[s.to], k = ease(t / s.move);
    const cx = lerp((a.x0 + a.x1) / 2, (b.x0 + b.x1) / 2, k), cy = lerp((a.y0 + a.y1) / 2, (b.y0 + b.y1) / 2, k);
    const w = (a.x1 - a.x0) * ((b.x1 - b.x0) / (a.x1 - a.x0)) ** k;
    const h = (a.y1 - a.y0) * ((b.y1 - b.y0) / (a.y1 - a.y0)) ** k;
    return { x0: cx - w / 2, x1: cx + w / 2, y0: cy - h / 2, y1: cy + h / 2 };
  }

  const from = (x, t) => (typeof x === 'number' ? t >= x : !!x);

  // What mapframes.js's shortFrame draws over the map at t s into a map or zoom scene.
  function mapOpts(spec, s, t) {
    const view = s.type === 'zoom' ? s.to : s.view;
    return {
      hilite: s.hilite,
      show: s.show,
      iconsOnTop: !!s.iconsOnTop,
      iconLabels: spec.iconLabels,
      labels: spec.labels?.[view],
      labelsFrom: s.type === 'zoom' ? spec.labels?.[s.from] : undefined,
      labelMix: s.type === 'zoom' ? ease(t / s.move) : 1,
      arrows: (s.arrows || []).map((a) => ({
        ...spec.arrows[a.id],
        ...drawn(spec.arrows[a.id], a, t),
        // `hot` / `dim`: true for the whole scene, or a time (s) to start from.
        glow: from(a.hot, t) ? 0.5 - 0.5 * Math.cos((t * Math.PI * 2) / 1.2) : 0, // one pulse per 1.2 s
        dim: from(a.dim, t),
        color: a.color,
        // `cross`: true, or [start, end] s to pop the X in.
        crossK: Array.isArray(a.cross) ? ease((t - a.cross[0]) / (a.cross[1] - a.cross[0])) : a.cross ? 1 : 0,
        z: a.draw?.[0], // drawing order: a later mark covers the earlier ones
      })),
      rings: (s.rings || []).map((r) => ({ ...r, p: r.draw ? ease((t - r.draw[0]) / (r.draw[1] - r.draw[0])) : 1, z: r.draw?.[0] })),
      cones: (s.cones || []).map((c) => ({ ...c, p: c.draw ? ease((t - c.draw[0]) / (c.draw[1] - c.draw[0])) : 1, z: c.draw?.[0] })),
      shapes: (s.shapes || []).map((x) => ({ ...x, p: x.draw ? ease((t - x.draw[0]) / (x.draw[1] - x.draw[0])) : 1, z: x.draw?.[0] })),
    };
  }

  // Whether a map scene changes over time (else one frame does for all of it).
  const mapMoving = (s) => s.type === 'zoom' || !!s.arrows?.some((a) => a.draw || a.hot || Array.isArray(a.cross)) || [s.rings, s.cones, s.shapes].some((l) => l?.some((x) => x.draw));

  // How much of an arrow is drawn at t (p), easing in over its `draw` window. With
  // `pause` (s), it stops that long at its first mark (e.g. a lift) and highlights it
  // (markGlow), easing into and out of the stop; the rest of the window is split by length.
  function drawn(def, a, t) {
    if (!a.draw) return { p: 1 };
    const [t0, t1] = a.draw;
    if (!a.pause || !def.marks?.length) return { p: ease((t - t0) / (t1 - t0)) };
    const pts = def.path || [def.from, def.to];
    const lens = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
    const at = def.marks[0].at;
    const near = pts.reduce((k, q, i) => (Math.hypot(q[0] - at[0], q[1] - at[1]) < Math.hypot(pts[k][0] - at[0], pts[k][1] - at[1]) ? i : k), 0);
    const fm = lens.slice(0, near).reduce((n, l) => n + l, 0) / lens.reduce((n, l) => n + l, 0);
    const ta = t0 + (t1 - t0 - a.pause) * fm, tb = ta + a.pause;
    if (t < ta) return { p: fm * ease((t - t0) / (ta - t0)) };
    if (t < tb) {
      const u = (t - ta) / a.pause;
      return { p: fm, markGlow: Math.min(1, u * 5, (1 - u) * 5) };
    }
    return { p: fm + (1 - fm) * ease((t - tb) / (t1 - tb)) };
  }

  // A clip with freezes and cuts as pieces: played spans (s from t − pre) between the cuts,
  // and stills where it freezes (on the last frame shown before the freeze, so the clip
  // resumes on a new frame). `dur` is pre + post.
  function clipPieces(s, dur = s.pre + s.post) {
    const events = [...(s.cut || []).map(([a, b]) => ({ at: a, end: b })), ...(s.freeze || []).map((f, k) => ({ ...f, k }))]
      .sort((x, y) => x.at - y.at);
    const pieces = [];
    let p = 0;
    for (const e of events) {
      if (e.at > p) pieces.push({ from: p, to: e.at });
      if (e.end != null) p = e.end;
      else pieces.push({ still: e.at, dur: e.dur, k: e.k }), (p = e.at);
    }
    if (dur > p) pieces.push({ from: p, to: dur });
    return pieces;
  }

  // The clip's picture u s into its scene: { at: s from t − pre, playing } (frozen: also
  // `freeze`, the freeze's index, and `since`, s into it; the end hold freezes on the last frame).
  function clipFrameAt(s, u) {
    if (s.still) return { at: s.pre, playing: false };
    let acc = 0, last = 0;
    for (const q of clipPieces(s)) {
      const len = q.still == null ? q.to - q.from : q.dur;
      if (u < acc + len) {
        return q.still == null ? { at: q.from + (u - acc), playing: true }
          : { at: Math.max(q.still - 1 / FPS, 0), playing: false, freeze: q.k, since: u - acc };
      }
      acc += len;
      last = q.still == null ? q.to : q.still;
    }
    return { at: Math.max(last - 1 / FPS, 0), playing: false };
  }

  // ------- drawing (2D canvas; also run in headless Chrome by the renderer)

  // `img`'s size: a video, an image or a canvas.
  const sizeOf = (img) => [img.videoWidth || img.naturalWidth || img.width, img.videoHeight || img.naturalHeight || img.height];

  // The arrow on a clip freeze, in the 4:5 crop's px (output px − CLIP_TOP), grown to fraction p:
  // series yellow (or `color`) with a dark outline, so it reads on any footage.
  function drawArrow(g, from, to, p, color = YELLOW) {
    const [x0, y0] = [from[0], from[1] - CLIP_TOP], [x1, y1] = [to[0], to[1] - CLIP_TOP];
    const len = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / len, uy = (y1 - y0) / len, d = len * p;
    if (d < 1) return;
    const ex = x0 + ux * d, ey = y0 + uy * d, h = Math.min(54, d);
    const nx = ex - ux * h * 0.8, ny = ey - uy * h * 0.8;
    const shaft = () => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(nx, ny); };
    const tip = () => {
      g.beginPath(); g.moveTo(ex, ey);
      g.lineTo(ex - ux * h - uy * h * 0.6, ey - uy * h + ux * h * 0.6);
      g.lineTo(ex - ux * h + uy * h * 0.6, ey - uy * h - ux * h * 0.6);
      g.closePath();
    };
    g.save();
    g.lineCap = 'round'; g.lineJoin = 'round';
    shaft(); g.lineWidth = 30; g.strokeStyle = DARK; g.stroke();
    tip(); g.lineWidth = 12; g.stroke();
    shaft(); g.lineWidth = 18; g.strokeStyle = color; g.stroke();
    tip(); g.fillStyle = color; g.fill();
    g.restore();
  }

  // Insets: pieces of the VOD frame the 4:5 crop drops (the health bar, the loadout) put back
  // over it, each over a dark plate; `inset` is one or a list of { crop: [x, y, w, h] VOD px,
  // at: [x, y] output px, scale, show? ([from, to?] s into the clip: only then) }. In the crop's px.
  // `slot: "left" | "right"` in place of at/scale puts it in one of the two standard boxes along
  // the band's bottom (009 on): the same size, touching in the middle, 40 px in from the edges
  // TikTok clips; the crop is scaled to fit its box (crops of the box's shape, 3.56:1, fill it).
  const INSET_SLOT = { left: 40, right: W / 2, top: CLIP_TOP + CH - 11 - 152, w: W / 2 - 40, h: 152 };
  function insetBox({ crop: [, , cw, chh], at, scale = 1, slot }) {
    if (!slot) {
      const iw = Math.round((cw * scale) / 2) * 2, ih = Math.round((chh * scale) / 2) * 2;
      return { x: at[0], y: at[1], w: iw, h: ih, plate: [at[0] - 8, at[1] - 8, iw + 16, ih + 16] };
    }
    const px = INSET_SLOT[slot], py = INSET_SLOT.top, k = Math.min((INSET_SLOT.w - 16) / cw, (INSET_SLOT.h - 16) / chh);
    const iw = Math.round((cw * k) / 2) * 2, ih = Math.round((chh * k) / 2) * 2;
    return { x: px + Math.round((INSET_SLOT.w - iw) / 2), y: py + Math.round((INSET_SLOT.h - ih) / 2), w: iw, h: ih, plate: [px, py, INSET_SLOT.w, INSET_SLOT.h] };
  }
  // Where a card's people go: the band, or the part above the captions when they sit inside it.
  function peopleBox(spec) {
    const cap = layout(spec).caption, bottom = BAND.top + BAND.h;
    return cap.top > BAND.top && cap.top < bottom ? { top: BAND.top, h: cap.top - BAND.top } : { top: BAND.top, h: BAND.h };
  }

  // How much a card's people stack (220 px logos, 70 px apart) shrinks to fit peopleBox, 20 px clear each end.
  function peopleScale(spec, n) {
    return Math.min(1, (peopleBox(spec).h - 40) / (n * 220 + (n - 1) * 70));
  }

  function drawInsets(g, img, inset, t = 0) {
    for (const n of [inset || []].flat()) {
      if (n.show && (t < n.show[0] || (n.show[1] != null && t > n.show[1]))) continue;
      const { x, y, w, h, plate: [px, py, pw, ph] } = insetBox(n), [cx, cy, cw, chh] = n.crop;
      g.fillStyle = 'rgba(0,0,0,0.55)';
      g.fillRect(px, py - CLIP_TOP, pw, ph);
      g.drawImage(img, cx, cy, cw, chh, x, y - CLIP_TOP, w, h);
    }
  }

  // A clip's frame in its 4:5 crop (W × CH, from (0, 0)): the VOD frame `img`, cropped (the
  // centre, or s.crop) to fill it, with its insets. For a still with `pop`, `rings`, `arrows` or
  // `shapes`, t s into it: the pieces growing from their corners to the middle over a dimmed
  // picture, pink highlight boxes, and yellow (or coloured) rings, arrows and shapes drawn in.
  function drawStill(g, img, s, t) {
    const [iw, ih] = sizeOf(img);
    const [sx, sy, sw, sh] = s.crop || [(iw - (ih * 4) / 5) / 2, 0, (ih * 4) / 5, ih];
    g.drawImage(img, sx, sy, sw, sh, 0, 0, W, CH);
    drawInsets(g, img, s.inset, t);
    const pops = (s.pop || []).map((p) => {
      const move = p.move ?? 0.5, [a, b] = p.show;
      const k = ease((t - a) / move) * (b == null ? 1 : 1 - ease((t - (b - move)) / move));
      return { ...p, k };
    });
    const dim = Math.max(0, ...pops.map((p) => p.k));
    if (dim) { g.fillStyle = 'rgba(0,0,0,' + 0.6 * dim + ')'; g.fillRect(0, 0, W, CH); }
    // The growing piece goes on top.
    for (const p of pops.sort((x, y) => x.k - y.k)) {
      const [cx, cy, cw, chh] = p.crop;
      const x = p.from[0] + (p.to[0] - p.from[0]) * p.k, y = p.from[1] + (p.to[1] - p.from[1]) * p.k - CLIP_TOP;
      const w = p.from[2] + (p.to[2] - p.from[2]) * p.k, h = (w * chh) / cw, f = w / cw;
      g.fillStyle = 'rgba(17,19,23,0.75)';
      g.fillRect(x - 8, y - 8, w + 16, h + 16);
      g.drawImage(img, cx, cy, cw, chh, x, y, w, h);
      if (p.highlight && p.k > 0.6) {
        const [hx, hy, hw, hh] = p.highlight;
        g.globalAlpha = (p.k - 0.6) / 0.4;
        g.lineWidth = 6; g.strokeStyle = '#ff2d9b';
        g.strokeRect(x + hx * f, y + hy * f, hw * f, hh * f);
        g.globalAlpha = 1;
      }
    }
    for (const r of s.rings || []) {
      const p = ease((t - r.at) / ARROW_DRAW);
      if (p <= 0) continue;
      const ring = () => { g.beginPath(); g.ellipse(r.c[0], r.c[1] - CLIP_TOP, r.rx, r.ry, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p); };
      g.lineCap = 'round';
      ring(); g.lineWidth = 16; g.strokeStyle = DARK; g.stroke();
      ring(); g.lineWidth = 8; g.strokeStyle = r.color || YELLOW; g.stroke();
    }
    // Boxes and polygons traced round from their first point, like the rings.
    for (const sh of s.shapes || []) {
      const p = ease((t - sh.at) / ARROW_DRAW);
      if (p <= 0) continue;
      const loop = [...sh.pts, sh.pts[0]].map(([x, y]) => [x, y - CLIP_TOP]);
      const lens = loop.slice(1).map((q, k) => Math.hypot(q[0] - loop[k][0], q[1] - loop[k][1]));
      const total = lens.reduce((a, b) => a + b, 0);
      const trace = () => {
        let left = total * p;
        g.beginPath(); g.moveTo(...loop[0]);
        for (let k = 0; k < lens.length && left > 0; k++) {
          const f = Math.min(1, left / (lens[k] || 1)), [x0, y0] = loop[k], [x1, y1] = loop[k + 1];
          g.lineTo(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f);
          left -= lens[k];
        }
        if (p >= 1) g.closePath();
      };
      g.lineCap = 'round'; g.lineJoin = 'round';
      trace(); g.lineWidth = 16; g.strokeStyle = DARK; g.stroke();
      trace(); g.lineWidth = 8; g.strokeStyle = sh.color || YELLOW; g.stroke();
    }
    // Arrows as on a freeze, growing from `from` to `to`.
    for (const a of s.arrows || []) {
      const p = ease((t - a.at) / ARROW_DRAW);
      if (p > 0) drawArrow(g, a.from, a.to, p, a.color);
    }
  }

  const capFont = (size) => `italic 800 ${size}px "Avenir Next Condensed"`;

  // One caption (W × caption.h, from (0, 0)): the chunk centred on the strip's bottom in the
  // series' condensed heavy italic with a dark outline, the word being said in yellow, shrunk
  // to fit if it's too wide. The font must be loaded. Returns the size it used.
  function drawCaption(g, words, hot, caption) {
    let size = caption.size;
    const up = words.map((w) => w.toUpperCase());
    const width = () => { g.font = capFont(size); return g.measureText(up.join(' ')).width; };
    while (width() > caption.width && size > 36) size -= 2;
    g.save();
    g.font = capFont(size);
    g.textBaseline = 'alphabetic';
    g.lineJoin = 'round';
    const space = g.measureText(' ').width;
    let x = (W - width()) / 2;
    up.forEach((w, i) => {
      g.lineWidth = 8;
      g.strokeStyle = 'rgba(0,0,0,0.85)';
      g.strokeText(w, x, caption.h - 6);
      g.fillStyle = i === hot ? YELLOW : '#ffffff';
      g.fillText(w, x, caption.h - 6);
      x += g.measureText(w).width + space;
    });
    g.restore();
    return size;
  }

  // A numbered list item of a clip's `bullets` (900 × 100, from (0, 0)): a yellow number disc
  // and the text in the series' condensed heavy italic with a dark outline. The font must be loaded.
  function drawBullet(g, n, text) {
    g.save();
    g.beginPath(); g.arc(50, 50, 40, 0, Math.PI * 2);
    g.fillStyle = YELLOW; g.fill(); g.lineWidth = 6; g.strokeStyle = DARK; g.stroke();
    g.font = capFont(58); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = BG; g.fillText(String(n), 48, 53);
    let px = 62;
    g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    const up = text.toUpperCase();
    while ((g.font = capFont(px), g.measureText(up).width) > 900 - 112 && px > 36) px -= 2;
    g.lineWidth = 9; g.strokeStyle = 'rgba(0,0,0,0.85)'; g.strokeText(up, 108, 72);
    g.fillStyle = '#ffffff'; g.fillText(up, 108, 72);
    g.restore();
  }

  // ------- a Short idea's drawings as spec entries (tools/shorts/idea-marks.mjs, and the
  // preview of an idea that has no spec yet)

  const STEP = 0.8; // s between the shapes of a drawing, in its order
  const r1 = (n) => Math.round(n * 10) / 10;
  const r0 = (n) => Math.round(n);
  const boxPts = (m) => [m.a, [m.b[0], m.a[1]], m.b, [m.a[0], m.b[1]]];

  // A screenshot's drawing (the app's it.marks, in the frame's px) for its still clip scene:
  // { crop?, rings, arrows, shapes?, outside? } in output px (the 4:5 crop at the band: the
  // centre, or `crop` [x, y, w, h] VOD px when the user moved or zoomed it), each shape's `at`
  // its place in the drawing order × STEP s; `outside` counts shapes the crop cuts off.
  function shotMarks(it) {
    const [w, h] = it.size || [1920, 1080];
    // As the app's shotCrop: [x, y, w] (or an older cropX, full height), kept in the frame.
    const full = (h * 4) / 5, [cx, cy, cw0] = it.crop || [it.cropX ?? (w - full) / 2, 0, full];
    const cw = Math.min(Math.max(cw0, full / 4), full), ch = (cw * 5) / 4;
    const sx = Math.min(Math.max(cx, 0), w - cw), sy = Math.min(Math.max(cy, 0), h - ch), k = W / cw;
    const pt = ([x, y]) => [r0((x - sx) * k), r0(CLIP_TOP + (y - sy) * k)];
    const color = (m) => (m.color && m.color !== YELLOW ? { color: m.color } : {});
    const rings = [], arrows = [], shapes = [];
    let outside = 0;
    (it.marks || []).forEach((m, n) => {
      const at = r1(n * STEP);
      // A box as its four corners; a polygon shape as its points (both closed).
      const pts = m.type === 'box' ? boxPts(m) : m.pts;
      const ends = m.type === 'ring' ? [[m.c[0] - m.rx, m.c[1] - m.ry], [m.c[0] + m.rx, m.c[1] + m.ry]] : m.type === 'arrow' ? [m.from, m.to] : pts;
      const xs = ends.map((p) => p[0]), ys = ends.map((p) => p[1]);
      if (Math.min(...xs) < sx || Math.max(...xs) > sx + cw || Math.min(...ys) < sy || Math.max(...ys) > sy + ch) outside++;
      if (m.type === 'ring') rings.push({ at, c: pt(m.c), rx: r0(m.rx * k), ry: r0(m.ry * k), ...color(m) });
      else if (m.type === 'arrow') arrows.push({ at, from: pt(m.from), to: pt(m.to), ...color(m) });
      else shapes.push({ at, pts: pts.map(pt), ...color(m) });
    });
    return { ...((it.crop || it.cropX != null) && { crop: [r0(sx), r0(sy), r0(cw), r0(ch)] }), rings, arrows, ...(shapes.length && { shapes }), ...(outside && { outside }) };
  }

  // A map drawing (frame px) for a map scene: { arrows (for spec.arrows, named `<name>-<n>`),
  // scene (the scene's arrows / rings / cones / shapes, draw windows one after another, STEP s
  // each, colours from the drawing), bounds (the frame px box around the drawing) }.
  function mapMarks(it, name) {
    const arrows = {}, scene = { arrows: [], rings: [], cones: [], shapes: [] };
    const marks = it.marks || [];
    marks.forEach((m, n) => {
      const draw = [r1(n * STEP), r1(n * STEP + STEP * 0.75)];
      if (m.type === 'arrow' || m.type === 'route') {
        const id = `${name}-${n + 1}`;
        arrows[id] = m.type === 'route' ? { path: m.pts } : { from: m.from, to: m.to };
        scene.arrows.push({ id, draw, ...(m.color !== ENEMY && { color: m.color }) });
      } else if (m.type === 'box' || m.type === 'poly') {
        scene.shapes.push({ pts: m.type === 'box' ? boxPts(m) : m.pts, ...(m.color !== YELLOW && { color: m.color }), draw });
      } else if (m.type === 'cone') {
        scene.cones.push({ c: m.c, to: m.to, ...(m.color !== VIEW && { color: m.color }), draw });
      } else {
        scene.rings.push({ c: m.c, rx: m.rx, ry: m.ry, ...(m.color !== YELLOW && { color: m.color }), draw });
      }
    });
    for (const k of ['cones', 'shapes']) if (!scene[k].length) delete scene[k];
    const coneR = (m) => Math.hypot(m.to[0] - m.c[0], m.to[1] - m.c[1]);
    const ptsBox = (pts) => [Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1]))];
    const b = marks.length ? marks.map((m) => (m.type === 'ring' ? [m.c[0] - m.rx, m.c[1] - m.ry, m.c[0] + m.rx, m.c[1] + m.ry]
      : m.type === 'box' ? ptsBox([m.a, m.b])
      : m.type === 'poly' || m.type === 'route' ? ptsBox(m.pts)
      : m.type === 'cone' ? [m.c[0] - coneR(m), m.c[1] - coneR(m), m.c[0] + coneR(m), m.c[1] + coneR(m)]
      : ptsBox([m.from, m.to])))
      .reduce((a, c) => [Math.min(a[0], c[0]), Math.min(a[1], c[1]), Math.max(a[2], c[2]), Math.max(a[3], c[3])]) : null;
    return { arrows, scene, bounds: b && { x0: b[0], x1: b[2], y0: b[1], y1: b[3] } };
  }

  Object.assign(exports, {
    FPS, W, H, BAND, CH, CLIP_TOP, MAP, MAP_TOP, BG, MUSIC_GAP, MUSIC_RAMP, MUSIC_XFADE, ARROW_DRAW, STEP, CARD_DIM, CARD_BLUR,
    ease, lerp, layout, clipExtra, voiceTimeline, sceneTimes, captionCues, voiceSpans, musicVolumeAt,
    mapView, mapOpts, mapMoving, drawn, clipPieces, clipFrameAt,
    sizeOf, drawArrow, insetBox, peopleBox, peopleScale, drawInsets, drawStill, drawCaption, drawBullet, capFont, shotMarks, mapMarks,
  });
})(typeof module === 'object' && module.exports ? module.exports : (window.ShortTimeline = {}));
