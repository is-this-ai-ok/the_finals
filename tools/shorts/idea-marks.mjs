#!/usr/bin/env node
// The circles, arrows, boxes and shapes drawn on a Short idea's screenshots and maps (the Shorts tab's
// drawings, app/data/map-data.json `shorts[].items[].marks`), as make-short spec entries:
//   node tools/shorts/idea-marks.mjs <idea id or part of its title>
// Prints JSON, one entry per item with a drawing, in the idea's order (`item` its number, `id` its id,
// for the scene's `items`):
//   screenshot → { item, id, kind: 'shot', file, vodT, text, crop, rings, arrows, shapes, outside }: for its
//     still clip scene (its t = vodT, VOD seconds, − the match's Start), in output px (the
//     4:5 crop at the band: the centre, or `crop` [x, y, w, h] VOD px when the user moved or
//     zoomed it), each shape's `at` its place in the drawing order × STEP s
//     (retime them to the voice); `outside` counts shapes the 4:5 crop cuts off.
//   map → { item, id, kind: 'map', text, arrows, scene, bounds }: `arrows` for spec.arrows
//     ({ from, to }, or { path } for a route with corners, frame px, named <item>-<n>), `scene` the map scene's arrows / rings (draw
//     windows one after another, STEP s each, colours from the drawing; `cones` the
//     player views, `shapes` the boxes and polygons), `bounds` the frame px
//     box around the drawing (for a spec view).
// The conversion is app/public/short-timeline.js's shotMarks / mapMarks (the app's preview uses it too).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const { shotMarks, mapMarks } = createRequire(import.meta.url)(path.join(ROOT, 'app/public/short-timeline.js'));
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

const out = [];
idea.items.forEach((it, i) => {
  if (!it.marks?.length || it.skip) return; // a skipped item isn't in the Short
  const item = i + 1;
  if (it.kind === 'shot') out.push({ item, id: it.id, kind: 'shot', file: it.file, vodT: it.t, text: it.text, ...shotMarks(it) });
  else if (it.kind === 'map') out.push({ item, id: it.id, kind: 'map', text: it.text, ...mapMarks(it, String(item)) });
});
console.log(JSON.stringify({ idea: idea.id, title: idea.title, map: idea.map, drawings: out }, null, 2));
