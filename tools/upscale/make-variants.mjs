#!/usr/bin/env node
// Three test renders of a Short that differ only in the source of its grainy clips:
// the VOD as it is, an ffmpeg denoise/sharpen, and RealBasicVSR (tools/upscale/realbasicvsr.py).
// Cuts each listed scene's stretch of VOD (clip-windows.mjs, at 30 fps, near-lossless), restores
// it both ways, and writes shorts/_upscale-test/<NNN>/<NNN>_{original,ffmpeg,realbasicvsr}.json,
// the last two pointing those scenes' `src` at the restored files.
//   node tools/upscale/make-variants.mjs shorts/<NNN_...>/<NNN_...>.json <scene> [<scene> …]
//     [--step cut|ffmpeg|rbvsr|specs]   (default: all, skipping files already made)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
export const FFMPEG_FILTER = 'hqdn3d=0:0:4:4,nlmeans=s=2.5:p=7:r=9,cas=0.6';

const args = process.argv.slice(2);
const stepAt = args.indexOf('--step');
const only = stepAt >= 0 ? args.splice(stepAt, 2)[1] : null;
const [specFile, ...sceneArgs] = args;
const scenes = new Set(sceneArgs.map(Number));
const spec = JSON.parse(fs.readFileSync(specFile, 'utf8'));
const num = path.basename(specFile).slice(0, 3);
const dir = path.join('shorts/_upscale-test', num);
const work = path.join(dir, 'clips');
fs.mkdirSync(path.join(ROOT, work), { recursive: true });

const windows = JSON.parse(execFileSync('node', [path.join(HERE, 'clip-windows.mjs'), specFile], { encoding: 'utf8' }))
  .filter((w) => scenes.has(w.scene));
const missing = [...scenes].filter((n) => !windows.some((w) => w.scene === n));
if (missing.length) throw new Error(`not clip scenes: ${missing.join(', ')}`);

const run = (cmd, a) => execFileSync(cmd, a, { stdio: ['ignore', 'inherit', 'inherit'], cwd: ROOT });
const file = (w, kind) => path.join(work, `s${String(w.scene).padStart(2, '0')}_${kind}.mp4`);
const todo = (step, f) => (!only || only === step) && !fs.existsSync(path.join(ROOT, f));

for (const w of windows) {
  if (todo('cut', file(w, 'cut'))) {
    run('ffmpeg', ['-v', 'error', '-y', '-ss', String(w.from), '-t', String(w.len), '-i', w.file, '-vf', 'fps=30',
      '-c:v', 'libx264', '-crf', '8', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', file(w, 'cut')]);
  }
}
for (const w of windows) {
  if (todo('ffmpeg', file(w, 'ffmpeg'))) {
    const t0 = Date.now();
    run('ffmpeg', ['-v', 'error', '-y', '-i', file(w, 'cut'), '-vf', FFMPEG_FILTER, '-c:v', 'libx264', '-crf', '12',
      '-pix_fmt', 'yuv420p', '-c:a', 'copy', file(w, 'ffmpeg')]);
    console.log(`scene ${w.scene} ffmpeg: ${((Date.now() - t0) / 1000).toFixed(1)} s for ${w.len} s`);
  }
}
for (const w of windows) {
  if (todo('rbvsr', file(w, 'realbasicvsr'))) {
    const t0 = Date.now();
    run('uv', ['run', '-q', path.join(HERE, 'realbasicvsr.py'), file(w, 'cut'), file(w, 'realbasicvsr')]);
    console.log(`scene ${w.scene} realbasicvsr: ${((Date.now() - t0) / 1000).toFixed(1)} s for ${w.len} s`);
  }
}

if (!only || only === 'specs') {
  for (const kind of ['original', 'ffmpeg', 'realbasicvsr']) {
    const out = structuredClone(spec);
    delete out.idea; // keep the test renders out of the Shorts tab
    if (kind !== 'original') {
      for (const w of windows) {
        const s = out.scenes[w.scene - 1];
        // the renderer seeks offset + t - pre; the cut starts at VOD second w.from
        s.src = { file: file(w, kind), offset: +(w.clipStart - w.from - (s.t - (s.still ? 0 : s.pre))).toFixed(3) };
      }
    }
    const f = path.join(ROOT, dir, `${num}_${kind}.json`);
    fs.writeFileSync(f, JSON.stringify(out, null, 2) + '\n');
    console.log(path.relative(ROOT, f));
  }
}
