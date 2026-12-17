#!/usr/bin/env node
// Builds the "Map My VOD" YouTube files for a reviewed VOD.
//   node .claude/skills/map-my-vod/scripts/map-my-vod.mjs <vod> [thumbnail|video|description|all|matches] [--match N] [--title "<video title>"] [--out <dir>]
// <vod> is a key under `vods` in app/data/map-data.json: a vod_review/ file name,
// "<date>_yt_<video id>" for someone else's YouTube video, or
// "<date>_twitch_<video id>.mp4" for someone else's Twitch VOD (downloaded into
// vod_review/). A creator's VOD holds one or more matches between "Start" and
// "Finish" timestamps; --match N (from 1, see `matches`) picks one, and its
// timestamps are shifted so its Start is 00:00.
// Writes to vod_review/youtube/ (or --out): <name>_thumbnail.png, <name>_map-my-vod.mp4 and
// <name>.txt (YouTube description: title, credits, timestamps).
// Per-map layout (official title crop, visible map area) lives in ../maps.json.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from './cdp.mjs';

// Minimap timing (seconds): the icon flashes for FLASH, stays highlighted for
// HOLD, then the map hides. A new timestamp cuts the previous one short.
const FLASH = 3, HOLD = 1, BLINK = 0.3;
const MINIMAP_W = 380, MINIMAP_DPR = 1.4; // 532 px wide on the 1080p video
const MINIMAP_MAX_H = 400;                // CSS px; tall maps get a narrower minimap
const MARGIN = 28;                        // minimap distance from the bottom-right corner
const SERVER_PORT = 5199;
const LOGO_DIR = 'vod_review/logos';             // <creator id>.png
const CREDIT_LOGO = `${LOGO_DIR}/ape-squad.png`; // the high-res map art is by Ape Squad
const CREDITS = [
  'high-res map made by https://apesquad.org/maps',
  'tool used for mapping https://is-this-ai-ok.github.io/the_finals/',
];

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../../..');
const args = process.argv.slice(2);
const option = (name) => {
  const at = args.indexOf(name);
  return at >= 0 ? args.splice(at, 2)[1] : null;
};
const title = option('--title');
const matchArg = option('--match');
const outArg = option('--out');
const [vodFile, mode = 'all'] = args;
if (!vodFile || !['thumbnail', 'video', 'description', 'all', 'matches'].includes(mode)) {
  console.error('usage: map-my-vod.mjs <vod> [thumbnail|video|description|all|matches] [--match N] [--title "<video title>"] [--out <dir>]');
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'app/data/map-data.json'), 'utf8'));
const vod = data.vods?.[vodFile];
if (!vod) throw new Error(`no timestamps for ${vodFile} in app/data/map-data.json`);
const isYt = vod.source === 'youtube';
const isTwitch = vod.source === 'twitch';
// Another creator's VOD (as hasMatches() in app/public/app.js): split into matches, credited.
const isCreator = isYt || isTwitch;
const fmt = (t, duration) => {
  const s = Math.floor(t);
  const mmss = String(Math.floor((s % 3600) / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  return duration >= 3600 ? Math.floor(s / 3600) + ':' + mmss : mmss;
};

// The part of the VOD to publish: { start, end, timestamps, map }. A file VOD is
// one match; a creator's VOD has one per "Start" (ended by "Finish", the next
// Start, or the end of the video). Its map is the one most of its icons are on,
// else the Start's tagged `map` (`vod.map` follows whichever map was last open
// in the app, so it can be off). Timestamps pre-tagged from the video and not
// yet linked to an icon (`pending` / `tag`, see isPending() in app.js) are
// still waiting for review, so they're left out.
const isMarker = (ts) => /^(start|finish)$/i.test((ts.text || '').trim());
const isPending = (ts) => (!!ts.pending || !!ts.tag) && !ts.link;
const sorted = vod.timestamps.filter((ts) => !isPending(ts)).sort((a, b) => a.t - b.t);
const linkedMap = (timestamps, fallback = vod.map) => {
  const votes = {};
  for (const x of timestamps) if (x.link) votes[x.link.map] = (votes[x.link.map] || 0) + 1;
  return Object.entries(votes).sort((a, b) => b[1] - a[1])[0]?.[0] || fallback;
};
const matches = !isCreator
  ? [{ start: 0, end: vod.duration, timestamps: sorted, map: linkedMap(sorted) }]
  : sorted.flatMap((ts, i) => {
      if (!/^start$/i.test((ts.text || '').trim())) return [];
      const end = sorted.slice(i + 1).find(isMarker)?.t ?? vod.duration;
      const timestamps = sorted.filter((x) => !isMarker(x) && x.t >= ts.t && x.t < end);
      return [{ start: ts.t, end, timestamps, map: linkedMap(timestamps, ts.map || vod.map) }];
    });
if (mode === 'matches' || (isCreator && !matchArg && matches.length !== 1)) {
  matches.forEach((m, i) => console.log(`match ${i + 1}: ${fmt(m.start, vod.duration)}–${fmt(m.end, vod.duration)} ` +
    `${m.map} (${m.timestamps.length} timestamps)`));
  if (!matches.length) console.error(`${vodFile} has no "Start" timestamp yet`);
  else if (mode !== 'matches') console.error('pick one with --match N');
  process.exit(mode === 'matches' ? 0 : 1);
}
const matchNo = Number(matchArg || 1);
const match = matches[matchNo - 1];
if (!match) throw new Error(`no match ${matchArg} in ${vodFile} (it has ${matches.length})`);
if (!match.end) throw new Error(`match ${matchNo} has no Finish and the VOD's duration is unknown: open it in the app once`);
const clipDur = match.end - match.start;
const layout = JSON.parse(fs.readFileSync(path.join(HERE, '../maps.json'), 'utf8'))[match.map];
if (!layout && mode !== 'description') throw new Error(`no entry for "${match.map}" in .claude/skills/map-my-vod/maps.json (see SKILL.md)`);

// A creator's VOD credits its creator: their logo replaces "My" in "MAP MY VOD".
const creatorLogo = isCreator && path.join(ROOT, LOGO_DIR, `${vod.creator}.png`);
if (isCreator && !vod.creator) throw new Error(`${vodFile} has no content creator: pick one in the app's VOD review`);
if (isCreator && !fs.existsSync(creatorLogo)) throw new Error(`no logo for creator "${vod.creator}": add ${LOGO_DIR}/${vod.creator}.png`);

// e.g. 2026-11-18_ape-squad_2_Monaco for match 2 of a YouTube or Twitch VOD added on 2026-11-18.
const mapSlug = path.parse(match.map).name.replace(/\s+/g, '-');
const base = isCreator ? `${vodFile.slice(0, 10)}_${vod.creator}_${matchNo}_${mapSlug}` : vodFile.replace(/\.[^.]+$/, '');
const OUT_DIR = outArg ? path.resolve(outArg) : path.join(ROOT, 'vod_review/youtube'); // kept apart from the original VOD files
// Output path for the log: repo-relative, or absolute for an --out outside the repo.
const outRel = (f) => {
  const rel = path.relative(ROOT, path.join(OUT_DIR, f));
  return rel.startsWith('..') ? path.join(OUT_DIR, f) : rel;
};
fs.mkdirSync(OUT_DIR, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'map-my-vod-'));
const cfg = { map: match.map, vod: vodFile, view: layout?.view };
// Without a "view" in maps.json, show the whole (north-up) map image.
const grid = data.maps[match.map]?.gridSize || { width: 1, height: 1 };
const view = layout?.view || { x0: -grid.width / 2, x1: grid.width / 2, y0: -grid.height / 2, y1: grid.height / 2 };
const aspect = (view.x1 - view.x0) / (view.y1 - view.y0); // width / height of the visible map
const script = (f) => path.join(HERE, f);

// Serve the app here, opened in its read-only mode (?shortframes, app.js EMBED), so nothing
// here can write to map-data.json.
const { server } = createRequire(import.meta.url)(path.join(ROOT, 'app/server.js'));
await new Promise((ok, fail) => server.once('error', fail).listen(SERVER_PORT, ok));
const url = `http://localhost:${SERVER_PORT}/?shortframes`;

try {
  if (mode === 'all' || mode === 'description') description();
  if (mode === 'all' || mode === 'thumbnail') await thumbnail();
  if (mode === 'all' || mode === 'video') await video();
} finally {
  server.closeAllConnections();
  server.close();
  fs.rmSync(tmp, { recursive: true, force: true });
}

// YouTube description: title, credits, then the timestamps in the same format as
// the vod_review/<name>.txt the app server writes (that file is regenerated on
// every save, so the extra lines live here instead). A creator's match's times are
// relative to its Start, and the original video and its channel are credited first.
function description() {
  const mapName = isCreator ? path.parse(match.map).name : base.replace(/^\d{4}-\d{2}-\d{2}_\d+_/, '').replace(/-/g, ' ');
  const stamps = match.timestamps
    .map((ts) => `${fmt(ts.t - match.start, clipDur)} ${(ts.text || '').replace(/\s+/g, ' ').trim()}`);
  let credits = CREDITS, series = 'Map My VOD';
  if (isCreator) {
    const { author, authorUrl } = sourceInfo();
    const link = isYt ? `https://youtu.be/${youtubeId(vod.youtube)}?t=${Math.floor(match.start)}` : twitchAt(vod.twitch, match.start);
    series = `Map ${author}'s VOD`;
    credits = [`original VOD by ${author}: ${link}`, `${author}'s channel: ${authorUrl}`, ...CREDITS];
  }
  const txt = [title || `${series}: ${mapName} | THE FINALS VOD Review`, ...credits, '', `${fmt(0, clipDur)} Start`, ...stamps].join('\n') + '\n';
  fs.writeFileSync(path.join(OUT_DIR, `${base}.txt`), txt);
  console.log(`description: ${outRel(`${base}.txt`)} (${stamps.length} timestamps)`);
}

function youtubeId(url) {
  const u = new URL(url);
  return u.hostname.endsWith('youtu.be') ? u.pathname.slice(1) : u.searchParams.get('v') || u.pathname.split('/').pop();
}

// A Twitch VOD link that starts at t seconds: ?t=1h2m3s (Twitch has no plain-seconds form).
function twitchAt(url, t) {
  const s = Math.floor(t), u = new URL(url);
  u.searchParams.set('t', `${Math.floor(s / 3600)}h${Math.floor((s % 3600) / 60)}m${s % 60}s`);
  return u.href;
}

// Channel name and URL of a creator's VOD: saved by the app when it was added, else
// from yt-dlp (Twitch gives no channel URL, but it's twitch.tv/<login>).
function sourceInfo() {
  if (vod.author && vod.authorUrl) return { author: vod.author, authorUrl: vod.authorUrl };
  const [author, authorUrl] = execFileSync('yt-dlp', ['--print',
    isYt ? '%(uploader)s\t%(channel_url)s' : '%(uploader)s\thttps://www.twitch.tv/%(uploader_id)s', vod.youtube || vod.twitch],
  { encoding: 'utf8' }).trim().split('\t');
  return { author, authorUrl };
}

// The match's section of a YouTube VOD, downloaded once into vod_review/youtube/source/
// (git ignores videos). Cuts are re-encoded at the exact times, so the clip's 0 s is the Start.
function downloadClip() {
  const dir = path.join(ROOT, 'vod_review/youtube/source'); // not --out, so the cache is shared
  const out = path.join(dir, `${youtubeId(vod.youtube)}_${match.start}-${match.end}.mp4`);
  if (fs.existsSync(out)) return out;
  fs.mkdirSync(dir, { recursive: true });
  console.log(`downloading ${fmt(match.start, vod.duration)}–${fmt(match.end, vod.duration)} of ${vod.youtube}`);
  execFileSync('yt-dlp', ['-f', 'bv*[height<=1080]+ba/b[height<=1080]/b', '--merge-output-format', 'mp4',
    '--download-sections', `*${match.start}-${match.end}`, '--force-keyframes-at-cuts', '-o', out, vod.youtube], { stdio: 'inherit' });
  // A throttled download can stop early and still exit 0; don't cache a short clip.
  const got = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out], { encoding: 'utf8' }));
  if (got < match.end - match.start - 2) {
    fs.rmSync(out);
    throw new Error(`download stopped early (${got.toFixed(1)}s of ${(match.end - match.start).toFixed(1)}s); run again`);
  }
  return out;
}

// #rrggbb of one pixel of an image.
function pixelColor(file, x, y) {
  const rgb = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-vf', `crop=1:1:${x}:${y},format=rgb24`,
    '-frames:v', '1', '-f', 'rawvideo', '-']);
  return '#' + [...rgb.subarray(0, 3)].map((v) => v.toString(16).padStart(2, '0')).join('');
}

function imageSize(file) {
  const out = execFileSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', file], { encoding: 'utf8' });
  return { w: +/pixelWidth: (\d+)/.exec(out)[1], h: +/pixelHeight: (\d+)/.exec(out)[1] };
}

// 1280x720: official "THE FINALS | <MAP>" title, "MAP MY VOD" and the map-art
// credit stacked and vertically centred on the left, the map with every icon on the right.
async function thumbnail() {
  const mapH = 720, mapW = 640; // the map fills the right half; top/bottom may be clipped
  // Render at a smaller CSS size and higher pixel ratio so icons come out
  // THUMB_ICON_SCALE times their in-app size, still sharp.
  const THUMB_ICON_SCALE = 1.6;
  const counts = await render({ url, w: Math.round(mapW / THUMB_ICON_SCALE), h: Math.round(mapH / THUMB_ICON_SCALE),
    dpr: 2 * THUMB_ICON_SCALE, cfg: { ...cfg, fit: 'cover' }, scripts: [script('setup.js'), script('thumbmap.js')], screenshot: path.join(tmp, 'map.png') });

  const official = path.join(ROOT, layout.official);
  fs.copyFileSync(official, path.join(tmp, 'official' + path.extname(official)));
  const { w: officialW } = imageSize(official);
  const bg = pixelColor(official, layout.titleCrop.x + 2, layout.titleCrop.y + 2); // blend the title crop into the panel
  fs.copyFileSync(path.join(ROOT, CREDIT_LOGO), path.join(tmp, 'credit-logo.png'));
  if (creatorLogo) fs.copyFileSync(creatorLogo, path.join(tmp, 'creator-logo.png'));
  // A logo without transparency is usually a square avatar: show it round, as YouTube does.
  const roundLogo = creatorLogo && /hasAlpha: no/.test(execFileSync('sips', ['-g', 'hasAlpha', creatorLogo], { encoding: 'utf8' }));
  const c = layout.titleCrop, TITLE_W = 486, s = TITLE_W / c.w;
  const html = `<!doctype html><html><head><style>
  html, body { margin: 0; width: 1280px; height: 720px; overflow: hidden; background: ${bg}; }
  .left { position: absolute; left: 40px; top: 0; width: 500px; height: 720px;
    display: flex; flex-direction: column; justify-content: center; gap: 14px; }
  .title { position: relative; width: ${TITLE_W}px; height: ${Math.round(c.h * s)}px; overflow: hidden; }
  /* Feather the crop's edges so the official background's texture doesn't show a box. */
  .title { -webkit-mask-image: linear-gradient(to right, transparent, #000 3%, #000 97%, transparent),
      linear-gradient(to bottom, transparent, #000 6%, #000 94%, transparent);
    -webkit-mask-composite: source-in; mask-composite: intersect; }
  .title img { position: absolute; width: ${Math.round(officialW * s)}px; left: ${-Math.round(c.x * s)}px; top: ${-Math.round(c.y * s)}px; }
  /* Stand-in for the official title face: bold, condensed, italic, uppercase. */
  .series { margin: 0 0 0 4px; color: #fff; text-transform: uppercase; white-space: nowrap;
    font-family: 'Avenir Next Condensed'; font-weight: 800; font-style: italic;
    font-size: 87px; line-height: 0.95; letter-spacing: -1px;
    display: flex; align-items: center; gap: 14px; }
  /* The creator's logo in place of "My". */
  .series img { height: 150px; max-width: 220px; object-fit: contain; margin: -30px 0; }
  .series img.round { width: 118px; height: 118px; border-radius: 50%; margin: -10px 4px; }
  /* Map-art credit, about two lines of its own text below the series name. */
  .credit { display: flex; align-items: center; gap: 10px; margin: 56px 0 0 6px; color: #fff;
    text-transform: uppercase; white-space: nowrap; font-family: 'Avenir Next Condensed';
    font-weight: 800; font-style: italic; font-size: 30px; }
  .credit img { height: 192px; }
  .map { position: absolute; right: 0; top: 0; width: ${mapW}px; height: ${mapH}px; }
  .map img { width: 100%; height: 100%; }
</style></head><body>
  <div class="left">
    <div class="title"><img src="official${path.extname(official)}"></div>
    <div class="series">${creatorLogo ? `Map <img src="creator-logo.png"${roundLogo ? ' class="round"' : ''}> VOD` : 'Map My VOD'}</div>
    <div class="credit">High-res map made by <img src="credit-logo.png"></div>
  </div>
  <div class="map"><img src="map.png"></div>
</body></html>`;
  fs.writeFileSync(path.join(tmp, 'thumb.html'), html);
  const out = path.join(OUT_DIR, `${base}_thumbnail.png`);
  await render({ url: 'file://' + path.join(tmp, 'thumb.html'), w: 1280, h: 720, screenshot: out });
  console.log(`thumbnail: ${outRel(`${base}_thumbnail.png`)} (${counts.pois} POIs, ${counts.children} secondary icons)`);
}

async function video() {
  const w = Math.min(MINIMAP_W, Math.round(MINIMAP_MAX_H * aspect)), h = Math.round(w / aspect);
  const res = await render({ url, w, h, dpr: MINIMAP_DPR, cfg: { ...cfg, captionW: MINIMAP_W }, scripts: [script('setup.js'), script('minimap.js')],
    pull: async (r, evaluate) => {
      const images = {};
      for (const id of r.ids) images[id] = await evaluate(`mmvImages[${JSON.stringify(id)}]`);
      return { ...r, images };
    } });
  const dir = path.join(tmp, 'mini');
  fs.mkdirSync(dir);
  const idx = {};
  Object.entries(res.images).forEach(([id, v], i) => {
    idx[id] = String(i).padStart(3, '0');
    for (const k of ['off', 'on']) fs.writeFileSync(path.join(dir, `${idx[id]}_${k}.png`), Buffer.from(v[k].split(',')[1], 'base64'));
  });
  const first = Object.values(idx)[0];
  if (!first) throw new Error(`no timestamps of ${vodFile} are linked to icons on ${match.map}`);
  const size = imageSize(path.join(dir, `${first}_on.png`));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', `color=c=black@0.0:s=${size.w}x${size.h},format=rgba`,
    '-frames:v', '1', path.join(dir, 'blank.png')]);

  const events = match.timestamps
    .filter((t) => idx[t.id])
    .map((t) => ({ t: t.t - match.start, n: idx[t.id] }));
  fs.writeFileSync(path.join(dir, 'timeline.ffconcat'), timeline(events, clipDur));

  const src = isYt ? downloadClip() : path.join(ROOT, 'vod_review', vodFile);
  if (!fs.existsSync(src)) throw new Error(`no video at ${path.relative(ROOT, src)}`);
  // A Twitch VOD is the whole stream in vod_review/: cut the match out as it's
  // encoded (seeking the input decodes from the keyframe before, so 0 s is the Start).
  const cut = isTwitch ? ['-ss', String(match.start), '-t', String(clipDur)] : [];
  const out = path.join(OUT_DIR, `${base}_map-my-vod.mp4`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...cut, '-i', src, '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'timeline.ffconcat'),
    '-filter_complex', `[1:v]fps=30,format=rgba[ov];[0:v][ov]overlay=x=W-w-${MARGIN}:y=H-h-${MARGIN}:eof_action=pass:format=auto[v]`,
    '-map', '[v]', '-map', '0:a', '-c:v', 'h264_videotoolbox', '-b:v', '6M', '-c:a', 'copy', '-movflags', '+faststart', out], { stdio: 'inherit' });
  const dur = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out], { encoding: 'utf8' }).trim();
  const skipped = match.timestamps.length - events.length;
  console.log(`video: ${outRel(`${base}_map-my-vod.mp4`)} (${Math.round(dur)}s, ${events.length} minimap events, ${skipped} timestamps without an icon)`);
}

// ffconcat list of minimap frames: blank between events; at each event the
// icon flashes (on/off every BLINK s) for FLASH s, then stays on for HOLD s.
function timeline(events, duration) {
  const cues = [{ at: 0, file: 'blank.png' }];
  events.forEach((e, i) => {
    const end = Math.min(e.t + FLASH + HOLD, events[i + 1]?.t ?? Infinity);
    for (let s = e.t, on = true; s < Math.min(e.t + FLASH, end); s += BLINK, on = !on) {
      cues.push({ at: s, file: `${e.n}_${on ? 'on' : 'off'}.png` });
    }
    if (e.t + FLASH < end) cues.push({ at: e.t + FLASH, file: `${e.n}_on.png` });
    cues.push({ at: end, file: 'blank.png' });
  });
  // Cues at the same time (an event cut short by the next one): keep the last.
  const merged = [];
  for (const c of cues) {
    if (merged.length && Math.abs(merged.at(-1).at - c.at) < 1e-6) merged[merged.length - 1] = c;
    else merged.push(c);
  }
  let out = 'ffconcat version 1.0\n';
  merged.forEach((c, i) => {
    const next = merged[i + 1]?.at ?? duration + 5;
    out += `file ${c.file}\nduration ${(next - c.at).toFixed(3)}\n`;
  });
  return out + `file ${merged.at(-1).file}\n`;
}
