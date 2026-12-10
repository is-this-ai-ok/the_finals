#!/usr/bin/env node
// Finds where each scene's narration is in a Short's voiceover and sets the
// scenes' `vo` ranges in its spec, so make-short.mjs cuts the pauses between scenes.
//   node tools/shorts/voice-cuts.mjs shorts/<NNN_...>            print the ranges it would set
//   node tools/shorts/voice-cuts.mjs shorts/<NNN_...> --write    also write them into <NNN_...>.json
// The folder holds <name>.json (the spec), script.md (one "**Say:** ..." line under
// each "## N. ..." heading) and voiceover.wav, recorded from the script in order.
// Section N narrates spec scene N; sections past the last scene (an outro without
// its own picture) run on under the last scene. A "**Say:** (silent)" scene has no
// narration: it gets `vo: []` and plays its clip in full under the music.
//
// Word times come from transcribe.swift (cached in words.raw.txt); pauses from
// ffmpeg silencedetect at SILENCE_DB. A scene starts and ends in the pause around
// its line, trimmed to PAD_IN / PAD_OUT of the speech; lines read without a pause
// meet at the word boundary. The recording's start and end are trimmed the same way
// (breaths and room noise go). Also writes words.json (the captions) if it doesn't
// exist yet, and lists words that aren't in the script: likely misrecognitions to
// fix there (e.g. "bond" for "spawn"; digits for numbers).
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SILENCE_DB = -30, SILENCE_MIN = 0.25; // pauses quieter than this, at least this long
const PAD_IN = 0.05, PAD_OUT = 0.05;        // speech kept before/after a pause
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');

const [dirArg, ...flags] = process.argv.slice(2);
if (!dirArg) {
  console.error('usage: voice-cuts.mjs shorts/<NNN_...> [--write]');
  process.exit(1);
}
const dir = path.resolve(dirArg);
const name = path.basename(dir);
const specFile = path.join(dir, `${name}.json`);
const spec = JSON.parse(fs.readFileSync(specFile, 'utf8'));
const wav = path.join(dir, 'voiceover.wav');
if (!fs.existsSync(wav)) throw new Error(`no ${path.relative(ROOT, wav)}`);

// ---- inputs ----
const silent = new Set();
const sections = [...fs.readFileSync(path.join(dir, 'script.md'), 'utf8')
  .matchAll(/^## (\d+)\..*\n(?:(?!## )[\s\S])*?\*\*Say:\*\*\s*(.+)$/gm)].map((m) => ({ n: +m[1], say: m[2].trim() }))
  .filter((sec) => !/^\(silent\)$/i.test(sec.say) || !silent.add(sec.n));
if (!sections.length) throw new Error('no "## N." sections with a **Say:** line in script.md');

const rawFile = path.join(dir, 'words.raw.txt');
if (!fs.existsSync(rawFile) || fs.statSync(rawFile).mtimeMs < fs.statSync(wav).mtimeMs) {
  console.error('transcribing voiceover.wav...');
  fs.writeFileSync(rawFile, transcribe());
}
const words = fs.readFileSync(rawFile, 'utf8').trim().split('\n').map((l) => {
  const [t, d, ...w] = l.trim().split(/\s+/);
  return { t: +t, d: +d, w: w.join(' ') };
});
const silences = detectSilences();
// The recogniser starts a word after a pause too early, inside the pause (its duration
// spans it): such a word starts when the speech resumes, so its caption lands right.
for (const x of words) {
  const p = silences.find(([s, e]) => s > x.t - 0.05 && s < x.t + x.d && e < x.t + x.d && e > x.t);
  if (p) {
    console.log(`"${x.w}" starts after the pause: ${x.t.toFixed(2)} → ${(p[1] - PAD_IN).toFixed(2)}`);
    x.t = Math.round((p[1] - PAD_IN) * 100) / 100;
  }
}

// ---- align each section's first words to the transcript ----
const NUM = { 1: 'one', '1st': 'first', 2: 'two', '2nd': 'second', 3: 'three', '3rd': 'third', 4: 'four', 5: 'five' };
const norm = (w) => {
  const x = w.toLowerCase().replace(/[^a-z0-9']/g, '');
  return NUM[x] || x;
};
const lev = (a, b) => {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  }
  return d[a.length][b.length];
};
const sim = (a, b) => (a === b ? 1 : a && b && (lev(a, b) <= 1 || (a.length > 3 && b.startsWith(a.slice(0, 4)))) ? 0.7 : 0);
const tr = words.map((x) => norm(x.w));
const starts = [0];
for (let k = 1; k < sections.length; k++) {
  const prevLen = sections[k - 1].say.split(/\s+/).length;
  const head = sections[k].say.split(/\s+/).slice(0, 3).map(norm);
  const from = starts[k - 1] + 1, expect = starts[k - 1] + prevLen;
  let best = null;
  for (let i = from; i < Math.min(tr.length, starts[k - 1] + Math.ceil(prevLen * 1.8) + 4); i++) {
    const score = head.reduce((n, w, j) => n + sim(tr[i + j], w), 0) - Math.abs(i - expect) * 0.02;
    if (!best || score > best.score) best = { i, score };
  }
  if (!best || best.score < 0.9) throw new Error(`can't find section ${sections[k].n} ("${sections[k].say.slice(0, 40)}…") in the recording`);
  // A contraction read as two words ("Here's" said "Here is") matches one word late.
  if (best.i - 1 > starts[k - 1] && sim(tr[best.i - 1], head[0]) > 0 && !sim(tr[best.i], head[0])) best.i--;
  starts.push(best.i);
}

// ---- section time ranges, cut in the pauses between them ----
const r2 = (x) => Math.round(x * 100) / 100;
const pauseBetween = (i) => silences.find(([s, e]) => e > words[i - 1].t && s < words[i].t + 0.35);
const ranges = sections.map(() => ({}));
const lead = silences.find(([s]) => s < Math.min(1, words[0].t + words[0].d));
ranges[0].a = lead ? lead[1] - PAD_IN : 0;
for (let k = 1; k < sections.length; k++) {
  const p = pauseBetween(starts[k]);
  if (p) {
    ranges[k - 1].b = p[0] + PAD_OUT;
    ranges[k].a = p[1] - PAD_IN;
  } else {
    ranges[k - 1].b = ranges[k].a = words[starts[k]].t - 0.03;
  }
}
const last = words.at(-1);
const tail = silences.find(([s]) => s > last.t);
ranges.at(-1).b = tail ? tail[0] + PAD_OUT : last.t + last.d;

// ---- group into scenes ----
const scenes = spec.scenes.map(() => []);
sections.forEach((sec, k) => {
  const i = Math.min(sec.n, spec.scenes.length) - 1;
  const r = [r2(ranges[k].a), r2(ranges[k].b)];
  const prev = scenes[i].at(-1);
  if (prev && Math.abs(prev[1] - r[0]) < 1e-6) prev[1] = r[1]; // read straight on: one range
  else scenes[i].push(r);
});
if (scenes.some((s, i) => !s.length && !silent.has(i + 1))) throw new Error('some scenes have no section in script.md');

const clip = (k) => words.slice(starts[k], starts[k + 1] ?? words.length).map((x) => x.w).join(' ');
sections.forEach((sec, k) => {
  const r = ranges[k];
  console.log(`section ${String(sec.n).padStart(2)} → scene ${Math.min(sec.n, spec.scenes.length)}: ` +
    `${r2(r.a).toFixed(2)}–${r2(r.b).toFixed(2)} (${(r.b - r.a).toFixed(1)}s)  "${clip(k).slice(0, 70)}"`);
});
const total = scenes.flat().reduce((n, [a, b]) => n + b - a, 0);
console.log(`speech kept: ${total.toFixed(1)}s of ${words.at(-1).t.toFixed(1)}s recorded`);

// Words the script doesn't have: probably misheard. Fix them in words.json.
const vocab = new Set(sections.flatMap((s) => s.say.split(/\s+/).map(norm)));
const odd = words.filter((x) => !vocab.has(norm(x.w)));
if (odd.length) console.log('not in the script (check the captions):', odd.map((x) => `${x.t.toFixed(2)} "${x.w}"`).join(', '));

const capFile = path.join(dir, 'words.json');
if (!fs.existsSync(capFile)) {
  fs.writeFileSync(capFile, '[\n' + words.map((x) => '  ' + JSON.stringify({ t: x.t, w: x.w })).join(',\n') + '\n]\n');
  console.log(`wrote ${path.relative(ROOT, capFile)}: fix misheard words and capitals there (keep each "t")`);
}

if (flags.includes('--write')) {
  spec.scenes.forEach((s, i) => (s.vo = scenes[i]));
  spec.voiceover ??= { file: path.relative(ROOT, wav), words: path.relative(ROOT, capFile), gap: 0.15, tail: 0.8 };
  fs.writeFileSync(specFile, formatSpec(spec));
  console.log(`set "vo" on ${spec.scenes.length} scenes in ${path.relative(ROOT, specFile)}`);
}

function transcribe() {
  const script = path.join(HERE, 'transcribe.swift');
  try {
    return execFileSync('swift', [script, wav], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
  } catch {
    // The SDK can be newer than the Swift compiler; fall back to an older installed SDK.
    const sdks = fs.readdirSync('/Library/Developer/CommandLineTools/SDKs').filter((s) => /^MacOSX\d/.test(s)).sort();
    return execFileSync('swift', [script, wav], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'],
      env: { ...process.env, SDKROOT: `/Library/Developer/CommandLineTools/SDKs/${sdks[0]}` } });
  }
}

// [[start, end], ...] of the pauses (ffmpeg reports them on stderr).
function detectSilences() {
  const { stderr } = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', wav, '-af',
    `silencedetect=noise=${SILENCE_DB}dB:d=${SILENCE_MIN}`, '-f', 'null', '-'], { encoding: 'utf8' });
  const out = [];
  for (const m of stderr.matchAll(/silence_(start|end): ([\d.]+)/g)) {
    if (m[1] === 'start') out.push([+m[2], Infinity]);
    else if (out.length) out.at(-1)[1] = +m[2];
  }
  return out;
}

// The spec as people edit it: one line per scene and per view/label/arrow.
function formatSpec(s) {
  const one = (v) => JSON.stringify(v).replace(/":/g, '": ').replace(/,"/g, ', "').replace(/^\{/, '{ ').replace(/\}$/, ' }');
  const lines = Object.entries(s).map(([k, v]) => {
    if (k === 'scenes') return `  "scenes": [\n${v.map((x) => '    ' + one(x)).join(',\n')}\n  ]`;
    if (v && typeof v === 'object' && !Array.isArray(v) && ['views', 'labels', 'arrows', 'headers'].includes(k)) {
      return `  "${k}": {\n${Object.entries(v).map(([a, b]) => `    "${a}": ${one(b)}`).join(',\n')}\n  }`;
    }
    return `  "${k}": ${one(v)}`;
  });
  return '{\n' + lines.join(',\n') + '\n}\n';
}
