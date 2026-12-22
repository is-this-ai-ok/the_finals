#!/usr/bin/env node
// Makes a Short's vertical (1080×1920) thumbnail from shorts/<NNN_...>/thumbnail.json:
// one object cut out of a VOD frame, sharp and glowing, over a blurred frame, with
// big outlined text and an optional small label (e.g. the map).
//   node tools/shorts/make-thumbnail.mjs shorts/<NNN_...>     → thumbnail.png (+ thumbnail_src/)
// thumbnail.json:
//   subject:    { at, crop?, pick?, height?, rotate?, shift? }  the frame to cut the object from;
//               crop = [x, y, w, h] source px to lift from only (when Vision joins the object
//               to things around it);
//               pick = subject number from lift.swift (default: the biggest one not touching
//               the frame's bottom edge, which skips first-person hands and guns)
//               or { image, height?, rotate?, shift? }: a ready cut-out PNG (e.g.
//               shorts/image/Cashout_Station_HD.png), trimmed to its opaque part
//   background: { at | image, x?, blur? }   the frame (or image, e.g. a map's loading
//               screen in shorts/image/) to blur; x = left edge of its 9:16 crop
//               (default centred); blur = gaussian sigma (default 30)
//   lines:      ["Where to", "*Position", ...]   one line each; a leading * makes it yellow;
//               a line can be { text, size } to set its own px (e.g. a huge map name)
//   label?:     "Nozomi Citadel", or ["Moving Platform", "Entrance & Villa Compound"] for lines
//   labelSize?: label px (default 72; smaller for a long two-line label)
//   badge?:     { image, size?, x?, y? }  a round badge (e.g. shorts/image/Moving_Platform_Badge.svg)
//               centred on the object's top-right corner, size px wide (default 230);
//               x / y nudge it (px, + = right / down)
//   size?:      text px (default 178)
// `at` is a time in the source YouTube video ("24:29.5", the creator's clock) or
// seconds from the match's Start (a number, like the spec's clip `t`).
// thumbnail_src/ keeps the page and images it was built from.
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from '../../.claude/skills/map-my-vod/scripts/cdp.mjs';

const W = 1080, H = 1920;
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const dirArg = process.argv[2];
if (!dirArg) {
  console.error('usage: make-thumbnail.mjs shorts/<NNN_...>');
  process.exit(1);
}
const dir = path.resolve(dirArg);
const name = path.basename(dir);
const spec = JSON.parse(fs.readFileSync(path.join(dir, `${name}.json`), 'utf8'));
const cfg = JSON.parse(fs.readFileSync(path.join(dir, 'thumbnail.json'), 'utf8'));

const vod = JSON.parse(fs.readFileSync(path.join(ROOT, 'app/data/map-data.json'), 'utf8')).vods[spec.vod];
const starts = vod.timestamps.filter((t) => /^start$/i.test(t.text.trim())).map((t) => t.t).sort((a, b) => a - b);
const matchStart = starts[(spec.match || 1) - 1] ?? 0;
// Only needed when the object or background comes from the footage.
const src = cfg.subject.image && cfg.background.image ? null : sourceVideo();
// Seconds into the downloaded clip (which starts at the match's Start).
const toClip = (at) => {
  if (typeof at === 'number') return at;
  const [m, s] = at.split(':').map(Number);
  return m * 60 + s - (vod.source === 'youtube' ? matchStart : 0);
};

const out = path.join(dir, 'thumbnail_src');
fs.mkdirSync(out, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'thumb-'));
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);
try {
  const height = cfg.subject.height || 1400;
  if (cfg.subject.image) {
    // A ready cut-out (transparent PNG): trimmed to its opaque part and scaled, no lifting.
    const img = path.resolve(ROOT, cfg.subject.image);
    const box = spawnSync('ffmpeg', ['-v', 'info', '-loop', '1', '-t', '0.5', '-i', img, '-vf', 'alphaextract,cropdetect=limit=0.1:round=2:skip=0', '-f', 'null', '-'],
      { encoding: 'utf8' }).stderr.match(/crop=[\d:]+/g)?.pop();
    ff('-i', img, '-vf', `${box ? box + ',' : ''}scale=-1:${height}:flags=lanczos`, '-frames:v', '1', path.join(out, 'obj.png'));
  } else {
    // The object: lift every subject, pick one, enlarge and sharpen it.
    const crop = cfg.subject.crop;
    ff('-ss', String(toClip(cfg.subject.at)), '-i', src, ...(crop ? ['-vf', `crop=${crop[2]}:${crop[3]}:${crop[0]}:${crop[1]}`] : []),
      '-frames:v', '1', path.join(tmp, 'subject.png'));
    const boxes = execFileSync('swift', [path.join(HERE, 'lift.swift'), path.join(tmp, 'subject.png'), path.join(tmp, 'lift')], { encoding: 'utf8' })
      .trim().split('\n').map((l) => l.split(' ').map(Number)).map(([n, x, y, w, h]) => ({ n, x, y, w, h }));
    const frameH = Number(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=height', '-of', 'csv=p=0', src], { encoding: 'utf8' }));
    const pick = cfg.subject.pick ?? boxes.filter((b) => b.y + b.h < (crop ? crop[3] : frameH) - 4).sort((a, b) => b.w * b.h - a.w * a.h)[0]?.n;
    if (!pick) throw new Error(`no usable subject at ${cfg.subject.at} (found: ${JSON.stringify(boxes)}); set subject.pick or try another frame`);
    console.log(`subjects: ${boxes.map((b) => `${b.n} (${b.w}×${b.h} at ${b.x},${b.y})`).join(', ')}; using ${pick}`);
    ff('-i', path.join(tmp, `lift_${pick}.png`), '-vf', `scale=-1:${height}:flags=lanczos,unsharp=7:7:1.6:7:7:0,eq=saturation=1.35:contrast=1.08`,
      '-frames:v', '1', path.join(out, 'obj.png'));
  }

  // The background: a 9:16 crop of another frame (or of background.image), blurred
  // enough to lose the HUD.
  const bgImage = cfg.background.image && path.resolve(ROOT, cfg.background.image);
  if (bgImage) ff('-i', bgImage, '-frames:v', '1', path.join(tmp, 'bg.png'));
  else ff('-ss', String(toClip(cfg.background.at)), '-i', src, '-frames:v', '1', path.join(tmp, 'bg.png'));
  const x = cfg.background.x ?? '(iw-ih*9/16)/2';
  const blur = cfg.background.blur ?? 30;
  ff('-i', path.join(tmp, 'bg.png'), '-vf', `crop=ih*9/16:ih:${x}:0,scale=${W}:${H}:flags=lanczos${blur ? `,gblur=sigma=${blur}` : ''},eq=brightness=-0.08:saturation=1.2`,
    '-frames:v', '1', path.join(out, 'bg.png'));

  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  const size = cfg.size || 178;
  const items = cfg.lines.map((l) => (typeof l === 'string' ? { text: l } : l));
  const lines = items.map(({ text, size: px }) => {
    const y = text.startsWith('*'), t = esc(y ? text.slice(1) : text);
    return `<div${y ? ' class="y"' : ''}${px ? ` style="font-size: ${px}px"` : ''}>${t}</div>`;
  });
  // Text centred a little above the middle: Shorts shelves crop the top and sides.
  const textH = items.reduce((n, l) => n + (l.size || size) * 0.98, 0);
  const labelLines = cfg.label ? [cfg.label].flat() : [];
  const top = Math.round(H / 2 - (textH + (labelLines.length ? 68 + (cfg.labelSize || 72) * labelLines.length : 0)) / 2 - 70);
  // The badge sits on the object's top-right corner (the object is centred by its shift).
  let badge = '';
  if (cfg.badge) {
    const [ow, oh] = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', path.join(out, 'obj.png')], { encoding: 'utf8' }).trim().split(',').map(Number);
    const bw = cfg.badge.size || 230;
    const objW = ow * height / oh, objLeft = W / 2 + objW * (cfg.subject.shift ?? -46) / 100;
    const bx = objLeft + objW - bw / 2 + (cfg.badge.x || 0), by = Math.round((H - height) / 2) + 40 - bw / 2 + (cfg.badge.y || 0);
    fs.copyFileSync(path.resolve(ROOT, cfg.badge.image), path.join(out, 'badge' + path.extname(cfg.badge.image)));
    badge = `<img class="badge" src="badge${path.extname(cfg.badge.image)}" style="left: ${Math.round(bx)}px; top: ${Math.round(by)}px; width: ${bw}px">`;
  }
  fs.writeFileSync(path.join(out, 'thumb.html'), `<!doctype html><html><head><style>
  html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; background: #111317; }
  .bg { position: absolute; inset: 0; width: ${W}px; height: ${H}px; }
  .obj { position: absolute; left: 50%; top: ${Math.round((H - height) / 2) + 40}px; height: ${height}px;
    transform: translateX(${cfg.subject.shift ?? -46}%) rotate(${cfg.subject.rotate ?? -4}deg);
    filter: drop-shadow(0 0 6px #fff) drop-shadow(0 0 22px rgba(255,255,255,0.75)) drop-shadow(0 18px 40px rgba(0,0,0,0.6)); }
  .text { position: absolute; left: 0; right: 0; top: ${top}px; text-align: center;
    font-family: 'Avenir Next Condensed'; font-weight: 800; font-style: italic; text-transform: uppercase;
    font-size: ${size}px; line-height: 0.98; letter-spacing: 1px; color: #fff;
    -webkit-text-stroke: 16px #000; paint-order: stroke fill;
    text-shadow: 0 10px 0 #000, 0 0 40px rgba(0,0,0,0.7); }
  .y { color: #ffef3a; }
  .badge { position: absolute; filter: drop-shadow(0 8px 18px rgba(0,0,0,0.6)); }
  .label { display: inline-block; margin-top: 34px; padding: 10px 34px 12px; background: rgba(17,19,23,0.88);
    border: 4px solid #fff; border-radius: 14px; font-size: 72px; line-height: 1; letter-spacing: 2px;
    -webkit-text-stroke: 0; text-shadow: none; color: #fff; }
</style></head><body>
  <img class="bg" src="bg.png">
  <img class="obj" src="obj.png">
  ${badge}
  <div class="text">${lines.join('')}${labelLines.length ? `<div class="label"${cfg.labelSize ? ` style="font-size: ${cfg.labelSize}px"` : ''}>${labelLines.map(esc).join('<br>')}</div>` : ''}</div>
</body></html>
`);
  const png = path.join(dir, 'thumbnail.png');
  await render({ url: 'file://' + path.join(out, 'thumb.html'), w: W, h: H, screenshot: png });
  console.log(`${path.relative(ROOT, png)} (${W}×${H})`);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

function sourceVideo() {
  if (vod.source !== 'youtube') return path.join(ROOT, 'vod_review', spec.vod);
  const id = new URL(vod.youtube).searchParams.get('v') || vod.youtube.split('/').pop();
  const d = path.join(ROOT, 'vod_review/youtube/source');
  const f = fs.readdirSync(d).find((n) => n.startsWith(`${id}_${matchStart}-`));
  if (!f) throw new Error(`no download of ${id} from ${matchStart}s in ${d}: run map-my-vod's video step first`);
  return path.join(d, f);
}
