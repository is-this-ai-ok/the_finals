#!/usr/bin/env node
// Writes the narration skeleton script.md for a Short from its draft spec (before
// a voiceover): one "## N." section per scene with its time in the Short, length,
// a word budget, what's on screen and an empty **Say:** line for the creator.
//   node tools/shorts/script-skeleton.mjs shorts/<NNN_...> [--force]
// Scenes need their draft lengths (`dur`, or a clip's `pre` + `post`). Clip times
// are shown as times in the source YouTube video, the clock the creator uses.
// Won't overwrite an existing script.md without --force (it holds the creator's lines).
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const WPS = 2.5; // relaxed narration pace, words per second
const ST = createRequire(import.meta.url)('../../app/public/short-timeline.js');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const [dirArg, ...flags] = process.argv.slice(2);
if (!dirArg) {
  console.error('usage: script-skeleton.mjs shorts/<NNN_...> [--force]');
  process.exit(1);
}
const dir = path.resolve(dirArg);
const name = path.basename(dir);
const spec = JSON.parse(fs.readFileSync(path.join(dir, `${name}.json`), 'utf8'));
const out = path.join(dir, 'script.md');
if (fs.existsSync(out) && !flags.includes('--force')) throw new Error(`${path.relative(ROOT, out)} exists (--force to replace)`);

const vods = JSON.parse(fs.readFileSync(path.join(ROOT, 'app/data/map-data.json'), 'utf8')).vods;
// A clip's own `vod`/`match` override the spec's.
const clipVod = (s) => {
  const vod = vods[s.vod || spec.vod];
  const starts = vod.timestamps.filter((t) => /^start$/i.test(t.text.trim())).map((t) => t.t).sort((a, b) => a - b);
  return { vod, matchStart: starts[(s.match || spec.match || 1) - 1] ?? 0 };
};
const clock = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(s % 1 ? 1 : 0).padStart(s % 1 ? 4 : 2, '0')}`;
const vodClock = (t, matchStart) => {
  const s = Math.round(t + matchStart), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
};
const credit = (s) => spec.headers?.[s.header || (s.type === 'clip' ? 'clip' : 'map')]?.text;

let at = 0;
const parts = spec.scenes.map((s, i) => {
  const dur = s.type === 'clip' ? s.pre + s.post + ST.clipExtra(s) : s.dur; // with its freezes, cuts and hold
  if (!(dur > 0)) throw new Error(`scene ${i + 1} has no draft length`);
  const from = at;
  at += dur;
  let what;
  if (s.type === 'clip') {
    const { vod, matchStart } = clipVod(s);
    what = s.still
      ? `${vod.author || 'The creator'}'s VOD, still at ${vodClock(s.t, matchStart)}.`
      : `${vod.author || 'The creator'}'s VOD, ${vodClock(s.t - s.pre, matchStart)}–${vodClock(s.t + s.post, matchStart)}.`;
  }
  else if (s.type === 'zoom') what = `Zooms from the ${s.from} view to the ${s.to} view.`;
  else if (s.type === 'card') what = `Card: ${(s.people || []).map((p) => p.text).join(' and ')}.`;
  else {
    const arrows = (s.arrows || []).map((a) => `${a.id}${a.hot ? ' highlighted' : a.dim ? ' dimmed' : a.draw ? ' draws in' : ''}`);
    what = `Map, ${s.view} view.${arrows.length ? ` Arrows: ${arrows.join(', ')}.` : ''}`;
  }
  const heading = s.title || { clip: 'Clip', zoom: 'Zoom', map: 'Map', card: 'Card' }[s.type];
  return `## ${i + 1}. ${heading} · ${clock(from)}–${clock(at)} (${+dur.toFixed(1)} s, ~${Math.round(dur * WPS)} words)\n` +
    `${what}${credit(s) ? ` Header: ${credit(s)}.` : ''}\n\n**Say:**\n`;
});

fs.writeFileSync(out, `# ${name.replace(/^\d+_/, '').replace(/_/g, ' · ').replace(/-/g, ' ')}\n\n` +
  `Draft Short: ${clock(at)}. Times are where each scene sits; about ${WPS} words fit per second at a relaxed pace.\n` +
  `Write one line after each **Say:**. A section numbered past the last scene (e.g. an outro) plays over the last scene.\n\n` +
  parts.join('\n'));
console.log(`wrote ${path.relative(ROOT, out)} (${spec.scenes.length} scenes, ${clock(at)})`);
