// Zero-dependency server for the Ape Squad map marker tool.
// Serves the UI, the map images, and persists per-map data to data/map-data.json
// the drill list to data/drills.json, and Claude's questions to data/questions.json.
//   node app/server.js            -> http://localhost:5174
//   PORT=8080 node app/server.js

const http = require('http');
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');
const crypto = require('crypto');
const Merge = require('./public/merge.js');

const PORT = Number(process.env.PORT) || 5174;
const APP_DIR = __dirname;
const PUBLIC_DIR = path.join(APP_DIR, 'public');
const MAP_DIR = path.join(APP_DIR, '..', 'maps', 'ape_squad_map');
const DATA_FILE = path.join(APP_DIR, 'data', 'map-data.json');
// Drills being practiced, in priority order: { version, drills: [{ id: '001', name,
// description, why, tags, subconscious? }] }. Drill icons on the map point at one by `drillId`.
const DRILLS_FILE = path.join(APP_DIR, 'data', 'drills.json');
// Claude's questions for the user, each with the VOD moments to look at: { version, questions:
// [{ id, title, body, map?, points?: [{ x, y, label }], timestamps: [{ id, vod, t, label }],
// predictions?: [{ vod, t }], answer, status: 'open' | 'answered' | 'complete', resolution? }] }.
// Claude adds them; the user answers in the Questions tab.
const QUESTIONS_FILE = path.join(APP_DIR, 'data', 'questions.json');
// The user's notes on Shorts being made (the Shorts tab's player), like the Trailer Studio's:
// { version, notes: [{ id, idea (the Short idea), no, t, t2? (s in the Short), scene (its
// index), st (s into it), items (ids of the idea's items on screen), shapes (fractions of the
// 1080×1920 frame), text, status: 'open' | 'addressed' | 'resolved', created, thread: [{ by:
// 'you' | 'claude', text, at }] }] }. Claude works through the open ones (positioning-short skill).
const SHORT_NOTES_FILE = path.join(APP_DIR, 'data', 'short-notes.json');
// What top coaches teach, as lessons to look out for in a VOD (the Coaches tab, read-only):
// { version, coaches: [{ name, channel, url, who }], videos: { <YouTube id>: { title, channel,
// date, duration } }, topics: [{ id, title, intro, lessons: [{ id, title, why, lookFor: [],
// short?, sources: [{ video, start, end, quote, note }] }] }] }. Built from the transcripts in
// coaching/library/ by Claude.
const COACH_GUIDE_FILE = path.join(APP_DIR, 'data', 'coach-guide.json');
// Photos attached to POIs / secondary icons (resized in the browser before upload).
const PHOTO_DIR = path.join(APP_DIR, 'data', 'photos');
const PHOTO_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const MAX_PHOTO_BYTES = 15 * 1024 * 1024;
// VOD review: videos in vod_review/ are streamed to the browser. Each reviewed
// video's timestamps live in map-data.json (`vods`) and are also written next to
// the video as a YouTube-style <video name>.txt. A VOD can also be someone
// else's YouTube video (`source: 'youtube'`), with "Start" / "Finish" timestamps
// around each match; its key is "<date added>_yt_<video id>". A creator's Twitch
// VOD is downloaded into vod_review/ instead (`source: 'twitch'`, `twitch` link),
// with the same Start / Finish timestamps. So is the user's own long screen
// recording tagged that way (`source: 'recording'`).
const VOD_DIR = path.join(APP_DIR, '..', 'vod_review');
// Content creators' logos, <creator id>.png (used by the map-my-vod skill).
const LOGO_DIR = path.join(VOD_DIR, 'logos');
const VOD_MIME = {
  '.mp4': 'video/mp4',
  '.m4v': 'video/mp4',
  '.mov': 'video/quicktime',
  '.webm': 'video/webm',
};
// The Shorts (positioning-short skill): shorts/NNN_<Map>_<Zone>_<Attack|Defend>/, each with its
// spec <same name>.json (`idea`: the Short idea it's built from), script.md, the voiceover and
// words.json; the Shorts tab previews them. Media are streamed like the VODs.
const SHORTS_DIR = path.join(APP_DIR, '..', 'shorts');
const MEDIA_MIME = { ...VOD_MIME, '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4' };
// Scripts the preview runs in its copy of the app to draw map frames, as the renderer does.
const SHORT_TOOLS = {
  'mapframes.js': path.join(APP_DIR, '..', 'tools', 'shorts', 'mapframes.js'),
  'setup.js': path.join(APP_DIR, '..', '.claude', 'skills', 'map-my-vod', 'scripts', 'setup.js'),
};

// POI palette. `icon` is an image in MAP_DIR (excluded from the map list);
// `appIcon` is a file under public/icons/.
const POI_TYPES = [
  { id: 'spawn', label: 'Spawn', appIcon: 'spawn.svg' },
  { id: 'vault', label: 'Vault', icon: 'vault.png' },
  { id: 'cashout_station', label: 'Cashout Station', icon: 'cashout_station.png' },
];

// Secondary icons attached to a POI; only shown while that POI is selected.
// `textField` adds a multi-line text box (saved as the icon's `text`) with that label.
// `legacy` types are still drawn (older notes use them) but can't be placed any more.
const SECONDARY_TYPES = [
  { id: 'drill', label: 'Drill', appIcon: 'drill.svg', textField: 'Comment' },
  { id: 'enemy', label: 'Enemy', icon: 'enemy.png' },
  { id: 'new_drill', label: 'New Drill', appIcon: 'new_drill.svg', textField: 'Description' },
  { id: 'high_ground', label: 'High Ground', appIcon: 'high_ground.svg', legacy: true },
  { id: 'duel', label: '1:1 Duel', appIcon: 'duel.svg', legacy: true },
  { id: 'window_jump', label: 'Window Jump', appIcon: 'window_jump.svg', legacy: true },
  { id: 'question', label: 'Question', appIcon: 'question.svg', textField: 'Question', legacy: true },
  { id: 'communication', label: 'Communication', appIcon: 'communication.svg', textField: 'Callout', legacy: true },
  { id: 'note_to_self', label: 'Note to Self', appIcon: 'note_to_self.svg', textField: 'Note', legacy: true },
  { id: 'specialization', label: 'Specialization', appIcon: 'specialization.svg', textField: 'Specialization', legacy: true },
  { id: 'weapon', label: 'Weapon', appIcon: 'weapon.svg', textField: 'Weapon', legacy: true },
  { id: 'gadget', label: 'Gadget', appIcon: 'gadget.svg', textField: 'Gadget', legacy: true },
];

// Icons in MAP_DIR that no type uses any more (so they aren't listed as maps).
const RETIRED_ICONS = ['cash_box.png'];

const typesForClient = (types) =>
  types.map(({ icon, appIcon, ...t }) => ({
    ...t,
    src: icon ? 'images/' + encodeURIComponent(icon) : 'icons/' + encodeURIComponent(appIcon),
  }));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.md': 'text/markdown; charset=utf-8',
};
const IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp']);

function send(res, status, body, type = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(body);
}

function sendFile(res, file) {
  fs.readFile(file, (err, buf) => {
    if (err) return send(res, 404, JSON.stringify({ error: 'not found' }));
    send(res, 200, buf, MIME[path.extname(file).toLowerCase()] || 'application/octet-stream');
  });
}

// Resolve a URL path inside a root dir, refusing anything that escapes it.
function safeJoin(root, urlPath) {
  const file = path.normalize(path.join(root, urlPath));
  return file.startsWith(root + path.sep) ? file : null;
}

function readData() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    return { version: 1, maps: {} };
  }
}

function readDrills() {
  try {
    return JSON.parse(fs.readFileSync(DRILLS_FILE, 'utf8'));
  } catch {
    return { version: 1, drills: [] };
  }
}

function readQuestions() {
  try {
    return JSON.parse(fs.readFileSync(QUESTIONS_FILE, 'utf8'));
  } catch {
    return { version: 1, questions: [] };
  }
}

function readShortNotes() {
  try {
    return JSON.parse(fs.readFileSync(SHORT_NOTES_FILE, 'utf8'));
  } catch {
    return { version: 1, notes: [] };
  }
}

// The rows of a CSV file as objects keyed by its header ([] when it's missing).
function readCsv(file) {
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch {
    return [];
  }
  const rows = [[]];
  let cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') cell += '"', i++;
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') rows.at(-1).push(cell), (cell = '');
    else if (c === '\n') rows.at(-1).push(cell.replace(/\r$/, '')), (cell = ''), rows.push([]);
    else cell += c;
  }
  rows.at(-1).push(cell);
  const [head, ...body] = rows;
  return body.filter((r) => r.some((x) => x.trim())).map((r) => Object.fromEntries(head.map((k, i) => [k.trim(), r[i] ?? ''])));
}

// The YouTube id of each Short folder scheduled or uploaded (short-upload skill: a row of
// shorts/youtube_uploads.csv with its youtube_id).
function uploadedShorts() {
  const ids = new Map();
  for (const row of readCsv(path.join(SHORTS_DIR, 'youtube_uploads.csv'))) {
    const folder = (row.file || '').split('/').find((d) => /^\d{3}_/.test(d));
    if (folder && row.youtube_id?.trim()) ids.set(folder, row.youtube_id.trim());
  }
  return ids;
}

// Every Short folder with a spec: { folder, idea, side, youtube, spec, script, words, voice, mp4 } (the
// files' mtimes, null when missing), so the Shorts tab knows which idea has one and when to reload it.
// `youtube` is its YouTube id once scheduled or uploaded; the Matches tab counts those per map.
function listShorts() {
  if (!fs.existsSync(SHORTS_DIR)) return [];
  const mtime = (f) => fs.statSync(f, { throwIfNoEntry: false })?.mtimeMs ?? null;
  const uploaded = uploadedShorts();
  return fs.readdirSync(SHORTS_DIR).filter((d) => /^\d{3}_/.test(d)).sort().flatMap((folder) => {
    const dir = path.join(SHORTS_DIR, folder), specFile = path.join(dir, folder + '.json');
    if (!fs.existsSync(specFile)) return [];
    let spec;
    try {
      spec = JSON.parse(fs.readFileSync(specFile, 'utf8'));
    } catch {
      return [{ folder, idea: null, spec: mtime(specFile), broken: true }];
    }
    const voice = spec.voiceover?.file && path.join(REPO_DIR, spec.voiceover.file);
    return [{ folder, idea: spec.idea || null, map: spec.map || null, side: folder.match(/_(Attack|Defend)$/)?.[1] || null,
      youtube: uploaded.get(folder) || null, music: spec.music || null, spec: mtime(specFile), script: mtime(path.join(dir, 'script.md')),
      words: mtime(path.join(dir, 'words.json')), voice: voice ? mtime(voice) : null, mp4: mtime(path.join(dir, folder + '.mp4')) }];
  });
}

// One scene's voiceover line in a Short's script.md: the "**Say:**" line of its "## N." section
// (added at the section's end when it has none).
function setScriptLine(folder, scene, say) {
  if (!/^\d{3}_[\w.-]+$/.test(folder) || !Number.isInteger(scene) || scene < 1) throw new Error('needs folder and scene');
  const file = path.join(SHORTS_DIR, folder, 'script.md');
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  const head = lines.findIndex((l) => l.startsWith(`## ${scene}.`));
  if (head < 0) throw new Error(`script.md has no section ${scene}`);
  let end = lines.findIndex((l, i) => i > head && l.startsWith('## '));
  if (end < 0) end = lines.length;
  const line = `**Say:** ${String(say).replace(/\s+/g, ' ').trim()}`.trimEnd();
  const at = lines.findIndex((l, i) => i > head && i < end && l.startsWith('**Say:**'));
  if (at >= 0) lines[at] = line;
  else {
    let k = end;
    while (k > head + 1 && !lines[k - 1].trim()) k--;
    lines.splice(k, 0, '', line);
  }
  fs.writeFileSync(file, lines.join('\n'));
}

// The soundtrack songs for Shorts (shorts/music/NNN-<title>.mp3, git-ignored), for the Shorts tab's music pick.
function listMusic() {
  const dir = path.join(SHORTS_DIR, 'music');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => MEDIA_MIME[path.extname(f).toLowerCase()]?.startsWith('audio/')).sort();
}

// The downloaded sections of YouTube VODs (map-my-vod: vod_review/youtube/source/<id>_<start>-<end>.mp4,
// starting at a match's Start), so the preview plays a YouTube VOD's clips as the renderer does.
function listVodSections() {
  const dir = path.join(VOD_DIR, 'youtube', 'source');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).flatMap((name) => {
    const m = /^(.+)_(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)\.\w+$/.exec(name);
    return m && VOD_MIME[path.extname(name).toLowerCase()] ? [{ name, id: m[1], from: Number(m[2]), to: Number(m[3]) }] : [];
  });
}

function writeJsonAtomic(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, file);
}

function writeData(data) {
  // Zones are written by tools/zones/build.js, never by the UI: keep the ones on
  // disk so a tab loaded before a rebuild can't wipe them when it autosaves.
  const onDisk = readData();
  for (const [id, m] of Object.entries(onDisk.maps || {})) {
    if (!data.maps[id]) data.maps[id] = m;
    else if (m.zones) data.maps[id].zones = m.zones;
  }
  // VODs tagged from the video are added to the file directly, and the UI never
  // removes one: a tab loaded before that keeps them too.
  for (const [file, v] of Object.entries(onDisk.vods || {})) if (!data.vods?.[file]) (data.vods ??= {})[file] = v;
  writeJsonAtomic(DATA_FILE, data);
  noticeChanges();
  writeVodTxts(data.vods || {});
}

// The tag-vod scripts (vod.py write_data) take the same lock while they merge
// their changes into map-data.json, so the two never write it at once.
const LOCK_FILE = DATA_FILE + '.lock';
const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
function withLock(fn) {
  for (const until = Date.now() + 5000; ; sleep(20)) {
    try {
      fs.closeSync(fs.openSync(LOCK_FILE, 'wx'));
      break;
    } catch (e) {
      if (e.code !== 'EEXIST') throw e;
      // A script that died holding it: its writes take well under a second.
      if (Date.now() - (fs.statSync(LOCK_FILE, { throwIfNoEntry: false })?.mtimeMs ?? Date.now()) > 10000) fs.rmSync(LOCK_FILE, { force: true });
      else if (Date.now() > until) throw new Error('map-data.json is locked by a script (' + LOCK_FILE + ')');
    }
  }
  try {
    return fn();
  } finally {
    fs.rmSync(LOCK_FILE, { force: true });
  }
}

// A tab's edits (merge.js) applied to the file as it is now: its own edit wins
// where a script or another tab changed the same thing. `stale`: the file had
// changed since the tab's `rev`, so it should get the data again (api/data).
const DOCS = {
  '/api/data': { read: readData, write: writeData, check: (d) => typeof d.maps === 'object' },
  '/api/drills': { read: readDrills, write: (d) => (writeJsonAtomic(DRILLS_FILE, d), noticeChanges()), check: (d) => Array.isArray(d.drills) },
  '/api/questions': { read: readQuestions, write: (d) => (writeJsonAtomic(QUESTIONS_FILE, d), noticeChanges()), check: (d) => Array.isArray(d.questions) },
  '/api/short-notes': { read: readShortNotes, write: (d) => (writeJsonAtomic(SHORT_NOTES_FILE, d), noticeChanges()), check: (d) => Array.isArray(d.notes) },
};
function patchDoc(doc, { rev, edits }) {
  if (!Array.isArray(edits)) throw new Error('missing "edits"');
  return withLock(() => {
    noticeChanges();
    const stale = Number(rev) !== dataRev;
    if (!edits.length) return { rev: dataRev, stale, conflicts: [] };
    const data = doc.read();
    const conflicts = Merge.apply(data, edits, { ours: true });
    if (!doc.check(data)) throw new Error('the edits would break the file');
    doc.write(data);
    return { rev: dataRev, stale, conflicts: conflicts.map((c) => c.text) };
  });
}

// "MM:SS", or "H:MM:SS" once the video is an hour or longer (YouTube's format).
function fmtTimestamp(t, duration) {
  const s = Math.floor(t);
  const mmss = String(Math.floor((s % 3600) / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  return duration >= 3600 ? Math.floor(s / 3600) + ':' + mmss : mmss;
}

const vodTxtPath = (file) => path.join(VOD_DIR, path.parse(path.basename(file)).name + '.txt');

function writeVodTxts(vods) {
  if (!fs.existsSync(VOD_DIR)) return;
  for (const [file, v] of Object.entries(vods)) {
    const lines = [...(v.timestamps || [])]
      .sort((a, b) => a.t - b.t)
      .map((ts) => `${fmtTimestamp(ts.t, v.duration)} ${(ts.text || '').replace(/\s+/g, ' ').trim()}`);
    // A creator's VOD (YouTube or Twitch) has its own Start / Finish timestamps.
    const head = ['youtube', 'twitch', 'recording'].includes(v.source) ? [] : [`${fmtTimestamp(0, v.duration)} Start`];
    const txt = [...head, ...lines].join('\n') + '\n';
    const out = vodTxtPath(file);
    let current = null;
    try {
      current = fs.readFileSync(out, 'utf8');
    } catch {}
    if (current !== txt) fs.writeFileSync(out, txt);
  }
}

// Videos in vod_review/, with the text of an existing .txt so timestamps written
// by hand (or before this tool) can be imported.
function listVods() {
  if (!fs.existsSync(VOD_DIR)) return [];
  return fs
    .readdirSync(VOD_DIR)
    .filter((f) => VOD_MIME[path.extname(f).toLowerCase()])
    .sort((a, b) => b.localeCompare(a)) // date-prefixed names: newest first
    .map((file) => {
      let txt = null;
      try {
        txt = fs.readFileSync(vodTxtPath(file), 'utf8');
      } catch {}
      return { file, name: path.parse(file).name, size: fs.statSync(path.join(VOD_DIR, file)).size, txt };
    });
}

// Videos are large, so honour Range requests (the <video> element seeks with them).
function streamVideo(req, res, file) {
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return send(res, 404, '{"error":"not found"}');
    const type = MEDIA_MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
    const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (!m) {
      res.writeHead(200, { 'Content-Type': type, 'Content-Length': st.size, 'Accept-Ranges': 'bytes' });
      return fs.createReadStream(file).pipe(res);
    }
    let start = m[1] ? Number(m[1]) : st.size - Number(m[2]); // "bytes=-N" is the last N bytes
    let end = m[1] && m[2] ? Number(m[2]) : st.size - 1;
    start = Math.max(0, start);
    end = Math.min(end, st.size - 1);
    if (start > end) {
      res.writeHead(416, { 'Content-Range': `bytes */${st.size}` });
      return res.end();
    }
    res.writeHead(206, {
      'Content-Type': type,
      'Content-Length': end - start + 1,
      'Content-Range': `bytes ${start}-${end}/${st.size}`,
      'Accept-Ranges': 'bytes',
    });
    fs.createReadStream(file, { start, end }).pipe(res);
  });
}

function listMaps() {
  const icons = new Set([...POI_TYPES, ...SECONDARY_TYPES].map((t) => t.icon).filter(Boolean).concat(RETIRED_ICONS));
  return fs
    .readdirSync(MAP_DIR)
    .filter((f) => IMAGE_EXT.has(path.extname(f).toLowerCase()) && !icons.has(f))
    .sort((a, b) => a.localeCompare(b))
    .map((file) => ({ id: file, name: path.parse(file).name, file }));
}

// Creators with a logo in vod_review/logos/: "ape-squad.png" -> { id: 'ape-squad', name: 'Ape Squad' }.
function listCreators() {
  if (!fs.existsSync(LOGO_DIR)) return [];
  return fs
    .readdirSync(LOGO_DIR)
    .filter((f) => path.extname(f).toLowerCase() === '.png')
    .map((f) => path.parse(f).name)
    .sort()
    .map((id) => ({ id, name: id.split(/[-_]/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(' ') }));
}

function buildConfig() {
  return {
    maps: listMaps(),
    poiTypes: typesForClient(POI_TYPES),
    secondaryTypes: typesForClient(SECONDARY_TYPES),
    creators: listCreators(),
  };
}

// ------- syncing with GitHub (the Save button)
// The repo on GitHub is where the Mac and the iPhone (the GitHub Pages site,
// which commits through GitHub's API) meet. Opening the page pulls the iPhone's
// commits; Save commits SYNC_PATHS and pushes. Nothing else in the repo is
// committed, so work in progress on the code stays out of it.

const REPO_DIR = path.join(APP_DIR, '..');
const BRANCH = 'main';
const SYNC_PATHS = ['app/data', ':(glob)vod_review/*.txt'];
const DATA_PATHS = ['app/data/map-data.json', 'app/data/drills.json', 'app/data/questions.json', 'app/data/short-notes.json'];
const HAS_GIT = fs.existsSync(path.join(REPO_DIR, '.git'));

// Bumped whenever map-data.json, drills.json or questions.json changes: a save from a tab, a pull,
// or a script (vod.py adding tags to a VOD). A tab polls it (api/rev) and gets the
// data again when it moves, merging in what changed (see sync in app.js).
let dataRev = 0;
const fileHash = (file) => {
  try {
    return crypto.createHash('sha1').update(fs.readFileSync(file)).digest('hex');
  } catch {
    return null;
  }
};
// The files as this server last saw them; hashed again only when stat says they changed.
const watched = [DATA_FILE, DRILLS_FILE, QUESTIONS_FILE, SHORT_NOTES_FILE].map((file) => ({ file, stat: null, hash: fileHash(file) }));
function noticeChanges() {
  for (const w of watched) {
    const st = fs.statSync(w.file, { throwIfNoEntry: false });
    const stat = st && `${st.ino}:${st.size}:${st.mtimeMs}`;
    if (stat === w.stat) continue;
    w.stat = stat;
    const h = fileHash(w.file);
    if (h !== w.hash) {
      w.hash = h;
      dataRev++;
    }
  }
}

const git = (args, timeout = 60000) =>
  new Promise((resolve, reject) =>
    execFile('git', args, { cwd: REPO_DIR, timeout, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } }, (err, stdout, stderr) =>
      err ? reject(new Error((stderr || err.message).trim())) : resolve(stdout.trim()),
    ),
  );

// One git operation at a time.
let gitQueue = Promise.resolve();
function withGit(fn) {
  const run = gitQueue.then(fn);
  gitQueue = run.catch(() => {});
  return run;
}

const onBranch = async () => (await git(['branch', '--show-current']).catch(() => '')) === BRANCH;
const localDataChanges = async () => !!(await git(['status', '--porcelain', '--', ...DATA_PATHS]));

async function commitData() {
  await git(['add', '-A', '--', ...SYNC_PATHS]);
  if (!(await git(['diff', '--cached', '--name-only', '--', ...SYNC_PATHS]))) return false;
  await git(['commit', '-q', '-m', 'Review notes (Mac)', '--', ...SYNC_PATHS]);
  return true;
}

// Rebase onto GitHub's commits. Returns whether they changed the data files.
async function pullRebase() {
  const remoteData = await git(['diff', '--name-only', `HEAD...origin/${BRANCH}`, '--', ...DATA_PATHS]);
  try {
    await git(['pull', '-q', '--rebase', '--autostash', 'origin', BRANCH]);
  } catch (e) {
    await git(['rebase', '--abort']).catch(() => {});
    console.error(e.message);
    throw Object.assign(new Error("Couldn't merge with the changes on GitHub: the iPhone and this Mac changed the same thing. This Mac's changes are committed here but not pushed."), { merge: true });
  }
  if (!remoteData) return false;
  for (const f of DATA_PATHS) if (fs.existsSync(path.join(REPO_DIR, f))) JSON.parse(fs.readFileSync(path.join(REPO_DIR, f), 'utf8')); // a merge mustn't break them
  noticeChanges();
  writeVodTxts(readData().vods || {});
  return true;
}

const fetchOrigin = () => git(['fetch', '-q', 'origin', BRANCH], 20000);
const behindOrigin = async () => Number(await git(['rev-list', '--count', `HEAD..origin/${BRANCH}`])) > 0;
const unsynced = async () =>
  !!(await git(['status', '--porcelain', '--', ...SYNC_PATHS])) || Number(await git(['rev-list', '--count', `origin/${BRANCH}..HEAD`])) > 0;

// On page load: get what the iPhone saved. If this Mac has changes to the same
// files that aren't saved yet, leave the merge to Save.
async function pullOnLoad() {
  noticeChanges(); // a tab loading now gets the data as it is now
  if (!(await onBranch())) return { rev: dataRev, off: true }; // e.g. a contributor's branch: git is up to them
  let warning = null;
  try {
    await fetchOrigin();
    if (await behindOrigin()) {
      const remoteData = await git(['diff', '--name-only', `HEAD...origin/${BRANCH}`, '--', ...DATA_PATHS]);
      if (remoteData && (await localDataChanges())) {
        warning = 'GitHub has newer review data (from the iPhone), and this Mac has unsaved changes. Press Save to merge them.';
      } else await pullRebase();
    }
  } catch (e) {
    warning = e.merge ? e.message : 'Could not get changes from GitHub: ' + e.message;
  }
  return { rev: dataRev, unsynced: await unsynced().catch(() => false), warning };
}

async function saveToGitHub() {
  if (!(await onBranch())) throw new Error(`Save only works on the ${BRANCH} branch: commit on this branch yourself.`);
  const committed = await commitData();
  await fetchOrigin();
  let pulled = false;
  if (await behindOrigin()) {
    pulled = await pullRebase();
    await commitData(); // .txt files rewritten from the merged data
  }
  const ahead = Number(await git(['rev-list', '--count', `origin/${BRANCH}..HEAD`]));
  if (ahead) await git(['push', '-q', 'origin', `HEAD:${BRANCH}`]);
  return { committed, pulled, pushed: ahead > 0, rev: dataRev };
}

// Whole-file saves (a tab still running the app from before api/data PATCH) from a tab
// that loaded the data before something else changed it are refused.
function staleTab(req) {
  noticeChanges();
  return HAS_GIT && req.headers['x-data-rev'] !== undefined && Number(req.headers['x-data-rev']) !== dataRev;
}
const STALE_ERROR = JSON.stringify({ error: 'The data was updated (from GitHub or a script) since this page loaded. Reload the page.' });

const run = (cmd, args, timeout) =>
  new Promise((resolve, reject) =>
    execFile(cmd, args, { timeout, maxBuffer: 4 * 1024 * 1024 }, (err, stdout, stderr) =>
      err ? reject(new Error((stderr || err.message).trim().split('\n').pop())) : resolve(stdout)));

// A frame of a VOD at `t` seconds, full size, saved as a photo (a Short's screenshot). From the
// video in vod_review/ (a downloaded YouTube VOD's `local` copy), else the YouTube stream (yt-dlp).
async function grabFrame(key, t) {
  const v = readData().vods?.[key];
  if (!v) throw new Error('unknown VOD ' + key);
  const local = [v.local, key].filter(Boolean).map((f) => safeJoin(VOD_DIR, f)).find((f) => f && fs.existsSync(f));
  let input = local;
  if (!input) {
    if (!v.youtube) throw new Error('no video file in vod_review/ for ' + key);
    input = (await run('yt-dlp', ['-g', '-f', 'bv*[height<=1080]/b', v.youtube], 60000)).trim().split('\n')[0];
  }
  const file = Date.now().toString(36) + Math.random().toString(36).slice(2, 7) + '.jpg';
  fs.mkdirSync(PHOTO_DIR, { recursive: true });
  await run('ffmpeg', ['-v', 'error', '-ss', String(t), '-i', input, '-frames:v', '1', '-q:v', '2', '-y', path.join(PHOTO_DIR, file)], 90000);
  return file;
}

// Title and channel of a YouTube video, from its public oEmbed endpoint.
async function youtubeInfo(url) {
  const res = await fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent(url));
  if (!res.ok) throw new Error('YouTube oEmbed: ' + res.status);
  const j = await res.json();
  return { title: j.title, author: j.author_name, authorUrl: j.author_url };
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = decodeURIComponent(url.pathname);

  if (pathname === '/api/config' && req.method === 'GET') {
    return send(res, 200, JSON.stringify({ ...buildConfig(), git: HAS_GIT }));
  }

  if (pathname === '/api/coach-guide' && req.method === 'GET') {
    try {
      return send(res, 200, fs.readFileSync(COACH_GUIDE_FILE, 'utf8'));
    } catch {
      return send(res, 200, JSON.stringify({ version: 1, coaches: [], videos: {}, topics: [] }));
    }
  }

  if (pathname === '/api/pull' && req.method === 'POST') {
    if (!HAS_GIT) return send(res, 200, JSON.stringify({ rev: dataRev }));
    withGit(pullOnLoad).then((r) => send(res, 200, JSON.stringify(r)));
    return;
  }

  if (pathname === '/api/commit' && req.method === 'POST') {
    if (!HAS_GIT) return send(res, 400, '{"error":"not a git checkout"}');
    withGit(saveToGitHub).then(
      (r) => send(res, 200, JSON.stringify(r)),
      (e) => send(res, 500, JSON.stringify({ error: e.message })),
    );
    return;
  }

  if (pathname === '/api/rev' && req.method === 'GET') {
    noticeChanges();
    return send(res, 200, JSON.stringify({ rev: dataRev }));
  }

  if (DOCS[pathname] && req.method === 'GET') {
    noticeChanges();
    const rev = dataRev;
    const body = JSON.stringify(DOCS[pathname].read());
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Data-Rev': String(rev) });
    return res.end(body);
  }

  if (DOCS[pathname] && req.method === 'PATCH') {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      try {
        send(res, 200, JSON.stringify(patchDoc(DOCS[pathname], JSON.parse(body))));
      } catch (e) {
        send(res, 400, JSON.stringify({ error: e.message }));
      }
    });
    return;
  }

  if (pathname === '/api/data' && req.method === 'PUT') {
    if (staleTab(req)) return send(res, 409, STALE_ERROR);
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      try {
        const data = JSON.parse(body);
        if (!data || typeof data.maps !== 'object') throw new Error('missing "maps"');
        withLock(() => writeData(data));
        send(res, 200, JSON.stringify({ ok: true }));
      } catch (e) {
        send(res, 400, JSON.stringify({ error: e.message }));
      }
    });
    return;
  }

  if (pathname === '/api/drills' && req.method === 'PUT') {
    if (staleTab(req)) return send(res, 409, STALE_ERROR);
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      try {
        const data = JSON.parse(body);
        if (!data || !Array.isArray(data.drills)) throw new Error('missing "drills"');
        DOCS['/api/drills'].write(data);
        send(res, 200, JSON.stringify({ ok: true }));
      } catch (e) {
        send(res, 400, JSON.stringify({ error: e.message }));
      }
    });
    return;
  }

  // Upload: raw image bytes, ?ext=jpg. Returns { file } to store on the POI.
  if (pathname === '/api/photos' && req.method === 'POST') {
    const ext = '.' + (url.searchParams.get('ext') || 'jpg').toLowerCase();
    if (!PHOTO_EXT.has(ext)) return send(res, 400, '{"error":"unsupported image type"}');
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_PHOTO_BYTES) req.destroy();
      else chunks.push(c);
    });
    req.on('end', () => {
      const file = Date.now().toString(36) + Math.random().toString(36).slice(2, 7) + ext;
      fs.mkdirSync(PHOTO_DIR, { recursive: true });
      fs.writeFileSync(path.join(PHOTO_DIR, file), Buffer.concat(chunks));
      send(res, 200, JSON.stringify({ file }));
    });
    return;
  }

  // { file: VOD key, t } -> { file: photo }
  if (pathname === '/api/frame' && req.method === 'POST') {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      let q;
      try {
        q = JSON.parse(body);
        if (typeof q.file !== 'string' || !Number.isFinite(q.t) || q.t < 0) throw new Error('needs file and t');
      } catch (e) {
        return send(res, 400, JSON.stringify({ error: e.message }));
      }
      grabFrame(q.file, q.t).then(
        (file) => send(res, 200, JSON.stringify({ file })),
        (e) => send(res, 500, JSON.stringify({ error: e.message })),
      );
    });
    return;
  }

  if (pathname.startsWith('/api/photos/') && req.method === 'DELETE') {
    const file = safeJoin(PHOTO_DIR, pathname.slice('/api/photos/'.length));
    if (!file) return send(res, 403, '{"error":"forbidden"}');
    fs.rm(file, { force: true }, () => send(res, 200, '{"ok":true}'));
    return;
  }

  if (pathname === '/api/vods' && req.method === 'GET') {
    return send(res, 200, JSON.stringify(listVods()));
  }

  if (pathname === '/api/youtube-info' && req.method === 'GET') {
    youtubeInfo(url.searchParams.get('url') || '')
      .then((info) => send(res, 200, JSON.stringify(info)))
      .catch((e) => send(res, 502, JSON.stringify({ error: e.message })));
    return;
  }

  if (pathname.startsWith('/vods/')) {
    const file = safeJoin(VOD_DIR, pathname.slice('/vods/'.length));
    return file ? streamVideo(req, res, file) : send(res, 403, '{"error":"forbidden"}');
  }

  if (pathname === '/api/shorts' && req.method === 'GET') {
    return send(res, 200, JSON.stringify({ shorts: listShorts(), sections: listVodSections(), music: listMusic() }));
  }

  // { folder, scene (its number), say }: that scene's line in the Short's script.md.
  if (pathname === '/api/short-script' && req.method === 'PUT') {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      try {
        const q = JSON.parse(body);
        setScriptLine(q.folder, q.scene, q.say ?? '');
        send(res, 200, '{"ok":true}');
      } catch (e) {
        send(res, 400, JSON.stringify({ error: e.message }));
      }
    });
    return;
  }

  if (pathname.startsWith('/shorts/')) {
    const file = safeJoin(SHORTS_DIR, pathname.slice('/shorts/'.length));
    if (!file) return send(res, 403, '{"error":"forbidden"}');
    return MEDIA_MIME[path.extname(file).toLowerCase()] ? streamVideo(req, res, file) : sendFile(res, file);
  }

  if (pathname.startsWith('/short-tools/')) {
    const file = SHORT_TOOLS[pathname.slice('/short-tools/'.length)];
    return file ? sendFile(res, file) : send(res, 404, '{"error":"not found"}');
  }

  if (pathname.startsWith('/photos/')) {
    const file = safeJoin(PHOTO_DIR, pathname.slice('/photos/'.length));
    return file ? sendFile(res, file) : send(res, 403, '{"error":"forbidden"}');
  }

  if (pathname.startsWith('/logos/')) {
    const file = safeJoin(LOGO_DIR, pathname.slice('/logos/'.length));
    return file ? sendFile(res, file) : send(res, 403, '{"error":"forbidden"}');
  }

  if (pathname.startsWith('/images/')) {
    const file = safeJoin(MAP_DIR, pathname.slice('/images/'.length));
    return file ? sendFile(res, file) : send(res, 403, '{"error":"forbidden"}');
  }

  const file = safeJoin(PUBLIC_DIR, pathname === '/' ? 'index.html' : pathname);
  return file ? sendFile(res, file) : send(res, 403, '{"error":"forbidden"}');
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Ape Squad map tool: http://localhost:${PORT}`);
    console.log(`Data file: ${DATA_FILE}`);
    console.log(`Drills: ${DRILLS_FILE}`);
    console.log(`VODs: ${VOD_DIR}`);
  });
}

module.exports = { server, buildConfig, readDrills, PUBLIC_DIR, MAP_DIR, DATA_FILE, PHOTO_DIR, LOGO_DIR };
