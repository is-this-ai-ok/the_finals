#!/usr/bin/env node
// The circles and arrows drawn on a Short idea's screenshots and maps (the Shorts tab's
// drawings, app/data/map-data.json `shorts[].items[].marks`), as make-short spec entries:
//   node tools/shorts/idea-marks.mjs <idea id or part of its title>
// Prints JSON, one entry per item with a drawing, in the idea's order:
//   screenshot → { item, kind: 'shot', file, vodT, text, rings, arrows, outside }: for its
//     still clip scene (its t = vodT, VOD seconds, − the match's Start), in output px (the
//     centre 4:5 crop at the band), each shape's `at` its place in the drawing order × STEP s
//     (retime them to the voice); `outside` counts shapes the 4:5 crop cuts off.
//   map → { item, kind: 'map', text, arrows, scene, bounds }: `arrows` for spec.arrows
//     ({ from, to } frame px, named <item>-<n>), `scene` the map scene's arrows / rings (draw
//     windows one after another, STEP s each, colours from the drawing), `bounds` the frame px
//     box around the drawing (for a spec view).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const STEP = 0.8;
const W = 1080, BAND = { top: 352, h: 1352 }; // as in make-short.mjs
const CH = (W * 5) / 4, TOP = BAND.top + (BAND.h - CH) / 2;
const ENEMY = '#ff6b81', YELLOW = '#f5c518';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'app/data/map-data.json'), 'utf8'));
const q = process.argv.slice(2).join(' ').trim().toLowerCase();
if (!q) {
  console.error('usage: idea-marks.mjs <idea id or part of its title>');
  process.exit(1);
}
const ideas = (data.shorts || []).filter((s) => s.id === q || s.title.toLowerCase().includes(q));
if (ideas.length !== 1) {
  console.error(ideas.length ? `${ideas.length} ideas match: ${ideas.map((s) => `${s.id} "${s.title}"`).join(', ')}` : `no Short idea matches "${q}"`);
  process.exit(1);
}
const idea = ideas[0];
const r1 = (n) => Math.round(n * 10) / 10;
const r0 = (n) => Math.round(n);

const out = [];
idea.items.forEach((it, i) => {
  if (!it.marks?.length) return;
  const item = i + 1;
  if (it.kind === 'shot') {
    // Screenshot px → output px: the centre 4:5 crop, scaled to the band's width.
    const [w, h] = it.size || [1920, 1080];
    const sx = (w - (h * 4) / 5) / 2, k = W / ((h * 4) / 5);
    const pt = ([x, y]) => [r0((x - sx) * k), r0(TOP + y * k)];
    const color = (m) => (m.color && m.color !== YELLOW ? { color: m.color } : {});
    const rings = [], arrows = [];
    let outside = 0;
    it.marks.forEach((m, n) => {
      const at = r1(n * STEP);
      const xs = m.type === 'ring' ? [m.c[0] - m.rx, m.c[0] + m.rx] : [m.from[0], m.to[0]];
      if (Math.min(...xs) < sx || Math.max(...xs) > w - sx) outside++;
      if (m.type === 'ring') rings.push({ at, c: pt(m.c), rx: r0(m.rx * k), ry: r0(m.ry * k), ...color(m) });
      else arrows.push({ at, from: pt(m.from), to: pt(m.to), ...color(m) });
    });
    out.push({ item, kind: 'shot', file: it.file, vodT: it.t, text: it.text, rings, arrows, ...(outside && { outside }) });
  } else if (it.kind === 'map') {
    const arrows = {}, scene = { arrows: [], rings: [] };
    it.marks.forEach((m, n) => {
      const draw = [r1(n * STEP), r1(n * STEP + STEP * 0.75)];
      if (m.type === 'arrow') {
        const id = `${item}-${n + 1}`;
        arrows[id] = { from: m.from, to: m.to };
        scene.arrows.push({ id, draw, ...(m.color !== ENEMY && { color: m.color }) });
      } else {
        scene.rings.push({ c: m.c, rx: m.rx, ry: m.ry, ...(m.color !== YELLOW && { color: m.color }), draw });
      }
    });
    const b = it.marks.map((m) => (m.type === 'ring' ? [m.c[0] - m.rx, m.c[1] - m.ry, m.c[0] + m.rx, m.c[1] + m.ry]
      : [Math.min(m.from[0], m.to[0]), Math.min(m.from[1], m.to[1]), Math.max(m.from[0], m.to[0]), Math.max(m.from[1], m.to[1])]))
      .reduce((a, c) => [Math.min(a[0], c[0]), Math.min(a[1], c[1]), Math.max(a[2], c[2]), Math.max(a[3], c[3])]);
    out.push({ item, kind: 'map', text: it.text, arrows, scene, bounds: { x0: b[0], x1: b[2], y0: b[1], y1: b[3] } });
  }
});
console.log(JSON.stringify({ idea: idea.id, title: idea.title, map: idea.map, drawings: out }, null, 2));
