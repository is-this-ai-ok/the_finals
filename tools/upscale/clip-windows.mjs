#!/usr/bin/env node
// Each clip scene of a Short spec as the stretch of source video it plays (after the voice
// timeline sets its length, as make-short.mjs does), from the clip's first frame (so a cut read
// the renderer's way, -ss then fps=30, holds the very frames it would show), scored for compression damage on its
// 4:5 crop with ffmpeg's blockdetect / blurdetect (sampled at 10 fps).
//   node tools/upscale/clip-windows.mjs shorts/<NNN_...>/<NNN_...>.json [--score]   → JSON on stdout
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);
const ST = require(path.join(ROOT, 'app/public/short-timeline.js'));
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'app/data/map-data.json'), 'utf8'));
const PAD = 0.5; // s of context after the clip (the restorers look at neighbouring frames)

// make-short.mjs's sourceVideo: the file and the file second of the match's Start.
function sourceVideo(key, match) {
  const vod = data.vods[key];
  const starts = vod.timestamps.filter((t) => /^start$/i.test(t.text.trim())).map((t) => t.t).sort((a, b) => a - b);
  const matchStart = starts[match - 1] ?? 0;
  if (vod.source !== 'youtube') return { file: path.join('vod_review', key), offset: matchStart };
  const id = new URL(vod.youtube).searchParams.get('v') || vod.youtube.split('/').pop();
  const dir = 'vod_review/youtube/source';
  const f = fs.readdirSync(path.join(ROOT, dir)).find((n) => n.startsWith(`${id}_${matchStart}-`));
  if (f) return { file: path.join(dir, f), offset: 0 };
  return { file: path.join('vod_review', vod.local), offset: matchStart };
}

function score(file, a, len, crop) {
  const f = `fps=10,crop=${crop ? `${crop[2]}:${crop[3]}:${crop[0]}:${crop[1]}` : 'ih*4/5:ih'},blockdetect=period_min=8:period_max=8,blurdetect,metadata=print:file=-`;
  const out = execFileSync('ffmpeg', ['-v', 'error', '-ss', String(a), '-t', String(len), '-i', path.join(ROOT, file), '-vf', f, '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 1 << 28 });
  const avg = (k) => {
    const v = [...out.matchAll(new RegExp(`lavfi\\.${k}=([0-9.]+)`, 'g'))].map((m) => Number(m[1]));
    return v.length ? +(v.reduce((x, y) => x + y, 0) / v.length).toFixed(2) : null;
  };
  return { block: avg('block'), blur: avg('blur') };
}

const spec = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
if (spec.voiceover) ST.voiceTimeline(spec);
const rows = [];
spec.scenes.forEach((s, i) => {
  if (s.type !== 'clip') return;
  const { file, offset } = sourceVideo(s.vod || spec.vod, s.match || spec.match || 1);
  const len = s.still ? 0.1 : s.pre + s.post + ST.clipExtra(s);
  const a = offset + s.t - (s.still ? 0 : s.pre);
  const row = { scene: i + 1, header: s.header, still: !!s.still, file, from: +a.toFixed(3), len: +(len + PAD).toFixed(3), clipStart: +a.toFixed(3), crop: s.crop };
  if (process.argv.includes('--score')) Object.assign(row, score(file, a, Math.max(len, 0.5), s.crop));
  rows.push(row);
});
console.log(JSON.stringify(rows, null, 1));
