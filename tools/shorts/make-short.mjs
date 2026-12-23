#!/usr/bin/env node
// Builds a vertical (1080×1920, 30 fps) Short from a spec JSON: map scenes drawn
// by the map app (zone overlay, no grid, only spec.types' POIs), zooms between
// map views, arrows, and clips of a reviewed VOD.
//   node tools/shorts/make-short.mjs shorts/<NNN_Map_Zone_Attack|Defend>/<same name>.json   → .mp4 next to it
// Layout follows is_this_ai_ok's Shorts: content in a band at y 352–1704 (a 4:5
// gameplay window, centre-cropped from the 16:9 VOD), text above it inside
// TikTok's safe zone (y ≥ 152). Clip times (`t`, seconds) are relative to the
// match's Start, like the map-my-vod description. The VOD must already be
// downloaded (map-my-vod's section in vod_review/youtube/source/, or the whole VOD).
//
// Scenes:
//   { type: "map",  dur, view, hilite? (id or ids), show?, arrows?: [{ id, draw?: [start, end], hot?, dim?, color? }],
//     rings?: [{ c: [x, y], rx, ry (frame px), color?, draw?: [start, end] }],
//     cones?: [{ c: [x, y] (the player), to (where they look; its length the cone's), color?, draw? }] }
//       cones are 90° purple (or `color`) player views, growing out from c over `draw`;
//     shapes?: [{ pts: [[x, y], …] (frame px), color?, draw? }] closed yellow (or `color`)
//       outlines (boxes, polygons), traced round over `draw`
//       iconsOnTop: true draws the icons over those drawings (default under them)
//       show lists POI or secondary-icon ids drawn whatever spec.types says (map
//       and zoom scenes); spec.iconLabels ({ id: text }) names them
//       arrows are named in spec.arrows ({ id: { from, to } or { path: [[x, y], …] },
//       plus cross?: [x, y], marks?: [{ at: [x, y], icon: 'up' }] }); `draw` animates one
//       in, `hot` pulses it with a glow, `dim` fades it behind the hot one (true, or a time in s from which on), `color`
//       draws it in another colour than the enemy red, `cross` (true or [start, end])
//       puts an X at its cross point and fades the rest to a dashed line, `pause` (s)
//       stops a drawing arrow that long at its first mark, highlighting it
//   { type: "zoom", dur, move, from, to, hilite? }    eases from one view to the other over `move` s
//   { type: "clip", t, pre, post, full?, inset?, hold?, still?, vod?, match?, header?, crop?, restore? }
//       the VOD from t - pre to t + post, its audio at spec.volume (default 1);
//       vod/match take it from another VOD than spec.vod/spec.match; header names the
//       spec.headers entry above it (default "clip"); restore: true plays a denoised, sharpened
//       copy of that stretch (RESTORE_FILTER, for grainy footage; made on the first render and kept in
//       the Short's restored/ folder); src: { file, offset } plays it from that file
//       instead (the clip starts at file second offset + t - pre: a restored copy of that stretch); crop: [x, y, w, h] (VOD px, 4:5) is
//       the part it shows (default the centre, full height; smaller zooms in); still shows the frame at t,
//       silent, for pre + post s; on a still, pop: [{ crop: [x, y, w, h] VOD px, from: [x, y, w],
//       to: [x, y, w] (output px, w its width), show: [grow, back?], move, highlight?: [x, y, w, h]
//       crop px }] shows a piece of the VOD at `from`, grows it to `to` (dimming the
//       picture) over `move` s from `grow` and eases it back by `back` (scene s), its
//       highlight boxed in pink once grown; rings: [{ at, c: [x, y], rx, ry, color? }] draws a
//       yellow (or `color`) ellipse (output px) in at `at` s; arrows: [{ at, from, to, color? }]
//       grows a yellow (or `color`) arrow (output px) in at `at` s; shapes: [{ at, pts: [[x, y], …],
//       color? }] traces a closed yellow (or `color`) outline (a box or polygon, output px) in
//       at `at` s (all three from the Shorts tab's drawings: tools/shorts/idea-marks.mjs); bullets: { at: [x, y], gap?, hot?, items: [{ at, text }] }
//       numbers the items in a list (top left at `at`, output px), each fading in `at` s
//       into the clip (shown from the start, no fade, when `at` ≤ 0); `hot` (an item's index)
//       dims the others, for a list that runs over several scenes with the current point lit;
//       an item's `lit` (s into the clip) shows it dimmed until then, lit from then on;
//       inset (one or a list) = { crop: [x, y, w, h] VOD px, at: [x, y] output px, scale, show? }
//       (or slot: "left" | "right" for at/scale: the two standard boxes along the band's bottom, ST.insetBox)
//       puts a piece the 4:5 crop drops (e.g. the health bar) back over the clip, or (with
//       `show`: [from, to?] s into the clip) pops one up for a while (a kill feed, grown); hold (s) freezes its last frame that long
//       (part of the scene's length); freeze: [{ at, dur, arrow?: { from, to } }] stops
//       the picture `at` s into the clip (from t - pre) for `dur` s, drawing a yellow
//       arrow (output px) on it; cut: [[a, b], …] drops those seconds of the clip.
//       Freezes and cuts change the scene's length but not the voice, which plays on
//   { type: "card", dur, people: [{ logo, round?, text, sub? }], t?, vod?, match?, crop?, dim? } the people
//       (creators' logos and names) in the middle of the band (above the captions when they're in it), e.g. "let's see what carnifex and commit
//       do"; with `t`, over that clip (from t, silent, its 4:5 crop as a clip's), blurred and dimmed
//       to `dim` (default 0.7) of the background colour so the names read
// spec.headers ({ clip, map, …named }) credit the footage and the map above the band
// (a scene's header "none": no credit).
// spec.idea is the Short idea it's built from (its id in app/data/map-data.json shorts[]), and
// a scene's `items` (["<item id>", { id, from, to } (s into the scene)]) are the idea's clips,
// screenshots and map drawings it shows: the renderer ignores both; the app's Shorts tab
// lights the items up while their scene plays in its preview.
// Timing (the voice, captions, music level, zooms) and the drawing of stills, arrows, captions
// and bullets are in app/public/short-timeline.js, shared with that preview so it plays what
// this renders.
// Views are {x0, x1, y0, y1} in frame px (north-up, origin at the image centre);
// spec.labels[view] moves zone names that view only shows part of.
//
// Sound: clip audio plays at spec.volume. spec.music, if set, is the soundtrack
// under the whole Short (looped, faded out at the end, at spec.musicVolume, louder
// at spec.musicGapVolume where the voice pauses). spec.musicLoop [a, b] repeats
// only that stretch of the song, crossfaded, instead of the whole file.
// spec.voiceover = { file, words, gap, tail } narrates it: each scene's `vo` lists
// the [start, end] ranges (seconds in the recording) spoken over it, and the
// scene lasts exactly as long as they do, so a clip's `post` and a map's `dur`
// follow from it, except a clip with `full: true` (or a map: its dur), which keeps its pre + post and
// goes quiet after a shorter voice; a clip with `vo: []` has no voice and plays in full. A scene's `voDelay` s of quiet come before its
// voice. A pause cut out between ranges becomes `gap` s; `tail` s of quiet end the
// Short. `words` ([{ t, w }], t in the recording) become captions
// between the header and the band, a few words at a time, the spoken word in yellow.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { freePort, render } from '../../.claude/skills/map-my-vod/scripts/cdp.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const require = createRequire(import.meta.url);
const TIMELINE = path.join(ROOT, 'app/public/short-timeline.js'); // also loaded into the drawing pages
const ST = require(TIMELINE);
const { FPS, W, H, BAND, MAP, BG, MUSIC_XFADE, ARROW_DRAW, clipExtra, ease } = ST;
let captionCues = null;
const SERVER_PORT = Number(process.env.SHORT_PORT) || await freePort(); // a free port unless SHORT_PORT is set, so Shorts can render at once
// A spec crop [x, y, w, h] as ffmpeg's crop=w:h:x:y.
const ffCrop = ([x, y, w, h]) => `${w}:${h}:${x}:${y}`;
// A `restore` clip's filter (restored() below) and the s of VOD it reads past the clip's end
// (the denoisers look at neighbouring frames).
const RESTORE_FILTER = 'hqdn3d=0:0:4:4,nlmeans=s=2.5:p=7:r=9,cas=0.6';
const RESTORE_PAD = 0.5;

const specFile = process.argv[2];
if (!specFile) {
  console.error('usage: make-short.mjs <spec.json>');
  process.exit(1);
}
const spec = JSON.parse(fs.readFileSync(specFile, 'utf8'));
const out = specFile.replace(/\.json$/, '.mp4');

const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'app/data/map-data.json'), 'utf8'));
// A clip's own `vod`/`match` override the spec's, so one Short can use several VODs.
const sources = new Map();
const clipSource = (s) => {
  // `src` { file, offset }: play the clip from another file (e.g. a restored copy of that stretch).
  if (s.src) return { file: path.resolve(ROOT, s.src.file), offset: s.src.offset };
  const key = `${s.vod || spec.vod}#${s.match || spec.match || 1}`;
  if (!sources.has(key)) sources.set(key, sourceVideo(s.vod || spec.vod, s.match || spec.match || 1));
  return s.restore && s.type === 'clip' ? restored(s, sources.get(key)) : sources.get(key);
};

// The caption strip (spec.captionTop / captionSize) and where the header sits.
const { caption: CAPTION, headerTop: HEADER_TOP } = ST.layout(spec);
const voice = spec.voiceover && ST.voiceTimeline(spec);
// After the voice timeline: it sets the clips' lengths, which a restored copy must cover.
spec.scenes.filter((s) => s.type === 'clip' || (s.type === 'card' && s.t != null)).forEach(clipSource);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'short-'));
const esc = (s = '') => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
const sh = (cmd, args) => execFileSync(cmd, args, { stdio: ['ignore', 'ignore', 'inherit'] });

try {
  await mapFrames();
  await cards();
  await arrowFrames();
  await stillFrames();
  await bulletImages();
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

// Final pass: captions over the joined scenes, and the sound: clip audio, the
// voiceover (cut to its ranges, loudness-normalised) and the soundtrack under it.
function finish(joined) {
  const dur = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', joined], { encoding: 'utf8' }));
  const inputs = ['-i', joined];
  // Joining the scenes delays the video by the AAC encoder delay (~21 ms, a frame once
  // re-encoded): start both streams at 0 so the picture stays on the voice.
  const filters = [`[0:v]setpts=PTS-STARTPTS[base]`, `[0:a]asetpts=PTS-STARTPTS,apad=whole_dur=${dur}[clipa]`]; // padded: the mix lasts as long as its first input, and the joined clip audio can end ~0.5 s early
  const mix = ['[clipa]'];
  let video = '[base]';

  if (voice) {
    const rec = path.join(ROOT, spec.voiceover.file);
    inputs.push('-i', rec);
    const n = inputs.filter((x) => x === '-i').length - 1;
    const parts = [];
    voice.ranges.forEach((r, k) => {
      const len = r.b - r.a;
      if (r.silent) {
        filters.push(`aevalsrc=0:c=stereo:s=48000:d=${(r.lead + r.pad).toFixed(4)},aformat=channel_layouts=mono[v${k}]`);
        parts.push(`[v${k}]`);
        return;
      }
      // Short fades only where a pause was cut, so a sentence running across a scene change stays seamless.
      const fades = [k && voice.ranges[k - 1].joined ? '' : 'afade=t=in:d=0.02,',
        r.joined ? '' : `afade=t=out:st=${(len - 0.02).toFixed(3)}:d=0.02,`].join('');
      filters.push(`[${n}:a]atrim=${r.a}:${r.b},asetpts=PTS-STARTPTS,aresample=48000,${fades}${r.lead ? `adelay=${Math.round(r.lead * 1000)}:all=1,` : ''}apad=pad_dur=${r.pad}[v${k}]`);
      parts.push(`[v${k}]`);
    });
    filters.push(`${parts.join('')}concat=n=${parts.length}:v=0:a=1,highpass=f=80,` +
      `loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,aformat=channel_layouts=stereo[vo]`);
    mix.push('[vo]');
  }

  const music = spec.music && path.join(ROOT, spec.music);
  if (music && !fs.existsSync(music)) console.warn(`no soundtrack at ${spec.music}: rendering without music`);
  if (music && fs.existsSync(music)) {
    let bed;
    if (spec.musicLoop) {
      // musicLoop [a, b]: only that stretch of the song (skipping a quiet intro and
      // ending), repeated as often as the Short needs with a MUSIC_XFADE s crossfade.
      const [a, b] = spec.musicLoop, k = Math.ceil((dur - MUSIC_XFADE) / (b - a - MUSIC_XFADE));
      inputs.push('-i', music);
      const n = inputs.filter((x) => x === '-i').length - 1;
      const parts = [...Array(k).keys()];
      filters.push(`[${n}:a]aresample=48000,asplit=${k}${parts.map((j) => `[ml${j}]`).join('')}`);
      parts.forEach((j) => filters.push(`[ml${j}]atrim=${a}:${b},asetpts=PTS-STARTPTS[mp${j}]`));
      bed = parts.slice(1).reduce((acc, j) => {
        filters.push(`${acc}[mp${j}]acrossfade=d=${MUSIC_XFADE}[mx${j}]`);
        return `[mx${j}]`;
      }, '[mp0]');
    } else {
      inputs.push('-stream_loop', '-1', '-ss', String(spec.musicStart || 0), '-i', music);
      bed = `[${inputs.filter((x) => x === '-i').length - 1}:a]aresample=48000,`;
    }
    filters.push(`${bed}atrim=0:${dur},asetpts=PTS-STARTPTS,volume=${musicLevel()}:eval=frame,afade=t=out:st=${dur - 2}:d=2[m]`);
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

// The soundtrack's volume: spec.musicVolume under the voice, rising to
// spec.musicGapVolume (if set) wherever the voice pauses for MUSIC_GAP s or more,
// easing down MUSIC_RAMP s before it speaks again.
function musicLevel() {
  const low = spec.musicVolume ?? 1, high = spec.musicGapVolume;
  if (!voice || high == null) return String(low);
  const spans = ST.voiceSpans(voice), { MUSIC_RAMP } = ST;
  // 1 while the voice is on, ramping to 0 around each span.
  const duck = spans.map(([a, b]) => `clip(min((t-${(a - MUSIC_RAMP).toFixed(3)})/${MUSIC_RAMP},(${(b + MUSIC_RAMP).toFixed(3)}-t)/${MUSIC_RAMP}),0,1)`)
    .reduce((x, y) => `max(${x},${y})`);
  return `'${high}-${(high - low).toFixed(4)}*${duck}'`;
}

// Caption cues (ST.captionCues: a few words at a time, the spoken one highlighted), as an
// ffconcat list of caption PNGs (drawn by captionImages).
function captionTimeline() {
  const words = JSON.parse(fs.readFileSync(path.join(ROOT, spec.voiceover.words), 'utf8'));
  const cues = ST.captionCues(spec, voice, words);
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

// A `restore` clip's stretch of VOD (what segment() reads: pre + post s from t - pre, a
// still's frame at t), denoised (hqdn3d over time, then NL-means) and sharpened (cas): picked
// over RealBasicVSR on Shorts 010–012 (tools/upscale/), which cleans more but invents HUD text.
// Made at 30 fps from the clip's first frame, so the renderer reads the same frames as from
// the VOD; kept in the Short's restored/ folder under a name from the stretch and the filter,
// so a retimed clip gets a new copy.
function restored(s, { file, offset }) {
  const from = +(offset + s.t - (s.still ? 0 : s.pre)).toFixed(3);
  const len = +((s.still ? 1 : s.pre + s.post) + RESTORE_PAD).toFixed(3);
  const hash = createHash('sha1').update(JSON.stringify([path.relative(ROOT, file), from, len, RESTORE_FILTER])).digest('hex').slice(0, 8);
  const dir = path.join(path.dirname(path.resolve(specFile)), 'restored');
  const f = path.join(dir, `${path.parse(file).name}_${from}_${hash}.mp4`);
  if (!fs.existsSync(f)) {
    fs.mkdirSync(dir, { recursive: true });
    const t0 = Date.now();
    const part = f.replace(/\.mp4$/, '.part.mp4'); // renamed when whole, so a killed render leaves no half copy
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(from), '-t', String(len), '-i', file,
      '-vf', `fps=${FPS},${RESTORE_FILTER}`, '-c:v', 'libx264', '-crf', '12', '-preset', 'fast', '-pix_fmt', 'yuv420p',
      '-c:a', 'aac', '-b:a', '192k', part], { stdio: ['ignore', 'ignore', 'inherit'] });
    fs.renameSync(part, f);
    console.log(`restored ${path.relative(ROOT, f)} (${((Date.now() - t0) / 1000).toFixed(0)} s for ${len} s)`);
  }
  // The renderer seeks offset + t - pre (a still: offset + t), the copy's first frame.
  return { file: f, offset: -(s.t - (s.still ? 0 : s.pre)) };
}

// The match's downloaded section of a YouTube VOD (which starts at the match's
// Start), or the whole VOD file (a Twitch VOD, or a YouTube one saved as `local`):
// { file, offset } with offset the file time of the match's Start.
function sourceVideo(key, match) {
  const vod = data.vods[key];
  if (!vod) throw new Error(`no VOD ${key} in map-data.json`);
  const starts = vod.timestamps.filter((t) => /^start$/i.test(t.text.trim())).map((t) => t.t).sort((a, b) => a - b);
  const matchStart = starts[match - 1] ?? 0;
  if (vod.source !== 'youtube') return { file: path.join(ROOT, 'vod_review', key), offset: matchStart };
  const id = new URL(vod.youtube).searchParams.get('v') || vod.youtube.split('/').pop();
  const dir = path.join(ROOT, 'vod_review/youtube/source');
  const f = fs.readdirSync(dir).find((n) => n.startsWith(`${id}_${matchStart}-`));
  if (f) return { file: path.join(dir, f), offset: 0 };
  if (vod.local) return { file: path.join(ROOT, 'vod_review', vod.local), offset: matchStart };
  throw new Error(`no download of ${id} from ${matchStart}s in ${dir}: run map-my-vod's video step first`);
}

// PNG frames for every map/zoom scene, drawn in the app in its read-only mode (?shortframes,
// app.js EMBED: nothing is saved), served here on SERVER_PORT: one still for a scene that
// doesn't move, otherwise one per output frame.
async function mapFrames() {
  if (!spec.scenes.some((s) => s.type === 'map' || s.type === 'zoom')) return;
  const { server } = require(path.join(ROOT, 'app/server.js'));
  await new Promise((ok, fail) => server.once('error', (e) => fail(e.code === 'EADDRINUSE'
    ? new Error(`port ${SERVER_PORT} is taken (another render, or a leftover server: lsof -iTCP:${SERVER_PORT})`) : e)).listen(SERVER_PORT, ok));
  try {
    await render({
      url: `http://localhost:${SERVER_PORT}/?shortframes`, w: MAP.w, h: MAP.h, dpr: MAP.dpr,
      cfg: { map: spec.map, types: spec.types, bg: BG },
      scripts: [path.join(ROOT, '.claude/skills/map-my-vod/scripts/setup.js'), path.join(HERE, 'mapframes.js')],
      pull: async (_, evaluate) => {
        for (const [i, s] of spec.scenes.entries()) {
          if (s.type !== 'map' && s.type !== 'zoom') continue;
          const dir = path.join(tmp, `map${i}`);
          fs.mkdirSync(dir);
          const n = ST.mapMoving(s) ? Math.round(s.dur * FPS) : 1;
          for (let f = 0; f < n; f++) {
            const png = await evaluate(`shortFrame(${JSON.stringify(ST.mapView(spec, s, f / FPS))}, ${JSON.stringify(ST.mapOpts(spec, s, f / FPS))})`);
            fs.writeFileSync(path.join(dir, `${String(f).padStart(4, '0')}.png`), Buffer.from(png.split(',')[1], 'base64'));
          }
        }
      },
    });
  } finally {
    server.closeAllConnections();
    await new Promise((ok) => server.close(ok));
  }
}

// Draws the caption PNGs captionTimeline listed (W × CAPTION.h, transparent) with
// ST.drawCaption: shrunk to fit when a chunk is too wide.
async function captionImages() {
  const page = path.join(tmp, 'captions.html');
  fs.writeFileSync(page, '<!doctype html><html><body style="margin:0"></body></html>');
  const draw = path.join(tmp, 'captions.js');
  fs.writeFileSync(draw, `
    window.cap = async (words, hot) => {
      const c = document.createElement('canvas');
      c.width = ${W}; c.height = ${CAPTION.h};
      await document.fonts.load(ShortTimeline.capFont(${CAPTION.size}));
      window.capSize = ShortTimeline.drawCaption(c.getContext('2d'), words, hot, ${JSON.stringify(CAPTION)});
      return c.toDataURL('image/png');
    };
    true;`);
  await render({ url: 'file://' + page, w: W, h: CAPTION.h, scripts: [TIMELINE, draw], pull: async (_, evaluate) => {
    const shrunk = new Map();
    for (const [k, c] of captionCues.entries()) {
      if (c.blank) continue;
      const png = await evaluate(`cap(${JSON.stringify(c.text)}, ${c.hot})`);
      fs.writeFileSync(path.join(tmp, `cap_${k}.png`), Buffer.from(png.split(',')[1], 'base64'));
      const size = await evaluate('window.capSize');
      if (size < CAPTION.size) shrunk.set(c.text.join(' '), size);
    }
    for (const [text, size] of shrunk) console.error(`caption shrunk to ${size}px to fit: "${text}"`);
  } });
  sh('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', `color=c=black@0.0:s=${W}x${CAPTION.h},format=rgba`,
    '-frames:v', '1', path.join(tmp, 'cap_blank.png')]);
}

// The full-frame background of each scene, with a header above the band:
// spec.headers.clip on clips, spec.headers.map on map and zoom scenes. A header
// is { logo, round?, text, sub }: the logo (round for a square avatar, as YouTube
// shows it) left of the text, in the series' condensed heavy italic.
async function cards() {
  // The small header (captions under it) once there's a voiceover, or when the spec places the
  // captions (captionTop): a draft rendered before the recording then looks like the final.
  const compact = !!voice || spec.captionTop != null;
  for (const [i, s] of spec.scenes.entries()) {
    const h = spec.headers?.[s.header || (s.type === 'clip' ? 'clip' : 'map')] || {};
    const logo = h.logo && 'file://' + path.join(ROOT, h.logo);
    const k = ST.peopleScale(spec, s.people?.length || 1); // a long list shrinks to fit
    const people = s.type === 'card' ? `<div class="people"><div class="stack">${(s.people || []).map((p) => `<div class="person">
  ${p.logo ? `<img src="file://${path.join(ROOT, p.logo)}"${p.round ? ' class="round"' : ''}>` : ''}
  <div><div class="text">${esc(p.text)}</div>${p.sub ? `<div class="sub">${esc(p.sub)}</div>` : ''}</div></div>`).join('')}</div></div>` : '';
    const html = `<!doctype html><html><head><style>
  html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; background: ${BG}; }
  .top { position: absolute; left: 64px; right: 64px; top: ${compact ? HEADER_TOP : 152}px; height: ${compact ? 282 - 152 - 6 : BAND.top - 152 - 14}px;
    display: flex; align-items: center; gap: ${compact ? 20 : 28}px; color: #fff;
    font-family: 'Avenir Next Condensed'; font-weight: 800; font-style: italic; text-transform: uppercase; }
  .top img { width: ${compact ? 88 : 150}px; height: ${compact ? 88 : 150}px; object-fit: contain; flex: none; }
  .top img.round { border-radius: 50%; }
  .text { font-size: ${compact ? 46 : 76}px; line-height: 0.95; white-space: nowrap; }
  .sub { font-size: ${compact ? 28 : 38}px; color: #f5c518; margin-top: ${compact ? 4 : 8}px; white-space: nowrap; text-transform: none; }
  .people { position: absolute; left: 90px; right: 90px; top: ${ST.peopleBox(spec).top}px; height: ${ST.peopleBox(spec).h}px; display: flex; align-items: center; justify-content: center;
    color: #fff; font-family: 'Avenir Next Condensed'; font-weight: 800; font-style: italic; text-transform: uppercase; }
  .stack { display: flex; flex-direction: column; gap: ${70 * k}px; } /* logos above one another, left-aligned, the block centred */
  .person { display: flex; align-items: center; gap: ${40 * k}px; }
  .person img { width: ${220 * k}px; height: ${220 * k}px; object-fit: contain; flex: none; }
  .person img.round { border-radius: 50%; }
  .person .text { font-size: ${96 * k}px; }
  .person .sub { font-size: ${44 * k}px; margin-top: ${10 * k}px; }
</style></head><body>${h.text || logo ? `<div class="top">
  ${logo ? `<img src="${logo}"${h.round ? ' class="round"' : ''}>` : ''}
  <div><div class="text">${esc(h.text)}</div><div class="sub">${esc(h.sub)}</div></div>
</div>` : ''}${s.type === 'card' && s.t == null ? people : ''}</body></html>`;
    fs.writeFileSync(path.join(tmp, `card${i}.html`), html);
    await render({ url: 'file://' + path.join(tmp, `card${i}.html`), w: W, h: H, screenshot: path.join(tmp, `card${i}.png`) });
    if (s.type === 'card' && s.t != null) {
      // Over a clip: the people on their own, transparent, to go over it.
      fs.writeFileSync(path.join(tmp, `people${i}.html`), html.replace(/background: [^;]+;/, 'background: transparent;')
        .replace(/<body>[\s\S]*<\/body>/, () => `<body>${people}</body>`));
      await render({ url: 'file://' + path.join(tmp, `people${i}.html`), w: W, h: H, transparent: true, screenshot: path.join(tmp, `people${i}.png`) });
    }
  }
}

// The arrows drawn on clip freezes: frames the size of the clip's 4:5 crop
// (transparent), the arrow growing from `from` to `to` (output px) over ARROW_DRAW s,
// then held (ST.drawArrow).
async function arrowFrames() {
  const jobs = spec.scenes.flatMap((s, i) => (s.type === 'clip' ? (s.freeze || []).map((f, k) => ({ i, k, arrow: f.arrow })) : []))
    .filter((j) => j.arrow);
  if (!jobs.length) return;
  const page = path.join(tmp, 'arrows.html');
  fs.writeFileSync(page, '<!doctype html><html><body style="margin:0"></body></html>');
  const draw = path.join(tmp, 'arrows.js');
  fs.writeFileSync(draw, `
    window.arrow = (from, to, p) => {
      const c = document.createElement('canvas');
      c.width = ${W}; c.height = ${ST.CH};
      ShortTimeline.drawArrow(c.getContext('2d'), from, to, p);
      return c.toDataURL('image/png');
    };
    true;`);
  await render({ url: 'file://' + page, w: W, h: ST.CH, scripts: [TIMELINE, draw], pull: async (_, evaluate) => {
    for (const { i, k, arrow } of jobs) {
      const dir = path.join(tmp, `arrow${i}_${k}`);
      fs.mkdirSync(dir);
      const n = Math.round(ARROW_DRAW * FPS);
      for (let f = 0; f <= n; f++) {
        const png = await evaluate(`arrow(${JSON.stringify(arrow.from)}, ${JSON.stringify(arrow.to)}, ${ease(f / n)})`);
        fs.writeFileSync(path.join(dir, `${String(f).padStart(4, '0')}.png`), Buffer.from(png.split(',')[1], 'base64'));
      }
    }
  } });
}

// A still with `pop`, `rings`, `arrows` or `shapes`: every frame of its 4:5 crop drawn on a
// canvas by ST.drawStill (the VOD frame, the pieces growing over a dimmed picture, pink
// highlight boxes, and the rings, arrows and shapes drawn in).
async function stillFrames() {
  const jobs = spec.scenes.map((s, i) => ({ s, i })).filter(({ s }) => s.type === 'clip' && s.still && (s.pop || s.rings || s.arrows || s.shapes));
  if (!jobs.length) return;
  for (const { s, i } of jobs) {
    const { file, offset } = clipSource(s);
    sh('ffmpeg', ['-v', 'error', '-y', '-ss', String(offset + s.t), '-i', file, '-frames:v', '1', path.join(tmp, `stillsrc${i}.png`)]);
  }
  const page = path.join(tmp, 'still.html');
  fs.writeFileSync(page, '<!doctype html><html><body style="margin:0"></body></html>');
  const draw = path.join(tmp, 'still.js');
  fs.writeFileSync(draw, `
    const imgs = {};
    // A file:// image would taint the canvas: the frame comes in once as a data URL.
    window.setImg = (key, src) => { imgs[key] = new Promise((ok) => { const m = new Image(); m.onload = () => ok(m); m.src = src; }); return true; };
    window.still = async (src, s, t) => {
      const img = await imgs[src];
      const c = document.createElement('canvas');
      c.width = ${W}; c.height = ${ST.CH};
      ShortTimeline.drawStill(c.getContext('2d'), img, s, t);
      return c.toDataURL('image/png');
    };
    true;`);
  await render({ url: 'file://' + page, w: W, h: ST.CH, scripts: [TIMELINE, draw], pull: async (_, evaluate) => {
    for (const { s, i } of jobs) {
      const dir = path.join(tmp, `still${i}`);
      fs.mkdirSync(dir);
      const n = Math.round((s.pre + s.post) * FPS);
      const src = `s${i}`;
      await evaluate(`setImg(${JSON.stringify(src)}, ${JSON.stringify('data:image/png;base64,' + fs.readFileSync(path.join(tmp, `stillsrc${i}.png`)).toString('base64'))})`);
      for (let f = 0; f < n; f++) {
        const png = await evaluate(`still(${JSON.stringify(src)}, ${JSON.stringify({ pop: s.pop, rings: s.rings, arrows: s.arrows, shapes: s.shapes, inset: s.inset, crop: s.crop })}, ${f / FPS})`);
        fs.writeFileSync(path.join(dir, `${String(f).padStart(4, '0')}.png`), Buffer.from(png.split(',')[1], 'base64'));
      }
    }
  } });
}

// The numbered list items of clips with `bullets` (ST.drawBullet), transparent PNGs.
async function bulletImages() {
  const jobs = spec.scenes.flatMap((s, i) => (s.bullets ? s.bullets.items.map((b, k) => ({ i, k, n: k + 1, text: b.text })) : []));
  if (!jobs.length) return;
  const page = path.join(tmp, 'bullets.html');
  fs.writeFileSync(page, '<!doctype html><html><body style="margin:0"></body></html>');
  const draw = path.join(tmp, 'bullets.js');
  fs.writeFileSync(draw, `
    window.bullet = async (n, text) => {
      const c = document.createElement('canvas');
      c.width = 900; c.height = 100;
      await document.fonts.load(ShortTimeline.capFont(62));
      ShortTimeline.drawBullet(c.getContext('2d'), n, text);
      return c.toDataURL('image/png');
    };
    true;`);
  await render({ url: 'file://' + page, w: 900, h: 100, scripts: [TIMELINE, draw], pull: async (_, evaluate) => {
    for (const { i, k, n, text } of jobs) {
      const png = await evaluate(`bullet(${n}, ${JSON.stringify(text)})`);
      fs.writeFileSync(path.join(tmp, `bullet${i}_${k}.png`), Buffer.from(png.split(',')[1], 'base64'));
    }
  } });
}

// One scene as a 1080×1920 H.264/AAC file with identical settings, so they concat without re-encoding.
function segment(s, i) {
  const file = path.join(tmp, `seg${i}.mp4`);
  const card = ['-loop', '1', '-framerate', String(FPS), '-i', path.join(tmp, `card${i}.png`)];
  let inputs, dur, content, audio;
  if (s.type === 'clip') {
    dur = s.pre + s.post;
    const { file: src, offset } = clipSource(s);
    // A `still` shows the frame at t for the whole scene, without the clip's sound.
    inputs = [...card, '-ss', String(offset + s.t - (s.still ? 0 : s.pre)), '-t', String(s.still ? 1 : dur), '-i', src];
    // The 4:5 crop of the 16:9 VOD (the centre, or `crop`), filling the band's width.
    content = `[1:v]${s.still ? `trim=end_frame=1,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=${dur},` : ''}fps=${FPS},crop=${s.crop ? ffCrop(s.crop) : 'ih*4/5:ih'},scale=${W}:${W * 5 / 4}:flags=lanczos,setsar=1[c]`;
    audio = s.still
      ? `aevalsrc=0:c=stereo:s=48000:d=${dur}[a]`
      : `[1:a]aresample=48000,volume=${spec.volume ?? 1},afade=t=in:d=0.12,afade=t=out:st=${dur - 0.2}:d=0.2[a]`;
    // One inset or a list of them.
    const insets = [s.inset || []].flat();
    if (insets.length) {
      const y0 = BAND.top + (BAND.h - W * 5 / 4) / 2;
      const head = content.replace(/\[c\]$/, '[main]').replace('[1:v]', `[1:v]split=${insets.length + 1}[full]${insets.map((_, k) => `[crop${k}]`).join('')};[full]`);
      content = head + insets.map((n, k) => {
        const { crop: [x, y, w, h], show } = n, { x: ix, y: iy, w: iw, h: ih, plate: [px, py, pw, ph] } = ST.insetBox(n);
        // `show`: only from show[0] (to show[1]) s into the clip.
        const when = show ? `:enable='between(t,${show[0]},${show[1] ?? 1e6})'` : '';
        const from = k ? `[ov${k - 1}]` : '[main]', to = k === insets.length - 1 ? '[c]' : `[ov${k}]`;
        const frozen = s.still ? `trim=end_frame=1,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=${dur},` : '';
        // Over a dark plate so it reads against the gameplay behind it.
        return `;[crop${k}]${frozen}fps=${FPS},crop=${w}:${h}:${x}:${y},scale=${iw}:${ih}:flags=lanczos,setsar=1[ins${k}]` +
          `;${from}drawbox=x=${px}:y=${py - y0}:w=${pw}:h=${ph}:color=black@0.55:t=fill${when}[plate${k}]` +
          `;[plate${k}][ins${k}]overlay=x=${ix}:y=${iy - y0}${when}${to}`;
      }).join('');
    }
    if (s.freeze?.length || s.cut?.length) {
      // The clip as pieces: played spans between the cuts, and stills where it freezes
      // (the last frame shown before the freeze, so the clip resumes on a new frame).
      const pieces = ST.clipPieces(s, dur);
      const frame = (x) => Math.round(x * FPS);
      let nextInput = 2;
      const v = pieces.map((q, j) => {
        if (q.still == null) return `[cv${j}]trim=start_frame=${frame(q.from)}:end_frame=${frame(q.to)},setpts=PTS-STARTPTS,format=yuv420p[p${j}]`;
        const still = `[cv${j}]trim=start_frame=${Math.max(frame(q.still) - 1, 0)}:end_frame=${Math.max(frame(q.still), 1)},setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=${q.dur - 1 / FPS}`;
        const dir = path.join(tmp, `arrow${i}_${q.k}`);
        if (!fs.existsSync(dir)) return `${still},format=yuv420p[p${j}]`;
        inputs.push('-framerate', String(FPS), '-i', path.join(dir, '%04d.png'));
        return `${still}[s${j}];[${nextInput++}:v]tpad=stop_mode=clone:stop_duration=${q.dur}[ar${j}];[s${j}][ar${j}]overlay=0:0:shortest=1,format=yuv420p[p${j}]`;
      });
      const a = pieces.map((q, j) => (q.still == null
        ? `[ca${j}]atrim=${q.from}:${q.to},asetpts=PTS-STARTPTS`
        : `aevalsrc=0:c=stereo:s=48000:d=${q.dur}`) + `,aresample=48000,aformat=channel_layouts=stereo[q${j}]`);
      const labels = (x) => pieces.map((_, j) => `[${x}${j}]`).join('');
      content = content.replace(/\[c\]$/, `[whole];[whole]split=${pieces.length}${labels('cv')};`) + v.join(';') +
        `;${labels('p')}concat=n=${pieces.length}:v=1:a=0[c]`;
      dur = pieces.reduce((n, q) => n + (q.still == null ? q.to - q.from : q.dur), 0);
      if (s.still) throw new Error(`scene ${i + 1}: a still can't freeze or cut`);
      const played = pieces.map((q, j) => (q.still == null ? `[ca${j}]` : '')).join('');
      audio = `[1:a]asplit=${pieces.filter((q) => q.still == null).length}${played};${a.join(';')};${labels('q')}concat=n=${pieces.length}:v=0:a=1,volume=${spec.volume ?? 1},afade=t=in:d=0.12,afade=t=out:st=${dur - 0.2}:d=0.2[a]`;
    }
    // A drawn still's frames replace the clip (before the bullets, which go over them).
    const frames = path.join(tmp, `still${i}`);
    if (s.still && fs.existsSync(frames)) {
      inputs = [...card, '-framerate', String(FPS), '-i', path.join(frames, '%04d.png')];
      content = `[1:v]setsar=1[c]`;
    }
    if (s.bullets) {
      // Each item over the clip from its `at`, fading in (the ones not `hot` dimmed).
      const y0 = BAND.top + (BAND.h - W * 5 / 4) / 2, gap = s.bullets.gap ?? 112;
      content = content.replace(/\[c\]$/, '[b0]') + s.bullets.items.map((b, k) => {
        const n = inputs.filter((x) => x === '-i').length;
        inputs.push('-loop', '1', '-framerate', String(FPS), '-t', String(dur), '-i', path.join(tmp, `bullet${i}_${k}.png`));
        const dim = (s.bullets.hot != null && k !== s.bullets.hot) || b.lit != null ? ',colorchannelmixer=aa=0.35' : '';
        const fade = b.at > 0 ? `,fade=t=in:st=${b.at}:d=0.25:alpha=1` : '';
        const xy = `x=${s.bullets.at[0]}:y=${s.bullets.at[1] - y0 + k * gap}:eof_action=pass`, out = k === s.bullets.items.length - 1 ? 'c' : `b${k + 1}`;
        // `lit`: dimmed until then, then the full item fades in over the dimmed one.
        if (b.lit != null) return `;[${n}:v]format=rgba,split[bd${k}][bl${k}];[bd${k}]${dim.slice(1)}${fade}[bi${k}];[bl${k}]fade=t=in:st=${b.lit}:d=0.25:alpha=1[bf${k}];[b${k}][bi${k}]overlay=${xy}[bm${k}];[bm${k}][bf${k}]overlay=${xy}[${out}]`;
        return `;[${n}:v]format=rgba${dim}${fade}[bi${k}];[b${k}][bi${k}]overlay=${xy}[${out}]`;
      }).join('');
    }
    if (s.hold) {
      content = content.replace(/\[c\]$/, `[held];[held]tpad=stop_mode=clone:stop_duration=${s.hold}[c]`);
      audio = audio.replace(/\[a\]$/, `,apad=pad_dur=${s.hold}[a]`);
      dur += s.hold;
    }
  } else if (s.type === 'card' && s.t != null) {
    // The clip under the people, blurred and dimmed, silent.
    dur = s.dur;
    const { file: src, offset } = clipSource(s);
    inputs = [...card, '-ss', String(offset + s.t), '-t', String(dur), '-i', src,
      '-loop', '1', '-framerate', String(FPS), '-i', path.join(tmp, `people${i}.png`)];
    content = `[1:v]fps=${FPS},crop=${s.crop ? ffCrop(s.crop) : 'ih*4/5:ih'},scale=${W}:${ST.CH}:flags=lanczos,setsar=1,` +
      `gblur=sigma=${ST.CARD_BLUR},drawbox=x=0:y=0:w=iw:h=ih:color=${BG.replace('#', '0x')}@${s.dim ?? ST.CARD_DIM}:t=fill[bgc];` +
      `[2:v]format=rgba,crop=${W}:${ST.CH}:0:${ST.CLIP_TOP}[ppl];[bgc][ppl]overlay=0:0:shortest=1[c]`;
    audio = `aevalsrc=0:c=stereo:s=48000:d=${dur}[a]`;
  } else if (s.type === 'card') {
    // All on the card: nothing over it.
    dur = s.dur;
    inputs = [...card, '-f', 'lavfi', '-t', String(dur), '-i', 'anullsrc=r=48000:cl=stereo'];
    content = `color=c=black@0.0:s=2x2:d=${dur},format=rgba[c]`;
    audio = `[1:a]anull[a]`;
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
