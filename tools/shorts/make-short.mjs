#!/usr/bin/env node
// Builds a vertical (1080×1920, 30 fps) Short from a spec JSON: map scenes drawn
// by the map app (zone overlay, no grid, only spec.types' POIs), zooms between
// map views, arrows, and clips of a reviewed VOD.
//   node tools/shorts/make-short.mjs shorts/<NNN_Map_Zone_Attack|Defend>/<same name>.json   → .mp4 next to it
// Layout follows is_this_ai_ok's Shorts: content in a band at y 352–1704 (a 4:5
// gameplay window, centre-cropped from the 16:9 VOD), text above it inside
// TikTok's safe zone (y ≥ 152). Clip times (`t`, seconds) are relative to the
// match's Start, like the map-my-vod description. The VOD must already be
// downloaded by map-my-vod (vod_review/youtube/source/).
//
// Scenes:
//   { type: "map",  dur, view, hilite?, arrows?: [{ id, draw?: [start, end], hot?, dim? }] }
//       arrows are named in spec.arrows ({ id: { from, to } }); `draw` animates one
//       in, `hot` pulses it with a glow, `dim` fades it behind the hot one
//   { type: "zoom", dur, move, from, to, hilite? }    eases from one view to the other over `move` s
//   { type: "clip", t, pre, post }                     the VOD from t - pre to t + post,
//       its audio at spec.volume (default 1)
// spec.headers ({ clip, map }) credit the footage and the map above the band.
// Views are {x0, x1, y0, y1} in frame px (north-up, origin at the image centre);
// spec.labels[view] moves zone names that view only shows part of.
//
// Sound: clip audio plays at spec.volume. spec.music, if set, is the soundtrack
// under the whole Short (looped, faded out at the end, at spec.musicVolume).
// spec.voiceover = { file, words, gap, tail } narrates it: each scene's `vo` lists
// the [start, end] ranges (seconds in the recording) spoken over it, and the
// scene lasts exactly as long as they do, so a clip's `post` and a map's `dur`
// follow from it. A pause cut out between ranges becomes `gap` s; `tail` s of
// quiet end the Short. `words` ([{ t, w }], t in the recording) become captions
// between the header and the band, a few words at a time, the spoken word in yellow.
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from '../../.claude/skills/map-my-vod/scripts/cdp.mjs';

const FPS = 30;
// The strip between the header and the band; text sits on its bottom, just above the band.
const CAPTION = { top: 282, h: 64, size: 52, words: 4, chars: 24 };
let captionCues = null;
const SMALL_WORDS = new Set(['a', 'an', 'the', 'to', 'in', 'on', 'at', 'of', 'and', 'or', 'from', 'for', 'is', 'he', 'they', 'so', 'when', 'how', 'this']);
const W = 1080, H = 1920;
const BAND = { top: 352, h: 1352 };       // content area (169/240 of the height)
const MAP = { w: 540, h: 608, dpr: 2 };   // map canvas in CSS px → 1080×1216
const BG = '#111317';
const SERVER_PORT = 5198;

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const specFile = process.argv[2];
if (!specFile) {
  console.error('usage: make-short.mjs <spec.json>');
  process.exit(1);
}
const spec = JSON.parse(fs.readFileSync(specFile, 'utf8'));
const out = specFile.replace(/\.json$/, '.mp4');

const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'app/data/map-data.json'), 'utf8'));
const vod = data.vods[spec.vod];
if (!vod) throw new Error(`no VOD ${spec.vod} in map-data.json`);
const starts = vod.timestamps.filter((t) => /^start$/i.test(t.text.trim())).map((t) => t.t).sort((a, b) => a - b);
const matchStart = starts[(spec.match || 1) - 1] ?? 0;
const src = sourceVideo();

const voice = spec.voiceover && voiceTimeline();

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'short-'));
const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const lerp = (a, b, k) => a + (b - a) * k;
const esc = (s = '') => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
const sh = (cmd, args) => execFileSync(cmd, args, { stdio: ['ignore', 'ignore', 'inherit'] });

try {
  await mapFrames();
  await cards();
  const segs = spec.scenes.map((s, i) => segment(s, i));
  fs.writeFileSync(path.join(tmp, 'list.txt'), segs.map((f) => `file '${f}'`).join('\n'));
  const joined = path.join(tmp, 'joined.mp4');
  sh('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'list.txt'), '-c', 'copy', joined]);
  if (voice && spec.voiceover.words) {
    captionTimeline();
    await captionImages();
  }
  finish(joined);
  const dur = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out], { encoding: 'utf8' });
  console.log(`${path.relative(ROOT, out)} (${Number(dur).toFixed(1)}s)`);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

// Scene lengths from the voiceover. Walks every scene's `vo` ranges in order: a
// range that doesn't start where the previous one ended had a pause cut before
// it, which becomes `gap` s of quiet at the end of the previous range. Sets each
// scene's length and returns the cut list plus a recording → Short time map.
function voiceTimeline() {
  const { gap = 0.15, tail = 0.8 } = spec.voiceover;
  const all = spec.scenes.flatMap((s, i) => (s.vo || []).map(([a, b]) => ({ a, b, scene: i })));
  if (all.length !== spec.scenes.reduce((n, s) => n + (s.vo ? s.vo.length : 0), 0) || spec.scenes.some((s) => !s.vo)) {
    throw new Error('with a voiceover, every scene needs `vo` ranges');
  }
  // A "line" is a run of ranges with no pause cut between them; captions flow
  // across scene changes within one.
  let line = 0;
  all.forEach((r, k) => {
    const next = all[k + 1];
    r.joined = !!next && Math.abs(next.a - r.b) < 1e-6; // the recording runs on into the next range
    r.pad = !next ? tail : r.joined ? 0 : gap;
    r.line = line;
    if (!r.joined) line++;
    // Scenes are encoded one by one, so each must be whole frames long or the
    // picture drifts from the voice. A scene ending mid-recording moves its cut
    // point to the next frame; one ending in a pause pads it.
    if (next?.scene !== r.scene) {
      const len = all.filter((x) => x.scene === r.scene).reduce((n, x) => n + x.b - x.a + x.pad, 0);
      const extra = Math.ceil(len * FPS - 1e-6) / FPS - len;
      if (r.joined) r.b = next.a = r.b + extra;
      else r.pad += extra;
    }
  });
  let at = 0;
  for (const r of all) {
    r.out = at;
    at += r.b - r.a + r.pad;
  }
  spec.scenes.forEach((s, i) => {
    const rs = all.filter((r) => r.scene === i);
    s.start = rs[0].out;
    const dur = rs.reduce((n, r) => n + r.b - r.a + r.pad, 0);
    if (s.type === 'clip') s.post = dur - s.pre;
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
    return { start: rs[0].out, end: rs.at(-1).out + rs.at(-1).b - rs.at(-1).a + rs.at(-1).pad };
  });
  return { ranges: all, toShort, lines, lineOf: (t) => rangeAt(t).line };
}

// Final pass: captions over the joined scenes, and the sound: clip audio, the
// voiceover (cut to its ranges, loudness-normalised) and the soundtrack under it.
function finish(joined) {
  const dur = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', joined], { encoding: 'utf8' }));
  const inputs = ['-i', joined];
  // Joining the scenes delays the video by the AAC encoder delay (~21 ms, a frame once
  // re-encoded): start both streams at 0 so the picture stays on the voice.
  const filters = [`[0:v]setpts=PTS-STARTPTS[base]`, `[0:a]asetpts=PTS-STARTPTS[clipa]`];
  const mix = ['[clipa]'];
  let video = '[base]';

  if (voice) {
    const rec = path.join(ROOT, spec.voiceover.file);
    inputs.push('-i', rec);
    const n = inputs.filter((x) => x === '-i').length - 1;
    const parts = [];
    voice.ranges.forEach((r, k) => {
      const len = r.b - r.a;
      // Short fades only where a pause was cut, so a sentence running across a scene change stays seamless.
      const fades = [k && voice.ranges[k - 1].joined ? '' : 'afade=t=in:d=0.02,',
        r.joined ? '' : `afade=t=out:st=${(len - 0.02).toFixed(3)}:d=0.02,`].join('');
      filters.push(`[${n}:a]atrim=${r.a}:${r.b},asetpts=PTS-STARTPTS,aresample=48000,${fades}apad=pad_dur=${r.pad}[v${k}]`);
      parts.push(`[v${k}]`);
    });
    filters.push(`${parts.join('')}concat=n=${parts.length}:v=0:a=1,highpass=f=80,` +
      `loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,aformat=channel_layouts=stereo[vo]`);
    mix.push('[vo]');
  }

  const music = spec.music && path.join(ROOT, spec.music);
  if (music && !fs.existsSync(music)) console.warn(`no soundtrack at ${spec.music}: rendering without music`);
  if (music && fs.existsSync(music)) {
    inputs.push('-stream_loop', '-1', '-ss', String(spec.musicStart || 0), '-i', music);
    const n = inputs.filter((x) => x === '-i').length - 1;
    filters.push(`[${n}:a]aresample=48000,volume=${spec.musicVolume ?? 1},atrim=0:${dur},afade=t=out:st=${dur - 2}:d=2[m]`);
    mix.push('[m]');
  }
  filters.push(`${mix.join('')}amix=inputs=${mix.length}:duration=first:normalize=0,alimiter=limit=0.79:level=false[a]`);

  const caps = captionCues && path.join(tmp, 'captions.ffconcat');
  if (caps) {
    inputs.push('-f', 'concat', '-safe', '0', '-i', caps);
    const n = inputs.filter((x) => x === '-i').length - 1;
    filters.push(`[${n}:v]fps=${FPS},format=rgba[cap];[base][cap]overlay=x=0:y=${CAPTION.top}:eof_action=pass,format=yuv420p[vid]`);
    video = '[vid]';
  }
  sh('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', filters.join(';'),
    '-map', video, '-map', '[a]', '-t', String(dur),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', out]);
}

// Caption chunks: up to CAPTION.words words / CAPTION.chars characters, broken
// after sentence ends (and commas, colons once a chunk has two words), never
// across a cut pause. A chunk shows from its first word (or its line's start)
// until the next chunk or the line's end; the word being said is highlighted.
// Returns an ffconcat list of caption PNGs (drawn by captionImages).
function captionTimeline() {
  const words = JSON.parse(fs.readFileSync(path.join(ROOT, spec.voiceover.words), 'utf8'))
    .map((x) => ({ ...x, out: voice.toShort(x.t), scene: voice.lineOf(x.t) }));
  const chunks = [];
  let cur = null;
  for (const x of words) {
    const len = cur ? cur.words.map((y) => y.w).join(' ').length + 1 + x.w.length : 0;
    if (!cur || cur.scene !== x.scene || cur.done || cur.words.length >= CAPTION.words || len > CAPTION.chars) {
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
  captionCues = cues;
  const list = path.join(tmp, 'captions.ffconcat');
  let txt = 'ffconcat version 1.0\n';
  cues.forEach((c, k) => {
    const next = cues[k + 1]?.at ?? c.at + 1;
    if (next - c.at <= 1e-6) return;
    txt += `file ${c.blank ? 'cap_blank.png' : `cap_${k}.png`}\nduration ${(next - c.at).toFixed(3)}\n`;
  });
  fs.writeFileSync(list, txt + 'file cap_blank.png\n');
  return list;
}

// The match's downloaded section of a YouTube VOD, or the VOD file itself.
function sourceVideo() {
  if (vod.source !== 'youtube') return path.join(ROOT, 'vod_review', spec.vod);
  const id = new URL(vod.youtube).searchParams.get('v') || vod.youtube.split('/').pop();
  const dir = path.join(ROOT, 'vod_review/youtube/source');
  const f = fs.readdirSync(dir).find((n) => n.startsWith(`${id}_${matchStart}-`));
  if (!f) throw new Error(`no download of ${id} from ${matchStart}s in ${dir}: run map-my-vod's video step first`);
  return path.join(dir, f);
}

// PNG frames for every map/zoom scene, drawn in the read-only app: one still
// for a scene that doesn't move, otherwise one per output frame.
async function mapFrames() {
  const site = path.join(tmp, 'site');
  execFileSync('node', [path.join(ROOT, 'app/build-static.js'), site], { stdio: 'ignore' });
  const server = spawn('python3', ['-m', 'http.server', String(SERVER_PORT)], { cwd: site, stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 800));
  try {
    await render({
      url: `http://localhost:${SERVER_PORT}/`, w: MAP.w, h: MAP.h, dpr: MAP.dpr,
      cfg: { map: spec.map, types: spec.types, bg: BG },
      scripts: [path.join(ROOT, '.claude/skills/map-my-vod/scripts/setup.js'), path.join(HERE, 'mapframes.js')],
      pull: async (_, evaluate) => {
        for (const [i, s] of spec.scenes.entries()) {
          if (s.type === 'clip') continue;
          const dir = path.join(tmp, `map${i}`);
          fs.mkdirSync(dir);
          const moving = s.type === 'zoom' || s.arrows?.some((a) => a.draw || a.hot);
          const n = moving ? Math.round(s.dur * FPS) : 1;
          for (let f = 0; f < n; f++) {
            const png = await evaluate(`shortFrame(${JSON.stringify(mapView(s, f / FPS))}, ${JSON.stringify(mapOpts(s, f / FPS))})`);
            fs.writeFileSync(path.join(dir, `${String(f).padStart(4, '0')}.png`), Buffer.from(png.split(',')[1], 'base64'));
          }
        }
      },
    });
  } finally {
    server.kill();
  }
}

// A zoom eases the view's centre linearly and its size geometrically, so the
// zoom speed looks constant.
function mapView(s, t) {
  if (s.type !== 'zoom') return spec.views[s.view];
  const a = spec.views[s.from], b = spec.views[s.to], k = ease(t / s.move);
  const cx = lerp((a.x0 + a.x1) / 2, (b.x0 + b.x1) / 2, k), cy = lerp((a.y0 + a.y1) / 2, (b.y0 + b.y1) / 2, k);
  const w = (a.x1 - a.x0) * ((b.x1 - b.x0) / (a.x1 - a.x0)) ** k;
  const h = (a.y1 - a.y0) * ((b.y1 - b.y0) / (a.y1 - a.y0)) ** k;
  return { x0: cx - w / 2, x1: cx + w / 2, y0: cy - h / 2, y1: cy + h / 2 };
}

function mapOpts(s, t) {
  const view = s.type === 'zoom' ? s.to : s.view;
  return {
    hilite: s.hilite,
    labels: spec.labels?.[view],
    labelsFrom: s.type === 'zoom' ? spec.labels?.[s.from] : undefined,
    labelMix: s.type === 'zoom' ? ease(t / s.move) : 1,
    arrows: (s.arrows || []).map((a) => ({
      ...spec.arrows[a.id],
      p: a.draw ? ease((t - a.draw[0]) / (a.draw[1] - a.draw[0])) : 1,
      glow: a.hot ? 0.5 - 0.5 * Math.cos(t * Math.PI * 2 / 1.2) : 0, // one pulse per 1.2 s
      dim: !!a.dim,
    })),
  };
}

// Draws the caption PNGs captionTimeline listed (W × CAPTION.h, transparent):
// the chunk centred on the strip's bottom in the series' condensed heavy italic with a dark outline,
// the word being said in yellow, shrunk to fit if it's too wide.
async function captionImages() {
  const page = path.join(tmp, 'captions.html');
  fs.writeFileSync(page, '<!doctype html><html><body style="margin:0"></body></html>');
  const draw = path.join(tmp, 'captions.js');
  fs.writeFileSync(draw, `
    window.cap = async (words, hot) => {
      const c = document.createElement('canvas');
      c.width = ${W}; c.height = ${CAPTION.h};
      const g = c.getContext('2d');
      let size = ${CAPTION.size};
      const font = () => 'italic 800 ' + size + 'px "Avenir Next Condensed"';
      await document.fonts.load(font());
      const up = words.map((w) => w.toUpperCase());
      const width = () => { g.font = font(); return g.measureText(up.join(' ')).width; };
      while (width() > ${W - 120} && size > 36) size -= 2;
      g.font = font();
      g.textBaseline = 'alphabetic';
      g.lineJoin = 'round';
      const space = g.measureText(' ').width;
      let x = (${W} - width()) / 2;
      up.forEach((w, i) => {
        g.lineWidth = 8;
        g.strokeStyle = 'rgba(0,0,0,0.85)';
        g.strokeText(w, x, ${CAPTION.h - 6});
        g.fillStyle = i === hot ? '#f5c518' : '#ffffff';
        g.fillText(w, x, ${CAPTION.h - 6});
        x += g.measureText(w).width + space;
      });
      return c.toDataURL('image/png');
    };
    true;`);
  await render({ url: 'file://' + page, w: W, h: CAPTION.h, scripts: [draw], pull: async (_, evaluate) => {
    for (const [k, c] of captionCues.entries()) {
      if (c.blank) continue;
      const png = await evaluate(`cap(${JSON.stringify(c.text)}, ${c.hot})`);
      fs.writeFileSync(path.join(tmp, `cap_${k}.png`), Buffer.from(png.split(',')[1], 'base64'));
    }
  } });
  sh('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', `color=c=black@0.0:s=${W}x${CAPTION.h},format=rgba`,
    '-frames:v', '1', path.join(tmp, 'cap_blank.png')]);
}

// The full-frame background of each scene, with a header above the band:
// spec.headers.clip on clips, spec.headers.map on map and zoom scenes. A header
// is { logo, round?, text, sub }: the logo (round for a square avatar, as YouTube
// shows it) left of the text, in the series' condensed heavy italic.
async function cards() {
  for (const [i, s] of spec.scenes.entries()) {
    const h = spec.headers?.[s.type === 'clip' ? 'clip' : 'map'] || {};
    const logo = h.logo && 'file://' + path.join(ROOT, h.logo);
    const html = `<!doctype html><html><head><style>
  html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; background: ${BG}; }
  .top { position: absolute; left: 64px; right: 64px; top: 152px; height: ${voice ? CAPTION.top - 152 - 6 : BAND.top - 152 - 14}px;
    display: flex; align-items: center; gap: ${voice ? 20 : 28}px; color: #fff;
    font-family: 'Avenir Next Condensed'; font-weight: 800; font-style: italic; text-transform: uppercase; }
  .top img { width: ${voice ? 88 : 150}px; height: ${voice ? 88 : 150}px; object-fit: contain; flex: none; }
  .top img.round { border-radius: 50%; }
  .text { font-size: ${voice ? 46 : 76}px; line-height: 0.95; white-space: nowrap; }
  .sub { font-size: ${voice ? 28 : 38}px; color: #f5c518; margin-top: ${voice ? 4 : 8}px; white-space: nowrap; text-transform: none; }
</style></head><body><div class="top">
  ${logo ? `<img src="${logo}"${h.round ? ' class="round"' : ''}>` : ''}
  <div><div class="text">${esc(h.text)}</div><div class="sub">${esc(h.sub)}</div></div>
</div></body></html>`;
    fs.writeFileSync(path.join(tmp, `card${i}.html`), html);
    await render({ url: 'file://' + path.join(tmp, `card${i}.html`), w: W, h: H, screenshot: path.join(tmp, `card${i}.png`) });
  }
}

// One scene as a 1080×1920 H.264/AAC file with identical settings, so they concat without re-encoding.
function segment(s, i) {
  const file = path.join(tmp, `seg${i}.mp4`);
  const card = ['-loop', '1', '-framerate', String(FPS), '-i', path.join(tmp, `card${i}.png`)];
  let inputs, dur, content, audio;
  if (s.type === 'clip') {
    dur = s.pre + s.post;
    inputs = [...card, '-ss', String(s.t - s.pre), '-t', String(dur), '-i', src];
    // Centre 4:5 crop of the 16:9 VOD, filling the band's width.
    content = `[1:v]fps=${FPS},crop=ih*4/5:ih,scale=${W}:${W * 5 / 4}:flags=lanczos,setsar=1[c]`;
    audio = `[1:a]aresample=48000,volume=${spec.volume ?? 1},afade=t=in:d=0.12,afade=t=out:st=${dur - 0.2}:d=0.2[a]`;
  } else {
    dur = s.dur;
    const dir = path.join(tmp, `map${i}`);
    const still = fs.readdirSync(dir).length === 1;
    inputs = [...card, ...(still ? ['-loop', '1'] : []), '-framerate', String(FPS), '-i', path.join(dir, '%04d.png'),
      '-f', 'lavfi', '-t', String(dur), '-i', 'anullsrc=r=48000:cl=stereo'];
    content = `[1:v]setsar=1[c]`;
    audio = `[2:a]anull[a]`;
  }
  const y = `${BAND.top}+(${BAND.h}-h)/2`;
  sh('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex',
    `${content};[0:v][c]overlay=x=(W-w)/2:y=${y}:eof_action=repeat,` +
    `scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v];${audio}`,
    '-map', '[v]', '-map', '[a]', '-t', String(dur), '-r', String(FPS),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-ac', '2', file]);
  console.log(`scene ${i + 1}/${spec.scenes.length}: ${s.type} ${dur.toFixed(2)}s`);
  return file;
}
