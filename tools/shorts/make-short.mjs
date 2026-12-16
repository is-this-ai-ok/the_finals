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
//       show lists POI or secondary-icon ids drawn whatever spec.types says (map
//       and zoom scenes); spec.iconLabels ({ id: text }) names them
//       arrows are named in spec.arrows ({ id: { from, to } or { path: [[x, y], …] },
//       plus cross?: [x, y], marks?: [{ at: [x, y], icon: 'up' }] }); `draw` animates one
//       in, `hot` pulses it with a glow, `dim` fades it behind the hot one, `color`
//       draws it in another colour than the enemy red, `cross` (true or [start, end])
//       puts an X at its cross point and fades the rest to a dashed line, `pause` (s)
//       stops a drawing arrow that long at its first mark, highlighting it
//   { type: "zoom", dur, move, from, to, hilite? }    eases from one view to the other over `move` s
//   { type: "clip", t, pre, post, full?, inset?, hold?, still?, vod?, match?, header?, crop? }
//       the VOD from t - pre to t + post, its audio at spec.volume (default 1);
//       vod/match take it from another VOD than spec.vod/spec.match; header names the
//       spec.headers entry above it (default "clip"); crop: [x, y, w, h] (VOD px, 4:5) is
//       the part it shows (default the centre, full height; smaller zooms in); still shows the frame at t,
//       silent, for pre + post s; on a still, pop: [{ crop: [x, y, w, h] VOD px, from: [x, y, w],
//       to: [x, y, w] (output px, w its width), show: [grow, back?], move, highlight?: [x, y, w, h]
//       crop px }] shows a piece of the VOD at `from`, grows it to `to` (dimming the
//       picture) over `move` s from `grow` and eases it back by `back` (scene s), its
//       highlight boxed in pink once grown; rings: [{ at, c: [x, y], rx, ry, color? }] draws a
//       yellow (or `color`) ellipse (output px) in at `at` s; arrows: [{ at, from, to, color? }]
//       grows a yellow (or `color`) arrow (output px) in at `at` s; shapes: [{ at, pts: [[x, y], …],
//       color? }] traces a closed yellow (or `color`) outline (a box or polygon, output px) in
//       at `at` s (all three from the Shorts tab's drawings: tools/shorts/idea-marks.mjs); bullets: { at: [x, y], gap?, items: [{ at, text }] }
//       numbers the items in a list (top left at `at`, output px), each fading in `at` s
//       into the clip; inset (one or a list) = { crop: [x, y, w, h] VOD px,
//       at: [x, y] output px, scale } puts a piece the 4:5 crop drops (e.g. the
//       health bar) back over the clip; hold (s) freezes its last frame that long
//       (part of the scene's length); freeze: [{ at, dur, arrow?: { from, to } }] stops
//       the picture `at` s into the clip (from t - pre) for `dur` s, drawing a yellow
//       arrow (output px) on it; cut: [[a, b], …] drops those seconds of the clip.
//       Freezes and cuts change the scene's length but not the voice, which plays on
// spec.headers ({ clip, map, …named }) credit the footage and the map above the band.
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
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { freePort, render } from '../../.claude/skills/map-my-vod/scripts/cdp.mjs';

const FPS = 30;
// The strip between the header and the band; text sits on its bottom, just above the band.
const CAPTION = { top: 282, h: 64, size: 52, words: 4, chars: 24, linger: 0.6 };
let captionCues = null;
const SMALL_WORDS = new Set(['a', 'an', 'the', 'to', 'in', 'on', 'at', 'of', 'and', 'or', 'from', 'for', 'is', 'he', 'they', 'so', 'when', 'how', 'this']);
const W = 1080, H = 1920;
const BAND = { top: 352, h: 1352 };       // content area (169/240 of the height)
const MAP = { w: 540, h: 608, dpr: 2 };   // map canvas in CSS px → 1080×1216
const BG = '#111317';
const SERVER_PORT = Number(process.env.SHORT_PORT) || await freePort(); // a free port unless SHORT_PORT is set, so Shorts can render at once
const MUSIC_GAP = 1.5, MUSIC_RAMP = 0.4; // voice pauses the music rises in; its ease (s)
const MUSIC_XFADE = 2;                  // crossfade where a spec.musicLoop stretch repeats (s)
const ARROW_DRAW = 0.4;                  // how long a clip freeze's arrow takes to draw in (s)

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
// A clip's own `vod`/`match` override the spec's, so one Short can use several VODs.
const sources = new Map();
const clipSource = (s) => {
  const key = `${s.vod || spec.vod}#${s.match || spec.match || 1}`;
  if (!sources.has(key)) sources.set(key, sourceVideo(s.vod || spec.vod, s.match || spec.match || 1));
  return sources.get(key);
};
spec.scenes.filter((s) => s.type === 'clip').forEach(clipSource);

// spec.captionTop moves the captions (e.g. into the band's bottom third); the header
// then drops into their old strip, right above the band.
if (spec.captionTop != null) CAPTION.top = spec.captionTop;
// spec.captionSize (px) scales the caption text; the strip grows with it.
if (spec.captionSize) Object.assign(CAPTION, { size: spec.captionSize, h: Math.round(spec.captionSize * 64 / 52) });
// Below y 728 TikTok's buttons cover x ≥ 936, so captions there stay centred but
// no wider than twice the room left of it (776 px); higher up they may span W − 120.
const CAPTION_W = CAPTION.top + CAPTION.h > 728 ? 2 * (936 - 8 - W / 2) : W - 120;
const HEADER_TOP = CAPTION.top > BAND.top ? BAND.top - 6 - (282 - 152 - 6) : 152;
// How much a clip's freezes, cuts and end hold add to its pre + post (s).
const clipExtra = (s) => (s.hold || 0) + (s.freeze || []).reduce((n, f) => n + f.dur, 0) - (s.cut || []).reduce((n, [a, b]) => n + b - a, 0);
const voice = spec.voiceover && voiceTimeline();

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'short-'));
const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const lerp = (a, b, k) => a + (b - a) * k;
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

// Scene lengths from the voiceover. Walks every scene's `vo` ranges in order: a
// range that doesn't start where the previous one ended had a pause cut before
// it, which becomes `gap` s of quiet at the end of the previous range. Sets each
// scene's length and returns the cut list plus a recording → Short time map.
function voiceTimeline() {
  const { gap = 0.15, tail = 0.8 } = spec.voiceover;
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
    return { start: rs[0].out, end: last.out + last.b - last.a + (last.hold ? Math.min(last.pad, CAPTION.linger) : last.pad) };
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
  const spans = [];
  for (const r of voice.ranges.filter((x) => !x.silent)) {
    const [a, b] = [r.out, r.out + r.b - r.a];
    if (spans.length && a - spans.at(-1)[1] < MUSIC_GAP) spans.at(-1)[1] = b;
    else spans.push([a, b]);
  }
  // 1 while the voice is on, ramping to 0 around each span.
  const duck = spans.map(([a, b]) => `clip(min((t-${(a - MUSIC_RAMP).toFixed(3)})/${MUSIC_RAMP},(${(b + MUSIC_RAMP).toFixed(3)}-t)/${MUSIC_RAMP}),0,1)`)
    .reduce((x, y) => `max(${x},${y})`);
  return `'${high}-${(high - low).toFixed(4)}*${duck}'`;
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

// PNG frames for every map/zoom scene, drawn in the read-only app: one still
// for a scene that doesn't move, otherwise one per output frame.
async function mapFrames() {
  const site = path.join(tmp, 'site');
  execFileSync('node', [path.join(ROOT, 'app/build-static.js'), site], { stdio: 'ignore' });
  const server = spawn('python3', ['-m', 'http.server', String(SERVER_PORT)], { cwd: site, stdio: 'ignore' });
  // A server left on the port (e.g. by a killed render) makes this one quit, and the page would hang on the old site.
  let quit = false;
  server.on('exit', () => (quit = true));
  await new Promise((r) => setTimeout(r, 800));
  if (quit) throw new Error(`port ${SERVER_PORT} is taken (another render, or a leftover server: lsof -iTCP:${SERVER_PORT})`);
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
          const moving = s.type === 'zoom' || s.arrows?.some((a) => a.draw || a.hot || Array.isArray(a.cross)) || [s.rings, s.cones, s.shapes].some((l) => l?.some((x) => x.draw));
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
    show: s.show,
    iconLabels: spec.iconLabels,
    labels: spec.labels?.[view],
    labelsFrom: s.type === 'zoom' ? spec.labels?.[s.from] : undefined,
    labelMix: s.type === 'zoom' ? ease(t / s.move) : 1,
    arrows: (s.arrows || []).map((a) => ({
      ...spec.arrows[a.id],
      ...drawn(spec.arrows[a.id], a, t),
      glow: a.hot ? 0.5 - 0.5 * Math.cos(t * Math.PI * 2 / 1.2) : 0, // one pulse per 1.2 s
      dim: !!a.dim,
      color: a.color,
      // `cross`: true, or [start, end] s to pop the X in.
      crossK: Array.isArray(a.cross) ? ease((t - a.cross[0]) / (a.cross[1] - a.cross[0])) : a.cross ? 1 : 0,
    })),
    rings: (s.rings || []).map((r) => ({ ...r, p: r.draw ? ease((t - r.draw[0]) / (r.draw[1] - r.draw[0])) : 1 })),
    cones: (s.cones || []).map((c) => ({ ...c, p: c.draw ? ease((t - c.draw[0]) / (c.draw[1] - c.draw[0])) : 1 })),
    shapes: (s.shapes || []).map((x) => ({ ...x, p: x.draw ? ease((t - x.draw[0]) / (x.draw[1] - x.draw[0])) : 1 })),
  };
}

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
      while (width() > ${CAPTION_W} && size > 36) size -= 2;
      window.capSize = size;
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
  for (const [i, s] of spec.scenes.entries()) {
    const h = spec.headers?.[s.header || (s.type === 'clip' ? 'clip' : 'map')] || {};
    const logo = h.logo && 'file://' + path.join(ROOT, h.logo);
    const html = `<!doctype html><html><head><style>
  html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; background: ${BG}; }
  .top { position: absolute; left: 64px; right: 64px; top: ${voice ? HEADER_TOP : 152}px; height: ${voice ? 282 - 152 - 6 : BAND.top - 152 - 14}px;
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

// The arrows drawn on clip freezes: frames the size of the clip's 4:5 crop
// (transparent), the arrow growing from `from` to `to` (output px) over ARROW_DRAW s,
// then held: series yellow with a dark outline, so it reads on any footage.
async function arrowFrames() {
  const jobs = spec.scenes.flatMap((s, i) => (s.type === 'clip' ? (s.freeze || []).map((f, k) => ({ i, k, arrow: f.arrow })) : []))
    .filter((j) => j.arrow);
  if (!jobs.length) return;
  const ch = W * 5 / 4, top = BAND.top + (BAND.h - ch) / 2;
  const page = path.join(tmp, 'arrows.html');
  fs.writeFileSync(page, '<!doctype html><html><body style="margin:0"></body></html>');
  const draw = path.join(tmp, 'arrows.js');
  fs.writeFileSync(draw, `
    window.arrow = (from, to, p) => {
      const c = document.createElement('canvas');
      c.width = ${W}; c.height = ${ch};
      const g = c.getContext('2d');
      const [x0, y0] = [from[0], from[1] - ${top}], [x1, y1] = [to[0], to[1] - ${top}];
      const len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len;
      const head = 54, d = len * p;
      if (d < 1) return c.toDataURL('image/png');
      const ex = x0 + ux * d, ey = y0 + uy * d, h = Math.min(head, d);
      const nx = ex - ux * h * 0.8, ny = ey - uy * h * 0.8;
      const shape = () => {
        g.beginPath();
        g.moveTo(x0, y0); g.lineTo(nx, ny);
      };
      const tip = () => {
        g.beginPath();
        g.moveTo(ex, ey);
        g.lineTo(ex - ux * h - uy * h * 0.6, ey - uy * h + ux * h * 0.6);
        g.lineTo(ex - ux * h + uy * h * 0.6, ey - uy * h - ux * h * 0.6);
        g.closePath();
      };
      g.lineCap = 'round'; g.lineJoin = 'round';
      shape(); g.lineWidth = 30; g.strokeStyle = 'rgba(17,19,23,0.9)'; g.stroke();
      tip(); g.lineWidth = 12; g.stroke();
      shape(); g.lineWidth = 18; g.strokeStyle = '#f5c518'; g.stroke();
      tip(); g.fillStyle = '#f5c518'; g.fill();
      return c.toDataURL('image/png');
    };
    true;`);
  await render({ url: 'file://' + page, w: W, h: ch, scripts: [draw], pull: async (_, evaluate) => {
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

// A still with `pop`, `rings`, `arrows` or `shapes`: every frame of its 4:5 crop drawn on a canvas — the
// VOD frame, the pieces growing from their corners to the middle over a dimmed
// picture, pink highlight boxes, and yellow (or coloured) rings, arrows and shapes drawn in.
async function stillFrames() {
  const jobs = spec.scenes.map((s, i) => ({ s, i })).filter(({ s }) => s.type === 'clip' && s.still && (s.pop || s.rings || s.arrows || s.shapes));
  if (!jobs.length) return;
  const ch = W * 5 / 4, top = BAND.top + (BAND.h - ch) / 2;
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
    const load = (key) => imgs[key];
    const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
    window.still = async (src, s, t) => {
      const img = await load(src);
      const c = document.createElement('canvas');
      c.width = ${W}; c.height = ${ch};
      const g = c.getContext('2d');
      const [sx, sy, sw, sh] = s.crop || [(img.width - img.height * 4 / 5) / 2, 0, img.height * 4 / 5, img.height];
      g.drawImage(img, sx, sy, sw, sh, 0, 0, ${W}, ${ch});
      // Insets as on a played clip: the piece over a dark plate, under the dimming.
      for (const { crop: [cx, cy, cw, chh], at: [ix, iy], scale = 1 } of [s.inset || []].flat()) {
        const iw = Math.round(cw * scale / 2) * 2, ih = Math.round(chh * scale / 2) * 2;
        g.fillStyle = 'rgba(0,0,0,0.55)';
        g.fillRect(ix - 8, iy - ${top} - 8, iw + 16, ih + 16);
        g.drawImage(img, cx, cy, cw, chh, ix, iy - ${top}, iw, ih);
      }
      const pops = (s.pop || []).map((p) => {
        const move = p.move ?? 0.5, [a, b] = p.show;
        const k = ease((t - a) / move) * (b == null ? 1 : 1 - ease((t - (b - move)) / move));
        return { ...p, k };
      });
      const dim = Math.max(0, ...pops.map((p) => p.k));
      if (dim) { g.fillStyle = 'rgba(0,0,0,' + (0.6 * dim) + ')'; g.fillRect(0, 0, ${W}, ${ch}); }
      // The growing piece goes on top.
      for (const p of pops.sort((x, y) => x.k - y.k)) {
        const [cx, cy, cw, chh] = p.crop;
        const x = p.from[0] + (p.to[0] - p.from[0]) * p.k, y = p.from[1] + (p.to[1] - p.from[1]) * p.k - ${top};
        const w = p.from[2] + (p.to[2] - p.from[2]) * p.k, h = w * chh / cw, f = w / cw;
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
        const p = ease((t - r.at) / ${ARROW_DRAW});
        if (p <= 0) continue;
        const ring = () => { g.beginPath(); g.ellipse(r.c[0], r.c[1] - ${top}, r.rx, r.ry, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p); };
        g.lineCap = 'round';
        ring(); g.lineWidth = 16; g.strokeStyle = 'rgba(17,19,23,0.9)'; g.stroke();
        ring(); g.lineWidth = 8; g.strokeStyle = r.color || '#f5c518'; g.stroke();
      }
      // Boxes and polygons traced round from their first point, like the rings.
      for (const sh of s.shapes || []) {
        const p = ease((t - sh.at) / ${ARROW_DRAW});
        if (p <= 0) continue;
        const loop = [...sh.pts, sh.pts[0]].map(([x, y]) => [x, y - ${top}]);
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
        trace(); g.lineWidth = 16; g.strokeStyle = 'rgba(17,19,23,0.9)'; g.stroke();
        trace(); g.lineWidth = 8; g.strokeStyle = sh.color || '#f5c518'; g.stroke();
      }
      // Arrows as on a freeze, growing from \`from\` to \`to\`.
      for (const a of s.arrows || []) {
        const p = ease((t - a.at) / ${ARROW_DRAW});
        if (p <= 0) continue;
        const [x0, y0] = [a.from[0], a.from[1] - ${top}], [x1, y1] = [a.to[0], a.to[1] - ${top}];
        const len = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / len, uy = (y1 - y0) / len, d = len * p;
        const ex = x0 + ux * d, ey = y0 + uy * d, h = Math.min(54, d);
        const nx = ex - ux * h * 0.8, ny = ey - uy * h * 0.8, color = a.color || '#f5c518';
        const shaft = () => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(nx, ny); };
        const tip = () => {
          g.beginPath(); g.moveTo(ex, ey);
          g.lineTo(ex - ux * h - uy * h * 0.6, ey - uy * h + ux * h * 0.6);
          g.lineTo(ex - ux * h + uy * h * 0.6, ey - uy * h - ux * h * 0.6);
          g.closePath();
        };
        g.lineCap = 'round'; g.lineJoin = 'round';
        shaft(); g.lineWidth = 30; g.strokeStyle = 'rgba(17,19,23,0.9)'; g.stroke();
        tip(); g.lineWidth = 12; g.stroke();
        shaft(); g.lineWidth = 18; g.strokeStyle = color; g.stroke();
        tip(); g.fillStyle = color; g.fill();
      }
      return c.toDataURL('image/png');
    };
    true;`);
  await render({ url: 'file://' + page, w: W, h: ch, scripts: [draw], pull: async (_, evaluate) => {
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

// The numbered list items of clips with `bullets`: a yellow number disc and the
// text in the series' condensed heavy italic with a dark outline, transparent PNGs.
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
      const g = c.getContext('2d');
      const font = (px) => 'italic 800 ' + px + 'px "Avenir Next Condensed"';
      await document.fonts.load(font(62));
      g.beginPath(); g.arc(50, 50, 40, 0, Math.PI * 2);
      g.fillStyle = '#f5c518'; g.fill(); g.lineWidth = 6; g.strokeStyle = 'rgba(17,19,23,0.9)'; g.stroke();
      g.font = font(58); g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = '#111317'; g.fillText(String(n), 48, 53);
      let px = 62;
      g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
      const up = text.toUpperCase();
      while ((g.font = font(px), g.measureText(up).width) > 900 - 112 && px > 36) px -= 2;
      g.lineWidth = 9; g.strokeStyle = 'rgba(0,0,0,0.85)'; g.strokeText(up, 108, 72);
      g.fillStyle = '#ffffff'; g.fillText(up, 108, 72);
      return c.toDataURL('image/png');
    };
    true;`);
  await render({ url: 'file://' + page, w: 900, h: 100, scripts: [draw], pull: async (_, evaluate) => {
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
    content = `[1:v]${s.still ? `trim=end_frame=1,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=${dur},` : ''}fps=${FPS},crop=${s.crop ? s.crop.join(':') : 'ih*4/5:ih'},scale=${W}:${W * 5 / 4}:flags=lanczos,setsar=1[c]`;
    audio = s.still
      ? `aevalsrc=0:c=stereo:s=48000:d=${dur}[a]`
      : `[1:a]aresample=48000,volume=${spec.volume ?? 1},afade=t=in:d=0.12,afade=t=out:st=${dur - 0.2}:d=0.2[a]`;
    // One inset or a list of them.
    const insets = [s.inset || []].flat();
    if (insets.length) {
      const y0 = BAND.top + (BAND.h - W * 5 / 4) / 2;
      const head = content.replace(/\[c\]$/, '[main]').replace('[1:v]', `[1:v]split=${insets.length + 1}[full]${insets.map((_, k) => `[crop${k}]`).join('')};[full]`);
      content = head + insets.map(({ crop: [x, y, w, h], at: [ix, iy], scale = 1 }, k) => {
        const [iw, ih] = [Math.round(w * scale / 2) * 2, Math.round(h * scale / 2) * 2];
        const from = k ? `[ov${k - 1}]` : '[main]', to = k === insets.length - 1 ? '[c]' : `[ov${k}]`;
        const frozen = s.still ? `trim=end_frame=1,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=${dur},` : '';
        // Over a dark plate so it reads against the gameplay behind it.
        return `;[crop${k}]${frozen}fps=${FPS},crop=${w}:${h}:${x}:${y},scale=${iw}:${ih}:flags=lanczos,setsar=1[ins${k}]` +
          `;${from}drawbox=x=${ix - 8}:y=${iy - y0 - 8}:w=${iw + 16}:h=${ih + 16}:color=black@0.55:t=fill[plate${k}]` +
          `;[plate${k}][ins${k}]overlay=x=${ix}:y=${iy - y0}${to}`;
      }).join('');
    }
    if (s.freeze?.length || s.cut?.length) {
      // The clip as pieces: played spans between the cuts, and stills where it freezes
      // (the last frame shown before the freeze, so the clip resumes on a new frame).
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
    if (s.bullets) {
      // Each item over the clip from its `at`, fading in.
      const y0 = BAND.top + (BAND.h - W * 5 / 4) / 2, gap = s.bullets.gap ?? 112;
      content = content.replace(/\[c\]$/, '[b0]') + s.bullets.items.map((b, k) => {
        const n = inputs.filter((x) => x === '-i').length;
        inputs.push('-loop', '1', '-framerate', String(FPS), '-t', String(dur), '-i', path.join(tmp, `bullet${i}_${k}.png`));
        return `;[${n}:v]format=rgba,fade=t=in:st=${b.at}:d=0.25:alpha=1[bi${k}];[b${k}][bi${k}]overlay=x=${s.bullets.at[0]}:y=${s.bullets.at[1] - y0 + k * gap}:eof_action=pass[${k === s.bullets.items.length - 1 ? 'c' : `b${k + 1}`}]`;
      }).join('');
    }
    const frames = path.join(tmp, `still${i}`);
    if (s.still && fs.existsSync(frames)) {
      inputs = [...card, '-framerate', String(FPS), '-i', path.join(frames, '%04d.png')];
      content = `[1:v]setsar=1[c]`;
    }
    if (s.hold) {
      content = content.replace(/\[c\]$/, `[held];[held]tpad=stop_mode=clone:stop_duration=${s.hold}[c]`);
      audio = audio.replace(/\[a\]$/, `,apad=pad_dur=${s.hold}[a]`);
      dur += s.hold;
    }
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
