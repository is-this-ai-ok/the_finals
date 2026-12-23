'use strict';

// ---------------------------------------------------------------------------
// Coordinate spaces
//   image : source pixels. (0,0) top-left, y down. POIs are stored here so they
//           never drift when the north rotation is adjusted.
//   frame : the image rotated so north is up, centred on the image centre.
//           y down, units are still image pixels.
//   grid  : the user-facing system. (0,0) = south-west corner of the north-up
//           map, (gridW, gridH) = north-east corner. y up.
//   screen: CSS pixels on the canvas. screen = pan + zoom * frame.
// ---------------------------------------------------------------------------

const DEFAULT_ICON_SIZE = 34;
const SAVE_DEBOUNCE_MS = 400;
const NICE_STEPS = [10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000];
const MEASURE_COLOR = '#3cc8ff';
const CHILD_COLOR = '#c77dff';
const CHILD_SCALE = 0.75; // secondary icon size relative to POI icons
const ENEMY_COLOR = '#ff6b81';
const ENEMY_ARROW = 3.2;   // enemy direction arrow length, in icon radii

const $ = (id) => document.getElementById(id);
const canvas = $('canvas');
const ctx = canvas.getContext('2d');

const state = {
  maps: [],
  poiTypes: [],
  secondaryTypes: [],
  poiIcons: {},          // type id -> HTMLImageElement
  data: { version: 1, maps: {} },
  currentId: null,
  img: null,             // loaded HTMLImageElement for the current map
  imgCache: {},
  view: { zoom: 1, panX: 0, panY: 0 },
  tool: 'select',
  selectedPoi: null,
  selectedChild: null,   // a secondary icon of selectedPoi
  hoverPoi: null,        // POI or secondary icon under the cursor
  hoverCone: null,       // the clue cone (its note offset) whose tip is under the cursor
  measure: { a: null, b: null }, // POIs picked with the measure tool
  cursor: null,          // last pointer position in screen px
  drag: null,
  showGrid: false,
  readOnly: false,       // GitHub Pages build: view only, nothing is saved
  remote: false,         // GitHub Pages build opened with ?edit: edits the repo's data (no server)
  page: 'maps',          // 'drills' | 'maps' | 'vod' (map + VOD review panel)
  drills: { version: 1, drills: [] }, // data/drills.json
  questions: { version: 1, questions: [] }, // data/questions.json (local server only)
  shortNotes: { version: 1, notes: [] }, // data/short-notes.json: notes on Shorts (local server only)
  needsFit: false,       // the map loaded while hidden: fit it once it's shown
  pendingCenter: null,   // POI to centre on once the hidden map is shown
};

// ----------------------------- persistence --------------------------------

let saveTimer = null;

// Local server: every change is written to app/data right away (Save then
// commits it). iPhone (state.remote): changes stay on the phone until Save.
function scheduleSave() {
  if (state.readOnly) return;
  if (state.remote) return ghChanged('data');
  setSaveState('Unsaved…');
  markUnsynced();
  clearTimeout(saveTimer);
  saveTimer = setTimeout(save, SAVE_DEBOUNCE_MS);
}

async function save() {
  saveTimer = null;
  try {
    await saveDoc('data');
  } catch (e) {
    setSaveState('Save failed: ' + e.message, true);
  }
}

let drillSaveTimer = null;

function scheduleDrillSave() {
  if (state.readOnly) return;
  if (state.remote) return ghChanged('drills');
  setSaveState('Unsaved…');
  markUnsynced();
  clearTimeout(drillSaveTimer);
  drillSaveTimer = setTimeout(saveDrills, SAVE_DEBOUNCE_MS);
}

async function saveDrills() {
  drillSaveTimer = null;
  try {
    await saveDoc('drills');
  } catch (e) {
    setSaveState('Save failed: ' + e.message, true);
  }
}

let questionSaveTimer = null;

// Questions are only on the local server (the hosted site has no videos to examine).
function scheduleQuestionSave() {
  if (hosted()) return;
  setSaveState('Unsaved…');
  markUnsynced();
  clearTimeout(questionSaveTimer);
  questionSaveTimer = setTimeout(saveQuestions, SAVE_DEBOUNCE_MS);
}

async function saveQuestions() {
  questionSaveTimer = null;
  try {
    await saveDoc('questions');
  } catch (e) {
    setSaveState('Save failed: ' + e.message, true);
  }
}

let shortNoteSaveTimer = null;

// Notes on Shorts (the Shorts tab's player): only on the local server, like the questions.
function scheduleShortNoteSave() {
  if (hosted()) return;
  setSaveState('Unsaved…');
  markUnsynced();
  clearTimeout(shortNoteSaveTimer);
  shortNoteSaveTimer = setTimeout(saveShortNotes, SAVE_DEBOUNCE_MS);
}

async function saveShortNotes() {
  shortNoteSaveTimer = null;
  try {
    await saveDoc('shortNotes');
  } catch (e) {
    setSaveState('Save failed: ' + e.message, true);
  }
}

// Write any change still waiting for its debounce.
async function flushSaves() {
  clearTimeout(saveTimer);
  clearTimeout(drillSaveTimer);
  clearTimeout(questionSaveTimer);
  clearTimeout(shortNoteSaveTimer);
  await Promise.all([saveTimer && save(), drillSaveTimer && saveDrills(), questionSaveTimer && saveQuestions(), shortNoteSaveTimer && saveShortNotes()]);
}

// ------- Working alongside scripts and other tabs
// The tag-vod scripts (and other tabs, and a pull from GitHub) change the same
// files while this tab has them open. So a save sends only the edits since the
// data this tab last got from the server (merge.js: the server applies them to
// the file as it is now), and every few seconds the tab checks api/rev and, when
// the files changed, gets them again and merges what changed into its own data.
// Where both changed the same thing, this tab's edit wins (and says so).

const DOC_URLS = { data: 'api/data', drills: 'api/drills', questions: 'api/questions', shortNotes: 'api/short-notes' };
const docOf = (key) => state[key];
const server = {
  base: { data: null, drills: null, questions: null, shortNotes: null }, // the files as this tab last got / saved them
  queue: Promise.resolve(),           // one save or refresh at a time
};
const serverQueue = (fn) => (server.queue = server.queue.catch(() => {}).then(fn));

const keptNotice = (conflicts, whose) =>
  conflicts.length && setSaveState(`Kept your change where ${whose} changed it too: ${conflicts[0]}` + (conflicts.length > 1 ? ` (+${conflicts.length - 1} more)` : ''));

const saveDoc = (key) =>
  serverQueue(async () => {
    const sent = Merge.clone(docOf(key));
    const edits = Merge.diff(server.base[key], sent);
    if (!edits.length) return setSaveState('Saved');
    const res = await fetch(DOC_URLS[key], {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rev: sync.rev, edits }),
    });
    const r = await res.json();
    if (!res.ok) throw new Error(r.error || res.statusText);
    server.base[key] = sent;
    setSaveState('Saved');
    keptNotice(r.conflicts, 'a script or another tab');
    if (r.stale) await refreshNow();
    else sync.rev = r.rev;
  });

// Get both files again and merge in what changed since server.base.
async function refreshNow() {
  const got = await Promise.all(
    Object.entries(DOC_URLS).map(async ([key, url]) => {
      const res = await fetch(url);
      if (!res.ok) throw new Error(url + ': ' + res.status);
      return { key, doc: await res.json(), rev: Number(res.headers.get('X-Data-Rev')) };
    }),
  );
  const vodsBefore = Object.keys(state.data.vods || {}).join('\n');
  let changed = false;
  const conflicts = [];
  for (const { key, doc } of got) {
    const edits = Merge.diff(server.base[key], doc);
    if (!edits.length) continue;
    changed = true;
    conflicts.push(...Merge.apply(docOf(key), edits, { ours: false }).map((c) => c.text));
    server.base[key] = doc;
  }
  sync.rev = Math.min(...got.map((g) => g.rev)); // one changed again in between: refreshed next time
  keptNotice(conflicts, 'a script or another tab');
  if (changed) redrawData(Object.keys(state.data.vods || {}).join('\n') !== vodsBefore);
}

// Typing in a field or dragging an icon: a refresh now would redraw it under the cursor; wait.
const typing = () => {
  const el = document.activeElement;
  return !!el && (el.isContentEditable || el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !['checkbox', 'radio', 'range', 'button'].includes(el.type)));
};

async function pollServer() {
  if (hosted() || document.hidden || typing() || state.drag) return;
  try {
    const { rev } = await fetch('api/rev').then((r) => r.json());
    if (rev !== sync.rev) await serverQueue(refreshNow);
  } catch {} // the server is restarting: next time
}

function startServerSync() {
  server.base = { data: Merge.clone(state.data), drills: Merge.clone(state.drills), questions: Merge.clone(state.questions), shortNotes: Merge.clone(state.shortNotes) };
  setInterval(pollServer, 2000);
  document.addEventListener('visibilitychange', pollServer);
}

// Everything showing the data, after a refresh changed it.
function redrawData(vodsChanged) {
  const p = state.selectedPoi;
  if (p && !mapData().pois.includes(p)) Object.assign(state, { selectedPoi: null, selectedChild: null });
  else if (state.selectedChild && !children(p).includes(state.selectedChild)) state.selectedChild = null;
  renderMapList();
  renderPoiList();
  renderSelected();
  renderDistance();
  render();
  if (state.page === 'drills') renderDrills();
  if (state.page === 'matches') renderMatches();
  if (state.page === 'shorts') renderShorts();
  if (state.page === 'questions') renderQuestions();
  if (state.page === 'predictions') renderPredictions();
  if (!$('vod-panel').hidden) {
    if (vodsChanged) refreshVods();
    renderTsList();
    renderStationClips();
  }
}

// ------- Save button: sync with the repo on GitHub
// The Mac commits app/data (and the VOD .txt files) and pushes (server.js does
// the git work). The iPhone, on the GitHub Pages site opened with ?edit, commits
// the two data files through GitHub's API with a token kept on the phone.
// Photos can't be added or removed on the iPhone.

const sync = {
  mode: null,       // 'git' (Mac) | 'github' (iPhone) | null
  rev: 0,           // the server's data revision server.base is from (see refreshNow)
  unsynced: false,  // changes GitHub doesn't have yet
  saving: false,
};

function markUnsynced() {
  if (sync.unsynced) return;
  sync.unsynced = true;
  renderSync();
}

function renderSync() {
  const b = $('sync-btn');
  b.hidden = !sync.mode;
  b.disabled = sync.saving;
  b.textContent = sync.saving ? 'Saving…' : 'Save';
  b.classList.toggle('pending', sync.unsynced);
  b.title = sync.unsynced ? 'Commit your changes to GitHub' : 'Everything is on GitHub';
}

async function syncSave() {
  if (sync.saving) return;
  sync.saving = true;
  renderSync();
  try {
    if (sync.mode === 'github') await ghSave();
    else await gitSave();
  } catch (e) {
    setSaveState('Save failed: ' + e.message, true);
  } finally {
    sync.saving = false;
    renderSync();
  }
}

async function gitSave() {
  await flushSaves();
  const res = await fetch('api/commit', { method: 'POST' });
  const r = await res.json();
  if (!res.ok) throw new Error(r.error || res.statusText);
  sync.unsynced = false;
  if (r.pulled) {
    await serverQueue(refreshNow);
    return setSaveState('Saved, with the changes from GitHub');
  }
  setSaveState(r.pushed ? 'Saved to GitHub' : 'Nothing new to save');
}

// --- iPhone: the data files in the repo, through GitHub's API

const GH_FILES = { data: 'app/data/map-data.json', drills: 'app/data/drills.json' };
const GH_PENDING = 'ghPending'; // localStorage: unsaved changes, kept if iOS closes the tab
const gh = {
  repo: null,         // { owner, repo, branch } (config.github)
  token: null,
  base: null,         // the commit the loaded data came from
  shas: {},           // file path -> blob sha at `base`
  dirty: new Set(),   // 'data' | 'drills'
  keepTimer: null,
};

async function ghApi(endpoint, { method = 'GET', body, raw = false } = {}) {
  const res = await fetch(`https://api.github.com/repos/${gh.repo.owner}/${gh.repo.repo}/${endpoint}`, {
    method,
    cache: 'no-store',
    headers: {
      Authorization: 'Bearer ' + gh.token,
      Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json',
    },
    body: body && JSON.stringify(body),
  });
  if (!res.ok) {
    const e = new Error((await res.json().catch(() => ({}))).message || res.statusText);
    e.status = res.status;
    throw e;
  }
  return raw ? res.text() : res.json();
}

const ghHead = async () => (await ghApi(`git/ref/heads/${gh.repo.branch}`)).object.sha;

async function ghShas(commit) {
  const dir = await ghApi(`contents/app/data?ref=${commit}`);
  return Object.fromEntries(dir.map((f) => [f.path, f.sha]));
}

const ghText = (key) => JSON.stringify(key === 'data' ? state.data : state.drills, null, 2); // as server.js writes them

// The latest data from GitHub, plus any unsaved changes left on the phone.
async function ghLoad() {
  const head = await ghHead();
  const shas = await ghShas(head);
  const read = (file) => ghApi('git/blobs/' + shas[file], { raw: true }).then(JSON.parse);
  const [data, drills] = await Promise.all([read(GH_FILES.data), read(GH_FILES.drills)]);
  Object.assign(gh, { base: head, shas });

  const pending = JSON.parse(localStorage.getItem(GH_PENDING) || 'null');
  const loaded = { data, drills };
  if (pending) {
    const keys = Object.keys(GH_FILES).filter((k) => pending[k]);
    const changed = keys.some((k) => pending.shas[GH_FILES[k]] !== shas[GH_FILES[k]]);
    if (!changed || !confirm('Your unsaved iPhone changes are older than the data on GitHub (saved on the Mac since).\n\nOK: discard them and load the latest.\nCancel: keep them (Save will replace the newer data).')) {
      for (const k of keys) {
        loaded[k] = pending[k];
        gh.dirty.add(k);
      }
    } else localStorage.removeItem(GH_PENDING);
  }
  sync.unsynced = gh.dirty.size > 0;
  return loaded;
}

function ghChanged(key) {
  gh.dirty.add(key);
  setSaveState('Not saved yet');
  markUnsynced();
  clearTimeout(gh.keepTimer);
  gh.keepTimer = setTimeout(ghKeep, SAVE_DEBOUNCE_MS);
}

function ghKeep() {
  const pending = { shas: gh.shas };
  for (const k of gh.dirty) pending[k] = k === 'data' ? state.data : state.drills;
  try {
    localStorage.setItem(GH_PENDING, JSON.stringify(pending));
  } catch (e) {
    setSaveState("Couldn't keep the changes on the phone: " + e.message, true);
  }
}

// One commit with the changed files. Refused if they changed on GitHub since loading.
async function ghSave() {
  const keys = [...gh.dirty];
  if (!keys.length) return setSaveState('Nothing new to save');
  setSaveState('Saving to GitHub…');
  const head = await ghHead();
  const shas = head === gh.base ? gh.shas : await ghShas(head);
  if (keys.some((k) => shas[GH_FILES[k]] !== gh.shas[GH_FILES[k]])) {
    throw new Error('the data on GitHub changed since this page loaded (saved on the Mac?). Reload to get it.');
  }
  const texts = keys.map(ghText);
  const blobs = await Promise.all(texts.map((content) => ghApi('git/blobs', { method: 'POST', body: { content, encoding: 'utf-8' } })));
  const { tree } = await ghApi(`git/commits/${head}`);
  const newTree = await ghApi('git/trees', {
    method: 'POST',
    body: { base_tree: tree.sha, tree: keys.map((k, i) => ({ path: GH_FILES[k], mode: '100644', type: 'blob', sha: blobs[i].sha })) },
  });
  const commit = await ghApi('git/commits', { method: 'POST', body: { message: 'Review notes (iPhone)', tree: newTree.sha, parents: [head] } });
  await ghApi(`git/refs/heads/${gh.repo.branch}`, { method: 'PATCH', body: { sha: commit.sha } }); // fails unless it's a fast-forward
  gh.base = commit.sha;
  gh.shas = { ...shas, ...Object.fromEntries(keys.map((k, i) => [GH_FILES[k], blobs[i].sha])) };
  keys.forEach((k, i) => ghText(k) === texts[i] && gh.dirty.delete(k)); // not if changed while saving
  if (gh.dirty.size) ghKeep();
  else {
    clearTimeout(gh.keepTimer);
    localStorage.removeItem(GH_PENDING);
  }
  sync.unsynced = gh.dirty.size > 0;
  setSaveState('Saved to GitHub');
}

// ?edit on the hosted site: ask for the token once (it stays on this device).
function ghToken(again = false) {
  let token = localStorage.getItem('ghToken');
  if (!token || again) {
    token = prompt(`To edit, paste a GitHub token that can write to ${gh.repo.owner}/${gh.repo.repo} (it stays on this device):`)?.trim();
    if (token) localStorage.setItem('ghToken', token);
  }
  return token || null;
}

function setSaveState(text, isError = false) {
  const el = $('save-state');
  el.textContent = text;
  el.classList.toggle('save-error', isError);
}

function mapData(id = state.currentId) {
  if (!state.data.maps[id]) {
    state.data.maps[id] = { rotation: 0, northLocked: false, gridSpacing: 'auto', pois: [] };
  }
  state.data.maps[id].distanceRefs ??= [];
  return state.data.maps[id];
}

// Display settings shared by every map.
function settings() {
  return (state.data.settings ??= { iconSize: DEFAULT_ICON_SIZE, hiddenTypes: [] });
}

const isVisible = (p) => !settings().hiddenTypes.includes(p.type);
const visiblePois = () => mapData().pois.filter(isVisible);
const poiById = (id) => mapData().pois.find((p) => p.id === id);

// "Vault 2" style names so unlabeled POIs of the same type can be told apart.
// A Cashout Station that only exists in an arena variant, on its extra structures (`variant`;
// none = in the standard arena). Its map icon gets the variant's badge (icons from the wiki).
const STATION_VARIANTS = {
  suspended_structures: { label: 'Suspended Structures', short: 'Suspended', src: 'icons/arena_suspended_structures.png' },
  moving_platforms: { label: 'Moving Platforms', short: 'Moving', src: 'icons/arena_moving_platforms.png' },
};
const variantIcons = Object.fromEntries(Object.entries(STATION_VARIANTS).map(([id, v]) => {
  const img = new Image();
  img.onload = () => render();
  img.src = v.src;
  return [id, img];
}));
const stationVariant = (p) => (p?.type === 'cashout_station' && STATION_VARIANTS[p.variant]) || null;

function poiName(p, mapId = state.currentId) {
  if (p.label) return p.label;
  const t = state.poiTypes.find((t) => t.id === p.type);
  const sameType = mapData(mapId).pois.filter((q) => q.type === p.type);
  return `${t?.label || p.type} ${sameType.indexOf(p) + 1}`;
}

// ------------------------- secondary icons --------------------------------
// A POI's `children` are secondary icons (e.g. High Ground) stored in image
// px like their parent. They're only drawn while the parent is selected and
// move with the parent when it's dragged.

const CHILD_TOOL_PREFIX = 'child:';
const children = (p) => (p.children ??= []);
const secondaryType = (id) => state.secondaryTypes.find((t) => t.id === id);
// Older notes use retired (`legacy`) types: still drawn, but not offered for new icons.
const placeableSecondaryTypes = () => state.secondaryTypes.filter((t) => !t.legacy);
// What you were doing when the enemy showed up. (Older icons also have a `count`
// solo | duo | trio from before; it's no longer shown.)
const ENEMY_SITUATIONS = { defend: 'Defend', attack: 'Attack', vault: 'Vault', other: 'Other' };
const ENEMY_SITUATION_HINTS = {
  defend: 'The enemy appeared while defending the cashout station',
  attack: 'The enemy was spotted while attacking a cashout station',
  vault: 'The enemy was spotted while going for a vault',
  other: 'The enemy was spotted in another situation',
};
const DRILL_STATUSES = { success: 'Success', failure: 'Failure', meh: 'Meh' };
const activeItem = () => state.selectedChild || state.selectedPoi;

function childName(parent, c) {
  if (c.label) return c.label;
  const drill = c.type === 'drill' && drillById(c.drillId);
  if (drill) return `Drill ${drill.id}: ${drill.name}`;
  if (c.type === 'enemy' && c.situation) return `Enemy (${ENEMY_SITUATIONS[c.situation]})`;
  const sameType = children(parent).filter((q) => q.type === c.type);
  return `${secondaryType(c.type)?.label || c.type} ${sameType.indexOf(c) + 1}`;
}

// Position locks, so a stray drag doesn't move an icon. Spawn / Vault / Cashout Station
// icons are always locked: unlocking one (Selected POI in the sidebar) lasts until
// another icon is selected. Secondary icons are unlocked unless their `locked` is set.
const unlockedPois = new Set();
const isLocked = (item, isChild) => (isChild ? !!item.locked : !unlockedPois.has(item));

// Move a POI (dragging its children along) or a single child to a new image position.
function moveItem(item, isChild, u, v) {
  const next = { x: round1(u), y: round1(v) };
  if (!isChild) {
    const dx = next.x - item.imagePos.x;
    const dy = next.y - item.imagePos.y;
    for (const c of children(item)) c.imagePos = { x: round1(c.imagePos.x + dx), y: round1(c.imagePos.y + dy) };
  }
  item.imagePos = next;
}

// ------------------------------ distance ----------------------------------
// Distances are measured in image pixels (rotation-invariant, identical to grid
// units). Known distances between POI pairs calibrate a per-map metres/pixel
// scale via least squares through the origin: k = Σ(d·p) / Σ(p²).

const pxDist = (a, b) => Math.hypot(a.imagePos.x - b.imagePos.x, a.imagePos.y - b.imagePos.y);

function resolvedRefs() {
  return mapData()
    .distanceRefs.map((r) => ({ ref: r, a: poiById(r.a), b: poiById(r.b) }))
    .filter((r) => r.a && r.b && pxDist(r.a, r.b) > 0);
}

function distanceScale() {
  const refs = resolvedRefs();
  if (!refs.length) return null;
  let num = 0;
  let den = 0;
  for (const { ref, a, b } of refs) {
    const p = pxDist(a, b);
    num += ref.meters * p;
    den += p * p;
  }
  return { mPerPx: num / den, count: refs.length };
}

function findRef(a, b) {
  return mapData().distanceRefs.find(
    (r) => (r.a === a.id && r.b === b.id) || (r.a === b.id && r.b === a.id),
  );
}

const fmtMeters = (m) => (m >= 100 ? Math.round(m) : m.toFixed(1)) + ' m';

function distanceText(px, ref, scale = distanceScale()) {
  if (ref) return `${fmtMeters(ref.meters)} (known)`;
  if (scale) return `≈ ${fmtMeters(px * scale.mPerPx)}`;
  return `${Math.round(px)} px`;
}

// ------------------------------ geometry ----------------------------------

function geometry() {
  const m = mapData();
  const W = state.img.naturalWidth;
  const H = state.img.naturalHeight;
  const rad = (m.rotation * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  // Snap tiny float noise so 90° rotations give exact W/H swaps.
  const ac = Math.abs(cos) < 1e-9 ? 0 : Math.abs(cos);
  const as = Math.abs(sin) < 1e-9 ? 0 : Math.abs(sin);
  return { W, H, cos, sin, rad, gridW: W * ac + H * as, gridH: W * as + H * ac };
}

function imageToFrame(g, u, v) {
  const dx = u - g.W / 2;
  const dy = v - g.H / 2;
  return { x: dx * g.cos - dy * g.sin, y: dx * g.sin + dy * g.cos };
}

function frameToImage(g, x, y) {
  return { u: x * g.cos + y * g.sin + g.W / 2, v: -x * g.sin + y * g.cos + g.H / 2 };
}

const frameToGrid = (g, x, y) => ({ x: x + g.gridW / 2, y: g.gridH / 2 - y });
const gridToFrame = (g, gx, gy) => ({ x: gx - g.gridW / 2, y: g.gridH / 2 - gy });

const frameToScreen = (x, y) => ({
  x: state.view.panX + state.view.zoom * x,
  y: state.view.panY + state.view.zoom * y,
});
const screenToFrame = (sx, sy) => ({
  x: (sx - state.view.panX) / state.view.zoom,
  y: (sy - state.view.panY) / state.view.zoom,
});

function imageToGrid(g, u, v) {
  const f = imageToFrame(g, u, v);
  return frameToGrid(g, f.x, f.y);
}

function gridToImage(g, gx, gy) {
  const f = gridToFrame(g, gx, gy);
  return frameToImage(g, f.x, f.y);
}

const round1 = (n) => Math.round(n * 10) / 10;

// Refresh the grid-space values stored alongside image-space data so the saved
// JSON is directly usable without re-deriving the rotation math.
function syncDerived() {
  const m = mapData();
  const g = geometry();
  m.imageSize = { width: g.W, height: g.H };
  m.gridSize = { width: round1(g.gridW), height: round1(g.gridH) };
  for (const p of m.pois) {
    for (const item of [p, ...children(p)]) {
      const gp = imageToGrid(g, item.imagePos.x, item.imagePos.y);
      item.gridPos = { x: round1(gp.x), y: round1(gp.y) };
    }
  }
}

// ------------------------------ rendering ---------------------------------

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const { clientWidth: w, clientHeight: h } = canvas;
  if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
    canvas.width = w * dpr;
    canvas.height = h * dpr;
  }
}

let rafPending = false;
function render() {
  if (rafPending) return;
  rafPending = true;
  requestAnimationFrame(() => {
    rafPending = false;
    draw();
  });
}

function draw() {
  resizeCanvas();
  const dpr = window.devicePixelRatio || 1;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!state.img) return;

  const g = geometry();
  const { zoom, panX, panY } = state.view;

  // Map image, rotated about its centre into the north-up frame.
  ctx.setTransform(dpr * zoom, 0, 0, dpr * zoom, dpr * panX, dpr * panY);
  ctx.save();
  ctx.rotate(g.rad);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(state.img, -g.W / 2, -g.H / 2);
  ctx.restore();

  drawZones(g, dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (state.showGrid) drawGrid(g);
  drawMeasure(g);
  drawPois(g);
  drawQuestionPoints(g);
  drawAttackSpawns(g);
  drawClueCones(g);
}

// Zones (from tools/zones/build.js) are polygons in image px, drawn in the
// image's own transform; their names are drawn upright in screen space.
function drawZones(g, dpr) {
  const zones = mapData().zones;
  if (!zones?.length || settings().showZones === false) return;
  const { zoom, panX, panY } = state.view;
  ctx.save();
  ctx.setTransform(dpr * zoom, 0, 0, dpr * zoom, dpr * panX, dpr * panY);
  ctx.rotate(g.rad);
  ctx.translate(-g.W / 2, -g.H / 2);
  ctx.lineJoin = 'round';
  ctx.lineWidth = 2 / zoom;
  zones.forEach((z, i) => {
    const hue = (i * 137.5) % 360;
    ctx.beginPath();
    for (const poly of z.polygons) {
      poly.forEach(([x, y], j) => (j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
    }
    ctx.fillStyle = `hsla(${hue}, 85%, 55%, 0.14)`;
    ctx.strokeStyle = `hsla(${hue}, 90%, 65%, 0.9)`;
    ctx.fill('evenodd'); // a ring inside another is a hole
    ctx.stroke();
  });
  ctx.restore();

  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(0,0,0,0.8)';
  ctx.fillStyle = '#fff';
  for (const z of zones) {
    const f = imageToFrame(g, z.label.x, z.label.y);
    const s = frameToScreen(f.x, f.y);
    ctx.strokeText(z.name, s.x, s.y);
    ctx.fillText(z.name, s.x, s.y);
  }
  ctx.restore();
}

function gridStep() {
  const setting = mapData().gridSpacing;
  if (setting !== 'auto') return Number(setting);
  const minScreenGap = 70;
  return NICE_STEPS.find((s) => s * state.view.zoom >= minScreenGap) ?? NICE_STEPS.at(-1);
}

function drawGrid(g) {
  const step = gridStep();
  const sw = frameToScreen(-g.gridW / 2, g.gridH / 2);   // south-west, screen
  const ne = frameToScreen(g.gridW / 2, -g.gridH / 2);   // north-east, screen
  const left = sw.x, bottom = sw.y, right = ne.x, top = ne.y;
  const z = state.view.zoom;

  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath();
  for (let gx = step; gx < g.gridW; gx += step) {
    const x = Math.round(left + gx * z) + 0.5;
    ctx.moveTo(x, top);
    ctx.lineTo(x, bottom);
  }
  for (let gy = step; gy < g.gridH; gy += step) {
    const y = Math.round(bottom - gy * z) + 0.5;
    ctx.moveTo(left, y);
    ctx.lineTo(right, y);
  }
  ctx.stroke();

  ctx.strokeStyle = 'rgba(245,197,24,0.9)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(left, top, right - left, bottom - top);

  // Axis labels, pinned inside the viewport so they stay readable when zoomed in.
  const vw = canvas.clientWidth;
  const vh = canvas.clientHeight - 30; // leave room for the status bar
  const labelY = Math.min(Math.max(bottom - 4, 14), vh - 4);
  const labelX = Math.min(Math.max(left + 4, 4), vw - 40);

  ctx.font = '11px ui-monospace, SFMono-Regular, monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.shadowColor = 'rgba(0,0,0,0.9)';
  ctx.shadowBlur = 3;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  for (let gx = step; gx < g.gridW; gx += step) {
    const x = left + gx * z;
    if (x > 30 && x < vw - 30) ctx.fillText(gx, x, labelY);
  }
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  for (let gy = step; gy < g.gridH; gy += step) {
    const y = bottom - gy * z;
    if (y > 20 && y < vh - 20) ctx.fillText(gy, labelX, y);
  }

  ctx.fillStyle = 'rgba(245,197,24,1)';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('(0, 0) SW', left + 4, bottom + 4);
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.fillText(`NE (${Math.round(g.gridW)}, ${Math.round(g.gridH)})`, right - 4, top - 4);
  ctx.shadowBlur = 0;
}

function poiScreenPos(g, p) {
  const f = imageToFrame(g, p.imagePos.x, p.imagePos.y);
  return frameToScreen(f.x, f.y);
}

function drawLabel(text, x, y, color) {
  ctx.font = '600 11px -apple-system, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const w = ctx.measureText(text).width + 10;
  ctx.fillStyle = 'rgba(17,19,23,0.85)';
  ctx.fillRect(x - w / 2, y, w, 17);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y + 3);
}

function drawPois(g) {
  const r = settings().iconSize / 2;
  const { a: ma, b: mb } = state.measure;
  const parent = state.selectedPoi && isVisible(state.selectedPoi) ? state.selectedPoi : null;
  const predicted = shownPrediction()?.map === state.currentId ? shownPrediction() : null;
  const defends = state.page === 'stations' ? defendCounts(state.currentId) : null;

  // Tethers from the selected POI to its secondary icons sit under everything.
  if (parent && children(parent).length) {
    const sp = poiScreenPos(g, parent);
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = CHILD_COLOR;
    ctx.beginPath();
    for (const c of children(parent)) {
      const sc = poiScreenPos(g, c);
      ctx.moveTo(sp.x, sp.y);
      ctx.lineTo(sc.x, sc.y);
    }
    ctx.stroke();
    ctx.setLineDash([]);
  }

  for (const p of visiblePois()) {
    const s = poiScreenPos(g, p);
    const selected = p === state.selectedPoi;
    const hover = p === state.hoverPoi;
    const measured = p === ma || p === mb;
    const ring = measured ? MEASURE_COLOR
      : selected ? '#f5c518'
      : hover ? '#ffffff'
      : 'rgba(255,255,255,0.5)';
    drawIcon(p, s, r, ring, selected || measured ? 3 : 1.5);
    if (defends?.has(p.id)) drawCount(defends.get(p.id), s, r);

    if (predicted?.poi === p.id) drawPredictedRing(s, r, 'predicted', 1.6, predicted.color);
    else if (predicted?.runnerUp === p.id) drawPredictedRing(s, r, 'runner-up', 1.35, predicted.color);

    if (selected || hover || p.label) {
      const gp = imageToGrid(g, p.imagePos.x, p.imagePos.y);
      const text = (p.label ? p.label + '  ' : '') + `(${Math.round(gp.x)}, ${Math.round(gp.y)})`;
      drawLabel(text, s.x, s.y + r + 4, selected ? '#f5c518' : '#fff');
    }
  }

  if (predicted?.at) drawEstimatedSpot(g, predicted.at, predicted.color);

  if (!parent) return;
  const cr = r * CHILD_SCALE;
  for (const c of children(parent)) {
    const s = poiScreenPos(g, c);
    const selected = c === state.selectedChild;
    const hover = c === state.hoverPoi;
    drawIcon(c, s, cr, selected ? '#f5c518' : hover ? '#ffffff' : CHILD_COLOR, selected ? 3 : 2);
    if (selected && c.type === 'enemy' && !state.readOnly) drawAimHandle(c, s, cr);
    if (selected || hover || c.label) {
      drawLabel(childName(parent, c), s.x, s.y + cr + 4, selected ? '#f5c518' : CHILD_COLOR);
    }
    if ((selected || hover) && c.text) drawNote(c.text, s.x, s.y + cr + 24);
  }
}

// Stations: how many Defends a station has, in a badge on its top left (the top right is the
// variant's badge; blue: some are predictions not checked yet).
function drawCount(c, s, r) {
  const x = s.x - r * 0.8, y = s.y - r * 0.8, br = 9;
  ctx.fillStyle = c.todo && !state.readOnly ? PREDICTED_COLOR : '#f5c518';
  ctx.beginPath();
  ctx.arc(x, y, br, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = '700 11px -apple-system, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#111317';
  ctx.fillText(String(c.n), x, y + 0.5);
}

// The open Cashout Defend's predicted station, or Spawn's predicted spawn (see shownPrediction):
// a dashed ring and a tag, blue for a station, green for a spawn.
const PREDICTED_COLOR = '#4fc3f7', SPAWN_PREDICTED_COLOR = '#7ee081';
function drawPredictedRing(s, r, text = 'predicted', k = 1.6, color = PREDICTED_COLOR) {
  ctx.setLineDash(k === 1.6 ? [5, 4] : [2, 4]);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.arc(s.x, s.y, r * k, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  drawLabel(text, s.x, s.y - r * k - 19, color);
}

// Where the prediction puts the station / spawn (grid x, y): a cross, also when no icon is there.
function drawEstimatedSpot(g, at, color = PREDICTED_COLOR) {
  const f = gridToFrame(g, at.x, at.y);
  const s = frameToScreen(f.x, f.y);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.moveTo(s.x - 9, s.y - 9); ctx.lineTo(s.x + 9, s.y + 9);
  ctx.moveTo(s.x + 9, s.y - 9); ctx.lineTo(s.x - 9, s.y + 9);
  ctx.stroke();
  drawLabel(`estimated (${Math.round(at.x)}, ${Math.round(at.y)})`, s.x, s.y + 12, color);
}

// Multi-line text (e.g. a Question icon's text), wrapped, in a box below the icon.
function drawNote(text, x, y) {
  const MAX_W = 260, LINE = 15, PAD = 6;
  ctx.font = '500 12px -apple-system, system-ui, sans-serif';
  const lines = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const word of para.split(/\s+/)) {
      const next = line ? line + ' ' + word : word;
      if (line && ctx.measureText(next).width > MAX_W) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    lines.push(line);
  }
  const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + PAD * 2;
  const h = lines.length * LINE + PAD * 2 - 3;
  ctx.fillStyle = 'rgba(17,19,23,0.92)';
  ctx.fillRect(x - w / 2, y, w, h);
  ctx.strokeStyle = CHILD_COLOR;
  ctx.lineWidth = 1;
  ctx.strokeRect(x - w / 2 + 0.5, y + 0.5, w - 1, h - 1);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  lines.forEach((l, i) => ctx.fillText(l, x - w / 2 + PAD, y + PAD + i * LINE));
}

function drawIcon(item, s, r, ring, ringWidth) {
  if (item.type === 'enemy' && item.direction != null) drawEnemyArrow(s, r, item.direction);
  ctx.beginPath();
  ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(17,19,23,0.75)';
  ctx.fill();
  ctx.lineWidth = ringWidth;
  ctx.strokeStyle = ring;
  ctx.stroke();

  const icon = state.poiIcons[item.type];
  if (icon?.complete) {
    const size = r * 1.5;
    ctx.drawImage(icon, s.x - size / 2, s.y - size / 2, size, size);
  }
  // On a variant's structure: its badge at the top right.
  const v = stationVariant(item) && variantIcons[item.variant];
  if (v) {
    const br = Math.max(7, r * 0.55), bx = s.x + r * 0.8, by = s.y - r * 0.8;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fillStyle = VARIANT_COLOR;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#fff';
    ctx.stroke();
    if (v.complete) ctx.drawImage(v, bx - br * 0.7, by - br * 0.7, br * 1.4, br * 1.4);
  }
}
const VARIANT_COLOR = '#7e57c2';

// Which way an enemy is facing / moving: an arrow behind the icon. `deg` is a
// compass bearing (0 = north = up, clockwise), the same on screen since maps are north-up.
function drawEnemyArrow(s, r, deg, ghost = false) {
  const len = r * ENEMY_ARROW;
  const head = Math.max(7, r * 0.75);
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate((deg * Math.PI) / 180);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -len + head * 0.6);
  ctx.lineCap = 'round';
  ctx.setLineDash(ghost ? [4, 4] : []);
  ctx.lineWidth = Math.max(4, r * 0.38) + 3;
  ctx.strokeStyle = 'rgba(17,19,23,0.85)';
  ctx.stroke();
  ctx.lineWidth = Math.max(4, r * 0.38);
  ctx.strokeStyle = ghost ? 'rgba(255,107,129,0.6)' : ENEMY_COLOR;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(0, -len);
  ctx.lineTo(head * 0.75, -len + head * 1.1);
  ctx.lineTo(-head * 0.75, -len + head * 1.1);
  ctx.closePath();
  ctx.fillStyle = ghost ? 'rgba(255,107,129,0.6)' : ENEMY_COLOR;
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(17,19,23,0.85)';
  ctx.stroke();
  ctx.fill();
  ctx.restore();
}

// Screen position of the selected enemy's arrow tip, which is dragged to aim it.
function aimTip(s, r, deg) {
  const rad = ((deg ?? 0) * Math.PI) / 180;
  const len = r * ENEMY_ARROW;
  return { x: s.x + Math.sin(rad) * len, y: s.y - Math.cos(rad) * len };
}

function drawAimHandle(c, s, r) {
  if (c.direction == null) {
    drawEnemyArrow(s, r, 0, true);
    drawIcon(c, s, r, '#f5c518', 3); // back on top of the ghost arrow
  }
  const tip = aimTip(s, r, c.direction);
  ctx.beginPath();
  ctx.arc(tip.x, tip.y, 7, 0, Math.PI * 2);
  ctx.fillStyle = '#f5c518';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(17,19,23,0.9)';
  ctx.stroke();
  if (c.direction == null) drawLabel('drag to aim', tip.x, tip.y - 26, '#f5c518');
}

// ------- clue cones
// The open Defend's (or Enemy Appears') "How I found it" note, as on the site's station views:
// each "player location x …, y … facing …" in it is a purple cone where the player stood, turned
// the way their screen faces. Dragging the cone's tip rewrites the facing in the note
// ("facing north slight east (20°)"), which stays what's saved and read back.
const VIEW_COLOR = '#c06bff', VIEW_RGB = '192,107,255';
const CONE_LEN = 3.6; // in icon radii
const FACING_WORDS = /\b(facing|looking)\b[ \t]*((?:(?:north|south|souh|east|west|slight(?:ly)?)[ \t-]*)*)(?:\(\s*(\d+)\s*°\s*\))?/i;
const COMPASS = { north: [0, 1], south: [0, -1], souh: [0, -1], east: [1, 0], west: [-1, 0] };

// "facing north slight west" / "facing south (170°)" -> a compass bearing (0 = north, clockwise), or null.
function facingDeg(text) {
  const m = FACING_WORDS.exec(text || '');
  if (!m) return null;
  if (m[3] != null) return +m[3] % 360;
  let dx = 0, dy = 0, k = 1;
  for (const w of m[2].toLowerCase().split(/[\s-]+/).filter(Boolean)) {
    if (w.startsWith('slight')) k = 0.4;
    else if (COMPASS[w]) (dx += COMPASS[w][0] * k), (dy += COMPASS[w][1] * k), (k = 1);
  }
  return dx || dy ? Math.round(((Math.atan2(dx, dy) * 180) / Math.PI + 360) % 360) : null;
}

// A bearing in the words the notes use: 16 points, e.g. "north east", "east slight north".
function facingWords(deg) {
  const main = ['north', 'north east', 'east', 'south east', 'south', 'south west', 'west', 'north west'];
  const i = Math.round((((deg % 360) + 360) % 360) / 22.5) % 16;
  if (i % 2 === 0) return main[i / 2];
  // Between a cardinal and an intercardinal point: "<cardinal> slight <the other way>".
  const a = Math.floor(i / 2), b = (a + 1) % 8;
  const card = a % 2 === 0 ? main[a] : main[b], diag = a % 2 === 0 ? main[b] : main[a];
  return `${card} slight ${diag.replace(card, '').trim()}`;
}

// The note's player positions: [{ x, y, deg, at, end }] (grid; `at`/`end`: where "x …, y …" is in
// the text). As the site reads them: a position in a sentence about the player, its facing the first
// one after it (up to the next position), else the last one before it.
function noteViews(note) {
  const all = [...(note || '').matchAll(/\bx\s*(-?\d+(?:\.\d+)?)\s*,?\s*y\s*(-?\d+(?:\.\d+)?)/gi)];
  return all.flatMap((f, i) => {
    const sentence = note.slice(0, f.index).split(/\.\s|\n/).pop();
    if (!/player|position|possible location/i.test(sentence)) return [];
    const end = f.index + f[0].length;
    const after = note.slice(end, all[i + 1]?.index);
    const before = note.slice(all[i - 1] ? all[i - 1].index + all[i - 1][0].length : 0, f.index);
    const lastBefore = [...before.matchAll(new RegExp(FACING_WORDS.source, 'gi'))].pop()?.[0];
    // A bare "facing " (just added with C) has no facing yet, rather than the one before it.
    const deg = FACING_WORDS.test(after) ? facingDeg(after) : facingDeg(lastBefore);
    return [{ x: +f[1], y: +f[2], deg, at: f.index, end }];
  });
}

// The open note's timestamp and textarea, when its positions are on the map shown: { ts, box, views }.
function clueCones() {
  const ts = vod.draft?.editing;
  if (!ts?.howFound?.note || !state.img || state.page === 'drills') return null;
  const map = matchStart(ts)?.map || ts.map || state.currentId;
  if (map !== state.currentId) return null;
  const views = noteViews(ts.howFound.note);
  return views.length ? { ts, box: $('draft-fields').querySelector('textarea.howfound-note'), views } : null;
}

const coneScreenPos = (g, v) => {
  const f = gridToFrame(g, v.x, v.y);
  return frameToScreen(f.x, f.y);
};
// The cone's tip handle, dragged to turn it (maps are north-up, so a bearing is the same on screen).
function coneTip(s, deg) {
  const rad = ((deg ?? 0) * Math.PI) / 180, len = (settings().iconSize / 2) * CONE_LEN;
  return { x: s.x + Math.sin(rad) * len, y: s.y - Math.cos(rad) * len };
}

function drawClueCones(g) {
  const c = clueCones();
  if (!c) return;
  const len = (settings().iconSize / 2) * CONE_LEN;
  const editable = !state.readOnly && c.box && !c.box.readOnly;
  c.views.forEach((v, i) => {
    const s = coneScreenPos(g, v);
    const active = state.drag?.cone?.at === v.at || state.hoverCone === v.at;
    const ghost = v.deg == null;
    // The facing cone: 90° wide (a 90° FOV), with a bold outline (dashed while it has no facing yet).
    const a = (((v.deg ?? 0) - 90) * Math.PI) / 180;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.arc(s.x, s.y, len, a - Math.PI / 4, a + Math.PI / 4);
    ctx.closePath();
    ctx.fillStyle = `rgba(${VIEW_RGB},${ghost ? 0.15 : active ? 0.5 : 0.32})`;
    ctx.fill();
    ctx.setLineDash(ghost ? [5, 4] : []);
    ctx.lineJoin = 'round';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(0,0,0,0.7)';
    ctx.stroke();
    ctx.lineWidth = active ? 3.5 : 2.5;
    ctx.strokeStyle = active ? '#fff' : VIEW_COLOR;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(s.x, s.y, 7, 0, Math.PI * 2);
    ctx.fillStyle = VIEW_COLOR;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#111';
    ctx.stroke();
    if (c.views.length > 1) drawLabel(String(i + 1), s.x, s.y + 10, VIEW_COLOR);
    if (editable) {
      const tip = coneTip(s, v.deg);
      ctx.beginPath();
      ctx.arc(tip.x, tip.y, 7, 0, Math.PI * 2);
      ctx.fillStyle = active ? '#fff' : VIEW_COLOR;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(17,19,23,0.9)';
      ctx.stroke();
      if (ghost) drawLabel('drag to aim', tip.x, tip.y - 26, VIEW_COLOR);
      else if (active) drawLabel(`${facingWords(v.deg)} (${v.deg}°)`, tip.x, tip.y - 26, '#fff');
    }
    ctx.restore();
  });
}

// The cone whose tip handle is under the mouse: its view, or null.
function coneHit(sx, sy) {
  const c = clueCones();
  if (!c || state.readOnly || !c.box || c.box.readOnly) return null;
  const g = geometry();
  return c.views.find((v) => {
    const tip = coneTip(coneScreenPos(g, v), v.deg);
    return (tip.x - sx) ** 2 + (tip.y - sy) ** 2 <= 11 ** 2;
  }) || null;
}

// Turn the cone of the position at `at` in the note to `deg`: its facing (on the same line, after the
// position) is rewritten, or added right after the position.
function aimClueCone(at, deg) {
  const c = clueCones();
  const v = c?.views.find((x) => x.at === at);
  if (!v || !c.box) return;
  const note = c.box.value;
  const lineEnd = note.indexOf('\n', v.end) < 0 ? note.length : note.indexOf('\n', v.end);
  const next = c.views.find((x) => x.at > v.at)?.at ?? Infinity;
  const stop = Math.min(lineEnd, next);
  const rest = note.slice(v.end, stop);
  const facing = `${facingWords(deg)} (${deg}°)`;
  const m = FACING_WORDS.exec(rest);
  let line;
  if (m) {
    const tail = /\s$/.test(m[0]) && rest.slice(m.index + m[0].length).trim() ? ' ' : '';
    line = rest.slice(0, m.index) + `${m[1]} ${facing}` + tail + rest.slice(m.index + m[0].length);
  } else line = ` facing ${facing}` + rest;
  c.box.value = note.slice(0, v.end) + line + note.slice(stop);
  c.box.oninput();
}

function drawMeasure(g) {
  if (state.tool !== 'measure') return;
  const scale = distanceScale();

  // Saved references, faint, so it's clear what the scale is built from.
  ctx.setLineDash([6, 5]);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(60,200,255,0.45)';
  for (const { ref, a, b } of resolvedRefs()) {
    if (!isVisible(a) || !isVisible(b)) continue;
    const sa = poiScreenPos(g, a);
    const sb = poiScreenPos(g, b);
    ctx.beginPath();
    ctx.moveTo(sa.x, sa.y);
    ctx.lineTo(sb.x, sb.y);
    ctx.stroke();
    drawLabel(fmtMeters(ref.meters), (sa.x + sb.x) / 2, (sa.y + sb.y) / 2 - 8, 'rgba(60,200,255,0.8)');
  }
  ctx.setLineDash([]);

  const { a, b } = state.measure;
  if (!a) return;
  const sa = poiScreenPos(g, a);
  let end;
  let text;
  if (b) {
    end = poiScreenPos(g, b);
    text = distanceText(pxDist(a, b), findRef(a, b), scale);
  } else if (state.cursor) {
    // Live line from A to the cursor, for estimating to any spot on the map.
    end = state.cursor;
    const f = screenToFrame(end.x, end.y);
    const ip = frameToImage(g, f.x, f.y);
    text = distanceText(Math.hypot(ip.u - a.imagePos.x, ip.v - a.imagePos.y), null, scale);
  } else {
    return;
  }
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = MEASURE_COLOR;
  ctx.beginPath();
  ctx.moveTo(sa.x, sa.y);
  ctx.lineTo(end.x, end.y);
  ctx.stroke();
  drawLabel(text, (sa.x + end.x) / 2, (sa.y + end.y) / 2 - 8, MEASURE_COLOR);
}

// ------------------------------ view control ------------------------------

function fitView() {
  if (!state.img) return;
  const g = geometry();
  const pad = 40;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight - 30;
  state.needsFit = !w; // the map is hidden (Drills view)
  if (state.needsFit) return;
  const zoom = Math.min((w - pad * 2) / g.gridW, (h - pad * 2) / g.gridH);
  state.view = { zoom, panX: w / 2, panY: h / 2 };
  updateStatus();
  render();
}

function zoomAt(sx, sy, factor) {
  const v = state.view;
  const next = Math.min(Math.max(v.zoom * factor, 0.02), 20);
  const f = screenToFrame(sx, sy);
  v.zoom = next;
  v.panX = sx - f.x * next;
  v.panY = sy - f.y * next;
  updateStatus();
  render();
}

// ------------------------------ map loading -------------------------------

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load ' + src));
    img.src = src;
  });
}

async function selectMap(id) {
  state.currentId = id;
  state.selectedPoi = null;
  state.selectedChild = null;
  state.hoverPoi = null;
  state.measure = { a: null, b: null };
  if (state.tool.startsWith(CHILD_TOOL_PREFIX)) setTool('select');
  localStorage.setItem('lastMap', id);
  vodMapChanged(id);
  renderMapList();
  renderPhotos();
  renderStationClips();

  const map = state.maps.find((m) => m.id === id);
  $('loading').hidden = false;
  state.img = null;
  render();
  try {
    state.img = state.imgCache[id] ??= await loadImage('images/' + encodeURIComponent(map.file));
  } catch (e) {
    $('loading').textContent = e.message;
    return;
  }
  if (state.currentId !== id) return; // user switched maps while loading
  $('loading').hidden = true;

  syncDerived();
  syncControls();
  fitView();
}

// ------------------------------ UI binding --------------------------------

function renderMapList() {
  const sel = $('map-select');
  sel.innerHTML = '';
  for (const map of state.maps) {
    const n = state.data.maps[map.id]?.pois?.length || 0;
    sel.add(new Option(`${map.name} (${n} POI)`, map.id));
  }
  sel.value = state.currentId || '';
}

function renderTools() {
  const tools = $('tools');
  state.poiTypes.forEach((t, i) => {
    const btn = document.createElement('button');
    btn.className = 'tool';
    btn.dataset.tool = t.id;
    btn.title = `Place ${t.label} (${i + 1})`;
    btn.innerHTML = `<img alt="" /><span></span><kbd>${i + 1}</kbd>`;
    btn.querySelector('img').src = t.src;
    btn.querySelector('span').textContent = t.label;
    tools.appendChild(btn);
  });
  tools.onclick = (e) => {
    const btn = e.target.closest('.tool');
    if (btn) setTool(btn.dataset.tool);
  };
  document.querySelector('.tool[data-tool="measure"]').onclick = () =>
    setTool(state.tool === 'measure' ? 'select' : 'measure');

  const childTools = $('child-tools');
  for (const t of placeableSecondaryTypes()) {
    const btn = document.createElement('button');
    btn.className = 'tool';
    btn.dataset.tool = CHILD_TOOL_PREFIX + t.id;
    btn.title = `Click the map to add ${t.label} to the selected POI`;
    btn.innerHTML = '<img alt="" /><span></span><span class="tool-icon">＋</span>';
    btn.querySelector('img').src = t.src;
    btn.querySelector('span').textContent = t.label;
    childTools.appendChild(btn);
  }
  childTools.onclick = (e) => {
    const btn = e.target.closest('.tool');
    if (btn) setTool(state.tool === btn.dataset.tool ? 'select' : btn.dataset.tool);
  };
}

function setTool(tool) {
  if (tool.startsWith(CHILD_TOOL_PREFIX) && !state.selectedPoi) tool = 'select';
  state.tool = tool;
  if (tool === 'select' || tool === 'measure') vod.linkNext = false;
  for (const b of document.querySelectorAll('.tool')) b.classList.toggle('active', b.dataset.tool === tool);
  canvas.classList.toggle('placing', tool !== 'select' && tool !== 'measure');
  // Placing a hidden type would make it vanish on click, so reveal it.
  if (settings().hiddenTypes.includes(tool)) setTypeVisible(tool, true);
  if (tool === 'measure') selectPoi(null);
  renderDistance();
  render();
}

function renderDisplay() {
  const s = settings();
  $('icon-size').value = s.iconSize;
  $('icon-size-val').textContent = s.iconSize + 'px';
  $('zones-toggle').checked = s.showZones !== false;
  $('zones-toggle').disabled = !(state.img && mapData().zones?.length);

  const list = $('type-filters');
  list.innerHTML = '';
  const pois = state.img ? mapData().pois : [];
  for (const t of state.poiTypes) {
    const li = document.createElement('li');
    li.innerHTML = '<label><input type="checkbox" /><img alt="" /><span></span><span class="count"></span></label>';
    const cb = li.querySelector('input');
    cb.checked = !s.hiddenTypes.includes(t.id);
    cb.onchange = () => setTypeVisible(t.id, cb.checked);
    li.querySelector('img').src = t.src;
    li.querySelector('span').textContent = t.label;
    li.querySelector('.count').textContent = pois.filter((p) => p.type === t.id).length;
    list.appendChild(li);
  }
}

function setZonesVisible(visible) {
  settings().showZones = visible;
  $('zones-toggle').checked = visible;
  render();
  scheduleSave();
}

function setTypeVisible(typeId, visible) {
  const s = settings();
  s.hiddenTypes = s.hiddenTypes.filter((id) => id !== typeId);
  if (!visible) s.hiddenTypes.push(typeId);

  if (state.selectedPoi && !isVisible(state.selectedPoi)) {
    state.selectedPoi = null;
    state.selectedChild = null;
    if (state.tool.startsWith(CHILD_TOOL_PREFIX)) state.tool = 'select';
  }
  const m = state.measure;
  if ((m.a && !isVisible(m.a)) || (m.b && !isVisible(m.b))) state.measure = { a: null, b: null };
  state.hoverPoi = null;

  renderDisplay();
  renderPoiList();
  renderSelected();
  renderDistance();
  render();
  scheduleSave();
}

function renderDistance() {
  if (!state.img) return;
  const scale = distanceScale();
  const pill = $('scale-state');
  pill.textContent = scale
    ? `${scale.mPerPx.toFixed(3)} m/px · ${scale.count} ref${scale.count > 1 ? 's' : ''}`
    : 'not calibrated';
  pill.classList.toggle('locked', !!scale);

  const measuring = state.tool === 'measure';
  const { a, b } = state.measure;
  $('measure-hint').textContent = !measuring
    ? 'Pick two POIs to measure.' + (state.readOnly ? '' : ' Enter a known distance to calibrate this map.')
    : !a
      ? 'Click the first POI.'
      : !b
        ? 'Click a second POI, or hover anywhere for a live estimate.'
        : 'Click another POI to start a new measurement. Esc to clear.';

  // Current pair.
  const showPair = measuring && a && b;
  $('measure-result').hidden = !showPair;
  if (showPair) {
    const px = pxDist(a, b);
    const ref = findRef(a, b);
    $('m-a').textContent = poiName(a);
    $('m-b').textContent = poiName(b);
    let html = ref ? `${fmtMeters(ref.meters)} <small>known</small>`
      : scale ? `≈ ${fmtMeters(px * scale.mPerPx)} <small>estimated</small>`
      : `— <small>enter a known distance to calibrate</small>`;
    if (ref && scale && resolvedRefs().length > 1) {
      html += ` <small>(fit: ${fmtMeters(px * scale.mPerPx)})</small>`;
    }
    $('m-value').innerHTML = html + `<br><small>${Math.round(px)} grid px</small>`;
    if (document.activeElement !== $('m-known')) $('m-known').value = ref ? ref.meters : '';
  }

  // Distances from A to every other visible POI, nearest first.
  const nearby = $('m-nearby');
  nearby.innerHTML = '';
  if (measuring && a && !b) {
    const others = visiblePois()
      .filter((p) => p !== a)
      .map((p) => ({ p, px: pxDist(a, p) }))
      .sort((x, y) => x.px - y.px)
      .slice(0, 10);
    for (const { p, px } of others) {
      const li = document.createElement('li');
      li.innerHTML = '<span class="name"></span><span class="val"></span>';
      li.querySelector('.name').textContent = `${poiName(a)} → ${poiName(p)}`;
      li.querySelector('.val').textContent = distanceText(px, findRef(a, p), scale);
      li.onclick = () => measureClick(p);
      nearby.appendChild(li);
    }
  }

  // Reference list with each one's deviation from the fitted scale.
  const refs = resolvedRefs();
  const list = $('ref-list');
  list.innerHTML = '';
  $('ref-heading').hidden = !refs.length;
  for (const { ref, a: ra, b: rb } of refs) {
    const li = document.createElement('li');
    li.innerHTML = '<span class="name"></span><span class="val"></span><span class="dev"></span><button title="Remove reference">×</button>';
    li.querySelector('.name').textContent = `${poiName(ra)} → ${poiName(rb)}`;
    li.querySelector('.val').textContent = fmtMeters(ref.meters);
    if (refs.length > 1) {
      const dev = ((pxDist(ra, rb) * scale.mPerPx - ref.meters) / ref.meters) * 100;
      const el = li.querySelector('.dev');
      el.textContent = `${dev >= 0 ? '+' : ''}${dev.toFixed(0)}%`;
      el.title = 'How far the fitted scale is from this reference';
      el.classList.toggle('bad', Math.abs(dev) > 10);
    }
    li.querySelector('button').onclick = (e) => {
      e.stopPropagation();
      const m = mapData();
      m.distanceRefs = m.distanceRefs.filter((r) => r !== ref);
      renderDistance();
      render();
      scheduleSave();
    };
    li.onclick = () => {
      if (!isVisible(ra) || !isVisible(rb)) return;
      if (state.tool !== 'measure') setTool('measure');
      state.measure = { a: ra, b: rb };
      renderDistance();
      render();
    };
    list.appendChild(li);
  }
}

function measureClick(p) {
  const m = state.measure;
  if (!p) state.measure = { a: null, b: null };
  else if (!m.a || m.b) state.measure = { a: p, b: null };
  else if (p !== m.a) m.b = p;
  renderDistance();
  render();
}

function saveKnownDistance() {
  const { a, b } = state.measure;
  const meters = Number($('m-known').value);
  if (!a || !b || !(meters > 0)) return;
  const ref = findRef(a, b);
  if (ref) ref.meters = meters;
  else mapData().distanceRefs.push({ a: a.id, b: b.id, meters });
  $('m-known').blur();
  renderDistance();
  render();
  scheduleSave();
}

// Every map's north rotation is fixed (tools/zones/build.js sets it), so there are no rotation controls.
function syncControls() {
  const m = mapData();
  const g = geometry();
  $('grid-spacing').value = m.gridSpacing;
  $('grid-info').textContent = `SW (0, 0) → NE (${Math.round(g.gridW)}, ${Math.round(g.gridH)})`;

  renderPoiList();
  renderSelected();
  renderDisplay();
  renderDistance();
}

function renderPoiList() {
  const m = mapData();
  const pois = visiblePois();
  const list = $('poi-list');
  list.innerHTML = '';
  $('poi-count').textContent = pois.length === m.pois.length ? m.pois.length : `${pois.length} of ${m.pois.length} shown`;
  if (!pois.length) {
    list.innerHTML = `<li class="empty">${m.pois.length ? 'All hidden' : 'None yet'}</li>`;
    return;
  }
  const typeById = Object.fromEntries(state.poiTypes.map((t) => [t.id, t]));
  for (const p of pois) {
    const t = typeById[p.type];
    const li = document.createElement('li');
    li.classList.toggle('selected', p === state.selectedPoi);
    li.innerHTML = '<img alt="" /><span class="name"></span><span class="coords"></span>';
    if (t) li.querySelector('img').src = t.src;
    li.querySelector('.name').textContent = poiName(p) + (stationVariant(p) ? ' · ' + stationVariant(p).short : '');
    const kids = children(p).length;
    li.querySelector('.coords').textContent =
      `${Math.round(p.gridPos.x)}, ${Math.round(p.gridPos.y)}` + (kids ? ` · +${kids}` : '');
    li.onclick = () => selectPoi(p, true);
    list.appendChild(li);
  }
}

function renderSelected() {
  const p = state.selectedPoi;
  $('selected-panel').hidden = !p;
  renderPhotos();
  renderDraft();
  renderStationClips();
  if (!p) return;
  const c = state.selectedChild;
  const item = c || p;
  const poiLabel = state.poiTypes.find((t) => t.id === p.type)?.label || p.type;

  $('selected-panel').querySelector('h2').textContent = c ? 'Selected secondary icon' : 'Selected POI';
  $('sel-type').textContent = c
    ? `${secondaryType(c.type)?.label || c.type} · on ${poiName(p)}`
    : poiLabel;
  $('sel-delete').textContent = c ? 'Delete secondary icon' : 'Delete POI';
  const locked = isLocked(item, !!c);
  $('sel-lock').textContent = locked ? '🔒 Locked' : '🔓 Unlocked';
  $('sel-lock').classList.toggle('on', locked);
  $('sel-lock').title = locked ? 'Its position is locked: click to unlock it and move it'
    : c ? 'Click to lock its position' : 'Unlocked until another icon is selected: click to lock it again';
  $('sel-x').disabled = $('sel-y').disabled = state.readOnly || locked;
  if (document.activeElement !== $('sel-x')) $('sel-x').value = Math.round(item.gridPos.x);
  if (document.activeElement !== $('sel-y')) $('sel-y').value = Math.round(item.gridPos.y);
  if (document.activeElement !== $('sel-label')) $('sel-label').value = item.label || '';
  const station = !c && p.type === 'cashout_station';
  $('sel-variant-field').hidden = !station;
  if (station) {
    const opts = Object.fromEntries(Object.entries(STATION_VARIANTS).map(([id, v]) => [id, v.label]));
    const seg = segmented(opts, p.variant, (v) => {
      p.variant = v;
      renderPoiList();
      renderSelected();
      render();
      scheduleSave();
    }, { suspended_structures: 'On the suspended platforms high above the arena (click again to unset)',
      moving_platforms: 'On a moving platform (click again to unset)' });
    for (const b of seg.children) b.insertAdjacentHTML('afterbegin', `<img alt="" src="${STATION_VARIANTS[b.dataset.value].src}" />`);
    $('sel-variant').replaceChildren(seg);
  }
  // Drill / Enemy icons have their own fields; other types with a text field
  // (e.g. New Drill, Question) get a multi-line box for the icon's text.
  const custom = !!c && hasIconFields(c);
  $('sel-fields').hidden = !custom;
  if (custom) renderIconFields($('sel-fields'), c);
  const textField = c && !custom && secondaryType(c.type)?.textField;
  $('sel-text-field').hidden = !textField;
  if (textField) {
    $('sel-text-label').textContent = textField;
    $('sel-text').placeholder = state.readOnly ? '' : `Write the ${textField.toLowerCase()}…`;
    if (document.activeElement !== $('sel-text')) $('sel-text').value = c.text || '';
  }

  const list = $('child-list');
  list.innerHTML = '';
  for (const k of children(p)) {
    const li = document.createElement('li');
    li.classList.toggle('selected', k === c);
    li.innerHTML = '<img alt="" /><span class="name"></span><span class="val"></span><button title="Remove">×</button>';
    li.querySelector('img').src = secondaryType(k.type)?.src || '';
    li.querySelector('.name').textContent = childName(p, k);
    li.querySelector('.val').textContent = `${Math.round(k.gridPos.x)}, ${Math.round(k.gridPos.y)}`;
    li.querySelector('button').onclick = (e) => {
      e.stopPropagation();
      deleteChild(p, k);
    };
    li.onclick = () => selectChild(k);
    list.appendChild(li);
  }

  // VOD timestamps linked to this POI (and its secondary icons) or to the selected secondary icon.
  const linked = linkedTimestamps(p, c);
  $('sel-ts').hidden = !linked.length;
  const tsList = $('sel-ts-list');
  tsList.innerHTML = '';
  for (const { file, ts } of linked) {
    const li = document.createElement('li');
    li.innerHTML = '<span class="ts"></span><span class="name"></span>';
    li.querySelector('.ts').textContent = fmtTime(ts.t, vodEntry(file)?.duration);
    li.querySelector('.name').textContent = ts.text;
    const yt = youtubeUrl(file, ts.t);
    li.prepend(yt ? youtubeLink(file, ts.t) : Object.assign(document.createElement('span'), { className: 'yt-slot' }));
    li.title = file + ' — click to play in VOD review';
    li.onclick = () => playTimestamp(file, ts);
    tsList.appendChild(li);
  }
}

// ------------------------ drill / enemy fields ----------------------------
// A Drill icon is one attempt at a drill: { drillId, status, text (comment) }.
// An Enemy icon is a fight: { direction (compass bearing, dragged on the map),
// situation: defend | attack | vault | other, engagement (how the fight started) }. The same fields
// show in the sidebar (selected icon) and in the VOD draft (linked icon).

const hasIconFields = (c) => c.type === 'drill' || c.type === 'enemy';

// Description a timestamp linked to this icon gets automatically.
function iconAutoText(c) {
  if (c.type === 'drill') {
    const d = drillById(c.drillId);
    return d ? drillLabel(d) : '';
  }
  if (c.type === 'enemy') {
    const how = c.engagement?.trim();
    return 'Enemy' + (c.situation ? ` (${ENEMY_SITUATIONS[c.situation]})` : '') + (how ? ': ' + how : '');
  }
  return '';
}

function autoDescription(link) {
  const r = link && resolveLink(link);
  if (!r) return '';
  if (!r.child) return state.poiTypes.find((t) => t.id === r.poi.type)?.label || '';
  return iconAutoText(r.child);
}

// Timestamps linked to the icon `c` whose description was the automatic one follow its changes.
function syncAutoTexts(c, before) {
  const old = iconAutoText(before);
  const now = iconAutoText(c);
  if (!now || old === now) return;
  for (const v of Object.values(state.data.vods || {})) {
    for (const ts of v.timestamps || []) if (ts.link?.child === c.id && ts.text === old) ts.text = now;
  }
}

function iconFieldsChanged(c, before) {
  syncAutoTexts(c, before);
  render();
  renderSelected(); // also the VOD draft
  renderTsList();
  scheduleSave();
}

function fieldBlock(label, ...controls) {
  const div = document.createElement('div');
  div.className = 'field';
  const span = document.createElement('span');
  span.textContent = label;
  div.append(span, ...controls);
  return div;
}

// A row of toggle buttons for one of `options` ({ value: label }).
// `hints`: a tooltip per option.
function segmented(options, value, onPick, hints = {}) {
  const div = document.createElement('div');
  div.className = 'segmented';
  for (const [v, label] of Object.entries(options)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    if (hints[v]) b.title = hints[v];
    b.dataset.value = v;
    b.classList.toggle('active', v === value);
    b.disabled = state.readOnly;
    b.onclick = () => onPick(v === value ? undefined : v);
    div.appendChild(b);
  }
  return div;
}

function renderIconFields(el, c) {
  // Don't rebuild the box being typed in (or the slider being dragged).
  if (el.contains(document.activeElement) && document.activeElement.matches('input, textarea')) return;
  el.innerHTML = '';
  const edit = (fn) => {
    const before = { ...c };
    fn();
    iconFieldsChanged(c, before);
  };
  const text = (tag, value, placeholder, onInput) => {
    const input = document.createElement(tag);
    if (tag === 'textarea') input.rows = 2;
    else input.type = 'text';
    input.value = value || '';
    input.placeholder = state.readOnly ? '' : placeholder;
    input.readOnly = state.readOnly;
    input.oninput = () => edit(() => onInput(input.value.trim() ? input.value : undefined));
    return input;
  };

  if (c.type === 'drill') {
    const sel = document.createElement('select');
    sel.add(new Option(drillsList().length ? '— choose a drill —' : '— create a drill in Drills first —', ''));
    for (const d of drillsList()) {
      if (!d.subconscious || d.id === c.drillId) sel.add(new Option(`${d.id} · ${d.name}`, d.id));
    }
    sel.value = c.drillId || '';
    sel.disabled = state.readOnly;
    sel.onchange = () => edit(() => (c.drillId = sel.value || undefined));
    el.append(
      fieldBlock('Drill', sel),
      fieldBlock('Comment', text('textarea', c.text, 'How did it go?', (v) => (c.text = v))),
    );
  } else if (c.type === 'enemy') {
    const range = document.createElement('input');
    range.type = 'range';
    range.min = -180;
    range.max = 180;
    range.step = 5;
    range.value = toSigned(c.direction ?? 0);
    range.disabled = state.readOnly;
    const val = document.createElement('span');
    val.className = 'mono';
    val.textContent = c.direction == null ? 'not set' : bearingText(c.direction);
    range.oninput = () => edit(() => {
      c.direction = (Number(range.value) + 360) % 360;
      val.textContent = bearingText(c.direction);
    });
    const row = document.createElement('div');
    row.className = 'row';
    row.append(range, val);
    el.append(
      fieldBlock('Direction' + (state.readOnly ? '' : ' — drag the arrow on the map'), row),
      fieldBlock(
        'Situation',
        segmented(ENEMY_SITUATIONS, c.situation, (v) => edit(() => (c.situation = v)), ENEMY_SITUATION_HINTS),
        Object.assign(document.createElement('p'), { className: 'hint', textContent: ENEMY_SITUATION_HINTS[c.situation] || '' }),
      ),
      fieldBlock('Engagement', text('input', c.engagement, 'How did the fight start?', (v) => (c.engagement = v))),
    );
  }
}

const toSigned = (deg) => (deg > 180 ? deg - 360 : deg);
function bearingText(deg) {
  const names = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return `${Math.round(deg)}° ${names[Math.round(deg / 45) % 8]}`;
}

function selectPoi(p, center = false) {
  if (p !== state.selectedPoi) unlockedPois.clear(); // locked again
  state.selectedPoi = p;
  state.selectedChild = null;
  if (!p && state.tool.startsWith(CHILD_TOOL_PREFIX)) setTool('select');
  if (p && center) centerOn(p);
  renderPoiList();
  renderSelected();
  render();
}

function centerOn(p) {
  state.pendingCenter = canvas.clientWidth ? null : p; // the map is hidden: centre it once it's shown
  if (state.pendingCenter) return;
  const s = poiScreenPos(geometry(), p);
  state.view.panX += canvas.clientWidth / 2 - s.x;
  state.view.panY += (canvas.clientHeight - 30) / 2 - s.y;
}

// The map has just been shown (it has no size while hidden).
function mapShown() {
  if (state.needsFit) fitView();
  if (state.pendingCenter && state.pendingCenter === state.selectedPoi) centerOn(state.pendingCenter);
  render();
}

// ------------------------------- photos -----------------------------------
// Each POI / secondary icon can have `photos: [file]`, stored in app/data/photos
// by the server. The strip shows the selected POI's photos, then each of its
// secondary icons' photos (with that icon above the photo) — or, when a
// secondary icon is selected, only that icon's photos.

const PHOTO_MAX_PX = 1600;   // longest side after resizing in the browser
const PHOTO_QUALITY = 0.85;  // JPEG quality
const photoUrl = (file) => 'photos/' + encodeURIComponent(file);

function renderPhotos() {
  const p = state.selectedPoi;
  $('photo-strip').hidden = !p;
  if (!p) return;
  const target = activeItem();
  $('photo-target').textContent = 'Add photo to ' + (target === p ? poiName(p) : childName(p, target));

  const list = $('photo-list');
  list.innerHTML = '';
  // `head` labels the photo's owner: { text, icon?, onClick?, yt?: { file, t } }.
  // With no `file` the tile shows `head.note` (a timestamp's description) instead of a photo.
  const addTile = (item, file, head) => {
    const tile = document.createElement('div');
    tile.className = 'photo-tile';
    if (head) {
      const h = document.createElement('div');
      h.className = 'photo-head';
      h.innerHTML = '<img alt="" /><span></span>';
      if (head.icon) h.querySelector('img').src = head.icon;
      else h.querySelector('img').remove();
      h.querySelector('span').textContent = head.text;
      if (head.onClick) {
        h.classList.add('link');
        h.title = 'Play in VOD review';
        h.onclick = (e) => {
          e.stopPropagation();
          head.onClick();
        };
      }
      if (head.yt) h.prepend(youtubeLink(head.yt.file, head.yt.t, head.yt.text));
      tile.appendChild(h);
    }
    if (!file) {
      const note = document.createElement('div');
      note.className = 'photo-note';
      note.textContent = head.note;
      tile.classList.add('note');
      tile.appendChild(note);
      if (head.onClick) tile.onclick = head.onClick;
      list.appendChild(tile);
      return;
    }
    const img = document.createElement('img');
    img.className = 'photo';
    img.loading = 'lazy';
    img.src = photoUrl(file);
    tile.appendChild(img);
    const del = document.createElement('button');
    del.className = 'photo-del';
    del.title = 'Remove photo';
    del.textContent = '×';
    del.onclick = (e) => {
      e.stopPropagation();
      removePhoto(item, file);
    };
    tile.appendChild(del);
    tile.onclick = () => openLightbox(file);
    list.appendChild(tile);
  };
  // A selected secondary icon shows just its own photos; the POI shows its own
  // plus all of its secondary icons'. VOD timestamps linked to an icon put their
  // YouTube link on that icon's photos (the first timestamp, if there are several);
  // a timestamp with screenshots shows those, and any other gets a text tile.
  const c = state.selectedChild;
  const pending = new Map(); // icon id -> its linked timestamps not shown yet
  for (const l of linkedTimestamps(p, c)) {
    const key = l.ts.link.child || l.ts.link.poi;
    pending.set(key, [...(pending.get(key) || []), l]);
  }
  const tsHead = ({ file: vodFile, ts }, base) => {
    const yt = youtubeUrl(vodFile, ts.t);
    return {
      ...base,
      note: ts.text,
      yt: yt && { file: vodFile, t: ts.t, text: ts.text },
      onClick: () => playTimestamp(vodFile, ts),
    };
  };
  const addItemPhotos = (item, base) => {
    if (!item.photos?.length) return;
    const l = pending.get(item.id)?.find((x) => !x.ts.photos?.length);
    if (l) pending.set(item.id, pending.get(item.id).filter((x) => x !== l));
    const head = l ? tsHead(l, base || { text: poiName(item), icon: state.poiTypes.find((t) => t.id === item.type)?.src }) : base;
    for (const file of item.photos) addTile(item, file, head);
  };
  const childHead = (k) => ({ icon: secondaryType(k.type)?.src, text: childName(p, k) });
  if (c) addItemPhotos(c, childHead(c));
  else {
    addItemPhotos(p, null);
    for (const k of children(p)) addItemPhotos(k, childHead(k));
  }
  for (const l of [...pending.values()].flat().sort((a, b) => a.ts.t - b.ts.t)) {
    const time = fmtTime(l.ts.t, vodEntry(l.file)?.duration);
    const base = { text: (youtubeUrl(l.file) ? '' : '▶ ') + time + (l.ts.photos?.length ? ' ' + l.ts.text : '') };
    if (l.ts.photos?.length) for (const file of l.ts.photos) addTile(l.ts, file, tsHead(l, base));
    else addTile(l.ts, null, tsHead(l, base));
  }
}

// Resize to PHOTO_MAX_PX (keeps the repo / Pages site small) and re-encode as JPEG.
// `file` is anything createImageBitmap takes: a File, or the <video> for a screenshot.
async function resizePhoto(file) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, PHOTO_MAX_PX / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  return new Promise((resolve, reject) =>
    c.toBlob((b) => (b ? resolve(b) : reject(new Error('could not encode image'))), 'image/jpeg', PHOTO_QUALITY));
}

// Upload a JPEG blob; returns the stored file name.
async function uploadPhoto(blob) {
  const res = await fetch('api/photos?ext=jpg', { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: blob });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || res.statusText);
  return (await res.json()).file;
}

// (On the iPhone photos are left alone: they're only on GitHub.)
const deletePhotoFile = (file) => !state.remote && fetch('api/photos/' + encodeURIComponent(file), { method: 'DELETE' }).catch(() => {});

async function uploadPhotos(files) {
  const target = activeItem();
  if (hosted() || !target) return;
  const images = [...files].filter((f) => f.type.startsWith('image/'));
  if (!images.length) return;
  const tile = $('photo-upload');
  tile.classList.add('busy');
  try {
    for (const [i, f] of images.entries()) {
      setSaveState(`Uploading photo ${i + 1}/${images.length}…`);
      const file = await uploadPhoto(await resizePhoto(f));
      (target.photos ??= []).push(file);
      renderPhotos();
    }
    scheduleSave();
  } catch (e) {
    setSaveState('Photo upload failed: ' + e.message, true);
  } finally {
    tile.classList.remove('busy');
  }
}

function removePhoto(item, file) {
  item.photos = (item.photos || []).filter((f) => f !== file);
  if (!item.photos.length) delete item.photos;
  deletePhotoFile(file);
  renderPhotos();
  renderTsList();
  scheduleSave();
}

function openLightbox(file) {
  $('lightbox-img').src = photoUrl(file);
  $('lightbox').hidden = false;
}
const closeLightbox = () => ($('lightbox').hidden = true);

function bindPhotos() {
  $('photo-input').onchange = (e) => {
    uploadPhotos(e.target.files);
    e.target.value = '';
  };
  const tile = $('photo-upload');
  tile.addEventListener('dragover', (e) => {
    e.preventDefault();
    tile.classList.add('dragover');
  });
  tile.addEventListener('dragleave', () => tile.classList.remove('dragover'));
  tile.addEventListener('drop', (e) => {
    e.preventDefault();
    tile.classList.remove('dragover');
    uploadPhotos(e.dataTransfer.files);
  });
  // A photo dropped anywhere else shouldn't navigate the tab to the file.
  window.addEventListener('dragover', (e) => e.preventDefault());
  window.addEventListener('drop', (e) => e.preventDefault());
  $('lightbox').onclick = closeLightbox;
}

function selectChild(c) {
  state.selectedChild = c;
  renderSelected();
  render();
}

function poisChanged() {
  syncDerived();
  renderPoiList();
  renderSelected();
  renderMapList();
  renderDisplay();
  renderDistance();
  render();
  scheduleSave();
}

function deleteSelected() {
  if (state.selectedChild) return deleteChild(state.selectedPoi, state.selectedChild);
  const m = mapData();
  const gone = state.selectedPoi;
  if (!gone) return;
  m.pois = m.pois.filter((p) => p !== gone);
  m.distanceRefs = m.distanceRefs.filter((r) => r.a !== gone.id && r.b !== gone.id);
  if (state.measure.a === gone || state.measure.b === gone) state.measure = { a: null, b: null };
  state.hoverPoi = null;
  selectPoi(null);
  poisChanged();
}

function deleteChild(parent, c) {
  parent.children = children(parent).filter((k) => k !== c);
  if (state.selectedChild === c) state.selectedChild = null;
  state.hoverPoi = null;
  poisChanged();
}

function bindControls() {
  $('map-select').onchange = (e) => selectMap(e.target.value);
  for (const b of document.querySelectorAll('#view-nav [data-view]')) b.onclick = () => setView(b.dataset.view);
  for (const b of $('drill-tabs').children) {
    b.onclick = () => {
      drillUi.tab = b.dataset.tab;
      renderDrills();
    };
  }

  $('grid-toggle').onchange = (e) => {
    state.showGrid = e.target.checked;
    render();
  };
  $('grid-spacing').onchange = (e) => {
    mapData().gridSpacing = e.target.value;
    render();
    scheduleSave();
  };

  const moveSelectedTo = () => {
    const item = activeItem();
    if (!item || isLocked(item, item === state.selectedChild)) return;
    const gx = Number($('sel-x').value);
    const gy = Number($('sel-y').value);
    if (!Number.isFinite(gx) || !Number.isFinite(gy)) return;
    const ip = gridToImage(geometry(), gx, gy);
    moveItem(item, item === state.selectedChild, ip.u, ip.v);
    poisChanged();
  };
  $('sel-lock').onclick = () => {
    const c = state.selectedChild;
    if (c) {
      c.locked = c.locked ? undefined : true;
      scheduleSave();
    } else if (state.selectedPoi) {
      const p = state.selectedPoi;
      if (unlockedPois.has(p)) unlockedPois.delete(p);
      else unlockedPois.add(p);
    }
    renderSelected();
    render();
  };
  $('sel-x').onchange = moveSelectedTo;
  $('sel-y').onchange = moveSelectedTo;
  $('sel-label').oninput = (e) => {
    const item = activeItem();
    if (!item) return;
    item.label = e.target.value.trim() || undefined;
    renderPoiList();
    renderSelected();
    render();
    scheduleSave();
  };
  $('sel-text').oninput = (e) => {
    const c = state.selectedChild;
    if (!c) return;
    c.text = e.target.value.trim() ? e.target.value : undefined;
    render();
    scheduleSave();
  };
  $('sel-delete').onclick = deleteSelected;
  $('sync-btn').onclick = syncSave;
  $('fit-btn').onclick = fitView;

  $('zones-toggle').onchange = (e) => setZonesVisible(e.target.checked);

  $('icon-size').oninput = (e) => {
    settings().iconSize = Number(e.target.value);
    $('icon-size-val').textContent = e.target.value + 'px';
    render();
    scheduleSave();
  };

  $('m-save').onclick = saveKnownDistance;
  $('m-known').onkeydown = (e) => {
    if (e.key === 'Enter') saveKnownDistance();
  };

  bindPhotos();
  window.addEventListener('resize', render);
  new ResizeObserver(render).observe(canvas);
  // Hide / show the sidebar (remembered).
  const setSidebar = (hidden) => {
    document.body.classList.toggle('sidebar-hidden', hidden);
    localStorage.setItem('sidebarHidden', hidden ? '1' : '0');
  };
  setSidebar(localStorage.getItem('sidebarHidden') === '1');
  $('sidebar-hide').onclick = () => setSidebar(true);
  $('sidebar-show').onclick = () => setSidebar(false);
  window.addEventListener('keydown', onKey);
  bindCanvas();
}

function onKey(e) {
  if ((e.key === 'c' || e.key === 'C') && !e.altKey && state.page !== 'drills' && copyCursorPos(e)) return;
  if (e.target.matches('input, select, textarea')) return;
  if (!$('lightbox').hidden) {
    if (e.key === 'Escape') closeLightbox();
    return;
  }
  if (state.page === 'drills' || state.page === 'shorts') return; // map keys would act on an unseen map
  if (e.key === 'Escape' || e.key === 'v' || e.key === 'V') {
    if (e.key === 'Escape' && state.tool === 'measure' && state.measure.a) {
      measureClick(null); // first Esc clears the measurement, second leaves the tool
      return;
    }
    // Esc steps back one level: secondary tool → secondary icon → POI → nothing.
    if (e.key === 'Escape' && state.tool.startsWith(CHILD_TOOL_PREFIX)) return setTool('select');
    if (e.key === 'Escape' && state.selectedChild) return selectChild(null);
    setTool('select');
    if (e.key === 'Escape') selectPoi(null);
  } else if (e.key === 'm' || e.key === 'M') {
    setTool(state.tool === 'measure' ? 'select' : 'measure');
  } else if (e.key === 'f' || e.key === 'F') {
    fitView();
  } else if ((e.key === 'z' || e.key === 'Z') && !$('zones-toggle').disabled) {
    setZonesVisible(settings().showZones === false);
  } else if ((e.key === 'r' || e.key === 'R') && !e.metaKey && !e.ctrlKey && !vodNavButton().hidden) {
    setView(state.page === 'vod' ? 'maps' : 'vod');
  } else if (state.readOnly) {
    return;
  } else if (/^[1-9]$/.test(e.key) && state.poiTypes[e.key - 1]) {
    setTool(state.poiTypes[e.key - 1].id);
  } else if (e.key === 'Delete' || e.key === 'Backspace') {
    deleteSelected();
    e.preventDefault();
  }
}

// ------------------------------ canvas input ------------------------------

// Returns { poi, child } for whatever is under the cursor. Secondary icons of
// the selected POI are drawn on top, so they're tested first.
function hitTest(sx, sy) {
  if (!state.img) return null;
  const g = geometry();
  const r = settings().iconSize / 2;
  const inside = (item, radius) => {
    const s = poiScreenPos(g, item);
    return (s.x - sx) ** 2 + (s.y - sy) ** 2 <= radius * radius;
  };

  const parent = state.selectedPoi;
  if (parent && isVisible(parent)) {
    const kids = children(parent);
    for (let i = kids.length - 1; i >= 0; i--) {
      if (inside(kids[i], r * CHILD_SCALE)) return { poi: parent, child: kids[i] };
    }
  }
  const pois = visiblePois();
  for (let i = pois.length - 1; i >= 0; i--) {
    if (inside(pois[i], r)) return { poi: pois[i], child: null };
  }
  return null;
}

// The selected Enemy icon's arrow tip, when it's under the cursor.
function aimHit(sx, sy) {
  const c = state.selectedChild;
  if (!c || c.type !== 'enemy' || state.readOnly || !state.img) return null;
  const s = poiScreenPos(geometry(), c);
  const tip = aimTip(s, (settings().iconSize / 2) * CHILD_SCALE, c.direction);
  return (tip.x - sx) ** 2 + (tip.y - sy) ** 2 <= 11 ** 2 ? c : null;
}

function eventPos(e) {
  const rect = canvas.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}

// Touch: one finger works like the mouse; two pinch-zoom and pan the map.
const touches = new Map(); // pointerId -> screen pos
let pinch = null;          // { mid, dist } of the two fingers

function pinchOf() {
  const [a, b] = [...touches.values()];
  return { mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, dist: Math.hypot(a.x - b.x, a.y - b.y) || 1 };
}

function bindCanvas() {
  canvas.addEventListener('pointerdown', (e) => {
    if (!state.img) return;
    if (e.pointerType === 'touch') {
      touches.set(e.pointerId, eventPos(e));
      if (touches.size === 2) {
        if (state.drag?.item && state.drag.moved) poisChanged(); // keep where the first finger moved it
        state.drag = null;
        pinch = pinchOf();
        canvas.setPointerCapture(e.pointerId);
        return;
      }
      if (touches.size > 2) return;
    }
    const pos = eventPos(e);
    const cone = e.button === 0 ? coneHit(pos.x, pos.y) : null;
    if (cone) {
      canvas.setPointerCapture(e.pointerId);
      state.drag = { start: pos, last: pos, moved: false, cone };
      return;
    }
    const aim = e.button === 0 ? aimHit(pos.x, pos.y) : null;
    if (aim) {
      canvas.setPointerCapture(e.pointerId);
      state.drag = { start: pos, last: pos, moved: false, aim };
      return;
    }
    const hit = e.button === 0 ? hitTest(pos.x, pos.y) : null;
    const measuring = state.tool === 'measure';
    canvas.setPointerCapture(e.pointerId);
    state.drag = {
      start: pos,
      last: pos,
      moved: false,
      // What a drag moves. Nothing is draggable while measuring or read-only, or when
      // the icon is locked (the drag pans the map instead).
      item: measuring || state.readOnly || !hit || isLocked(hit.child || hit.poi, !!hit.child) ? null : hit.child || hit.poi,
      locked: !measuring && !state.readOnly && !!hit && isLocked(hit.child || hit.poi, !!hit.child),
      isChild: !!hit?.child,
      clicked: hit?.poi ?? null,
      button: e.button,
    };
    if (hit && !measuring) {
      if (hit.child) selectChild(hit.child);
      else if (hit.poi !== state.selectedPoi || state.selectedChild) selectPoi(hit.poi);
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    const pos = eventPos(e);
    if (touches.has(e.pointerId)) touches.set(e.pointerId, pos);
    if (pinch) {
      if (touches.size < 2) return;
      const next = pinchOf();
      state.view.panX += next.mid.x - pinch.mid.x;
      state.view.panY += next.mid.y - pinch.mid.y;
      zoomAt(next.mid.x, next.mid.y, next.dist / pinch.dist);
      pinch = next;
      return;
    }
    state.cursor = pos;
    const d = state.drag;

    if (d?.cone) {
      const s = coneScreenPos(geometry(), d.cone);
      const deg = Math.round(((Math.atan2(pos.x - s.x, s.y - pos.y) * 180) / Math.PI + 360) % 360);
      d.moved = true;
      if (deg !== d.cone.deg) aimClueCone(d.cone.at, (d.cone.deg = deg));
    } else if (d?.aim) {
      const s = poiScreenPos(geometry(), d.aim);
      const before = { ...d.aim };
      d.aim.direction = Math.round(((Math.atan2(pos.x - s.x, s.y - pos.y) * 180) / Math.PI + 360) % 360);
      d.moved = true;
      syncAutoTexts(d.aim, before);
      renderSelected();
      render();
    } else if (d) {
      if (Math.hypot(pos.x - d.start.x, pos.y - d.start.y) > 4) d.moved = true;
      if (d.item && d.moved) {
        const f = screenToFrame(pos.x, pos.y);
        const ip = frameToImage(geometry(), f.x, f.y);
        moveItem(d.item, d.isChild, ip.u, ip.v);
        syncDerived();
        renderSelected();
        renderDistance();
      } else if (!d.item && d.moved) {
        if (d.locked) {
          d.locked = false; // say it once per drag
          setSaveState('That icon is locked: unlock it under Selected POI in the menu to move it.');
        }
        state.view.panX += pos.x - d.last.x;
        state.view.panY += pos.y - d.last.y;
        canvas.classList.add('panning');
      }
      d.last = pos;
      render();
    } else {
      const hit = hitTest(pos.x, pos.y);
      const hover = hit ? hit.child || hit.poi : null;
      const cone = coneHit(pos.x, pos.y)?.at ?? null;
      if (cone !== state.hoverCone) {
        state.hoverCone = cone;
        render();
      }
      canvas.classList.toggle('aiming', cone != null || !!aimHit(pos.x, pos.y));
      if (hover !== state.hoverPoi) {
        state.hoverPoi = hover;
        const locked = !!hover && (state.readOnly || isLocked(hover, !!hit.child));
        canvas.classList.toggle('over-poi', !!hover && !locked);
        canvas.classList.toggle('over-locked', locked);
        render();
      }
      // Keep the live A → cursor line following the mouse.
      if (state.tool === 'measure' && state.measure.a && !state.measure.b) render();
    }
    updateStatus();
  });

  const endTouch = (e) => {
    touches.delete(e.pointerId);
    if (!pinch) return false;
    if (!touches.size) pinch = null; // lifting the fingers isn't a tap
    return true;
  };
  canvas.addEventListener('pointercancel', (e) => {
    endTouch(e);
    if (state.drag?.item && state.drag.moved) poisChanged();
    state.drag = null;
    canvas.classList.remove('panning');
  });

  canvas.addEventListener('pointerup', (e) => {
    if (endTouch(e)) return;
    const d = state.drag;
    state.drag = null;
    canvas.classList.remove('panning');
    if (!d) return;

    if (d.cone) {
      if (!d.moved && d.cone.deg == null) aimClueCone(d.cone.at, 0); // a click on the ghost cone: facing north
      render();
    } else if (d.aim) {
      if (d.aim.direction == null) d.aim.direction = 0; // a click on the ghost arrow: facing north
      poisChanged();
    } else if (d.item && d.moved) {
      poisChanged();
    } else if (!d.moved && d.button === 0 && state.tool === 'measure') {
      measureClick(d.clicked);
    } else if (!d.item && !d.moved && d.button === 0) {
      if (state.tool.startsWith(CHILD_TOOL_PREFIX)) placeChild(eventPos(e));
      else if (state.tool !== 'select') placePoi(eventPos(e));
      else if (!d.clicked) selectPoi(null); // read-only clicks on a POI land here
    }
  });

  canvas.addEventListener('pointerleave', () => {
    state.cursor = null;
    updateStatus();
    render();
  });

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const pos = eventPos(e);
    // Trackpad pinch arrives as ctrl+wheel with small deltas.
    const intensity = e.ctrlKey ? 0.01 : 0.0015;
    zoomAt(pos.x, pos.y, Math.exp(-e.deltaY * intensity));
  }, { passive: false });

  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
}

function placePoi(pos) {
  const ip = imagePosIfInside(pos);
  if (!ip) return;
  const poi = { id: newId(), type: state.tool, imagePos: ip };
  mapData().pois.push(poi);
  syncDerived(); // gives the new POI its gridPos, which the POI list needs
  selectPoi(poi);
  vodLinkPlaced(poi, null);
  poisChanged();
}

function placeChild(pos) {
  const parent = state.selectedPoi;
  const ip = imagePosIfInside(pos);
  if (!parent || !ip) return;
  const child = { id: newId(), type: state.tool.slice(CHILD_TOOL_PREFIX.length), imagePos: ip };
  children(parent).push(child);
  state.selectedChild = child;
  vodLinkPlaced(parent, child);
  poisChanged();
}

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

// Image-space position for a screen point, or null if it's outside the map grid.
function imagePosIfInside(pos) {
  const g = geometry();
  const f = screenToFrame(pos.x, pos.y);
  const gp = frameToGrid(g, f.x, f.y);
  if (gp.x < 0 || gp.y < 0 || gp.x > g.gridW || gp.y > g.gridH) return null;
  const ip = frameToImage(g, f.x, f.y);
  return { x: round1(ip.u), y: round1(ip.v) };
}

function updateStatus() {
  $('zoom-level').textContent = state.img ? `${Math.round(state.view.zoom * 100)}%` : '';
  const c = state.cursor;
  if (!c || !state.img) {
    $('cursor-pos').textContent = '—';
    return;
  }
  if (state.copied && Date.now() < state.copied.until) {
    $('cursor-pos').textContent = 'copied ' + state.copied.text;
    return;
  }
  const gp = cursorGrid();
  $('cursor-pos').textContent = gp ? `x ${gp.x}  y ${gp.y}` : 'outside map';
}

// The map position under the mouse (rounded), or null off the map.
function cursorGrid() {
  const c = state.cursor;
  if (!c || !state.img) return null;
  const g = geometry();
  const f = screenToFrame(c.x, c.y);
  const gp = frameToGrid(g, f.x, f.y);
  const inside = gp.x >= 0 && gp.y >= 0 && gp.x <= g.gridW && gp.y <= g.gridH;
  return inside ? { x: Math.round(gp.x), y: Math.round(gp.y) } : null;
}

// C (or ⌘C / Ctrl+C with no text selected, e.g. while typing a note) over the map copies the
// position under the mouse as "x 2300, y 3000".
// C: the position under the mouse into the open "How I found it" note (see howFoundBlock), or
// else to the clipboard (always for Cmd/Ctrl-C). A toast says which, or that nothing was copied.
function copyCursorPos(e) {
  const typing = !!e.target.matches?.('input, select, textarea');
  const mod = e.metaKey || e.ctrlKey;
  if (mod ? String(window.getSelection()) || (typing && e.target.selectionStart !== e.target.selectionEnd) : typing) return false;
  const gp = cursorGrid();
  if (!gp) {
    if (mod || !state.img || $('stage').hidden) return false;
    toast('Not copied: point at the map', true);
    e.preventDefault();
    return true;
  }
  const text = `x ${gp.x}, y ${gp.y}`;
  const note = !mod && vod.draft?.editing && $('draft-fields').querySelector('textarea.howfound-note');
  if (note && !note.readOnly) {
    note.addPosition(gp);
    toast('Added to the note: ' + text);
    e.preventDefault();
    return true;
  }
  navigator.clipboard.writeText(text).then(() => {
    state.copied = { text, until: Date.now() + 1500 };
    updateStatus();
    setTimeout(updateStatus, 1600);
    toast('Copied ' + text);
  }, (err) => setSaveState('Could not copy: ' + err.message, true));
  e.preventDefault();
  return true;
}

// A short message by the mouse (or at the bottom of the map when it's elsewhere).
function toast(text, error = false) {
  let el = $('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = text;
  el.classList.toggle('error', error);
  const r = canvas.getBoundingClientRect(), c = state.cursor;
  el.style.left = `${c ? r.left + c.x : r.left + r.width / 2}px`;
  el.style.top = `${c ? r.top + c.y - 16 : r.bottom - 24}px`;
  el.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove('show'), 2000);
}

// ------------------------------- drills -----------------------------------
// state.drills.drills (data/drills.json) is in priority order: the first drill
// that isn't subconscious is priority 1. A Drill icon on the map is one attempt
// at a drill ({ drillId, status, text: comment }), and its VOD timestamp is the
// clip. New Drill icons are ideas noted during VOD review; creating a drill can
// turn some of them into its Drill icons.

const drillsList = () => state.drills.drills;
const drillById = (id) => (id && drillsList().find((d) => d.id === id)) || null;
const drillLabel = (d) => `Drill ${d.id}: ${d.name}`;
const activeDrills = () => drillsList().filter((d) => !d.subconscious);
const mapName = (id) => state.maps.find((m) => m.id === id)?.name || id;

const emptyDrillDraft = () => ({ name: '', description: '', why: '', tags: '', merge: new Set() });
const drillUi = {
  tab: 'active',   // 'active' | 'subconscious'
  open: null,      // id of the expanded drill, or 'new' for the create row
  draft: emptyDrillDraft(),
  dragId: null,    // drill being dragged to a new priority
  adding: null,    // { id: the open drill, merge: Set of New Drill icon ids } while adding icons to it
};

// Every secondary icon on every map: [{ mapId, poi, child }].
function allChildren() {
  const out = [];
  for (const [mapId, m] of Object.entries(state.data.maps)) {
    for (const poi of m.pois || []) for (const child of poi.children || []) out.push({ mapId, poi, child });
  }
  return out;
}

const drillIcons = (d) => allChildren().filter((x) => x.child.type === 'drill' && x.child.drillId === d.id);

// VOD timestamps linked to an icon, by icon id: { id: [{ file, ts }] }.
function timestampsByIcon() {
  const out = {};
  for (const [file, v] of Object.entries(state.data.vods || {})) {
    for (const ts of v.timestamps || []) if (ts.link?.child) (out[ts.link.child] ??= []).push({ file, ts });
  }
  return out;
}

// A drill's clips: the timestamps of its Drill icons, oldest VOD first.
function drillClips(d) {
  const byIcon = timestampsByIcon();
  return drillIcons(d)
    .flatMap((x) => (byIcon[x.child.id] || []).map((l) => ({ ...x, ...l })))
    .sort((a, b) => a.file.localeCompare(b.file) || a.ts.t - b.ts.t);
}

function nextDrillId() {
  const max = Math.max(0, ...drillsList().map((d) => Number(d.id) || 0));
  return String(max + 1).padStart(3, '0');
}

const parseTags = (s) => [...new Set(s.split(',').map((t) => t.trim()).filter(Boolean))];

// Timestamps that still show a drill's automatic description follow a rename.
function renameDrillTexts(d, oldLabel) {
  const ids = new Set(drillIcons(d).map((x) => x.child.id));
  for (const v of Object.values(state.data.vods || {})) {
    for (const ts of v.timestamps || []) if (ids.has(ts.link?.child) && ts.text === oldLabel) ts.text = drillLabel(d);
  }
}

function drillsChanged(mapDataToo = false) {
  scheduleDrillSave();
  if (mapDataToo) scheduleSave();
  renderDrills();
  renderSelected();
  renderTsList();
  render();
}

// Drop the dragged drill onto `target`'s priority; the drills in between shift by one.
function moveDrill(id, targetId) {
  const active = activeDrills();
  const from = active.findIndex((d) => d.id === id);
  const to = active.findIndex((d) => d.id === targetId);
  if (from < 0 || to < 0 || from === to) return;
  active.splice(to, 0, ...active.splice(from, 1));
  state.drills.drills = [...active, ...drillsList().filter((d) => d.subconscious)];
  drillsChanged();
}

function setSubconscious(d, on) {
  if (on) d.subconscious = true;
  else delete d.subconscious;
  drillsChanged();
}

// Deleting a drill turns its Drill icons back into New Drill icons, so nothing on the map is lost.
function deleteDrill(d) {
  const icons = drillIcons(d);
  const msg = `Delete ${drillLabel(d)}?` + (icons.length ? ` Its ${icons.length} icon${icons.length > 1 ? 's' : ''} on the map become New Drill icons.` : '');
  if (!confirm(msg)) return;
  for (const { child } of icons) {
    child.type = 'new_drill';
    delete child.drillId;
    delete child.status;
  }
  state.drills.drills = drillsList().filter((x) => x !== d);
  if (drillUi.open === d.id) drillUi.open = null;
  drillsChanged(icons.length > 0);
}

// The ticked New Drill icons become Drill icons of `d`; their timestamps get its
// description, and the note they had is kept as the icon's comment. Returns how many.
function mergeIntoDrill(d, ids) {
  const byIcon = timestampsByIcon();
  let merged = 0;
  for (const { child } of allChildren()) {
    if (child.type !== 'new_drill' || !ids.has(child.id)) continue;
    const links = byIcon[child.id] || [];
    if (!child.text) child.text = links.find((l) => l.ts.text?.trim())?.ts.text;
    child.type = 'drill';
    child.drillId = d.id;
    for (const { ts } of links) ts.text = drillLabel(d);
    merged++;
  }
  return merged;
}

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

// The new drill goes last (lowest priority), with the New Drill icons ticked in the form.
function createDrill() {
  const f = drillUi.draft;
  const name = f.name.trim();
  if (!name || state.readOnly) return;
  const d = { id: nextDrillId(), name, description: f.description.trim() || undefined, why: f.why.trim() || undefined, tags: parseTags(f.tags) };
  drillsList().push(d);
  const merged = mergeIntoDrill(d, f.merge);
  drillUi.draft = emptyDrillDraft();
  drillUi.open = d.id;
  setSaveState(`Created ${drillLabel(d)}` + (merged ? ` with ${plural(merged, 'icon')}` : ''));
  drillsChanged(merged > 0);
}

// An existing drill gets more clips: the New Drill icons ticked under it.
function addToDrill(d) {
  const a = drillUi.adding;
  if (!a || a.id !== d.id || !a.merge.size || state.readOnly) return;
  const merged = mergeIntoDrill(d, a.merge);
  drillUi.adding = null;
  setSaveState(`Added ${plural(merged, 'icon')} to ${drillLabel(d)}`);
  drillsChanged(merged > 0);
}

// Coaches tab: lessons from top coaches' videos (app/data/coach-guide.json), by topic. A lesson
// opens into why it matters, what to look out for in a VOD and its sources; a source plays the
// coach's video in place from the moment they say it.
const coachUi = { tab: null, open: null, playing: null };

const ytClock = (s) => {
  s = Math.floor(s);
  const mmss = String(Math.floor((s % 3600) / 60)).padStart(s >= 3600 ? 2 : 1, '0') + ':' + String(s % 60).padStart(2, '0');
  return s >= 3600 ? Math.floor(s / 3600) + ':' + mmss : mmss;
};

function renderCoaches() {
  if ($('coaches-view').hidden) return;
  const g = state.coachGuide || { topics: [] };
  const tabs = [...g.topics.map((t) => ({ id: t.id, title: t.title, n: t.lessons.length })), { id: 'coaches', title: 'Who', n: g.coaches?.length || 0 }];
  if (!tabs.some((t) => t.id === coachUi.tab)) coachUi.tab = tabs[0].id;
  const bar = $('cg-tabs');
  bar.innerHTML = '';
  for (const t of tabs) {
    const b = document.createElement('button');
    b.innerHTML = '<span></span> <span class="fx-count"></span>';
    b.firstChild.textContent = t.title;
    b.lastChild.textContent = t.n;
    b.classList.toggle('active', t.id === coachUi.tab);
    b.onclick = () => { coachUi.tab = t.id; coachUi.open = coachUi.playing = null; renderCoaches(); };
    bar.appendChild(b);
  }
  const rows = $('cg-rows');
  rows.innerHTML = '';
  if (coachUi.tab === 'coaches') {
    $('cg-intro').textContent = 'The coaches and players these lessons come from. Open a channel to see more of their videos.';
    for (const c of g.coaches || []) {
      const card = document.createElement('div');
      card.className = 'cg-coach';
      card.innerHTML = '<a target="_blank" rel="noopener"></a><p></p><span class="cg-count"></span>';
      card.firstChild.href = c.url;
      card.firstChild.textContent = c.name;
      card.children[1].textContent = c.who;
      const n = g.topics.flatMap((t) => t.lessons).filter((l) => l.sources.some((s) => g.videos[s.video]?.channel === c.channel)).length;
      card.lastChild.textContent = n + (n === 1 ? ' lesson' : ' lessons');
      rows.appendChild(card);
    }
    return;
  }
  const topic = g.topics.find((t) => t.id === coachUi.tab);
  $('cg-intro').textContent = topic.intro || '';
  topic.lessons.forEach((l, i) => {
    const open = coachUi.open === l.id;
    rows.appendChild(fxRow('cg-lesson', i + 1, l.title, l.sources.length, open, () => {
      coachUi.open = open ? null : l.id;
      coachUi.playing = null;
      renderCoaches();
    }, () => coachLesson(g, l)));
  });
}

function coachLesson(g, l) {
  const box = document.createElement('div');
  box.className = 'cg-detail';
  const para = (cls, text) => {
    const p = document.createElement('p');
    p.className = cls;
    p.textContent = text;
    box.appendChild(p);
  };
  para('cg-why', l.why);
  if (l.lookFor?.length) {
    const h = document.createElement('h3');
    h.textContent = 'Look out for';
    box.appendChild(h);
    const ul = document.createElement('ul');
    for (const x of l.lookFor) ul.appendChild(Object.assign(document.createElement('li'), { textContent: x }));
    box.appendChild(ul);
  }
  if (l.short) para('cg-short', 'For a Short: ' + l.short);
  const h = document.createElement('h3');
  h.textContent = 'Watch the coach say it';
  box.appendChild(h);
  l.sources.forEach((s, i) => {
    const v = g.videos[s.video] || {};
    const key = l.id + ':' + i;
    const src = document.createElement('div');
    src.className = 'cg-src';
    src.classList.toggle('playing', coachUi.playing === key);
    src.innerHTML = '<button class="cg-play"></button><div><div class="cg-src-head"><b></b> <span></span> <a target="_blank" rel="noopener" title="Open on YouTube">YouTube</a></div><q></q><div class="cg-note"></div></div>';
    src.querySelector('.cg-play').textContent = (coachUi.playing === key ? '■ ' : '▶ ') + ytClock(s.start);
    src.querySelector('.cg-play').onclick = () => { coachUi.playing = coachUi.playing === key ? null : key; renderCoaches(); };
    src.querySelector('b').textContent = v.channel || '';
    src.querySelector('span').textContent = v.title || s.video;
    src.querySelector('a').href = `https://youtu.be/${s.video}?t=${Math.floor(s.start)}`;
    src.querySelector('q').textContent = s.quote || '';
    src.querySelector('.cg-note').textContent = s.note || '';
    if (coachUi.playing === key) {
      const f = document.createElement('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${s.video}?start=${Math.floor(s.start)}${s.end ? '&end=' + Math.ceil(s.end) : ''}&autoplay=1&rel=0`;
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      src.appendChild(f);
    }
    box.appendChild(src);
  });
  return box;
}

function renderDrills() {
  if ($('drills-view').hidden) return;
  const sub = drillUi.tab === 'subconscious';
  for (const b of $('drill-tabs').children) {
    b.classList.toggle('active', b.dataset.tab === drillUi.tab);
    b.querySelector('.fx-count').textContent = drillsList().filter((d) => !!d.subconscious === (b.dataset.tab === 'subconscious')).length;
  }
  const rows = $('drill-rows');
  rows.innerHTML = '';
  const list = drillsList().filter((d) => !!d.subconscious === sub);
  list.forEach((d, i) => rows.appendChild(drillRow(d, sub ? '✓' : i + 1)));
  if (!list.length) {
    const empty = document.createElement('div');
    empty.className = 'fx-empty';
    empty.textContent = sub ? 'No subconscious drills yet. Mark a drill Subconscious once it’s second nature.' : 'No drills yet.';
    rows.appendChild(empty);
  }
  if (!sub && !state.readOnly) rows.appendChild(newDrillRow());
  $('drill-hint').textContent = state.readOnly || sub || list.length < 2 ? '' : 'Drag a row onto another to change its priority.';
}

// A table row: [priority, name, icon count] that expands into `detail()` when clicked.
function fxRow(cls, pos, name, num, open, onToggle, detail) {
  const row = document.createElement('div');
  row.className = 'fx-drill ' + cls;
  row.classList.toggle('open', open);
  const head = document.createElement('div');
  head.className = 'fx-row';
  head.innerHTML = '<span class="fx-pos"></span><span class="fx-name"></span><span class="fx-num"></span>';
  head.querySelector('.fx-pos').textContent = pos;
  head.querySelector('.fx-name').textContent = name;
  head.querySelector('.fx-num').textContent = num;
  head.onclick = onToggle;
  row.appendChild(head);
  if (open) row.appendChild(detail());
  return row;
}

function drillRow(d, pos) {
  const open = drillUi.open === d.id;
  const row = fxRow('', pos, d.name, drillIcons(d).length, open, () => {
    drillUi.open = open ? null : d.id;
    drillUi.adding = null;
    renderDrills();
  }, () => drillDetail(d));
  row.dataset.id = d.id;
  const head = row.firstChild;
  head.title = open ? '' : 'Show details and clips';
  if (d.subconscious || state.readOnly) return row;

  head.draggable = true;
  head.addEventListener('dragstart', (e) => {
    drillUi.dragId = d.id;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', d.id);
    row.classList.add('dragging');
  });
  head.addEventListener('dragend', () => {
    drillUi.dragId = null;
    for (const r of document.querySelectorAll('.fx-drill.dragging, .fx-drill.drop-target')) r.classList.remove('dragging', 'drop-target');
  });
  row.addEventListener('dragover', (e) => {
    if (!drillUi.dragId || drillUi.dragId === d.id) return;
    e.preventDefault();
    row.classList.add('drop-target');
  });
  row.addEventListener('dragleave', (e) => {
    if (!row.contains(e.relatedTarget)) row.classList.remove('drop-target');
  });
  row.addEventListener('drop', (e) => {
    e.preventDefault();
    if (drillUi.dragId) moveDrill(drillUi.dragId, d.id);
  });
  return row;
}

// A labelled text box (or plain text on the read-only site).
function fxField(label, value, multiline, onInput) {
  const wrap = document.createElement('label');
  wrap.className = 'fx-field';
  const span = document.createElement('span');
  span.textContent = label;
  wrap.appendChild(span);
  if (state.readOnly) {
    const p = document.createElement('p');
    p.textContent = value || '—';
    wrap.appendChild(p);
    return wrap;
  }
  const input = document.createElement(multiline ? 'textarea' : 'input');
  if (multiline) input.rows = 2;
  else input.type = 'text';
  input.value = value || '';
  input.oninput = () => onInput(input.value);
  wrap.appendChild(input);
  return wrap;
}

function drillDetail(d) {
  const box = document.createElement('div');
  box.className = 'fx-detail';
  const edit = (key) => (v) => {
    d[key] = v.trim() || undefined;
    scheduleDrillSave();
  };
  const meta = document.createElement('div');
  meta.className = 'fx-meta';
  meta.innerHTML = '<span class="fx-id"></span>';
  meta.querySelector('.fx-id').textContent = 'ID ' + d.id;
  for (const t of d.tags || []) {
    const chip = document.createElement('span');
    chip.className = 'fx-tag';
    chip.textContent = t;
    meta.appendChild(chip);
  }
  box.appendChild(meta);

  const fields = document.createElement('div');
  fields.className = 'fx-fields';
  fields.append(
    fxField('Name', d.name, false, (v) => {
      if (!v.trim()) return;
      const old = drillLabel(d);
      d.name = v.trim();
      renameDrillTexts(d, old);
      box.parentElement.querySelector('.fx-name').textContent = d.name;
      scheduleDrillSave();
      scheduleSave();
    }),
    fxField('Tags', (d.tags || []).join(', '), false, (v) => {
      d.tags = parseTags(v);
      scheduleDrillSave();
    }),
    fxField('Description', d.description, true, edit('description')),
    fxField('Why', d.why, true, edit('why')),
  );
  box.appendChild(fields);

  const clips = drillClips(d);
  const h = document.createElement('div');
  h.className = 'fx-sub';
  const icons = drillIcons(d).length;
  h.textContent = `Clips (${clips.length})` + (icons !== clips.length ? ` · ${icons} icon${icons === 1 ? '' : 's'} on the map` : '');
  box.appendChild(h);
  box.appendChild(clipStrip(clips));

  if (!state.readOnly) {
    const adding = drillUi.adding?.id === d.id ? drillUi.adding : null;
    if (adding) {
      const h2 = document.createElement('div');
      h2.className = 'fx-sub';
      const add = document.createElement('button');
      add.className = 'primary';
      const sync = () => {
        add.disabled = !adding.merge.size;
        add.textContent = adding.merge.size ? `Add ${plural(adding.merge.size, 'New Drill icon')}` : 'Add';
      };
      box.appendChild(h2);
      box.appendChild(newDrillPicker(adding.merge, sync, h2));
      const row = document.createElement('div');
      row.className = 'fx-actions';
      const cancel = document.createElement('button');
      cancel.textContent = 'Cancel';
      cancel.onclick = () => {
        drillUi.adding = null;
        renderDrills();
      };
      add.onclick = () => addToDrill(d);
      row.append(add, cancel);
      box.appendChild(row);
      sync();
    }
    const actions = document.createElement('div');
    actions.className = 'fx-actions';
    if (!adding) {
      const more = document.createElement('button');
      more.textContent = '＋ Add New Drill icons';
      more.title = 'Turn New Drill icons noted during VOD review into clips of this drill';
      more.onclick = () => {
        drillUi.adding = { id: d.id, merge: new Set() };
        renderDrills();
      };
      actions.appendChild(more);
    }
    const sub = document.createElement('button');
    sub.className = 'fx-toggle' + (d.subconscious ? ' active' : '');
    sub.textContent = (d.subconscious ? '☑' : '☐') + ' Subconscious';
    sub.title = d.subconscious ? 'Needs more practice: move it back to Drills' : 'Second nature now: move it to Subconscious Drills';
    sub.onclick = () => setSubconscious(d, !d.subconscious);
    const del = document.createElement('button');
    del.className = 'danger';
    del.textContent = 'Delete drill';
    del.onclick = () => deleteDrill(d);
    actions.append(sub, del);
    box.appendChild(actions);
  }
  return box;
}

// Tiles like the photo strip under a map icon: the clip's screenshot, its time
// and Success / Failure / Meh. Clicking plays it in VOD review.
function clipStrip(clips) {
  const strip = document.createElement('div');
  strip.className = 'fx-clips';
  if (!clips.length) {
    strip.innerHTML = '<p class="fx-none">No clips yet. Add Drill icons for this drill in VOD Review.</p>';
    return strip;
  }
  for (const { file, ts, child, mapId, poi } of clips) {
    const v = vodEntry(file);
    const tile = document.createElement('div');
    tile.className = 'photo-tile clip' + (child.status ? ' status-' + child.status : '');
    const head = document.createElement('div');
    head.className = 'photo-head';
    const range = fmtTime(ts.t, v?.duration) + (endOf(ts) != null ? '–' + fmtTime(ts.end, v?.duration) : '');
    head.textContent = `▶ ${range}` + (child.status ? ' · ' + DRILL_STATUSES[child.status] : '');
    tile.appendChild(head);
    const photo = ts.photos?.[0] || child.photos?.[0];
    if (photo) {
      const img = document.createElement('img');
      img.className = 'photo';
      img.loading = 'lazy';
      img.src = photoUrl(photo);
      tile.appendChild(img);
    } else {
      const note = document.createElement('div');
      note.className = 'photo-note';
      note.textContent = child.text || ts.text;
      tile.appendChild(note);
    }
    tile.title = [`${mapName(mapId)} · ${poiName(poi, mapId)}`, v?.name || file, child.text].filter(Boolean).join('\n');
    tile.onclick = () => (endOf(ts) != null ? playClip(file, ts) : playTimestamp(file, ts));
    strip.appendChild(tile);
  }
  return strip;
}

function newDrillRow() {
  const open = drillUi.open === 'new';
  return fxRow('fx-new', '+', 'Create new drill', '', open, () => {
    drillUi.open = open ? null : 'new';
    renderDrills();
  }, newDrillForm);
}

function newDrillForm() {
  const f = drillUi.draft;
  const box = document.createElement('div');
  box.className = 'fx-detail';
  const create = document.createElement('button');
  create.className = 'primary';
  const sync = () => {
    create.disabled = !f.name.trim();
    create.textContent = 'Create' + (f.merge.size ? ` with ${f.merge.size} New Drill icon${f.merge.size > 1 ? 's' : ''}` : '');
  };
  const fields = document.createElement('div');
  fields.className = 'fx-fields';
  fields.append(
    fxField('Name', f.name, false, (v) => ((f.name = v), sync())),
    fxField('Tags', f.tags, false, (v) => (f.tags = v)),
    fxField('Description', f.description, true, (v) => (f.description = v)),
    fxField('Why', f.why, true, (v) => (f.why = v)),
  );
  fields.querySelector('input').placeholder = 'Required';
  fields.querySelectorAll('input')[1].placeholder = 'comma, separated';
  box.appendChild(fields);

  const h = document.createElement('div');
  h.className = 'fx-sub';
  box.appendChild(h);
  box.appendChild(newDrillPicker(f.merge, sync, h));

  const actions = document.createElement('div');
  actions.className = 'fx-actions';
  create.onclick = createDrill;
  actions.appendChild(create);
  box.appendChild(actions);
  sync();
  return box;
}

// Every New Drill icon, newest VOD first, with a checkbox: ticked ids go in `merge`.
// `heading` gets the count.
function newDrillPicker(merge, sync, heading) {
  const byIcon = timestampsByIcon();
  const ideas = allChildren()
    .filter((x) => x.child.type === 'new_drill')
    .map((x) => ({ ...x, link: byIcon[x.child.id]?.[0] }))
    .sort((a, b) => (b.link?.file || '').localeCompare(a.link?.file || '') || (a.link?.ts.t ?? 0) - (b.link?.ts.t ?? 0));
  heading.textContent = `New Drill icons (${ideas.length})` + (ideas.length ? ' · tick the ones that belong to this drill' : '');
  const list = document.createElement('ul');
  list.className = 'fx-ideas';
  for (const { mapId, poi, child, link } of ideas) {
    const li = document.createElement('li');
    li.innerHTML = '<label><input type="checkbox" /><img alt="" /><span class="fx-idea-text"></span><span class="fx-idea-where"></span></label>';
    const cb = li.querySelector('input');
    cb.checked = merge.has(child.id);
    cb.onchange = () => {
      if (cb.checked) merge.add(child.id);
      else merge.delete(child.id);
      sync();
    };
    const photo = link?.ts.photos?.[0] || child.photos?.[0];
    const img = li.querySelector('img');
    if (photo) img.src = photoUrl(photo);
    else img.remove();
    li.querySelector('.fx-idea-text').textContent = child.text || child.label || link?.ts.text || '(no description)';
    li.querySelector('.fx-idea-where').textContent = `${mapName(mapId)} · ${poiName(poi, mapId)}`
      + (link ? ` · ${(vodEntry(link.file)?.name || link.file).replace(/\.[^.]+$/, '')} ${fmtTime(link.ts.t, vodEntry(link.file)?.duration)}` : '');
    if (link) {
      const play = document.createElement('button');
      play.textContent = '▶';
      play.title = 'Play in VOD review';
      play.onclick = (e) => {
        e.preventDefault();
        playTimestamp(link.file, link.ts);
      };
      li.firstChild.appendChild(play);
    }
    list.appendChild(li);
  }
  return list;
}

// ------------------------------ VOD review --------------------------------
// Videos in vod_review/ play in the side panel. While paused there's a draft
// timestamp ("MM:SS Description") that can be linked to a POI / secondary icon
// (existing, or placed new) and given screenshots of the current frame.
// Saved in state.data.vods[file] = { map, duration, timestamps: [{ id, t, text,
// link, photos }] }; the server mirrors each list into vod_review/<name>.txt,
// always starting with "00:00 Start". `link` is { map, poi, child? } (ids) and
// may point at an icon that has since been deleted.
// A VOD can also be someone else's YouTube video, played in the embedded player:
// state.data.vods["<date>_yt_<video id>"] = { source: 'youtube', youtube, name,
// author, authorUrl, creator, ... }; with `local` (a path in vod_review/, e.g.
// "youtube/source/<id>.mp4") it plays that download instead, except on the hosted site. A long video can hold several matches, each
// marked with "Start" and "Finish" timestamps (a new Start also ends the last
// match); the map-my-vod skill makes one YouTube upload per match. A creator's
// Twitch VOD is a download in vod_review/ ({ source: 'twitch', twitch, ... }),
// and the user's own long screen recording, tagged the same way, is { source: 'recording', ... },
// played locally, with the same Start / Finish timestamps. A Start can have the
// match's loadout (`match`, see matchSummary), and timestamps tagged from the
// video can wait for their icon's place on the map (`pending`, see isPending).
// A timestamp linked to a secondary icon (Drill, Enemy, New Drill) is a clip: it
// also gets an `end` (set later with its End button). A new timestamp gets a
// screenshot of the current frame automatically.

const VOD_MIN_WIDTH = 320;
const vod = {
  files: [],        // [{ file, name, size, txt }] from api/vods
  file: null,       // loaded video
  draft: null,      // { t, end, text, autoText, link, photos, editing: the timestamp being edited, or null }
  linkNext: false,  // link the next icon placed on the map to the draft
  clipEnd: null,    // playing a clip: pause here
  saving: false,    // saving the draft (taking its screenshot)
  open: new Set(),  // a creator's VOD: the Starts whose match is listed in full (see matchStart)
  scrolledTo: null, // the timestamp the list was last scrolled to (see renderTsList)
};
const video = $('vod-video');

// "MM:SS", or "H:MM:SS" for videos an hour or longer (YouTube's format).
function fmtTime(t, duration = vodDuration()) {
  const s = Math.max(0, Math.floor(t || 0));
  const mmss = String(Math.floor((s % 3600) / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  return duration >= 3600 ? Math.floor(s / 3600) + ':' + mmss : mmss;
}

// A creator's VOD lists only its matches' Starts until one is opened (the ▸ next to
// a Start). Opening the VOD from Maps, Matches or Drills opens the match it points at.
// The match a timestamp is in: the last Start at or before it.
function matchStart(ts, file = vod.file) {
  let start = null;
  for (const x of vodEntry(file)?.timestamps || []) {
    if (x.t > ts.t) break;
    if (isStart(x.text)) start = x;
  }
  return start;
}
const openMatchOf = (ts, file = vod.file) => {
  const start = ts && matchStart(ts, file);
  if (start) vod.open.add(start);
};
// Coming from another view: that match open, every other one collapsed.
const focusMatchOf = (ts, file) => {
  vod.open = new Set();
  openMatchOf(ts, file);
};

function vodEntry(file, create = false) {
  const vods = (state.data.vods ??= {});
  if (!vods[file] && create) vods[file] = { map: state.currentId, timestamps: [] };
  return vods[file];
}

const isYoutubeVod = (file) => vodEntry(file || '')?.source === 'youtube';
// No server to play videos from or store photos: the GitHub Pages site.
const hosted = () => state.readOnly || state.remote;
// ?shortframes: the app inside the Shorts tab's preview (or the Short renderer's headless
// Chrome), drawing map frames with tools/shorts/mapframes.js. Read-only, no sync, and its
// settings stay its own (index.html keeps its localStorage in memory).
const EMBED = new URLSearchParams(location.search).has('shortframes');
// The loaded VOD plays in the YouTube embed (always on the hosted site).
const ytMode = () => hosted() || (isYoutubeVod(vod.file) && !localVideo(vod.file));
// A downloaded copy of a YouTube VOD, played locally (see vodEntry).
const localVideo = (file) => (!hosted() && vodEntry(file || '')?.local) || null;
// The URL the <video> plays a VOD from (its downloaded copy, if any).
const vodSrc = (file) => {
  const local = localVideo(file);
  return 'vods/' + (local ? local.split('/').map(encodeURIComponent).join('/') : encodeURIComponent(file));
};
const isMarker = (text) => /^(start|finish)$/i.test((text || '').trim());
const isStart = (text) => /^start$/i.test((text || '').trim());
// Someone else's VOD (on YouTube, or a Twitch download in vod_review/): several
// matches, each between its own Start and Finish timestamps.
const hasMatches = (file) => ['youtube', 'twitch', 'recording'].includes(vodEntry(file || '')?.source);
// A Spawn / Vault / Cashout Station tagged from the video before its place on the
// map is known: { pending: <POI type>, map }, until it's linked to an icon. A match
// event tagged from the video (see TAGS) has no icon type yet either: { tag, map }.
const isPending = (ts) => (!!ts?.pending || !!ts?.tag) && !ts.link;
// Linked to a secondary icon: just the moment it happens, with no end. Drill clips
// made before this keep their `end` (an Enemy's old `end` is ignored).
const isEnemyLink = (link) => !!link?.child && resolveLink(link)?.child?.type === 'enemy';
const isClipLink = (link) => !!link?.child && !isEnemyLink(link);
// Match events tagged from the video, by `tag`. The phases are intervals (`end`).
const TAGS = {
  team_wipe_enemy: 'Enemy Team Wiped', team_wipe_ours: 'Our Team Wiped',
  team_started_cashout: 'Team Started Cashout', cashout_complete: 'Cashout Complete',
  team_opened_vault: 'Team Opened Vault', team_stole_cashout: 'Team Stole a Cashout',
  cashout_defend: 'Cashout Defend', cashout_attack: 'Cashout Attack',
  enemy_appears: 'Enemy Appears',
};
const INTERVAL_TAGS = ['cashout_defend', 'cashout_attack'];
// The icon types a tagged timestamp can be linked to: primary icons, except Enemy Appears, which
// links to an Enemy (a secondary icon, under the primary icon it was near).
const TAG_ICONS = {
  team_opened_vault: ['vault'],
  team_started_cashout: ['cashout_station'], cashout_complete: ['cashout_station'], team_stole_cashout: ['cashout_station'],
  cashout_defend: ['cashout_station'], cashout_attack: ['cashout_station'],
  team_wipe_enemy: ['vault', 'cashout_station'], team_wipe_ours: ['vault', 'cashout_station'],
  enemy_appears: ['enemy'],
};
// A Spawn (tagged as `pending: 'spawn'`, or already linked) only links to a Spawn.
const allowedIcons = (ts) => !ts ? null
  : ts.tag ? TAG_ICONS[ts.tag] || null
  : ts.pending ? [ts.pending]
  : /^spawn$/i.test(ts.text || '') ? ['spawn'] : null;
const iconAllowed = (allowed, poi, child) => !allowed || allowed.includes(child ? child.type : poi?.type);
const allowedLabel = (allowed) =>
  allowed.map((id) => (state.poiTypes.find((t) => t.id === id) || secondaryType(id))?.label || id).join(' or ');
// Has a start and an end: an older clip that already has its end, or a tagged phase
// (it keeps its end once linked).
const hasEnd = (ts) => (isClipLink(ts?.link) && ts.end != null) || INTERVAL_TAGS.includes(ts?.tag);
// The end the app plays to. Enemy timestamps made when they were clips keep their
// `end` in the data, but it's ignored.
const endOf = (ts) => (hasEnd(ts) ? ts.end ?? null : null);
const isFinish = (text) => /^finish$/i.test((text || '').trim());

// Add (or reopen) a YouTube VOD to review.
async function addYoutubeVod() {
  const url = prompt('YouTube link of the VOD to review:')?.trim();
  if (!url) return;
  const id = youtubeId(url);
  if (!id) return setSaveState('Not a YouTube link: ' + url, true);
  const existing = Object.keys(state.data.vods || {}).find((f) => isYoutubeVod(f) && youtubeId(vodEntry(f).youtube) === id);
  if (existing) return loadVod(existing);
  let info = {};
  try {
    // No server on the iPhone: YouTube's oEmbed endpoint allows the hosted site directly.
    const res = await fetch(state.remote
      ? 'https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent(url)
      : 'api/youtube-info?url=' + encodeURIComponent(url));
    const j = res.ok ? await res.json() : {};
    info = state.remote ? { title: j.title, author: j.author_name, authorUrl: j.author_url } : j;
  } catch {}
  // Guess the creator from the channel name, e.g. "Ape Squad" -> ape-squad.
  const norm = (x) => (x || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const creator = state.creators.find((c) => norm(info.author).includes(norm(c.id)))?.id;
  const file = `${new Date().toLocaleDateString('sv')}_yt_${id}`; // sv locale: YYYY-MM-DD
  state.data.vods[file] = {
    source: 'youtube', youtube: url, name: info.title || id, author: info.author, authorUrl: info.authorUrl,
    creator, map: state.currentId, timestamps: [],
  };
  scheduleSave();
  await refreshVods();
  loadVod(file);
  if (!creator) setSaveState('Pick the content creator next to the YouTube link');
}

// Timestamps from an existing .txt ("MM:SS text" / "H:MM:SS text"), minus the Start line.
function parseTimestampTxt(txt) {
  const out = [];
  for (const line of txt.split('\n')) {
    const m = /^\s*(?:(\d+):)?(\d{1,2}):(\d{2})\s+(.+?)\s*$/.exec(line);
    if (!m) continue;
    const t = Number(m[1] || 0) * 3600 + Number(m[2]) * 60 + Number(m[3]);
    if (t === 0 && m[4] === 'Start') continue;
    out.push({ id: newId(), t, text: m[4] });
  }
  return out.sort((a, b) => a.t - b.t);
}

// Timestamps (all VODs) linked to a secondary icon, or to a POI and its secondary icons.
function linkedTimestamps(poi, child) {
  const out = [];
  for (const [file, v] of Object.entries(state.data.vods || {})) {
    for (const ts of v.timestamps || []) {
      const l = ts.link;
      if (l && l.map === state.currentId && l.poi === poi.id && (!child || l.child === child.id)) out.push({ file, ts });
    }
  }
  return out;
}

// The video id from a youtu.be / youtube.com (watch, live, shorts, embed) URL.
function youtubeId(url) {
  try {
    const u = new URL(url.trim());
    const host = u.hostname.replace(/^(www|m)\./, '');
    if (host === 'youtu.be') return u.pathname.slice(1).split('/')[0] || null;
    if (host !== 'youtube.com' && host !== 'youtube-nocookie.com') return null;
    return u.searchParams.get('v') || /^\/(?:live|shorts|embed)\/([\w-]+)/.exec(u.pathname)?.[1] || null;
  } catch {
    return null;
  }
}

// Link to the VOD's YouTube upload at `t` seconds, or null if it has none.
function youtubeUrl(file, t = 0) {
  const ytId = youtubeId(vodEntry(file)?.youtube || '');
  return ytId && `https://youtu.be/${ytId}` + (t >= 1 ? `?t=${Math.floor(t)}` : '');
}

function youtubeLink(file, t, text) {
  const a = document.createElement('a');
  a.className = 'yt';
  a.href = youtubeUrl(file, t);
  a.target = '_blank';
  a.rel = 'noopener';
  a.innerHTML = '<img src="icons/youtube.png" alt="YouTube" />';
  a.title = `Open on YouTube at ${fmtTime(t, vodEntry(file)?.duration)}` + (text ? ` — ${text}` : '');
  a.onclick = (e) => e.stopPropagation();
  return a;
}

const linkOf = (poi, child) => ({ map: state.currentId, poi: poi.id, ...(child && { child: child.id }) });

function resolveLink(link) {
  const poi = state.data.maps[link.map]?.pois?.find((p) => p.id === link.poi);
  if (!poi) return null;
  const child = link.child ? children(poi).find((c) => c.id === link.child) : null;
  return link.child && !child ? null : { poi, child };
}

function linkInfo(link) {
  const r = resolveLink(link);
  if (!r) return { text: 'deleted icon', src: '' };
  const type = r.child ? secondaryType(r.child.type) : state.poiTypes.find((t) => t.id === r.poi.type);
  if (link.map !== state.currentId) {
    const mapName = state.maps.find((m) => m.id === link.map)?.name || link.map;
    return { text: `${(r.child || r.poi).label || type?.label} · ${mapName}`, src: type?.src };
  }
  const text = r.child ? `${childName(r.poi, r.child)} · ${poiName(r.poi)}` : poiName(r.poi);
  return { text, src: type?.src };
}

function linkChip(link) {
  const chip = document.createElement('span');
  chip.className = 'link-chip';
  const { text, src } = linkInfo(link);
  chip.innerHTML = '<img alt="" /><span></span>';
  if (src) chip.querySelector('img').src = src;
  else chip.querySelector('img').remove();
  chip.querySelector('span').textContent = text;
  chip.title = 'Show on map';
  chip.onclick = (e) => {
    e.stopPropagation();
    showMapTab();
    goToLink(link);
  };
  return chip;
}

// A tag's `why` says how the tagger found it (vod.py); the doubtful ones ask to be checked.
const DOUBTFUL = /check it|unreadable|no banner/;

function pendingChip(ts) {
  const chip = document.createElement('span');
  const check = DOUBTFUL.test(ts.why || '');
  chip.className = 'link-chip pending' + (check ? ' check' : '');
  const type = state.poiTypes.find((t) => t.id === ts.pending);
  const none = isEnemyAppears(ts) && ts.verdict === 'false';
  if (none) chip.classList.add('no-enemy');
  chip.innerHTML = `<img alt="" /><span>${none ? 'no enemy' : type ? 'location not set' : 'icon not set'}${check && !none ? ' · check it' : ''}</span>`;
  if (type) chip.querySelector('img').src = type.src;
  else chip.querySelector('img').remove();
  if (ts.why) chip.title = 'Tagged from: ' + ts.why;
  if (ts.predicted?.poi || (isSpawnTs(ts) && ts.predicted?.at)) {
    chip.title += (chip.title ? '\n' : '') + (isSpawnTs(ts) ? 'Spawn' : 'Station') + ' predicted: open it to see where';
  }
  return chip;
}

// A match's game mode and loadout, on its Start timestamp: { gameMode, class,
// specialization, weapon, gadgets: [3], round?, unsure?: [the fields
// that are a best guess from the video], note? }; the Start's `map` is the match's
// map. Only Cashout and Ranked Cashout matches are tagged. The Finish has the
// match's `result` ("Qualified", "Winner", "3rd place", …).
const GAME_MODES = { 'Cashout': 'Cashout', 'Ranked Cashout': 'Ranked Cashout' };
const LOADOUT_CLASSES = { Light: 'Light', Medium: 'Medium', Heavy: 'Heavy' };
const ROUNDS = { 'Round 1': 'Round 1', 'Round 2': 'Round 2', 'Final': 'Final' };
// The arena variants (thefinals.wiki's names and icons, in public/picker/variants/), on a Start as
// `match.variant`: read from the HUD's top right / the loading screen by the tag-vod skill.
const ARENA_VARIANTS = ['Standard Issue', 'Duck and Cover', 'Suspended Structures', 'Moving Platforms',
  'Under Construction', 'High Rise', 'Up Down Left Right', 'Sandstorm'];
const variantIcon = (v) => 'picker/variants/' + encodeURIComponent(v) + '.png';
const RESULTS = ['Qualified', 'Winner', '2nd place', '3rd place', '4th place', '5th place', '6th place', '7th place', '8th place'];

function matchSummary(m) {
  const val = (key, v) => v && v + (m.unsure?.includes(key) ? '?' : '');
  const gadgets = (m.gadgets || []).filter(Boolean).join(' / ');
  return [val('gameMode', m.gameMode), val('class', m.class), val('specialization', m.specialization), val('weapon', m.weapon), val('gadgets', gadgets)]
    .filter(Boolean).join(' · ') || 'No loadout';
}

// "Fortune Stadium · Round 1", on a Start.
function matchWhere(ts) {
  const m = ts.match || {};
  const round = m.round && m.round + (m.unsure?.includes('round') ? '?' : '');
  const variant = m.variant && m.variant + (m.unsure?.includes('variant') ? '?' : '');
  return [ts.map && mapName(ts.map), variant, round, ts.reviewed && '✓ reviewed'].filter(Boolean).join(' · ');
}

// Every name used in a loadout so far, for the boxes' suggestions.
function loadoutNames(key) {
  const names = new Set();
  for (const v of Object.values(state.data.vods || {})) {
    for (const ts of v.timestamps || []) [ts.match?.[key]].flat().forEach((n) => n && names.add(n));
  }
  return [...names].sort();
}

function renderMatchFields(el, ts) {
  if (el.contains(document.activeElement) && document.activeElement.matches('input')) return;
  el.innerHTML = '';
  const m = (ts.match ??= {});
  // Typed or picked by hand: no longer a guess.
  const edit = (key, fn) => {
    fn();
    if (m.unsure) m.unsure = m.unsure.filter((k) => k !== key);
    if (!m.unsure?.length) delete m.unsure;
    renderTsList();
    renderDraft();
    scheduleSave();
  };
  const box = (key, value, placeholder, onInput) => {
    const input = document.createElement('input');
    input.type = 'text';
    input.value = value || '';
    input.placeholder = placeholder;
    input.readOnly = state.readOnly;
    input.setAttribute('list', 'loadout-' + key);
    input.oninput = () => edit(key, () => onInput(input.value.trim() || undefined));
    return input;
  };
  const lists = ['specialization', 'weapon', 'gadgets'].map((key) => {
    const dl = document.createElement('datalist');
    dl.id = 'loadout-' + key;
    for (const n of loadoutNames(key)) dl.appendChild(new Option(n));
    return dl;
  });
  const unsure = (key) => (m.unsure?.includes(key) ? ' (best guess)' : '');
  const gadgets = document.createElement('div');
  gadgets.className = 'row';
  for (let i = 0; i < 3; i++) {
    gadgets.appendChild(box('gadgets', m.gadgets?.[i], 'Gadget ' + (i + 1), (v) => {
      const g = [...(m.gadgets || []), '', ''].slice(0, 3);
      g[i] = v || '';
      m.gadgets = g.some(Boolean) ? g : undefined;
    }));
  }
  const variant = document.createElement('select');
  variant.disabled = state.readOnly;
  variant.add(new Option('—', ''));
  for (const v of ARENA_VARIANTS) variant.add(new Option(v, v, false, v === m.variant));
  if (m.variant && !ARENA_VARIANTS.includes(m.variant)) variant.add(new Option(m.variant, m.variant, false, true));
  variant.onchange = () => edit('variant', () => (m.variant = variant.value || undefined));
  el.append(
    ...lists,
    fieldBlock('Map', mapSelect(ts)),
    fieldBlock('Arena variant' + unsure('variant'), variant),
    fieldBlock('Round' + unsure('round'), segmented(ROUNDS, m.round, (v) => edit('round', () => (m.round = v)))),
    fieldBlock('Game mode' + unsure('gameMode'), segmented(GAME_MODES, m.gameMode, (v) => edit('gameMode', () => (m.gameMode = v)))),
    fieldBlock('Class' + unsure('class'), segmented(LOADOUT_CLASSES, m.class, (v) => edit('class', () => (m.class = v)))),
    fieldBlock('Specialization' + unsure('specialization'), box('specialization', m.specialization, 'e.g. Dome Shield', (v) => (m.specialization = v))),
    fieldBlock('Weapon' + unsure('weapon'), box('weapon', m.weapon, 'e.g. KS-23', (v) => (m.weapon = v))),
    fieldBlock('Gadgets' + unsure('gadgets'), gadgets),
    fieldBlock('Review', segmented({ yes: '✓ Reviewed' }, ts.reviewed ? 'yes' : undefined, (v) => {
      setReviewed(ts, !!v);
      renderTsList();
      renderDraft();
    }, { yes: 'Mark this match reviewed (the Matches page can hide it)' })),
  );
}

// The match's map, on its Start. Changing it moves the match's tags that wait for
// a location along with it.
function mapSelect(ts) {
  const sel = document.createElement('select');
  sel.disabled = state.readOnly;
  if (!ts.map) sel.appendChild(new Option('—', ''));
  for (const m of state.maps) sel.appendChild(new Option(m.name, m.id, false, m.id === ts.map));
  sel.onchange = () => {
    const old = ts.map;
    const items = vodEntry(vod.file)?.timestamps || [];
    for (const x of items.slice(items.indexOf(ts) + 1)) {
      if (isMarker(x.text)) break;
      if (isPending(x) && x.map === old) x.map = sel.value;
    }
    ts.map = sel.value || undefined;
    renderTsList();
    scheduleSave();
  };
  return sel;
}

// A match's result, on its Finish.
function renderResultField(el, ts) {
  if (el.contains(document.activeElement) && document.activeElement.matches('input')) return;
  el.innerHTML = '';
  const dl = document.createElement('datalist');
  dl.id = 'match-results';
  for (const r of RESULTS) dl.appendChild(new Option(r));
  const input = document.createElement('input');
  input.type = 'text';
  input.value = ts.result || '';
  input.placeholder = 'e.g. Qualified, Winner, 3rd place';
  input.readOnly = state.readOnly;
  input.setAttribute('list', dl.id);
  input.oninput = () => {
    ts.result = input.value.trim() || undefined;
    renderTsList();
    scheduleSave();
  };
  el.append(dl, fieldBlock('Result', input));
}

// A Cashout Defend's station: my guess (`predicted: { map, poi, why }`, from the tag-vod skill's
// station.py; poi null = no guess, or with `by: 'claude'`: none of the icons, a new station), its
// second choice (`runnerUp`, a poi id), where it estimates the station is (`at: { x, y }`, grid),
// and when (`made`, ms), the actual one (its `link`), and how the user found it
// (`howFound: { clues, note, moments: [t] }`), which station.py's report reads back to learn from.
const CLUES = {
  compass: 'Compass direction', marker: 'Distance to cashout marker', landmark: 'Landmark / sign',
  zone: 'Zone', route: 'Route from spawn', memory: 'From memory', other_event: 'Earlier / later event',
};
const isDefend = (ts) => ts?.tag === 'cashout_defend';
// A Cashout Attack's station is predicted the same way (attack.py: from the chain of a Defend you
// linked, or the attack-predictor), in the same fields.
const isAttack = (ts) => ts?.tag === 'cashout_attack';
const isStationPhase = (ts) => isDefend(ts) || isAttack(ts);
// Your verdict on an Attack: the interval isn't a Cashout Attack at all (`verdict: 'not_attack'`,
// the tagging was wrong), which reviews its prediction; attack.py leaves it alone.
const notAttack = (ts) => isAttack(ts) && ts.verdict === 'not_attack';
const phaseName = (ts) => (isSpawnTs(ts) ? 'Spawn' : isAttack(ts) ? 'Attack' : 'Defend');
// A Spawn (match start or team-wipe respawn) can have a prediction too, in the same shape:
// `predicted: { map, poi | null (a new spawn), runnerUp, at, why, by: 'claude', made }`, from the
// tag-vod skill's spawn.py.
const SPAWN_CLUES = {
  drop: 'Drop-in view', compass: 'Compass direction', marker: 'Distance to cashout marker',
  landmark: 'Landmark / sign', zone: 'Zone', other_event: 'Earlier / later event', memory: 'From memory',
};
const isSpawnTs = (ts) => !!ts && !ts.tag && /^spawn$/i.test((ts.text || '').trim());
// The prediction drawn on the map: the open Defend's or Spawn's, until it's linked to that icon.
const shownPrediction = () => {
  const d = vod.draft;
  const ts = d?.editing;
  const p = (isStationPhase(ts) || isSpawnTs(ts)) && ts.predicted;
  if (!(p?.poi || p?.at || p?.runnerUp) || (d.link?.map === p.map && d.link?.poi === p.poi)) return null;
  return { ...p, color: isSpawnTs(ts) ? SPAWN_PREDICTED_COLOR : PREDICTED_COLOR };
};

function renderStationFields(el, ts) {
  if (el.contains(document.activeElement) && document.activeElement.matches('textarea')) return;
  el.innerHTML = '';
  const d = vod.draft;
  const p = ts.predicted;
  const spawn = isSpawnTs(ts);
  const what = spawn ? 'spawn' : 'station';

  const guess = document.createElement('div');
  guess.className = 'station-guess' + (spawn ? ' spawn' : '');
  const pLink = p?.poi && { map: p.map, poi: p.poi };
  const rLink = p?.runnerUp && { map: p.map, poi: p.runnerUp };
  const actual = d.link && !d.link.child && resolveLink(d.link) ? d.link : null;
  const same = (a, b) => a && b && a.map === b.map && a.poi === b.poi;
  const useButton = (link, text, title) => {
    const use = document.createElement('button');
    use.type = 'button';
    use.textContent = text;
    use.title = title;
    use.onclick = () => {
      d.link = link;
      goToLink(link);
      renderDraft();
    };
    return use;
  };
  if (!p) guess.textContent = `No prediction for this ${phaseName(ts)} yet.`;
  else if (p.notAttack) {
    // attack.py: the predictor thinks the interval isn't a Cashout Attack; "✗ Not an attack" agrees.
    guess.textContent = 'I think this isn\'t a Cashout Attack.';
    if (notAttack(ts) || actual) {
      const res = document.createElement('span');
      res.className = 'station-result ' + (notAttack(ts) ? 'right' : 'wrong');
      res.textContent = notAttack(ts) ? '✓ right' : '✗ it was an attack';
      guess.appendChild(res);
    }
  } else if (!pLink && p.by === 'claude') {
    guess.textContent = `None of the icons: a new ${what}` + (p.at ? ` near (${Math.round(p.at.x)}, ${Math.round(p.at.y)}), the ✕ on the map` : '') + '?';
    if (actual) {
      const res = document.createElement('span');
      // Ids start with the time they were made (newId): an icon placed after the prediction is new.
      const isNew = p.made && parseInt(actual.poi.slice(0, 8), 36) > p.made;
      res.className = 'station-result ' + (isNew ? 'right' : p.made ? 'wrong' : '');
      res.textContent = isNew ? `✓ a new ${what}` : p.made ? '✗ an existing icon' : 'linked';
      guess.appendChild(res);
    }
  } else if (!pLink) guess.textContent = 'No guess.';
  else {
    const poi = resolveLink(pLink)?.poi;
    guess.appendChild(poi ? linkChip(pLink) : document.createTextNode('a deleted icon'));
    if (actual) {
      const right = same(actual, pLink), second = same(actual, rLink);
      const res = document.createElement('span');
      res.className = 'station-result ' + (right ? 'right' : second ? 'second' : 'wrong');
      res.textContent = right ? '✓ right' : second ? '≈ the runner-up' : '✗ wrong';
      guess.appendChild(res);
    } else if (notAttack(ts)) {
      guess.insertAdjacentHTML('beforeend', '<span class="station-result wrong">✗ not a Cashout Attack</span>');
    } else if (poi && !state.readOnly) {
      guess.appendChild(useButton(pLink, 'Use prediction', `Link this ${phaseName(ts)} to the predicted ${what} (then save)`));
    }
  }
  // Saved at once, like an Enemy Appears' verdict.
  if (isAttack(ts) && !actual && !state.readOnly) {
    const no = document.createElement('button');
    no.type = 'button';
    no.textContent = notAttack(ts) ? 'Undo: it is an attack' : '✗ Not an attack';
    no.title = notAttack(ts) ? 'It is a Cashout Attack after all: back to reviewing its station'
      : "This interval isn't a Cashout Attack (the tagging was wrong)";
    no.onclick = () => {
      ts.verdict = notAttack(ts) ? undefined : 'not_attack';
      renderDraft();
      renderTsList();
      scheduleSave();
    };
    guess.appendChild(no);
  }
  let runner = null;
  if (rLink && resolveLink(rLink)?.poi) {
    runner = document.createElement('div');
    runner.className = 'station-guess' + (spawn ? ' spawn' : '');
    runner.append('Runner-up ', linkChip(rLink));
    if (!actual && !notAttack(ts) && !state.readOnly) runner.appendChild(useButton(rLink, "It's the runner-up", `Link this ${phaseName(ts)} to the second choice (then save)`));
  }
  const why = document.createElement('p');
  why.className = 'hint';
  why.textContent = p?.why || '';
  el.append(fieldBlock(`Predicted ${what}`, ...[guess, runner, why].filter(Boolean)));
  if (isAttack(ts)) for (const s of attackSpawns(vod.file, ts)) el.append(attackSpawnBlock(s));

  el.append(howFoundBlock(ts, spawn ? SPAWN_CLUES : CLUES, 'How I found it', 'What gave it away?',
    `Add the current video time: a moment that shows where the ${what} is`));
}

// An Attack's form: the Spawn one of its attempts started from (attackSpawns), its prediction and the
// spawn you pick for it (`d.spawnLinks`: Spawn timestamp -> link), saved on the Spawn with the Attack.
function attackSpawnBlock(s) {
  const d = vod.draft;
  const p = s.predicted;
  const pLink = p?.poi && { map: p.map, poi: p.poi };
  const rLink = p?.runnerUp && { map: p.map, poi: p.runnerUp };
  const picked = d.spawnLinks?.get(s);
  const actual = picked || (s.link && !s.link.child && resolveLink(s.link) ? s.link : null);
  const same = (a, b) => a && b && a.map === b.map && a.poi === b.poi;
  const pick = (link) => {
    (d.spawnLinks ??= new Map()).set(s, link);
    goToLink(link);
    renderDraft();
  };
  const button = (text, title, onClick) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    b.title = title;
    b.onclick = onClick;
    return b;
  };
  const guess = document.createElement('div');
  guess.className = 'station-guess spawn';
  if (pLink && resolveLink(pLink)) guess.appendChild(linkChip(pLink));
  else guess.append(p?.by === 'claude' ? 'None of the icons: a new spawn' + (p.at ? ' (the green ✕)' : '') + '?' : 'No spawn prediction.');
  if (actual) {
    const res = document.createElement('span');
    const right = same(actual, pLink), second = same(actual, rLink);
    const isNew = !pLink && p?.made && parseInt(actual.poi.slice(0, 8), 36) > p.made;
    res.className = 'station-result ' + (right || isNew ? 'right' : second ? 'second' : p ? 'wrong' : '');
    res.textContent = right ? '✓ right' : isNew ? '✓ a new spawn' : second ? '≈ the runner-up' : p ? '✗ wrong' : 'linked';
    guess.appendChild(res);
  }
  const rows = [guess];
  if (rLink && resolveLink(rLink)) {
    const runner = document.createElement('div');
    runner.className = 'station-guess spawn';
    runner.append('Runner-up ', linkChip(rLink));
    rows.push(runner);
  }
  if (!state.readOnly) {
    const acts = document.createElement('div');
    acts.className = 'row';
    if (pLink && resolveLink(pLink)) acts.appendChild(button('✓ Right', 'It started from the predicted spawn (then save)', () => pick(pLink)));
    if (rLink && resolveLink(rLink)) acts.appendChild(button("It's the runner-up", 'It started from the second choice (then save)', () => pick(rLink)));
    acts.appendChild(button('Use selected', 'It started from the spawn selected on the map (then save)', () => {
      const q = state.selectedPoi;
      if (q?.type !== 'spawn') return toast('Click the actual spawn on the map first', true);
      pick(linkOf(q));
    }));
    if (picked) acts.appendChild(button('×', 'Undo this pick', () => {
      d.spawnLinks.delete(s);
      renderDraft();
    }));
    // The current frame, on the spawn icon it started from (its photos, as uploaded under the map).
    const icon = actual && resolveLink(actual)?.poi;
    const shot = button('📷 Screenshot to spawn' + (icon?.photos?.length ? ` (${icon.photos.length})` : ''),
      icon ? `Save the current frame as a photo of ${poiName(icon, actual.map)} (saved right away)` : 'Pick the spawn first (✓ Right, runner-up or Use selected)',
      () => spawnScreenshot(icon, shot));
    shot.disabled = !icon || ytMode() || !video.videoWidth;
    acts.appendChild(shot);
    acts.appendChild(button('Open its form', 'Review this Spawn in the form instead (a new spawn icon, "How I found it")', () => {
      editTimestamp(s);
      renderPredictions();
    }));
    rows.push(acts);
  }
  if (p?.why) rows.push(Object.assign(document.createElement('p'), { className: 'hint', textContent: p.why }));
  return fieldBlock(`Spawn it started from (${fmtTime(s.t)})`, ...rows);
}

// Save the video's current frame as a photo of a spawn icon (from an Attack's form).
async function spawnScreenshot(poi, btn) {
  if (!poi || ytMode() || !video.videoWidth) return; // a YouTube embed can't be captured
  vodPause();
  btn.disabled = true;
  try {
    setSaveState('Saving screenshot…');
    (poi.photos ??= []).push(await uploadPhoto(await resizePhoto(video)));
    scheduleSave();
    setSaveState('Screenshot added to ' + poiName(poi));
    if (state.selectedPoi !== poi) selectPoi(poi);
    renderPhotos();
  } catch (e) {
    setSaveState('Screenshot failed: ' + e.message, true);
  } finally {
    renderDraft();
  }
}

// An Enemy Appears from the tag-vod skill's enemy-appears.py: when it was detected (`predicted:
// { t }`; `why` says how), the user's verdict (`verdict`: right, moved: retimed to the real first
// sighting, or false: no enemy) and how they spotted it (`howFound`, as on a Defend). Read back
// by `enemy-appears.py report`.
const ENEMY_CLUES = {
  seen: 'Saw them', health_bar: 'Health bar', hit: 'We got hit', kill_feed: 'Kill feed',
  sound: 'Sound / footsteps', ping: 'Ping / outline', other: 'Something else',
};
const isEnemyAppears = (ts) => ts?.tag === 'enemy_appears';
// Seconds the detector was off (+: it was late), or 0.
const enemyOffset = (t, p) => (p?.t != null && Math.abs(t - p.t) >= 0.5 ? round1(p.t - t) : 0);

// A prediction waiting for the user: 'todo', 'done' (a Defend linked to its station; an Enemy
// Appears with a verdict, or linked), or null for a timestamp with no prediction. Separate from
// a match's `reviewed`, which marks the whole match done.
function predictionReview(ts) {
  if ((isStationPhase(ts) || isSpawnTs(ts)) && (ts.predicted?.poi || ts.predicted?.by === 'claude')) return ts.link || notAttack(ts) ? 'done' : 'todo';
  if (isEnemyAppears(ts) && ts.predicted?.t != null) return ts.verdict || ts.link ? 'done' : 'todo';
  return null;
}

function renderEnemyFields(el, ts) {
  if (el.contains(document.activeElement) && document.activeElement.matches('input, textarea')) return;
  el.innerHTML = '';
  const d = vod.draft;
  const p = ts.predicted;
  const off = enemyOffset(d.t, p);

  const det = document.createElement('div');
  det.className = 'station-guess';
  if (p?.t != null) {
    const at = document.createElement('span');
    at.className = 'link-chip';
    at.innerHTML = '<span></span>';
    at.querySelector('span').textContent = fmtTime(p.t);
    at.title = 'Go to the detected moment';
    at.onclick = () => seekTo(p.t);
    det.appendChild(at);
    if (off) {
      const res = document.createElement('span');
      res.className = 'station-result wrong';
      res.textContent = `${Math.abs(off)} s ${off > 0 ? 'late' : 'early'}` + (round1(d.t) !== ts.t ? ' (save to keep)' : '');
      det.appendChild(res);
    } else if (ts.verdict === 'right') {
      det.insertAdjacentHTML('beforeend', '<span class="station-result right">✓ right</span>');
    } else if (ts.verdict === 'false') {
      det.insertAdjacentHTML('beforeend', '<span class="station-result wrong">✗ no enemy</span>');
    }
  } else det.textContent = 'Not from the detector.';
  const why = document.createElement('p');
  why.className = 'hint';
  why.textContent = ts.why || '';
  el.append(fieldBlock('Detected', det, why));

  if (p?.t != null) {
    // A wrong time (`moved`) is set by moving the timestamp (on save), not picked here.
    const verdict = segmented({ right: '✓ Right', false: '✗ No enemy' },
      off ? null : ts.verdict, (v) => {
        ts.verdict = v;
        if (v && off) d.t = p.t; // right / no enemy: back to the detected time
        renderDraft();
        scheduleSave();
      }, { right: 'The first enemy shows here (within half a second)', false: 'No enemy here: a false detection' });
    const now = document.createElement('button');
    now.type = 'button';
    now.textContent = 'Actual is now';
    now.title = 'Move this timestamp to the current video time: the real first sighting (then save)';
    now.disabled = state.readOnly;
    now.onclick = () => {
      d.t = vodTime();
      if (ts.verdict === 'right') ts.verdict = undefined;
      renderDraft();
    };
    const row = document.createElement('div');
    row.className = 'enemy-verdict';
    row.append(verdict, now);
    el.append(fieldBlock('Is it right?', row));
  }
  el.append(howFoundBlock(ts, ENEMY_CLUES, 'How I spotted it', 'What showed the enemy first?',
    'Add the current video time: a moment that shows the enemy'));
  const linked = d.link && resolveLink(d.link)?.child;
  if (linked && hasIconFields(linked)) {
    const icon = document.createElement('div');
    el.appendChild(icon);
    renderIconFields(icon, linked);
  }
}

// "How I found it" on a Defend or an Enemy Appears: `howFound: { clues, note, moments: [t] }`, the
// clue chips (`clueLabels`: { id: label }), a note and the moments that gave it away. Saved at once,
// like a Finish's result.
function howFoundBlock(ts, clueLabels, title, placeholder, markTitle) {
  const h = ts.howFound || {};
  const tidy = () => {
    const x = ts.howFound;
    if (!x) return;
    if (!x.clues?.length) delete x.clues;
    if (!x.note) delete x.note;
    if (!x.moments?.length) delete x.moments;
    if (!Object.keys(x).length) delete ts.howFound;
  };
  const save = (fn) => {
    fn((ts.howFound ??= {}));
    tidy();
    renderDraft();
    scheduleSave();
  };
  const clues = document.createElement('div');
  clues.className = 'clue-chips';
  for (const [id, label] of Object.entries(clueLabels)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.disabled = state.readOnly;
    b.classList.toggle('active', !!h.clues?.includes(id));
    b.onclick = () => save((x) => {
      const set = new Set(x.clues || []);
      if (set.has(id)) set.delete(id);
      else set.add(id);
      x.clues = Object.keys(clueLabels).filter((c) => set.has(c));
    });
    clues.appendChild(b);
  }
  const note = document.createElement('textarea');
  note.className = 'howfound-note';
  note.rows = 2;
  note.value = h.note || '';
  note.placeholder = placeholder;
  note.readOnly = state.readOnly;
  // A position already in another note of this VOD was most likely pasted twice.
  const dup = document.createElement('p');
  dup.className = 'hint dup-warn';
  const checkDup = () => {
    const other = samePositionAs(ts, note.value);
    dup.hidden = !other;
    if (other) dup.textContent = `⚠ Same position as ${fmtTime(other.ts.t)} (x ${other.x}, y ${other.y}): copied twice?`;
  };
  checkDup();
  note.oninput = () => {
    (ts.howFound ??= {}).note = note.value.trim() || undefined;
    scheduleSave();
    checkDup();
    render(); // the clue cones
  };
  // Not rebuilt on blur: that would swallow a click on the panel's buttons (e.g. Mark clue moment).
  note.onblur = tidy;
  // Esc leaves the note, so the next C on the map is a position again, not a typed "c".
  note.onkeydown = (e) => {
    if (e.key === 'Escape') note.blur();
  };
  // C on the map (copyCursorPos): the position on the clue moment's line ("07:19:43 ") or a new
  // one, ready for the facing.
  note.addPosition = (gp) => {
    const v = note.value, line = `player location x ${gp.x}, y ${gp.y} facing `;
    note.value = !v.trim() ? line : /[ \t]$/.test(v) ? v + line : v.trimEnd() + '\n' + line;
    note.oninput();
    note.focus();
    note.setSelectionRange(note.value.length, note.value.length);
  };
  const moments = document.createElement('div');
  moments.className = 'clue-moments';
  for (const t of h.moments || []) {
    const m = document.createElement('span');
    m.className = 'link-chip';
    m.innerHTML = '<span></span><button title="Remove">×</button>';
    m.querySelector('span').textContent = fmtTime(t);
    m.title = 'Go to this moment';
    m.onclick = () => seekTo(t);
    m.querySelector('button').hidden = state.readOnly;
    m.querySelector('button').onclick = (e) => {
      e.stopPropagation();
      save((x) => (x.moments = x.moments.filter((y) => y !== t)));
    };
    moments.appendChild(m);
  }
  if (!state.readOnly) {
    const mark = document.createElement('button');
    mark.type = 'button';
    mark.textContent = '＋ Mark clue moment';
    mark.title = markTitle;
    // The moment also goes into the note, on a new line (HH:mm:ss), ready to say what it shows.
    mark.onclick = () => {
      const t = round1(vodTime());
      const s = Math.floor(t);
      const stamp = [s / 3600, (s % 3600) / 60, s % 60].map((n) => String(Math.floor(n)).padStart(2, '0')).join(':');
      save((x) => {
        x.moments = [...new Set([...(x.moments || []), t])].sort((a, b) => a - b);
        x.note = (x.note ? x.note.trimEnd() + '\n' : '') + stamp + ' ';
      });
      const box = $('draft-fields').querySelector('textarea');
      box?.focus();
      box?.setSelectionRange(box.value.length, box.value.length);
    };
    moments.appendChild(mark);
  }
  return fieldBlock(title, clues, note, dup, moments);
}

// "x 1489, y 4010" positions in a note.
const positionsIn = (text) =>
  [...(text || '').matchAll(/\bx\s*(-?\d+(?:\.\d+)?)\s*,?\s*y\s*(-?\d+(?:\.\d+)?)/gi)].map((m) => [+m[1], +m[2]]);

// Another timestamp of this VOD whose note has one of `text`'s positions: { ts, x, y }, or null.
function samePositionAs(ts, text) {
  const mine = new Set(positionsIn(text).map(String));
  if (!mine.size) return null;
  for (const x of vodEntry(vod.file)?.timestamps || []) {
    if (x === ts) continue;
    const hit = positionsIn(x.howFound?.note).find((p) => mine.has(String(p)));
    if (hit) return { ts: x, x: hit[0], y: hit[1] };
  }
  return null;
}

async function goToLink(link) {
  if (!state.maps.some((m) => m.id === link.map)) return;
  if (state.page === 'drills') await setView('maps');
  if (link.map !== state.currentId) await selectMap(link.map);
  const r = resolveLink(link);
  if (!r || !state.img) return;
  if (!isVisible(r.poi)) setTypeVisible(r.poi.type, true);
  selectPoi(r.poi, true);
  if (r.child) selectChild(r.child);
}

// ------- match picker
// Every tagged match of the creators' VODs (a Start with a loadout, from the tag-vod
// skill), narrowed down by map, then class, specialization, weapon and up to three gadgets:
// to find a match played on the map with the kit you're learning, and open it in VOD Review.
// `reviewed` (the date) on a match's Start marks it done.

const PICK_STEPS = [
  { key: 'map', label: 'Map', of: (x) => x.map, name: (v) => mapName(v),
    img: (v) => 'picker/maps/' + encodeURIComponent(v.replace(/\.[^.]+$/, '')) + '.jpg' },
  { key: 'variant', label: 'Arena variant', of: (x) => x.m.variant, name: (v) => v, img: variantIcon },
  { key: 'class', label: 'Class', of: (x) => x.m.class, name: (v) => v, img: (v) => 'picker/classes/' + encodeURIComponent(v) + '.png' },
  { key: 'specialization', label: 'Specialization', of: (x) => x.m.specialization, name: (v) => v, img: (v) => loadoutIcon('specializations', v) },
  { key: 'weapon', label: 'Weapon', of: (x) => x.m.weapon, name: (v) => v, img: (v) => loadoutIcon('weapons', v) },
  // Up to `multi` gadgets (the pick is a list); a match is left if its loadout has all of them.
  { key: 'gadgets', label: 'Gadgets', multi: 3, of: (x) => (x.m.gadgets || []).filter(Boolean), name: (v) => v, img: (v) => loadoutIcon('gadgets', v) },
];
// Whether a match fits a step's pick.
const fitsPick = (s, x, v) => (s.multi ? v.every((g) => s.of(x).includes(g)) : s.of(x) === v);
// The thefinals.wiki icons (tools/loadout-icons, copied to public/picker/).
const loadoutIcon = (cat, name) => `picker/${cat}/${encodeURIComponent(name)}.png`;

const picker = { pick: {}, step: 'map', hideReviewed: false, pred: 'all', ...JSON.parse(localStorage.getItem('picker') || '{}') };
const savePicker = () => localStorage.setItem('picker', JSON.stringify(picker));
// The predictions filter (predictionReview): matches with some still to review, or with all reviewed;
// any prediction, or only the Defends' stations (x.st), the Spawns' (x.sp) or the Attacks' (x.at).
const PRED_FILTERS = {
  all: { label: 'All matches', ok: () => true },
  todo: { label: 'Predictions to review', ok: (x) => x.pred.todo > 0 },
  done: { label: 'Predictions reviewed', ok: (x) => x.pred.total > 0 && !x.pred.todo },
  st_todo: { label: 'Station predictions to review', ok: (x) => x.st.done < x.st.total },
  st_done: { label: 'Station predictions reviewed', ok: (x) => x.st.total > 0 && x.st.done === x.st.total },
  sp_todo: { label: 'Spawn predictions to review', ok: (x) => x.sp.done < x.sp.total },
  sp_done: { label: 'Spawn predictions reviewed', ok: (x) => x.sp.total > 0 && x.sp.done === x.sp.total },
  at_todo: { label: 'Attack predictions to review', ok: (x) => x.at.done < x.at.total },
  at_done: { label: 'Attack predictions reviewed', ok: (x) => x.at.total > 0 && x.at.done === x.at.total },
};

// [{ file, vod, start, finish, map, m, result, n: { tag: count }, pred: { todo, total }, st / sp / at: { done, total } }],
// newest VOD first.
function taggedMatches() {
  const out = [];
  for (const [file, v] of Object.entries(state.data.vods || {})) {
    if (!hasMatches(file) || (hosted() && !v.youtube)) continue; // the hosted site only plays YouTube
    const ts = [...(v.timestamps || [])].sort((a, b) => a.t - b.t);
    ts.forEach((start, i) => {
      if (!isStart(start.text) || !start.match?.class || !start.map) return;
      const next = ts.slice(i + 1).find((x) => isStart(x.text) || isFinish(x.text));
      const finish = next && isFinish(next.text) ? next : null;
      const n = {};
      const pred = { todo: 0, total: 0 };
      const st = { done: 0, total: 0 }; // the Defends' station predictions
      const sp = { done: 0, total: 0 }; // the Spawns' spawn predictions
      const at = { done: 0, total: 0 }; // the Attacks' station predictions
      for (const x of ts) {
        if ((!x.tag && !isSpawnTs(x)) || x.t < start.t || x.t > (finish?.t ?? Infinity)) continue;
        if (x.tag) n[x.tag] = (n[x.tag] || 0) + 1;
        const r = predictionReview(x);
        if (r) pred.total++;
        if (r === 'todo') pred.todo++;
        if (r && isDefend(x)) st.total++, (st.done += r === 'done');
        if (r && isSpawnTs(x)) sp.total++, (sp.done += r === 'done');
        if (r && isAttack(x)) at.total++, (at.done += r === 'done');
      }
      out.push({ file, vod: v, start, finish, map: start.map, m: start.match, result: finish?.result, n, pred, st, sp, at });
    });
  }
  return out.sort((a, b) => b.file.localeCompare(a.file) || a.start.t - b.start.t);
}

// The matches the picks before `upTo` (a step index; all of them by default) leave.
function pickedMatches(all, upTo = PICK_STEPS.length) {
  const pred = ((!state.readOnly && PRED_FILTERS[picker.pred]) || PRED_FILTERS.all).ok;
  return all.filter((x) => PICK_STEPS.slice(0, upTo).every((s) => !picker.pick[s.key] || fitsPick(s, x, picker.pick[s.key]))
    && (!picker.hideReviewed || !x.start.reviewed) && pred(x));
}

// An image, or its name in a box when there's no icon for it.
function pickImg(src, alt, cls) {
  const img = document.createElement('img');
  img.className = cls;
  img.alt = alt;
  img.title = alt;
  img.loading = 'lazy';
  img.src = src;
  img.onerror = () => {
    const span = document.createElement('span');
    span.className = cls + ' pk-noimg';
    span.textContent = alt;
    img.replaceWith(span);
  };
  return img;
}

// The Shorts scheduled or uploaded on YouTube (a youtube_id in shorts/youtube_uploads.csv), per
// map: { Defend, Attack }, for the Matches page's map cards. Fetched again (at most every few
// seconds) whenever the page draws, so a Short just scheduled shows up; not on the hosted site.
const matchShorts = { byMap: new Map(), sig: null, at: 0 };
async function loadMatchShorts() {
  if (hosted() || state.readOnly || Date.now() - matchShorts.at < 5000) return;
  matchShorts.at = Date.now();
  try {
    const r = await fetch('api/shorts').then((x) => x.json());
    const byMap = new Map();
    for (const s of r.shorts || []) {
      if (!s.youtube || !s.map || !s.side) continue;
      const c = byMap.get(s.map) || { Defend: 0, Attack: 0 };
      c[s.side]++;
      byMap.set(s.map, c);
    }
    const sig = JSON.stringify([...byMap]);
    if (sig === matchShorts.sig) return;
    Object.assign(matchShorts, { byMap, sig });
    renderMatches();
  } catch {} // no counts until the server answers
}

function renderMatches() {
  if ($('matches-view').hidden) return;
  loadMatchShorts();
  const all = taggedMatches();
  // A pick that no longer has any match (after an earlier pick changed) is dropped.
  PICK_STEPS.forEach((s, k) => {
    const v = picker.pick[s.key];
    if (v && (s.multi ? !Array.isArray(v) || !v.length : false)) delete picker.pick[s.key];
    else if (v && !pickedMatches(all, k).some((x) => fitsPick(s, x, v))) delete picker.pick[s.key];
  });
  const stepAt = Math.max(0, PICK_STEPS.findIndex((s) => s.key === picker.step));

  const steps = $('pk-steps');
  steps.innerHTML = '';
  PICK_STEPS.forEach((s, k) => {
    const b = document.createElement('button');
    b.className = 'pk-step' + (k === stepAt ? ' active' : '') + (picker.pick[s.key] ? ' picked' : '');
    const v = picker.pick[s.key];
    const vs = v ? (s.multi ? v : [v]) : [];
    for (const one of vs) b.appendChild(pickImg(s.img(one), s.name(one), 'pk-step-img'));
    const label = document.createElement('span');
    label.innerHTML = `<small>${k + 1}. ${s.label}</small>`;
    label.append(vs.length ? vs.map(s.name).join(' + ') : 'Any');
    b.appendChild(label);
    b.onclick = () => {
      picker.step = s.key;
      savePicker();
      renderMatches();
    };
    steps.appendChild(b);
  });
  // Every step back to "Any".
  const clear = document.createElement('button');
  clear.className = 'pk-clear';
  clear.textContent = '✕ Clear filters';
  clear.disabled = !Object.keys(picker.pick).length;
  clear.onclick = () => {
    picker.pick = {};
    picker.step = PICK_STEPS[0].key;
    savePicker();
    renderMatches();
  };
  steps.appendChild(clear);

  // The current step's choices, with how many matches each leaves (and how many of
  // those aren't reviewed yet). On the gadgets step a choice is added to the ones already
  // picked, so it's counted among the matches that have those.
  const step = PICK_STEPS[stepAt];
  const before = pickedMatches(all, stepAt);
  const chosen = step.multi ? picker.pick[step.key] || [] : null;
  const left = step.multi ? before.filter((x) => fitsPick(step, x, chosen)) : before;
  const sum = (list, k) => list.reduce((a, x) => ({ done: a.done + x[k].done, total: a.total + x[k].total }), { done: 0, total: 0 });
  const tally = (list) => ({ total: list.length, todo: list.filter((x) => !x.start.reviewed).length,
    st: sum(list, 'st'), sp: sum(list, 'sp'), at: sum(list, 'at') });
  const counts = new Map();
  for (const x of left) {
    for (const v of step.multi ? step.of(x).filter((g) => !chosen.includes(g)) : [step.of(x)]) {
      if (!v) continue;
      const c = counts.get(v) || { total: 0, todo: 0, st: { done: 0, total: 0 }, sp: { done: 0, total: 0 }, at: { done: 0, total: 0 } };
      c.total++;
      if (!x.start.reviewed) c.todo++;
      for (const k of ['st', 'sp', 'at']) (c[k].done += x[k].done), (c[k].total += x[k].total);
      counts.set(v, c);
    }
  }
  const cards = $('pk-cards');
  cards.innerHTML = '';
  cards.dataset.step = step.key;
  const card = (v, name, img, c) => {
    const b = document.createElement('button');
    const on = step.multi ? (v ? chosen.includes(v) : !chosen.length) : picker.pick[step.key] === v;
    b.className = 'pk-card' + (on ? ' active' : '') + (v ? '' : ' any');
    // All the gadgets picked: another one can only come in after one is taken out.
    b.disabled = !!step.multi && !!v && !on && chosen.length >= step.multi;
    if (img) b.appendChild(pickImg(img, name, 'pk-card-img'));
    const label = document.createElement('span');
    label.className = 'pk-card-name';
    label.textContent = name;
    const num = document.createElement('span');
    num.className = 'pk-card-num';
    num.textContent = c.todo === c.total ? c.total : `${c.todo} / ${c.total}`;
    num.title = c.todo === c.total ? `${c.total} matches` : `${c.todo} not reviewed of ${c.total}`;
    b.append(label, num);
    // Under the match count: the station predictions (blue), the spawn ones (green), the Attacks' (orange).
    let top = 34;
    for (const [k, cls, what] of [['st', '', 'Cashout Station'], ['sp', ' spawn', 'Spawn'], ['at', ' attack', 'Attack station']]) {
      if (!c[k]?.total || state.readOnly) continue;
      const sn = document.createElement('span');
      sn.className = 'pk-card-num pk-card-pred' + cls;
      sn.style.top = top + 'px';
      top += 26;
      sn.textContent = `${c[k].done} / ${c[k].total}`;
      sn.title = `${what} predictions: ${c[k].done} evaluated of ${c[k].total} made`;
      b.appendChild(sn);
    }
    // Top left on a map: its Shorts on YouTube, the Defends' and the Attacks'.
    const sh = step.key === 'map' && v && !state.readOnly && matchShorts.byMap.get(v);
    if (sh) {
      const box = document.createElement('span');
      box.className = 'pk-card-shorts';
      box.title = `Shorts scheduled or uploaded: ${sh.Defend} Defend, ${sh.Attack} Attack`;
      for (const [n, cls, what] of [[sh.Defend, 'defend', 'Defend'], [sh.Attack, 'attack', 'Attack']]) {
        const sn = document.createElement('span');
        sn.className = 'pk-card-short ' + cls + (n ? '' : ' none');
        sn.textContent = `${what[0]} ${n}`;
        box.appendChild(sn);
      }
      b.appendChild(box);
    }
    b.onclick = () => {
      if (step.multi) {
        // A gadget is added or taken out, and the step stays open for the next one.
        const next = !v ? [] : chosen.includes(v) ? chosen.filter((g) => g !== v) : [...chosen, v];
        if (next.length) picker.pick[step.key] = next;
        else delete picker.pick[step.key];
      } else {
        if (v) picker.pick[step.key] = v;
        else delete picker.pick[step.key];
        picker.step = PICK_STEPS[Math.min(stepAt + 1, PICK_STEPS.length - 1)].key;
      }
      savePicker();
      renderMatches();
    };
    return b;
  };
  cards.appendChild(card(null, 'Any ' + step.label.toLowerCase(), 'picker/the-finals.png', tally(before))); // THE FINALS emblem (thefinals.wiki)
  if (step.multi) for (const g of chosen) cards.appendChild(card(g, step.name(g), step.img(g), tally(left)));
  const order = step.key === 'class' ? Object.keys(LOADOUT_CLASSES) : [...counts.keys()].sort((a, b) => counts.get(b).total - counts.get(a).total);
  for (const v of order) if (counts.has(v)) cards.appendChild(card(v, step.name(v), step.img(v), counts.get(v)));

  // VOD by VOD (newest first), each in the order it was played: a tournament's rounds stay together.
  const list = pickedMatches(all);
  $('pk-count').textContent = `${list.length} match${list.length === 1 ? '' : 'es'}`;
  $('pk-hide-reviewed').checked = picker.hideReviewed;
  $('pk-pred').value = PRED_FILTERS[picker.pred] ? picker.pred : 'all';
  $('pk-pred').hidden = state.readOnly;
  const rows = $('pk-list');
  rows.innerHTML = '';
  for (const x of list) rows.appendChild(matchRow(x));
  if (!list.length) {
    const empty = document.createElement('div');
    empty.className = 'fx-empty';
    empty.textContent = all.length ? 'No match with these picks.' : 'No tagged matches yet: the tag-vod skill adds them.';
    rows.appendChild(empty);
  }
}

function matchRow(x) {
  const row = document.createElement('div');
  row.className = 'pk-match' + (x.start.reviewed ? ' reviewed' : '');
  row.title = 'Open in VOD Review at the Start';
  row.onclick = () => playTimestamp(x.file, x.start);

  row.appendChild(pickImg(PICK_STEPS[0].img(x.map), mapName(x.map), 'pk-map'));

  const main = document.createElement('div');
  main.className = 'pk-main';
  const head = document.createElement('div');
  head.className = 'pk-head';
  const round = x.m.round && x.m.round + (x.m.unsure?.includes('round') ? '?' : '');
  head.textContent = [mapName(x.map), x.m.variant, round].filter(Boolean).join(' · ');
  if (x.result) {
    const res = document.createElement('span');
    res.className = 'pk-result' + (x.result === 'Winner' ? ' win' : x.result === 'Qualified' ? ' ok' : '');
    res.textContent = x.result;
    head.appendChild(res);
  }
  // Its predictions (station / spawn / Enemy Appears) still to review; the hosted site doesn't show them.
  if (x.pred.total && !state.readOnly) {
    const p = document.createElement('span');
    p.className = 'review-badge ' + (x.pred.todo ? 'todo' : 'done');
    p.textContent = x.pred.todo ? `${x.pred.todo} / ${x.pred.total} to review` : '✓ predictions';
    p.title = x.pred.todo ? `${x.pred.todo} of ${x.pred.total} predictions (Defend stations, Spawns, Enemy Appears) to review`
      : `All ${x.pred.total} predictions reviewed`;
    head.appendChild(p);
  }
  const sub = document.createElement('div');
  sub.className = 'pk-sub';
  const creator = state.creators.find((c) => c.id === x.vod.creator);
  if (creator) sub.appendChild(pickImg('logos/' + encodeURIComponent(creator.id) + '.png', creator.name, 'pk-logo'));
  const date = /^\d{4}-\d{2}-\d{2}/.exec(x.file)?.[0];
  sub.append([creator?.name || x.vod.author, date, fmtTime(x.start.t, x.vod.duration), x.m.gameMode].filter(Boolean).join(' · '));
  main.append(head, sub);

  // The loadout as wiki icons; a best guess gets a "?".
  const kit = document.createElement('div');
  kit.className = 'pk-kit';
  const icon = (cat, name, key) => {
    if (!name) return;
    const wrap = document.createElement('span');
    wrap.className = 'pk-icon' + (x.m.unsure?.includes(key) ? ' unsure' : '');
    wrap.appendChild(pickImg(loadoutIcon(cat, name), name + (x.m.unsure?.includes(key) ? ' (best guess)' : ''), 'pk-icon-img'));
    kit.appendChild(wrap);
  };
  icon('specializations', x.m.specialization, 'specialization');
  icon('weapons', x.m.weapon, 'weapon');
  for (const g of x.m.gadgets || []) icon('gadgets', g, 'gadgets');

  const n = document.createElement('div');
  n.className = 'pk-counts';
  const stat = (label, v, title) => `<span title="${title}"><b>${v || 0}</b> ${label}</span>`;
  n.innerHTML = stat('Def', x.n.cashout_defend, 'Cashout Defends') + stat('Att', x.n.cashout_attack, 'Cashout Attacks')
    + stat('Wipes', x.n.team_wipe_enemy, 'Enemy teams wiped') + stat('Wiped', x.n.team_wipe_ours, 'Our team wiped');

  const done = document.createElement('button');
  done.className = 'pk-done' + (x.start.reviewed ? ' active' : '');
  done.textContent = x.start.reviewed ? '✓ Reviewed' : 'Mark reviewed';
  done.title = x.start.reviewed ? `Reviewed ${x.start.reviewed}: click to undo` : 'I already reviewed this match';
  done.disabled = state.readOnly;
  done.onclick = (e) => {
    e.stopPropagation();
    setReviewed(x.start, !x.start.reviewed);
    renderMatches();
  };

  row.append(main, kit, n, done);
  return row;
}

function setReviewed(start, on) {
  if (on) start.reviewed = new Date().toLocaleDateString('sv'); // YYYY-MM-DD
  else delete start.reviewed;
  scheduleSave();
}

// ------- views / loading
// Drills: the drill list instead of the map. Maps: the map. VOD Review: the map
// with the VOD panel next to it (same sidebar as Maps).

// ------- shorts
// Every timestamp marked ★ interesting (`interesting`: when it was marked; `true` from
// before that sorts last), the latest marked first. `shortCreated` (the date) marks
// the ones a Short was made from.

// The Shorts tab (this device): which list shows on the left ('ideas', 'created' or
// 'interesting'), the idea being worked on, the right side's tab, the notes filter; and from the
// server, the Short folders (`idea`: which idea each spec is built from) and the YouTube VODs'
// downloaded sections.
const shortsUi = {
  hideCreated: localStorage.getItem('shortsHideCreated') === '1',
  tab: ['ideas', 'created', 'interesting'].includes(localStorage.getItem('shortIdeasTab')) ? localStorage.getItem('shortIdeasTab') : 'ideas',
  selected: localStorage.getItem('shortSelected') || null,
  side: ['items', 'script', 'notes', 'info'].includes(localStorage.getItem('shortSide')) ? localStorage.getItem('shortSide') : 'items',
  noteFilter: 'todo',
  folders: [], sections: [], music: [], loaded: false, poll: 0, sig: '',
};

function interestingTimestamps() {
  const out = [];
  for (const [file, v] of Object.entries(state.data.vods || {})) {
    const ts = [...(v.timestamps || [])].sort((a, b) => a.t - b.t);
    ts.forEach((x, i) => {
      if (!x.interesting) return;
      // The map: the linked icon's, a tagged event's, its match's Start, else the VOD's.
      const start = ts.slice(0, i + 1).reverse().find((y) => isStart(y.text));
      const map = x.link?.map || x.map || start?.map || v.map;
      out.push({ file, vod: v, ts: x, map, start });
    });
  }
  const when = (x) => (typeof x.ts.interesting === 'string' ? x.ts.interesting : '');
  return out.sort((a, b) => when(b).localeCompare(when(a)) || b.file.localeCompare(a.file) || a.ts.t - b.ts.t);
}

// What the timestamp is linked to: { src, kind, detail, status }. Usually a Drill or a
// New Drill; a primary icon, an Enemy, a tagged event or nothing are shown as they are.
function shortIcon(ts) {
  if (ts.link) {
    const r = resolveLink(ts.link);
    if (!r) return { kind: 'Deleted icon' };
    const c = r.child;
    if (!c) {
      const type = state.poiTypes.find((t) => t.id === r.poi.type);
      return { src: type?.src, kind: type?.label || r.poi.type, detail: r.poi.label || poiName(r.poi, ts.link.map) };
    }
    const src = secondaryType(c.type)?.src;
    if (c.type === 'drill') {
      const d = drillById(c.drillId);
      return { src, kind: d ? drillLabel(d) : 'Drill (not chosen)', detail: c.text, status: DRILL_STATUSES[c.status] };
    }
    if (c.type === 'new_drill') return { src, kind: 'New Drill', detail: c.text };
    if (c.type === 'enemy') return { src, kind: 'Enemy' + (c.situation ? ` (${ENEMY_SITUATIONS[c.situation]})` : ''), detail: c.engagement };
    return { src, kind: secondaryType(c.type)?.label || c.type, detail: c.text };
  }
  if (ts.tag) return { kind: TAGS[ts.tag] || ts.tag, detail: 'icon not set' };
  const pending = ts.pending && state.poiTypes.find((t) => t.id === ts.pending);
  if (pending) return { src: pending.src, kind: pending.label, detail: 'location not set' };
  return { kind: 'No icon' };
}

const VOD_SOURCES = { youtube: 'YouTube', twitch: 'Twitch', recording: 'My recording' };

function renderShorts() {
  if ($('shorts-view').hidden) return;
  renderShortsList();
  renderShortMain();
  shortsPoll();
}

function shortRow(x) {
  const { ts, vod: v } = x;
  const row = document.createElement('div');
  row.className = 'pk-match sh-row' + (ts.shortCreated ? ' reviewed' : '');
  row.title = 'Open in VOD Review at this timestamp';
  row.onclick = () => playTimestamp(x.file, ts);

  if (x.map) row.appendChild(pickImg(PICK_STEPS[0].img(x.map), mapName(x.map), 'pk-map'));
  else row.appendChild(Object.assign(document.createElement('span'), { className: 'pk-map pk-noimg', textContent: 'No map' }));

  const main = document.createElement('div');
  main.className = 'pk-main';
  const head = document.createElement('div');
  head.className = 'pk-head';
  const icon = shortIcon(ts);
  if (icon.src) head.appendChild(Object.assign(document.createElement('img'), { className: 'sh-icon', src: icon.src, alt: '' }));
  head.append(icon.kind);
  if (icon.status) {
    const st = document.createElement('span');
    st.className = 'pk-result' + (icon.status === 'Success' ? ' ok' : '');
    st.textContent = icon.status;
    head.appendChild(st);
  }
  main.appendChild(head);
  // The timestamp's description, and the icon's own note when it says something else.
  const said = [ts.text, icon.detail].map((s) => s?.trim()).filter(Boolean);
  const desc = document.createElement('div');
  desc.className = 'sh-desc';
  desc.textContent = [...new Set(said)].filter((s) => s !== icon.kind).join(' — ');
  if (desc.textContent) main.appendChild(desc);
  const sub = document.createElement('div');
  sub.className = 'pk-sub';
  const creator = state.creators.find((c) => c.id === v.creator);
  if (creator) sub.appendChild(pickImg('logos/' + encodeURIComponent(creator.id) + '.png', creator.name, 'pk-logo'));
  const date = /^\d{4}-\d{2}-\d{2}/.exec(x.file)?.[0];
  const round = x.start?.match?.round;
  sub.append([x.map && mapName(x.map), creator?.name || v.author || 'My VOD', VOD_SOURCES[v.source] || 'Local', date,
    fmtTime(ts.t, v.duration), round].filter(Boolean).join(' · '));
  main.appendChild(sub);

  const done = document.createElement('button');
  done.className = 'pk-done' + (ts.shortCreated ? ' active' : '');
  done.textContent = ts.shortCreated ? '✓ Created' : 'Mark created';
  done.title = ts.shortCreated ? `Short created ${ts.shortCreated}: click to undo` : 'I made a Short from this one';
  done.disabled = state.readOnly;
  done.onclick = (e) => {
    e.stopPropagation();
    if (ts.shortCreated) delete ts.shortCreated;
    else ts.shortCreated = new Date().toLocaleDateString('sv'); // YYYY-MM-DD
    scheduleSave();
    renderShorts();
  };

  row.append(main, done);
  return row;
}

// ------- questions
// Claude's questions for you (data/questions.json), laid out like Stations: the open question's
// map on the left with the spots it's about, the player and the form on the right, and the
// questions under the player. Click a moment to play it, Check a prediction it's about to review
// it in the form, write what you know as the answer, and mark it answered. Claude reads the
// answers back and marks each one complete once it's resolved (or opens it again with a
// follow-up). A question: { id, title, body, map? (a map id), points?: [{ x, y, label }] (grid
// coords on its map), timestamps: [{ id, vod, t, label }], predictions?: [{ vod, t }], answer,
// status: 'open' | 'answered' | 'complete', resolution? }. Without `map`, it's its moments' map;
// without `points`, the "(x, y)" coordinates in its text.

const Q_TABS = { open: 'Open', answered: 'Answered', complete: 'Complete' };
const QUESTION_COLOR = '#ff8a3d';
const questionsUi = {
  tab: localStorage.getItem('questionsTab') || 'open',
  open: localStorage.getItem('openQuestion') || null, // the expanded question (one at a time: its map is on the left)
  playing: null, // the moment last played
  items: new Map(), // id -> { sig, el }: an unchanged question keeps its element (and the answer being typed)
};
const qStatus = (q) => (Q_TABS[q.status] ? q.status : 'open');
const openQuestion = () => (state.page === 'questions' && (state.questions.questions || []).find((q) => q.id === questionsUi.open)) || null;

function renderQuestions() {
  if ($('question-col').hidden) return;
  const all = state.questions.questions || [];
  if (!Q_TABS[questionsUi.tab]) questionsUi.tab = 'open';
  const tabs = $('q-tabs');
  tabs.innerHTML = '';
  for (const [key, label] of Object.entries(Q_TABS)) {
    const b = document.createElement('button');
    b.classList.toggle('active', key === questionsUi.tab);
    b.innerHTML = '<span></span> <span class="pill"></span>';
    b.firstChild.textContent = label;
    b.lastChild.textContent = all.filter((q) => qStatus(q) === key).length;
    b.onclick = () => {
      questionsUi.tab = key;
      localStorage.setItem('questionsTab', key);
      renderQuestions();
    };
    tabs.appendChild(b);
  }
  // Newest first: questions.json is in the order they were asked.
  const list = all.filter((q) => qStatus(q) === questionsUi.tab).reverse();
  const rows = $('q-list');
  const keep = new Map();
  rows.replaceChildren(...list.map((q) => {
    const sig = questionSig(q);
    const had = questionsUi.items.get(q.id);
    const el = had?.sig === sig ? had.el : questionItem(q);
    keep.set(q.id, { sig, el });
    return el;
  }));
  questionsUi.items = keep;
  if (!list.length) {
    const empty = document.createElement('p');
    empty.className = 'hint';
    empty.textContent = { open: 'No open questions.', answered: 'Nothing answered and waiting for Claude.', complete: 'None completed yet.' }[questionsUi.tab];
    rows.appendChild(empty);
  }
}

// What an item shows: the question, whether it's open, and (open) its moments' and predictions' state.
function questionSig(q) {
  const open = questionsUi.open === q.id;
  if (!open) return JSON.stringify(q);
  const preds = questionPredictions(q).map((x) => [x.ts.link, predictionReview(x.ts), vod.draft?.editing === x.ts]);
  return JSON.stringify([q, preds, questionsUi.playing, state.currentId]);
}

// The match a moment is in: the VOD's last Start at or before it.
function questionMatch(file, t) {
  let start = null;
  for (const x of vodEntry(file)?.timestamps || []) if (isStart(x.text) && x.t <= t && (!start || x.t > start.t)) start = x;
  return start;
}

const questionCreator = (v) => state.creators.find((c) => c.id === v?.creator);

// The question's map: its `map`, else the one most of its moments are on.
function questionMap(q) {
  if (state.maps.some((m) => m.id === q.map)) return q.map;
  const n = new Map();
  for (const m of q.timestamps || []) {
    const id = questionMatch(m.vod, m.t)?.map;
    if (id) n.set(id, (n.get(id) || 0) + 1);
  }
  return [...n].sort((a, b) => b[1] - a[1])[0]?.[0] || null;
}

// The spots it's about (grid x, y): its `points`, else the "(x, y)" / "(around x, y)" in its text.
function questionPoints(q) {
  if (Array.isArray(q.points)) return q.points.filter((p) => Number.isFinite(p?.x) && Number.isFinite(p?.y));
  const out = [];
  for (const m of (q.body || '').matchAll(/\((?:around |~)?(\d+(?:\.\d+)?), ?(\d+(?:\.\d+)?)\)/g)) {
    out.push({ x: Number(m[1]), y: Number(m[2]), label: '' });
  }
  return out;
}

// The Defend / Spawn predictions it's about: its `predictions`, and those its moments fall in
// (a Defend from a minute before it starts to its end; a Spawn within 30 s, when the question or
// the moment is about a spawn), in time order.
function questionPredictions(q) {
  const out = [];
  const add = (file, ts) => out.some((x) => x.ts === ts) || out.push({ file, ts });
  const preds = (file) => (vodEntry(file)?.timestamps || []).filter((x) => (isStationPhase(x) || isSpawnTs(x)) && predictionReview(x));
  for (const p of q.predictions || []) {
    const ts = preds(p.vod).find((x) => Math.abs(x.t - p.t) < 1);
    if (ts) add(p.vod, ts);
  }
  const spawns = /spawn/i.test(q.title + ' ' + q.body);
  for (const m of q.timestamps || []) {
    const start = questionMatch(m.vod, m.t);
    let best = null, bestD = Infinity;
    for (const x of preds(m.vod)) {
      if (questionMatch(m.vod, x.t) !== start || (isSpawnTs(x) && !spawns && !/spawn/i.test(m.label || ''))) continue;
      // An Attack as a Defend, but a Defend around the same moment wins (they can overlap).
      const d = isStationPhase(x) ? Math.max(x.t - 60 - m.t, m.t - (x.end ?? x.t + 60), 0) + (isAttack(x) ? 0.5 : 0)
        : Math.abs(m.t - x.t) > 30 ? Infinity : 0;
      const tie = d === bestD && Math.abs(x.t - m.t) < Math.abs(best.t - m.t);
      if (d < bestD || (d !== Infinity && tie)) [best, bestD] = [x, d];
    }
    if (best) add(m.vod, best);
  }
  return out.sort((a, b) => a.file.localeCompare(b.file) || a.ts.t - b.ts.t);
}

// Show the question on the map: its map, zoomed to its spots and its predictions' icons and spots.
async function showQuestionOnMap(q) {
  const id = questionMap(q);
  if (!id) return;
  if (id !== state.currentId) await selectMap(id);
  if (state.currentId !== id || !state.img) return;
  const spots = questionPoints(q).filter((p) => !p.map || p.map === id);
  const icon = (map, poi) => map === id && poi && resolveLink({ map, poi })?.poi.gridPos;
  for (const { ts } of questionPredictions(q)) {
    const p = ts.predicted;
    spots.push(...[icon(p?.map, p?.poi), p?.map === id && p.at, ts.link && !ts.link.child && icon(ts.link.map, ts.link.poi)].filter(Boolean));
  }
  zoomToGrid(spots);
}

// Zoom the map to grid spots (the whole map at most, an eighth of it or 250 units across at least), or fit it.
function zoomToGrid(points) {
  if (!points.length) return fitView();
  const w = canvas.clientWidth, h = canvas.clientHeight - 30;
  if (!w) return (state.needsFit = true);
  const g = geometry();
  const xs = points.map((p) => p.x), ys = points.map((p) => p.y);
  const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 250, Math.max(g.gridW, g.gridH) / 8);
  const c = gridToFrame(g, (Math.max(...xs) + Math.min(...xs)) / 2, (Math.max(...ys) + Math.min(...ys)) / 2);
  const fit = Math.min((w - 80) / g.gridW, (h - 80) / g.gridH);
  const zoom = Math.max(fit, Math.min((Math.min(w, h) - 120) / span, 20));
  state.view = { zoom, panX: w / 2 - c.x * zoom, panY: h / 2 - c.y * zoom };
  updateStatus();
  render();
}

// The open question's spots on its map: an orange target with its label and coordinates; and its
// predictions, as the ring (and ✕) Check shows, labelled with their time.
function drawQuestionPoints(g) {
  const q = openQuestion();
  if (!q || questionMap(q) !== state.currentId) return;
  const r = settings().iconSize / 2;
  for (const { file, ts } of questionPredictions(q)) {
    const p = ts.predicted;
    if (vod.draft?.editing === ts || p?.map !== state.currentId) continue; // the open one: shownPrediction
    const color = isSpawnTs(ts) ? SPAWN_PREDICTED_COLOR : PREDICTED_COLOR;
    const when = fmtTime(ts.t, vodEntry(file)?.duration);
    const poi = p.poi && resolveLink({ map: p.map, poi: p.poi })?.poi;
    if (poi && isVisible(poi)) drawPredictedRing(poiScreenPos(g, poi), r, 'predicted ' + when, 1.6, color);
    if (p.at) drawEstimatedSpot(g, p.at, color);
  }
  questionPoints(q).forEach((p, i) => {
    if (p.map && p.map !== state.currentId) return;
    const f = gridToFrame(g, p.x, p.y);
    const s = frameToScreen(f.x, f.y);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = QUESTION_COLOR;
    ctx.fillStyle = 'rgba(255, 138, 61, .18)';
    ctx.beginPath();
    ctx.arc(s.x, s.y, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s.x - 24, s.y); ctx.lineTo(s.x - 8, s.y);
    ctx.moveTo(s.x + 8, s.y); ctx.lineTo(s.x + 24, s.y);
    ctx.moveTo(s.x, s.y - 24); ctx.lineTo(s.x, s.y - 8);
    ctx.moveTo(s.x, s.y + 8); ctx.lineTo(s.x, s.y + 24);
    ctx.stroke();
    const name = p.label || `Spot ${i + 1}`;
    drawLabel(`${name} (${Math.round(p.x)}, ${Math.round(p.y)})`, s.x, s.y - 26 - 17, QUESTION_COLOR); // above: a prediction's ✕ is labelled below
  });
}

function toggleQuestion(q) {
  questionsUi.open = questionsUi.open === q.id ? null : q.id;
  localStorage.setItem('openQuestion', questionsUi.open || '');
  renderQuestions();
  render();
  if (!questionsUi.open) return;
  questionsUi.items.get(q.id)?.el.scrollIntoView({ block: 'start' });
  showQuestionOnMap(q);
}

function questionItem(q) {
  const status = qStatus(q);
  const open = questionsUi.open === q.id;
  const item = document.createElement('div');
  item.className = `q-item status-${status}` + (open ? ' open' : '');

  const head = document.createElement('div');
  head.className = 'q-head';
  head.title = open ? 'Collapse' : 'Expand: show it on the map';
  head.onclick = () => toggleQuestion(q);
  const caret = Object.assign(document.createElement('span'), { className: 'q-caret', textContent: open ? '▾' : '▸' });
  const main = document.createElement('div');
  main.className = 'q-main';
  main.appendChild(Object.assign(document.createElement('div'), { className: 'q-title', textContent: q.title || 'Question' }));
  // Where it's about: the creators and the map of its moments.
  const moments = q.timestamps || [];
  const sub = document.createElement('div');
  sub.className = 'q-sub';
  const creators = [...new Set(moments.map((m) => questionCreator(vodEntry(m.vod))).filter(Boolean))];
  for (const c of creators) sub.appendChild(pickImg('logos/' + encodeURIComponent(c.id) + '.png', c.name, 'st-logo'));
  const map = questionMap(q);
  const preds = questionPredictions(q);
  const todo = preds.filter((x) => predictionReview(x.ts) === 'todo').length;
  sub.append([map && mapName(map), moments.length && plural(moments.length, 'moment'), todo && `${todo} to check`].filter(Boolean).join(' · '));
  main.appendChild(sub);

  const done = document.createElement('button');
  done.className = 'q-done' + (status !== 'open' ? ' active' : '');
  done.textContent = { open: 'Mark answered', answered: '✓ Answered', complete: '✓ Complete' }[status];
  done.title = { open: "I've told you what I know", answered: 'Waiting for Claude: click to take it back', complete: q.resolution ? 'Claude: ' + q.resolution : 'Claude marked it complete' }[status];
  done.disabled = status === 'complete' || state.readOnly;
  done.onclick = (e) => {
    e.stopPropagation();
    if (status === 'open') {
      q.status = 'answered';
      q.answeredAt = new Date().toLocaleDateString('sv');
    } else {
      q.status = 'open';
      delete q.answeredAt;
    }
    scheduleQuestionSave();
    renderQuestions();
  };
  head.append(caret, main, done);
  item.appendChild(head);
  if (!open) return item;

  const body = document.createElement('div');
  body.className = 'q-body';
  if (q.body) body.appendChild(Object.assign(document.createElement('p'), { className: 'q-text', textContent: q.body }));
  if (q.resolution) body.appendChild(Object.assign(document.createElement('p'), { className: 'q-resolution', textContent: 'Claude: ' + q.resolution }));

  // The spots on the map: click one to centre it.
  const points = questionPoints(q);
  if (points.length) {
    body.appendChild(Object.assign(document.createElement('h3'), { textContent: 'On the map' }));
    const ul = document.createElement('ul');
    ul.className = 'dist-list ts-list';
    points.forEach((p, i) => {
      const li = document.createElement('li');
      li.title = 'Show it on the map';
      li.innerHTML = '<span class="q-dot"></span><span class="name"></span><span class="val mono"></span>';
      li.querySelector('.name').textContent = p.label || `Spot ${i + 1}`;
      li.querySelector('.val').textContent = `${Math.round(p.x)}, ${Math.round(p.y)}`;
      li.onclick = async () => {
        if (map && map !== state.currentId) await selectMap(map);
        if (state.img) zoomToGrid([p]);
        showMapTab();
      };
      ul.appendChild(li);
    });
    body.appendChild(ul);
  }

  // The moments to look at, played in the player above.
  if (moments.length) {
    body.appendChild(Object.assign(document.createElement('h3'), { textContent: 'Look at' }));
    const ul = document.createElement('ul');
    ul.className = 'dist-list ts-list';
    for (const m of moments) ul.appendChild(questionMoment(m));
    body.appendChild(ul);
  }

  // The predictions it's about: Check opens one in the form on the left, as in Stations.
  if (preds.length) {
    body.appendChild(Object.assign(document.createElement('h3'), { textContent: 'Predictions to check' }));
    const ul = document.createElement('ul');
    ul.className = 'dist-list ts-list';
    for (const x of preds) ul.appendChild(questionPredRow(x));
    body.appendChild(ul);
  }

  const field = document.createElement('label');
  field.className = 'field q-answer';
  field.innerHTML = '<span>Your answer</span><textarea rows="4" placeholder="Everything you know about it: what you see, where it is, what to change"></textarea>';
  const ta = field.querySelector('textarea');
  ta.value = q.answer || '';
  ta.readOnly = state.readOnly;
  ta.oninput = () => {
    q.answer = ta.value;
    questionsUi.items.get(q.id).sig = questionSig(q); // typing doesn't rebuild the item
    scheduleQuestionSave();
  };
  body.appendChild(field);
  item.appendChild(body);
  return item;
}

function questionMoment(m) {
  const v = vodEntry(m.vod);
  const start = questionMatch(m.vod, m.t);
  const li = document.createElement('li');
  li.classList.toggle('current', questionsUi.playing === m.id);
  li.title = v ? 'Play it' : 'VOD not found: ' + m.vod;
  li.innerHTML = '<span class="ts"></span><span class="name"></span>';
  li.querySelector('.ts').textContent = v ? fmtTime(m.t, v.duration) : '?';
  li.querySelector('.name').textContent = m.label || '';
  const creator = questionCreator(v);
  if (creator) li.insertBefore(pickImg('logos/' + encodeURIComponent(creator.id) + '.png', creator.name, 'st-logo'), li.querySelector('.name'));
  const line = document.createElement('div');
  line.className = 'match-line';
  line.textContent = v ? [creator?.name || v.author, start && mapName(start.map), start?.match?.variant, start?.match?.round].filter(Boolean).join(' · ') : 'VOD not found: ' + m.vod;
  li.appendChild(line);
  if (v) li.onclick = () => playQuestionMoment(m);
  return li;
}

// Play a moment in the player, staying in Questions (and on the question's map).
async function playQuestionMoment(m) {
  if (!(await loadVodHere(m.vod))) return;
  questionsUi.playing = m.id;
  const map = questionMatch(m.vod, m.t)?.map;
  if (map && map !== state.currentId && state.maps.some((x) => x.id === map)) selectMap(map); // a question about two maps
  seekTo(m.t);
  vod.clipEnd = null;
  ytEmbed.holdPause = false; // play, even if the embed hadn't started
  vodPlay();
  renderQuestions();
}

function questionPredRow({ file, ts }) {
  const v = vodEntry(file);
  const spawn = isSpawnTs(ts);
  const todo = predictionReview(ts) === 'todo';
  const open = vod.draft?.editing === ts;
  const li = document.createElement('li');
  li.classList.toggle('selected', open);
  li.classList.toggle('review-todo', todo);
  li.classList.toggle('spawn-pred', spawn);
  li.title = 'Play it';
  li.onclick = async () => {
    if (await playRange(file, ts.t, endOf(ts))) renderQuestions();
  };
  li.innerHTML = '<span class="ts"></span><span class="name"></span>';
  li.querySelector('.ts').textContent = fmtTime(ts.t, v.duration) + (ts.end != null ? '–' + fmtTime(ts.end, v.duration) : '');
  // Where Claude put it, and where you linked it.
  const p = ts.predicted;
  const at = (map, poi) => {
    const r = poi && resolveLink({ map, poi });
    return r ? poiName(r.poi, map) : null;
  };
  const guess = p ? at(p.map, p.poi) || (p.at ? `a new one near (${Math.round(p.at.x)}, ${Math.round(p.at.y)})` : 'none of the icons') : '?';
  const linked = ts.link && !ts.link.child ? at(ts.link.map, ts.link.poi) : null;
  li.querySelector('.name').textContent = `${phaseName(ts)}: ${guess}` + (linked && linked !== guess ? ` → ${linked}` : '');
  const b = document.createElement('span');
  b.className = 'review-badge ' + (todo ? 'todo' : 'done') + (spawn ? ' spawn' : '');
  b.textContent = todo ? 'Predicted' : 'Checked';
  b.title = todo ? "Claude's prediction: not checked by you yet" : `You linked it to ${linked || 'an icon'}`;
  li.insertBefore(b, li.querySelector('.name'));
  if (!state.readOnly) {
    const check = document.createElement('button');
    check.className = 'st-check' + (open ? ' active' : todo ? ' todo' : '');
    check.textContent = open ? 'Close' : 'Check';
    check.title = open ? 'Close its form' : `Open it in the form on the left, as in Stations: check (or correct) its ${spawn ? 'spawn' : 'station'}`;
    check.onclick = async (e) => {
      e.stopPropagation();
      if (open) closeStationCheck();
      else if (await loadVodHere(file)) {
        closeCapture();
        editTimestamp(ts);
      }
      renderQuestions();
    };
    li.appendChild(check);
  }
  const start = questionMatch(file, ts.t);
  const line = document.createElement('div');
  line.className = 'match-line';
  line.textContent = [questionCreator(v)?.name || v.author, start?.match?.variant, start?.match?.round].filter(Boolean).join(' · ');
  if (line.textContent) li.appendChild(line);
  return li;
}

// ------- stations
// Every Cashout Defend at a station, from all the VODs: click a station on the map to see how
// each creator defended it, and play their Defends in the VOD player. A Defend is at the station
// you linked it to (Correct), or else the one Claude predicted (Predicted). "Check" opens the
// Defend in VOD review's form, on the left (saving its station there is the review station.py reads).

// playing: the Defend last played from the list. shown: the station listed. noStation: listing
// the Defends predicted at no station icon.
const stationsUi = { playing: null, shown: null, noStation: false };

// The station a Defend is at: its link, else Claude's prediction (`predicted: true`), else null.
function defendStation(x) {
  if (x.link) return x.link.child ? null : { map: x.link.map, poi: x.link.poi, predicted: false };
  const p = x.predicted;
  return p?.map && (p.poi || p.by === 'claude') ? { map: p.map, poi: p.poi || null, predicted: true } : null;
}

// How many Defends each station on the map has: Map(poi id, or null for "no station icon" → { n, todo }).
function defendCounts(mapId) {
  const n = new Map();
  for (const v of Object.values(state.data.vods || {})) {
    if (hosted() && !v.youtube) continue; // the hosted site only plays YouTube
    for (const x of v.timestamps || []) {
      const at = isDefend(x) && defendStation(x);
      if (!at || at.map !== mapId) continue;
      const c = n.get(at.poi) || { n: 0, todo: 0 };
      c.n++;
      c.todo += at.predicted;
      n.set(at.poi, c);
    }
  }
  return n;
}

// The station's Defends (poiId null: those predicted at no station icon) with their match's
// Start and Finish: [{ file, vod, ts, start, finish, predicted }], newest VOD first.
function stationDefends(mapId, poiId) {
  const out = [];
  for (const [file, v] of Object.entries(state.data.vods || {})) {
    if (hosted() && !v.youtube) continue;
    const ts = [...(v.timestamps || [])].sort((a, b) => a.t - b.t);
    ts.forEach((x, i) => {
      const at = isDefend(x) && defendStation(x);
      const here = at && at.map === mapId && at.poi === poiId;
      if (!here) return;
      const start = ts.slice(0, i + 1).reverse().find((y) => isStart(y.text)) || null;
      const next = ts.slice(i + 1).find((y) => isStart(y.text) || isFinish(y.text));
      out.push({ file, vod: v, ts: x, start, finish: next && isFinish(next.text) ? next : null, predicted: at.predicted });
    });
  }
  return out.sort((a, b) => b.file.localeCompare(a.file) || a.ts.t - b.ts.t);
}

const stationTitle = (p) => poiName(p) + (stationVariant(p) ? ` · ${stationVariant(p).label}` : '');

// The button under the compass: how many of the map's Defends are predicted at no station icon.
function renderNoStation(counts) {
  const b = $('no-station');
  const c = state.page === 'stations' && counts.get(null);
  b.hidden = !c;
  if (!c) return;
  b.querySelector('img').src = state.poiTypes.find((t) => t.id === 'cashout_station')?.src || '';
  b.querySelector('.count').textContent = c.n;
  b.title = `${plural(c.n, 'Cashout Defend')} predicted at no station icon (a new station?): click to list them`;
  b.classList.toggle('active', stationsUi.noStation);
}

function renderStationClips() {
  renderNoStation(state.page === 'stations' ? defendCounts(state.currentId) : new Map());
  if (state.page !== 'stations') return;
  const list = $('st-list');
  list.innerHTML = '';
  const p = state.selectedPoi?.type === 'cashout_station' ? state.selectedPoi : null;
  if (p) stationsUi.noStation = false;
  renderStationShorts(p);
  if (!p && !stationsUi.noStation) {
    // No station picked: the map's stations that have Defends, the most first.
    const counts = defendCounts(state.currentId);
    const stations = mapData().pois.filter((q) => q.type === 'cashout_station' && counts.has(q.id))
      .sort((a, b) => counts.get(b.id).n - counts.get(a.id).n || poiName(a).localeCompare(poiName(b)));
    $('st-head').hidden = false;
    $('st-hint').hidden = false;
    $('st-title').textContent = 'Stations with Cashout Defends';
    $('st-count').textContent = stations.length;
    $('st-hint').textContent = stations.length || counts.has(null) ? 'Click a station on the map (or here) to see its Defends.'
      : 'No Cashout Defend is linked to (or predicted at) a station on this map yet.';
    const src = state.poiTypes.find((t) => t.id === 'cashout_station')?.src || '';
    const overviewRow = (name, c, onClick) => {
      const li = document.createElement('li');
      li.innerHTML = '<img alt="" class="st-icon" /><span class="name"></span><span class="val"></span>';
      li.querySelector('img').src = src;
      li.querySelector('.name').textContent = name;
      li.querySelector('.val').textContent = c.n;
      if (c.todo && !state.readOnly) {
        const b = document.createElement('span');
        b.className = 'review-badge todo';
        b.textContent = `${c.todo} predicted`;
        b.title = `${c.todo} of its ${c.n} Defends are Claude's predictions, not checked yet`;
        li.insertBefore(b, li.querySelector('.val'));
      }
      li.title = 'Show its Defends';
      li.onclick = onClick;
      list.appendChild(li);
    };
    for (const q of stations) overviewRow(stationTitle(q), counts.get(q.id), () => selectPoi(q, true));
    if (counts.has(null)) {
      overviewRow('Predicted at no station icon', counts.get(null), () => {
        stationsUi.noStation = true;
        renderStationClips();
      });
    }
    return;
  }
  // iPhone upright: a newly picked station brings up its list.
  if (p && p !== stationsUi.shown && vodTabs()) setVodTab('ts');
  stationsUi.shown = p;
  const defends = stationDefends(state.currentId, p ? p.id : null);
  // A picked station needs no heading (it's lit on the map): the room goes to its Defends.
  $('st-head').hidden = !!p;
  $('st-title').textContent = 'Defends predicted at no station icon';
  $('st-count').textContent = defends.length;
  $('st-hint').textContent = defends.length ? ''
    : p ? 'No Cashout Defend is linked to (or predicted at) this station yet.' : 'None left.';
  $('st-hint').hidden = !!defends.length;
  if (!p) {
    const back = document.createElement('li');
    back.innerHTML = '<span class="name">‹ All stations</span>';
    back.onclick = () => {
      stationsUi.noStation = false;
      renderStationClips();
    };
    list.appendChild(back);
  }
  for (const x of defends) list.appendChild(stationClipRow(x));
}

function stationClipRow(x) {
  const { ts, vod: v, start, finish } = x;
  const li = document.createElement('li');
  li.classList.toggle('current', stationsUi.playing === ts);
  li.classList.toggle('selected', vod.draft?.editing === ts);
  li.classList.toggle('review-todo', x.predicted && !state.readOnly);
  li.title = 'Play this Defend';
  li.onclick = () => playStationClip(x.file, ts);
  li.innerHTML = '<span class="ts"></span><span class="name"></span>';
  li.querySelector('.ts').textContent = fmtTime(ts.t, v.duration) + '–' + (ts.end != null ? fmtTime(ts.end, v.duration) : '…');
  const creator = state.creators.find((c) => c.id === v.creator);
  const date = /^\d{4}-\d{2}-\d{2}/.exec(x.file)?.[0];
  li.querySelector('.name').textContent = [creator?.name || v.author || 'My VOD', date].filter(Boolean).join(' · ');
  if (creator) li.insertBefore(pickImg('logos/' + encodeURIComponent(creator.id) + '.png', creator.name, 'st-logo'), li.querySelector('.name'));
  if (youtubeUrl(x.file)) li.prepend(youtubeLink(x.file, ts.t));
  if (!state.readOnly) {
    const b = document.createElement('span');
    b.className = 'review-badge ' + (x.predicted ? 'todo' : 'done');
    b.textContent = x.predicted ? 'Predicted' : 'Correct';
    b.title = x.predicted ? "Claude's prediction: not checked by you yet" : 'You linked it to this station';
    li.insertBefore(b, li.querySelector('.name'));
  }
  if (finish?.result) {
    const res = document.createElement('span');
    res.className = 'pk-result' + (finish.result === 'Winner' ? ' win' : finish.result === 'Qualified' ? ' ok' : '');
    res.textContent = finish.result;
    li.appendChild(res);
  }
  if (ts.interesting) li.appendChild(Object.assign(document.createElement('span'), { className: 'val', textContent: '★', title: 'Interesting (a Short candidate)' }));
  if (!state.readOnly) {
    const open = vod.draft?.editing === ts;
    const check = document.createElement('button');
    check.className = 'st-check' + (open ? ' active' : x.predicted ? ' todo' : '');
    check.textContent = open ? 'Close' : 'Check';
    check.title = open ? 'Close its form' : 'Open it in the form on the left, as in VOD review: check (or correct) its station';
    check.onclick = (e) => {
      e.stopPropagation();
      if (open) closeStationCheck();
      else checkStationDefend(x.file, ts);
    };
    li.appendChild(check);
  }
  // The match (variant, round, loadout) and how long the Defend lasted.
  const m = start?.match;
  const line = document.createElement('div');
  line.className = 'match-line';
  line.textContent = [m?.variant, m?.round, m && matchSummary(m), ts.end != null && `${Math.round(ts.end - ts.t)} s`].filter(Boolean).join(' · ');
  if (line.textContent) li.appendChild(line);
  if (ts.text && ts.text !== TAGS.cashout_defend) li.appendChild(Object.assign(document.createElement('div'), { className: 'match-line', textContent: ts.text }));
  return li;
}

// Play a Defend in the player, pausing at its end, without leaving Stations (or this map).
async function playStationClip(file, ts) {
  stationsUi.playing = ts;
  if (await playRange(file, ts.t, endOf(ts))) renderStationClips();
}

// Check a Defend: its VOD in the player and the Defend in VOD review's form, on the left.
async function checkStationDefend(file, ts) {
  if (!(await loadVodHere(file))) return;
  closeCapture();
  stationsUi.playing = ts;
  editTimestamp(ts);
  renderStationClips();
}

function closeStationCheck() {
  if (!okToDiscard()) return;
  discardDraft();
  renderVod();
}

// Load a VOD in the player, staying in this view (Stations keeps its map too).
async function loadVodHere(file) {
  if (!vod.files.some((f) => f.file === file)) await refreshVods();
  if (!vod.files.some((f) => f.file === file)) {
    setSaveState('Video not in vod_review/: ' + file, true);
    return false;
  }
  return loadVod(file);
}

// Load a VOD in the player (staying in this view) and play `t`–`end`, or pause at `t` (no end).
async function playRange(file, t, end) {
  if (!(await loadVodHere(file))) return false;
  seekTo(t);
  if (end == null) {
    vod.clipEnd = null;
    vodPause();
    return true;
  }
  ytEmbed.holdPause = false; // play, even if the embed hadn't started
  vod.clipEnd = end;
  vodPlay();
  return true;
}

// ------- predictions
// Every prediction still to review (predictionReview 'todo'), from all the VODs, filtered by map and
// type: to review one kind on one map in a row. Clicking one opens it in VOD review's form on the left
// (the same check as Stations' and Questions'), its map zoomed to its predicted icon; an Attack also
// shows the spawns its attempts started from (attackSpawns). A reviewed one leaves the list; a wrong
// review comes back as a question (Questions for you).

const PRED_TYPES = {
  defend: { label: 'Defend', of: isDefend, color: PREDICTED_COLOR },
  spawn: { label: 'Spawn', of: isSpawnTs, color: SPAWN_PREDICTED_COLOR },
  attack: { label: 'Attack', of: isAttack, color: '#ffab40' },
};
const predUi = { map: 'all', type: 'all', ...JSON.parse(localStorage.getItem('predictions') || '{}') };
const savePredUi = () => localStorage.setItem('predictions', JSON.stringify({ map: predUi.map, type: predUi.type }));
const predType = (ts) => Object.keys(PRED_TYPES).find((k) => PRED_TYPES[k].of(ts)) || null;

// [{ file, vod, ts, type, map, start }] still to review, newest VOD first, in time order.
function pendingPredictions() {
  const out = [];
  for (const [file, v] of Object.entries(state.data.vods || {})) {
    for (const ts of v.timestamps || []) {
      const type = predType(ts);
      const spawnTodo = type === 'attack' && attackSpawns(file, ts).some((s) => predictionReview(s) === 'todo');
      if (!type || (predictionReview(ts) !== 'todo' && !spawnTodo)) continue;
      const start = questionMatch(file, ts.t);
      const map = ts.predicted?.map || ts.link?.map || ts.map || start?.map;
      if (map) out.push({ file, vod: v, ts, type, map, start, spawnTodo });
    }
  }
  return out.sort((a, b) => b.file.localeCompare(a.file) || a.ts.t - b.ts.t);
}

// The Spawns an Attack's attempts started from, as attack.py's `attempts`: the last Spawn up to 90 s
// before it (not the match's drop-in) with no wipe of ours (and no other phase ending) in between, unless we were dead when it
// started, then each Spawn during it. Often none: we were already out on the map.
function attackSpawns(file, a) {
  const ts = vodEntry(file)?.timestamps || [];
  const start = questionMatch(file, a.t);
  const end = a.end ?? a.t;
  const near = (x) => a.t - 90 <= x.t && x.t < end && questionMatch(file, x.t) === start;
  const wipes = ts.filter((x) => x.tag === 'team_wipe_ours' && near(x)).map((x) => x.t);
  const spawns = ts.filter((x) => isSpawnTs(x) && near(x)).sort((x, y) => x.t - y.t);
  const phaseEnds = ts.filter((x) => x !== a && INTERVAL_TAGS.includes(x.tag) && x.end != null).map((x) => x.end);
  // A spawn while our Defend runs was to defend it, unless within 5 s of the Attack (the box being stolen as we spawned).
  const defends = ts.filter((x) => x.tag === 'cashout_defend' && x.end != null);
  const inDefend = (s) => a.t - s.t > 5 && defends.some((d) => d.t <= s.t && s.t < d.end);
  // The match's first Spawn is the drop-in: we go for a vault first, so it's never an Attack's (the user, 2026-12-22).
  const dropIn = start && ts.filter((x) => isSpawnTs(x) && x.t >= start.t).sort((x, y) => x.t - y.t)[0];
  let first = null;
  for (const s of spawns) {
    if (s.t <= a.t && s !== dropIn && !wipes.some((w) => s.t < w && w <= a.t) && !phaseEnds.some((e) => s.t < e && e < a.t - 3) && !inDefend(s)) first = s;
  }
  const lastWipe = Math.max(...wipes.filter((w) => w <= a.t), -Infinity);
  // Or the creator dead (a coin-in during it, `coin.died` before its start).
  const dead = (lastWipe > -Infinity && !spawns.some((s) => lastWipe < s.t && s.t <= a.t))
    || spawns.some((s) => s.coin?.died != null && s.coin.died <= a.t && a.t < s.t);
  return [...(dead || !first ? [] : [first]), ...spawns.filter((s) => s.t > a.t)];
}

// Where a Spawn is on the map: its linked icon (`linked`), else its predicted icon and spot.
function spawnSpot(s, link = s.link) {
  const l = link && !link.child && resolveLink(link);
  if (l) return { map: link.map, poi: l.poi, linked: true };
  const p = s.predicted;
  const poi = p?.poi && resolveLink({ map: p.map, poi: p.poi })?.poi;
  return poi || p?.at ? { map: p.map, poi: poi || null, at: p.at || null, linked: false } : null;
}

// The open prediction (in the form), when it's an Attack in this tab: its spawns' spots.
function openAttackSpawns() {
  const ts = vod.draft?.editing;
  if (state.page !== 'predictions' || !isAttack(ts)) return [];
  return attackSpawns(vod.file, ts).map((s) => ({ ts: s, spot: spawnSpot(s, vod.draft.spawnLinks?.get(s) || s.link) })).filter((x) => x.spot);
}

// The open Attack's spawns on the map, in green: a ring on the icon (and the ✕ of a predicted new one).
function drawAttackSpawns(g) {
  const r = settings().iconSize / 2;
  for (const { ts, spot } of openAttackSpawns()) {
    if (spot.map !== state.currentId) continue;
    const when = fmtTime(ts.t);
    if (spot.poi && isVisible(spot.poi)) {
      drawPredictedRing(poiScreenPos(g, spot.poi), r, (spot.linked ? 'spawn ' : 'predicted spawn ') + when, 1.6, SPAWN_PREDICTED_COLOR);
    }
    if (spot.at) drawEstimatedSpot(g, spot.at, SPAWN_PREDICTED_COLOR);
  }
}

function renderPredictions() {
  if ($('pred-col').hidden) return;
  const all = pendingPredictions();
  const byMap = new Map();
  for (const x of all) byMap.set(x.map, (byMap.get(x.map) || 0) + 1);
  if (predUi.map !== 'all' && !byMap.has(predUi.map) && !state.maps.some((m) => m.id === predUi.map)) predUi.map = 'all';

  const sel = $('pred-map');
  sel.innerHTML = '';
  sel.add(new Option(`All maps (${all.length})`, 'all'));
  for (const m of state.maps) if (byMap.has(m.id) || m.id === predUi.map) sel.add(new Option(`${m.name} (${byMap.get(m.id) || 0})`, m.id));
  sel.value = predUi.map;

  const onMap = all.filter((x) => predUi.map === 'all' || x.map === predUi.map);
  const tabs = $('pred-types');
  tabs.innerHTML = '';
  for (const [key, t] of [['all', { label: 'All' }], ...Object.entries(PRED_TYPES)]) {
    const b = document.createElement('button');
    b.classList.toggle('active', key === predUi.type);
    b.innerHTML = '<span></span> <span class="pill"></span>';
    b.firstChild.textContent = t.label;
    b.lastChild.textContent = onMap.filter((x) => key === 'all' || x.type === key).length;
    if (t.color) b.style.setProperty('--pred-color', t.color);
    b.onclick = () => {
      predUi.type = key;
      savePredUi();
      renderPredictions();
    };
    tabs.appendChild(b);
  }

  const list = onMap.filter((x) => predUi.type === 'all' || x.type === predUi.type);
  const ul = $('pred-list');
  ul.innerHTML = '';
  for (const x of list) ul.appendChild(predictionRow(x));
  if (!list.length) {
    const li = document.createElement('li');
    li.className = 'hint';
    li.textContent = all.length ? 'Nothing left to review here.' : 'No predictions to review.';
    ul.appendChild(li);
  }
  ul.querySelector('li.selected')?.scrollIntoView({ block: 'nearest' });
}

function predictionRow(x) {
  const { ts, vod: v, type, start } = x;
  const t = PRED_TYPES[type];
  const li = document.createElement('li');
  li.className = 'review-todo pred-' + type;
  li.classList.toggle('selected', vod.draft?.editing === ts);
  li.title = 'Check it: its map and icon on the left, its form open';
  li.onclick = () => openPrediction(x);
  li.innerHTML = '<span class="ts"></span><span class="name"></span>';
  li.querySelector('.ts').textContent = fmtTime(ts.t, v.duration) + (ts.end != null ? '–' + fmtTime(ts.end, v.duration) : '');
  const b = document.createElement('span');
  b.className = 'review-badge todo pred-badge';
  b.style.background = t.color;
  b.textContent = t.label;
  li.insertBefore(b, li.querySelector('.name'));
  const creator = questionCreator(v);
  if (creator) li.insertBefore(pickImg('logos/' + encodeURIComponent(creator.id) + '.png', creator.name, 'st-logo'), li.querySelector('.name'));
  // Where Claude put it.
  const p = ts.predicted || {};
  const linked = ts.link && !ts.link.child && resolveLink(ts.link)?.poi;
  const poi = (p.poi && resolveLink({ map: p.map, poi: p.poi })?.poi) || linked;
  let guess = p.notAttack && !linked ? 'not an attack?' : poi ? poiName(poi, p.map || ts.link.map) : p.at ? `a new one near (${Math.round(p.at.x)}, ${Math.round(p.at.y)})` : 'none of the icons';
  if (type === 'attack') {
    const n = attackSpawns(x.file, ts).length;
    if (notAttack(ts)) guess = '✗ not an attack';
    else if (predictionReview(ts) !== 'todo') guess = '✓ ' + guess;
    if (n) guess += ` · from ${plural(n, 'spawn')}` + (x.spawnTodo ? ' to check' : '');
  }
  li.querySelector('.name').textContent = guess;
  const line = document.createElement('div');
  line.className = 'match-line';
  const date = /^\d{4}-\d{2}-\d{2}/.exec(x.file)?.[0];
  line.textContent = [creator?.name || v.author, date, mapName(x.map), start?.match?.variant, start?.match?.round].filter(Boolean).join(' · ');
  li.appendChild(line);
  return li;
}

// Open a prediction: its VOD paused at its start, its form on the left, its map zoomed to the
// predicted icon (and spot), and for an Attack, its spawns too.
async function openPrediction(x) {
  const { file, ts } = x;
  if (vod.draft?.editing !== ts && !okToDiscard()) return;
  if (!(await loadVodHere(file))) return;
  if (state.maps.some((m) => m.id === x.map) && x.map !== state.currentId) await selectMap(x.map);
  closeCapture();
  editTimestamp(ts);
  const p = ts.predicted || {};
  const spots = [];
  const poi = p.poi && p.map === state.currentId && resolveLink({ map: p.map, poi: p.poi })?.poi;
  if (poi) spots.push(poi.gridPos);
  if (p.at && p.map === state.currentId) spots.push(p.at);
  const linked = ts.link && !ts.link.child && ts.link.map === state.currentId && resolveLink(ts.link)?.poi;
  if (linked) spots.push(linked.gridPos);
  for (const { spot } of openAttackSpawns()) {
    if (spot.map !== state.currentId) continue;
    if (spot.poi) spots.push(spot.poi.gridPos);
    if (spot.at) spots.push(spot.at);
  }
  if (openAttackSpawns().length && settings().hiddenTypes.includes('spawn')) setTypeVisible('spawn', true);
  if (state.img) zoomToGrid(spots);
  renderPredictions();
}

// ------- Short ideas
// A Short being planned, in `state.data.shorts`: { id, title, map, poi (its station, when made from
// Stations), made (date), shortCreated (date), description (what the Short is and how its clips are
// used), items }. Its items, in the Short's order, are
// { id, kind: 'clip' | 'shot', file (VOD key), t, end (a clip), text (the point it makes),
// photo (a screenshot: the full-size frame, in photos/), marks (circles and arrows drawn on a
// screenshot) }, a map drawing { id, kind: 'map', text, marks } (see markBackdrop), or a scene
// described in words for Claude to build { id, kind: 'scene', text } (the Shorts tab's + Scene). Captured
// from the video in VOD review or Stations (the panel under the player); the positioning-short
// skill builds the Short from them.

const shortIdeas = () => (state.data.shorts ??= []);
// The idea new clips go to (this device), and the clip's In / Out in the loaded VOD.
// `open`: the Shorts form is showing, in the form column on the left (the Shorts button).
const capture = { open: false, active: localStorage.getItem('activeShort') || null, file: null, in: null, out: null, busy: false };
const activeIdea = () => shortIdeas().find((s) => s.id === capture.active) || null;
const ideaKinds = { clip: 'Clip', shot: 'Screenshot', map: 'Map drawing', scene: 'Scene' };

function setActiveIdea(id) {
  capture.active = id || null;
  localStorage.setItem('activeShort', capture.active || '');
  renderCapture();
  renderShorts();
  renderStationClips();
}

function createShortIdea(station = null) {
  const map = mapName(state.currentId);
  const title = prompt('Short idea:', station ? `Defensive position at ${map} ${poiName(station)}` : `${map}: `)?.trim();
  if (!title) return null;
  const idea = { id: newId(), title, map: state.currentId, ...(station && { poi: station.id }), made: new Date().toLocaleDateString('sv'), items: [] };
  shortIdeas().push(idea);
  shortsUi.tab = 'ideas'; // where the new one shows
  localStorage.setItem('shortIdeasTab', 'ideas');
  shortsUi.selected = idea.id;
  localStorage.setItem('shortSelected', idea.id);
  scheduleSave();
  setActiveIdea(idea.id);
  return idea;
}

function deleteShortIdea(idea) {
  if (!confirm(`Delete the Short idea "${idea.title}" and its ${plural(idea.items.length, 'clip / screenshot')}?`)) return;
  for (const it of idea.items) if (it.photo) deletePhotoFile(it.photo);
  state.data.shorts = shortIdeas().filter((s) => s !== idea);
  if (capture.active === idea.id) capture.active = null;
  scheduleSave();
  setActiveIdea(capture.active);
}

function removeIdeaItem(idea, it) {
  if (!confirm(`Remove this ${ideaKinds[it.kind].toLowerCase()} from "${idea.title}"?`)) return;
  if (it.photo) deletePhotoFile(it.photo);
  idea.items = idea.items.filter((x) => x !== it);
  scheduleSave();
  renderCapture();
  renderShorts();
  renderStationClips();
}

// Skip: the item stays in the idea (to use later, maybe) but is left out of the Short, moved to the
// bottom of the list; again to bring it back, just above the skipped ones.
function skipIdeaItem(idea, it) {
  if (it.skip) delete it.skip;
  else it.skip = true;
  const items = idea.items.filter((x) => x !== it);
  const at = it.skip ? items.length : items.findLastIndex((x) => !x.skip) + 1;
  items.splice(at, 0, it);
  idea.items.splice(0, items.length, ...items);
  touchItem(it);
  ideaItemsChanged();
}

// Drop the dragged clip just before (or after) `target`; the ones in between shift by one.
function dropIdeaItem(idea, it, target, after) {
  if (it === target) return;
  const items = idea.items.filter((x) => x !== it);
  const at = items.indexOf(target) + (after ? 1 : 0);
  if (at < 0) return;
  items.splice(at, 0, it);
  if (items.every((x, k) => x === idea.items[k])) return;
  idea.items.splice(0, items.length, ...items);
  touchItem(it);
  ideaItemsChanged();
}

function ideaItemsChanged() {
  scheduleSave();
  renderCapture();
  renderShorts();
}

const ideaItemTime = (it) => {
  if (it.kind === 'map' || it.kind === 'scene') return '';
  const d = vodEntry(it.file)?.duration;
  return it.kind === 'clip' ? `${fmtTime(it.t, d)}–${fmtTime(it.end, d)} (${Math.round(it.end - it.t)} s)` : fmtTime(it.t, d);
};
const vodCredit = (file) => {
  const v = vodEntry(file) || {};
  const creator = state.creators.find((c) => c.id === v.creator);
  return [creator?.name || v.author || 'My VOD', /^\d{4}-\d{2}-\d{2}/.exec(file)?.[0]].filter(Boolean).join(' · ');
};

// Play a clip (or show a screenshot's frame) in the player; from the Shorts tab, in VOD review.
async function playIdeaItem(it) {
  if (state.page !== 'vod' && !stationsLayout()) await setView('vod');
  await playRange(it.file, it.t, it.kind === 'clip' ? it.end : null);
}

function toggleCapture() {
  capture.open = !capture.open;
  renderCapture();
  renderDraft();
  if (capture.open && vodTabs()) setVodTab('ts');
}

function closeCapture() {
  if (!capture.open) return;
  capture.open = false;
  renderCapture();
  renderDraft();
}

function setCaptureIn() {
  if (!vod.file) return;
  if (!capture.open) toggleCapture();
  capture.in = round1(vodTime());
  if (capture.out != null && capture.out <= capture.in) capture.out = null;
  renderCapture();
}

function setCaptureOut() {
  if (!vod.file) return;
  if (!capture.open) toggleCapture();
  capture.out = round1(vodTime());
  if (capture.in != null && capture.in >= capture.out) capture.in = null;
  renderCapture();
}

function saveCaptureClip() {
  const idea = activeIdea();
  const text = $('cap-text').value.trim();
  if (!idea || capture.in == null || capture.out == null) return;
  if (!text) return $('cap-text').focus();
  idea.items.push({ id: newId(), kind: 'clip', file: vod.file, t: capture.in, end: capture.out, text });
  capture.in = capture.out = null;
  $('cap-text').value = '';
  scheduleSave();
  setSaveState('Clip saved to ' + idea.title);
  renderCapture();
}

// The frame at the current time, full size, from the video file (the server's ffmpeg).
async function saveCaptureShot() {
  const idea = activeIdea();
  const text = $('cap-text').value.trim();
  if (!idea || !vod.file || capture.busy) return;
  if (!text) return $('cap-text').focus();
  vodPause();
  const file = vod.file, t = round1(vodTime());
  capture.busy = true;
  renderCapture();
  try {
    setSaveState('Saving screenshot…');
    const res = await fetch('api/frame', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ file, t }) });
    const j = await res.json();
    if (!res.ok) throw new Error(j.error || res.statusText);
    idea.items.push({ id: newId(), kind: 'shot', file, t, text, photo: j.file });
    if ($('cap-text').value.trim() === text) $('cap-text').value = '';
    scheduleSave();
    setSaveState('Screenshot saved to ' + idea.title);
  } catch (e) {
    setSaveState('Screenshot failed: ' + e.message, true);
  } finally {
    capture.busy = false;
    renderCapture();
  }
}

// The capture panel under the player: the Short idea, In / Out, the point, and the idea's items.
function renderCapture() {
  const el = $('short-capture');
  $('vod-shorts').classList.toggle('active', capture.open);
  $('vod-shorts').hidden = state.readOnly;
  el.hidden = !capture.open || state.readOnly || (state.page !== 'vod' && !stationsLayout());
  if (el.hidden) return;
  if (capture.file !== vod.file) Object.assign(capture, { file: vod.file, in: null, out: null }); // another VOD
  const sel = $('cap-short');
  sel.innerHTML = '';
  sel.add(new Option('— choose a Short idea —', ''));
  for (const s of [...shortIdeas()].reverse()) sel.add(new Option(`${s.title} (${s.items.length})`, s.id));
  const idea = activeIdea();
  sel.value = idea?.id || '';
  $('cap-in').textContent = 'In ' + (capture.in != null ? fmtTime(capture.in) : '—');
  $('cap-out').textContent = 'Out ' + (capture.out != null ? fmtTime(capture.out) : '—');
  const clipReady = capture.in != null && capture.out != null;
  $('cap-clip').disabled = !idea || !clipReady || !vod.file;
  $('cap-shot').disabled = !idea || !vod.file || capture.busy;
  $('cap-shot').textContent = capture.busy ? 'Saving…' : '📷 Save screenshot';
  $('cap-hint').textContent = !idea ? 'Choose or make a Short idea first.' : !vod.file ? 'Play a clip first.' : !clipReady ? 'A clip: set In and Out (I / O).' : '';

  const list = $('cap-items');
  list.innerHTML = '';
  for (const it of idea?.items || []) {
    const li = document.createElement('li');
    li.innerHTML = '<span class="ts"></span><span class="name"></span><button title="Remove">×</button>';
    li.querySelector('.ts').textContent = it.kind === 'map' ? '🗺 Map' : it.kind === 'scene' ? '✎ Scene' : (it.kind === 'shot' ? '📷 ' : '▶ ') + ideaItemTime(it);
    li.querySelector('.name').textContent = it.text;
    li.title = it.kind === 'map' ? 'Map drawing: click to open it' : it.kind === 'scene' ? 'A scene described in words' : `${ideaKinds[it.kind]} from ${vodCredit(it.file)}: click to ${it.kind === 'clip' ? 'play it' : 'go to it'}`;
    li.classList.toggle('other-vod', it.file !== vod.file);
    li.onclick = () => (it.kind === 'map' ? openAnnotator(idea, it) : it.kind === 'scene' ? null : playIdeaItem(it));
    li.querySelector('button').onclick = (e) => {
      e.stopPropagation();
      removeIdeaItem(idea, it);
    };
    list.appendChild(li);
  }
}

// Stations: the selected station's Short ideas (click one to capture into it). New ones are made
// in the Shorts tab.
function renderStationShorts(p) {
  const el = $('st-shorts');
  el.innerHTML = '';
  const ideas = p && !state.readOnly ? shortIdeas().filter((s) => s.map === state.currentId && s.poi === p.id) : [];
  el.hidden = !ideas.length;
  for (const s of ideas) {
    const b = document.createElement('button');
    b.className = 'st-short' + (s.id === capture.active ? ' active' : '');
    b.textContent = `${s.title} (${s.items.length})`;
    b.title = s.id === capture.active ? 'New clips and screenshots go to this Short idea' : 'Capture into this Short idea';
    b.onclick = () => setActiveIdea(s.id);
    el.appendChild(b);
  }
}

// ------- Shorts tab
// Left: the Short ideas, the created ones and the ★ interesting timestamps (candidates), one list
// at a time; pick an idea to work on it. Its Short plays in the middle (ShortPreview,
// short-player.js: drawn live from its spec, shorts/NNN_…/NNN_….json whose `idea` is the idea's
// id, or before there is one a rough cut of the items in order), and the right side has its items
// (each lit while a scene shows it: the spec scenes' `items`), the voiceover line of each scene
// (script.md, or the item's `say` before there's a spec) and the notes on the Short
// (state.shortNotes, data/short-notes.json), which Claude works through. Nothing is rendered
// until it's ready: "Ready to render" leaves Claude a note.

function setShortsTab(tab) {
  shortsUi.tab = tab;
  localStorage.setItem('shortIdeasTab', tab);
  renderShorts();
}

function selectShortIdea(id) {
  if (shortsUi.selected === id) return;
  shortsUi.selected = id;
  localStorage.setItem('shortSelected', id || '');
  spStop();
  renderShorts();
}

// The Short folder built from the idea (the latest, if there are several).
const shortFolderOf = (idea) => shortsUi.folders.filter((f) => f.idea === idea.id).at(-1) || null;
const ideaNotes = (idea) => shortNotes().filter((n) => n.idea === idea.id);

function renderShortsList() {
  const all = [...shortIdeas()].reverse(), created = all.filter((s) => s.shortCreated), ideas = all.filter((s) => !s.shortCreated);
  const stars = interestingTimestamps();
  const labels = { ideas: `Ideas (${ideas.length})`, created: `Created (${created.length})`, interesting: `★ (${stars.filter((x) => !x.ts.shortCreated).length})` };
  for (const b of $('si-tabs').querySelectorAll('[data-tab]')) {
    b.classList.toggle('active', b.dataset.tab === shortsUi.tab);
    b.textContent = labels[b.dataset.tab];
    b.onclick = () => setShortsTab(b.dataset.tab);
  }
  $('sh-hide-row').hidden = shortsUi.tab !== 'interesting';
  $('sh-hide-created').checked = shortsUi.hideCreated;
  const list = $('si-list');
  list.innerHTML = '';
  const empty = (text) => list.appendChild(Object.assign(document.createElement('div'), { className: 'fx-empty', textContent: text }));
  if (shortsUi.tab === 'interesting') {
    const shown = stars.filter((x) => !shortsUi.hideCreated || !x.ts.shortCreated);
    for (const x of shown) list.appendChild(shortRow(x));
    if (!shown.length) empty(stars.length ? 'Every one has its Short already.' : 'Nothing yet: mark a timestamp ☆ interesting in VOD Review.');
    return;
  }
  const shown = shortsUi.tab === 'created' ? created : ideas;
  for (const idea of shown) list.appendChild(shortPickRow(idea));
  if (!shown.length) empty(shortsUi.tab === 'created' ? 'No Short created yet: mark an idea created once its Short is made.'
    : 'No Short ideas yet: make one here, or from a station in Stations.');
}

// An idea in the list: its map, title, what it has, and its notes waiting on Claude or on you.
function shortPickRow(idea) {
  const row = document.createElement('div');
  row.className = 'pk-match sv-pick' + (idea.id === shortsUi.selected ? ' active' : '') + (idea.shortCreated ? ' reviewed' : '');
  row.onclick = () => selectShortIdea(idea.id);
  if (idea.map) row.appendChild(pickImg(PICK_STEPS[0].img(idea.map), mapName(idea.map), 'pk-map'));
  else row.appendChild(Object.assign(document.createElement('span'), { className: 'pk-map pk-noimg', textContent: 'No map' }));
  const main = document.createElement('div');
  main.className = 'pk-main';
  const head = Object.assign(document.createElement('div'), { className: 'sv-pick-title', textContent: idea.title });
  const f = shortFolderOf(idea), notes = ideaNotes(idea);
  const sub = Object.assign(document.createElement('div'), { className: 'pk-sub' });
  sub.textContent = [f ? f.folder.slice(0, 3) : 'no spec yet', plural(idea.items.length, 'item'), idea.shortCreated && `created ${idea.shortCreated}`].filter(Boolean).join(' · ');
  main.append(head, sub);
  const open = notes.filter((n) => n.status === 'open').length, review = notes.filter((n) => n.status === 'addressed').length;
  if (open || review) {
    const badges = Object.assign(document.createElement('div'), { className: 'sv-badges' });
    if (review) badges.appendChild(Object.assign(document.createElement('span'), { className: 'sv-badge st-addressed', textContent: `${review} to review`, title: 'Notes Claude has addressed: check them' }));
    if (open) badges.appendChild(Object.assign(document.createElement('span'), { className: 'sv-badge st-open', textContent: `${open} open`, title: 'Notes waiting on Claude' }));
    main.appendChild(badges);
  }
  row.appendChild(main);
  return row;
}

// The Short folders and the YouTube sections, every few seconds while the tab shows: a spec,
// script or recording Claude changed reloads in the player.
function shortsPoll() {
  if (hosted() || shortsUi.poll) return;
  const tick = async () => {
    if (state.page !== 'shorts' || document.hidden) return;
    try {
      const r = await fetch('api/shorts').then((x) => x.json());
      const sig = JSON.stringify(r);
      const first = !shortsUi.loaded;
      shortsUi.loaded = true;
      if (sig === shortsUi.sig) return;
      Object.assign(shortsUi, { sig, folders: r.shorts, sections: r.sections, music: r.music || [] });
      renderShortsList();
      if (first) renderShortMain();
      else {
        const idea = shortIdeas().find((s) => s.id === shortsUi.selected);
        if (idea) shortLoadSpec(idea);
      }
    } catch {} // the server is restarting: next time
  };
  shortsUi.poll = setInterval(tick, 2500);
  tick();
}

// ------- the Short being worked on
// sv: its player and note layer, the note being written, the In of an interval note, the selected
// note, and what's loaded (`key`: the spec folder and its files' times, or the rough cut's JSON).
const sv = { id: null, player: null, overlay: null, composer: null, inPoint: null, selected: null, key: '', seq: 0, folder: null, script: null, words: null, draft: false, el: {}, live: '', open: new Set() };
const SHORT_NOTE_COLOR = { open: '#ffd400', addressed: '#5fb4ff', resolved: '#5fc98a' };
const SHORT_NOTE_LABEL = { open: 'waiting on Claude', addressed: 'ready for you to review', resolved: '✓ complete' };
const SCENE_KINDS = { clip: 'Clip', still: 'Still', map: 'Map', zoom: 'Zoom', text: 'Described' };
const sceneKind = (s) => SCENE_KINDS[s.type === 'clip' && s.still ? 'still' : s.type] || s.type;
const fmtShort = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}.${Math.floor((t * 10) % 10)}`;
const touchItem = (it) => (it.edited = new Date().toISOString());

function renderShortMain() {
  const main = $('sv-main');
  const idea = shortIdeas().find((s) => s.id === shortsUi.selected);
  if (!idea) {
    shortViewClose();
    main.replaceChildren(Object.assign(document.createElement('div'), { className: 'fx-empty sv-none',
      textContent: shortIdeas().length ? 'Pick a Short idea on the left.' : 'No Short ideas yet: make one with ＋ New, or from a station in Stations.' }));
    return;
  }
  if (hosted()) {
    main.replaceChildren(Object.assign(document.createElement('div'), { className: 'fx-empty sv-none', textContent: 'The Short plays on the Mac (its videos are there).' }));
    return;
  }
  if (sv.id !== idea.id) shortViewOpen(idea);
  shortAutoMusic(idea);
  renderShortHead(idea);
  renderShortSide(idea);
  renderShortBar();
  if (shortsUi.loaded) shortLoadSpec(idea);
}

function shortViewClose() {
  sv.composer?.close();
  sv.player?.destroy();
  sv.ro?.disconnect();
  sv.roW?.disconnect();
  Object.assign(sv, { id: null, player: null, overlay: null, composer: null, inPoint: null, selected: null, key: '', folder: null, script: null, words: null, el: {}, live: '', open: new Set() });
}

function shortViewOpen(idea) {
  shortViewClose();
  sv.id = idea.id;
  const player = (sv.player = new ShortPreview());
  const overlay = (sv.overlay = new NoteOverlay());
  const mk = (tag, cls, props = {}) => Object.assign(document.createElement(tag), { className: cls, ...props });
  const e = sv.el;
  e.head = mk('div', 'sv-head');
  e.frame = mk('div', 'sv-frame', { title: 'Click: play / pause' });
  e.frame.append(player.canvas, overlay.svg);
  e.frame.onclick = () => !sv.composer && player.toggle();
  e.stage = mk('div', 'sv-stage');
  e.stage.appendChild(e.frame);
  e.play = mk('button', 'sv-playbtn', { textContent: '▶', title: 'Play / pause (Space)', onclick: () => player.toggle() });
  e.time = mk('span', 'sv-time');
  e.scene = mk('span', 'sv-scene');
  const btn = (text, title, fn, cls = '') => mk('button', cls, { textContent: text, title, onclick: fn });
  e.inBtn = btn('In', 'Start an interval note here (I)', () => shortMarkIn());
  // Preview (drawn live from the spec) or Render (the folder's mp4), once there is one.
  e.mode = mk('span', 'sv-mode');
  e.mute = btn('Mute', 'Mute (M)', () => {
    player.setMuted(!player.muted);
    e.mute.classList.toggle('active', player.muted);
  });
  const top = mk('div', 'sv-ttop');
  top.append(e.play, e.time, e.scene, e.mode, mk('span', 'sv-grow'), btn('+ Scene', 'A scene described in words, after this one', () => shortAddScene(), 'edit-only'),
    btn('+ Map', 'A map drawing after this scene', () => shortAddMap(), 'edit-only'), btn('+ Note', 'A note on this frame (N)', () => shortNewNote(), 'primary edit-only'),
    e.inBtn, btn('Out', 'End it here and write the note (O)', () => shortMarkOut()), e.mute,
    mk('span', 'sv-keys', { textContent: 'keys', title: 'Space play · ←/→ a frame · ⌥←/→ 1 s · ⇧←/→ scene\nN note on this frame · I … O note on an interval · M mute · Esc' }));
  e.marks = mk('div', 'sv-marks');
  e.bar = mk('div', 'sv-bar');
  e.headPos = mk('div', 'sv-headpos');
  e.pending = mk('div', 'sv-mark band pending', { hidden: true });
  const scrub = (ev) => {
    const r = e.bar.getBoundingClientRect();
    player.seek(Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)) * player.duration);
  };
  e.bar.onpointerdown = (ev) => {
    e.bar.setPointerCapture(ev.pointerId);
    scrub(ev);
    e.bar.onpointermove = scrub;
  };
  e.bar.onpointerup = () => (e.bar.onpointermove = null);
  e.warn = mk('div', 'sv-warn');
  const transport = mk('div', 'sv-transport');
  transport.append(top, e.marks, e.bar, e.warn);
  const left = mk('div', 'sv-player');
  const hsplit = mk('div', 'sv-hsplit', { title: 'Drag to make the player taller or shorter · double-click to fit' });
  left.append(e.stage, hsplit, transport);
  e.tabs = mk('nav', 'sv-tabs');
  e.pane = mk('div', 'sv-pane');
  const side = mk('aside', 'sv-side');
  side.append(e.tabs, e.pane);
  const vsplit = mk('div', 'sv-vsplit', { title: 'Drag to make the player wider or narrower · double-click to reset' });
  const edit = mk('div', 'sv-edit');
  edit.append(left, vsplit, side);
  $('sv-main').replaceChildren(e.head, edit);
  shortPlayerSize(edit, e.stage, vsplit, hsplit);
  // The frame at 9:16, as big as its box allows.
  sv.ro = new ResizeObserver(() => {
    const { width: bw, height: bh } = e.stage.getBoundingClientRect();
    const w = Math.min(bw, (bh * 9) / 16);
    Object.assign(e.frame.style, { width: `${w}px`, height: `${(w * 16) / 9}px` });
  });
  sv.ro.observe(e.stage);
  // Wider (the window, or the column dragged): the height you set may fit now.
  let editW = 0;
  sv.roW = new ResizeObserver(([x]) => {
    if (Math.abs(x.contentRect.width - editW) < 1) return;
    editW = x.contentRect.width;
    sv.reapply();
  });
  sv.roW.observe(edit);
  player.on('time', shortOnTime);
  player.on('scene', () => shortOnTime(player.t, player.playing));
}

// The player's size, yours to set (this device): drag the line right of it for its column's width
// (the items move right), the line under it for its height (the buttons under it move down);
// double-click either to go back to fitting the window.
function shortPlayerSize(edit, stage, vsplit, hsplit) {
  const apply = () => {
    const w = Number(localStorage.getItem('shortPlayerW')), h = Number(localStorage.getItem('shortPlayerH'));
    edit.style.setProperty('--sv-player-w', w ? `${w}px` : '');
    // No taller than the column's width allows at 9:16, so the buttons stay right under the frame.
    stage.style.height = h ? `${Math.min(h, (stage.getBoundingClientRect().width * 16) / 9)}px` : '';
  };
  const drag = (el, set) => {
    el.onpointerdown = (ev) => {
      ev.preventDefault();
      el.setPointerCapture(ev.pointerId);
      el.classList.add('dragging');
      el.onpointermove = (m) => {
        set(m);
        apply();
      };
    };
    el.onpointerup = () => {
      el.onpointermove = null;
      el.classList.remove('dragging');
    };
  };
  sv.reapply = apply;
  drag(vsplit, (m) => {
    const r = edit.getBoundingClientRect();
    localStorage.setItem('shortPlayerW', Math.round(Math.max(240, Math.min(m.clientX - r.left, r.width - 320))));
  });
  drag(hsplit, (m) => localStorage.setItem('shortPlayerH', Math.round(Math.max(200, m.clientY - stage.getBoundingClientRect().top))));
  vsplit.ondblclick = () => (localStorage.removeItem('shortPlayerW'), apply());
  hsplit.ondblclick = () => (localStorage.removeItem('shortPlayerH'), apply());
  apply();
}

// What the player plays: the folder's spec (with its recording's words and script.md), or the
// idea's rough cut; loaded again only when one of them changed.
async function shortLoadSpec(idea) {
  const f = shortFolderOf(idea);
  const draft = f ? null : shortDraftSpec(idea);
  const key = f ? [f.folder, f.spec, f.script, f.words, f.voice, f.mp4, idea.music].join('|') : 'draft|' + JSON.stringify(draft);
  if (key === sv.key) return;
  sv.key = key;
  const seq = ++sv.seq;
  const get = (url, as) => fetch(url).then((r) => (r.ok ? r[as]() : null)).catch(() => null);
  try {
    let spec = draft, words = null, script = null;
    if (f) {
      const dir = 'shorts/' + encodeURIComponent(f.folder) + '/';
      spec = await get(dir + encodeURIComponent(f.folder) + '.json', 'json');
      if (!spec) throw new Error(`${f.folder}.json didn't load`);
      if (spec.voiceover?.words) words = await get(shortUrl(spec.voiceover.words), 'json');
      if (f.script) script = parseShortScript((await get(dir + 'script.md', 'text')) || '');
    }
    if (seq !== sv.seq) return;
    // The song picked here plays in place of the spec's (Claude puts it in the spec next time).
    if (f && idea.music) spec = { ...spec, music: idea.music };
    Object.assign(sv, { folder: f?.folder || null, script, words, draft: !f });
    await sv.player.load(spec, { words, source: (s) => shortClipSource(spec, s), url: shortUrl });
    // ?v: a new render isn't the browser's cached one.
    sv.player.setRender(f?.mp4 ? `shorts/${encodeURIComponent(f.folder)}/${encodeURIComponent(f.folder)}.mp4?v=${Math.round(f.mp4)}` : null);
    sv.player.showRender(!!f?.mp4 && localStorage.getItem('shortRender') === '1');
    if (seq !== sv.seq) return;
    renderShortHead(idea);
    renderShortSide(idea);
    renderShortBar();
  } catch (e) {
    setSaveState('Could not load the Short: ' + e.message, true);
  }
}

// A repo path in a spec (the voiceover, music, logos) as a URL the server has.
const shortUrl = (p) => (p.startsWith('vod_review/logos/') ? 'logos/' + encodeURIComponent(p.slice(17)) : p.startsWith('shorts/') ? p.split('/').map(encodeURIComponent).join('/') : p);

// Where a clip scene's video is: { url, base } with the file's time = base + t − pre + s into the
// clip, as make-short's sourceVideo finds it (a YouTube VOD's match section, or the VOD file).
// The rough cut's clips (`abs`) are in VOD seconds, the spec's from their match's Start.
function shortClipSource(spec, s) {
  const key = s.vod || spec.vod, v = vodEntry(key || '');
  if (!v) return null;
  let start = 0;
  if (!s.abs) {
    const starts = (v.timestamps || []).filter((x) => isStart(x.text)).map((x) => x.t).sort((a, b) => a - b);
    start = starts[(s.match || spec.match || 1) - 1] ?? 0;
  }
  if (v.source === 'youtube') {
    const id = youtubeId(v.youtube || '');
    const sec = shortsUi.sections.find((x) => x.id === id && (s.abs ? s.t >= x.from - 0.05 && s.t < x.to : Math.abs(x.from - start) < 0.01));
    if (sec) return { url: 'vods/youtube/source/' + encodeURIComponent(sec.name), base: start - sec.from };
    return v.local ? { url: vodSrc(key), base: start } : null;
  }
  return { url: vodSrc(key), base: start };
}

const APE_HEADER = { logo: 'vod_review/logos/ape-squad.png', text: 'Map by Ape Squad', sub: 'apesquad.org/maps' };

// The rough cut of an idea with no spec yet: its items in order, clips as cut, each screenshot
// and map drawing for ~3 s (longer with more shapes) with its shapes drawn in one after another.
function shortDraftSpec(idea) {
  const ST = window.ShortTimeline;
  const spec = { draft: true, map: idea.map, types: [], volume: 0, headers: { map: APE_HEADER }, views: {}, arrows: {}, scenes: [],
    ...(idea.music && { music: idea.music, musicVolume: 0.45 }) }; // no voice yet: the music at its level between lines
  const m = state.data.maps[idea.map];
  // A view round box b at the map canvas's shape (a wider one is letterboxed; a taller one would be cut).
  const fit = (b, pad = 0) => {
    let [x0, x1, y0, y1] = [b.x0 - pad, b.x1 + pad, b.y0 - pad, b.y1 + pad];
    const need = ((y1 - y0) * ST.MAP.w) / ST.MAP.h;
    if (x1 - x0 < need) [x0, x1] = [(x0 + x1) / 2 - need / 2, (x0 + x1) / 2 + need / 2];
    return { x0, x1, y0, y1 };
  };
  const gw = m?.gridSize?.width || 4000, gh = m?.gridSize?.height || 4000;
  const whole = fit({ x0: -gw / 2, x1: gw / 2, y0: -gh / 2, y1: gh / 2 });
  const header = (file) => {
    const creator = state.creators.find((c) => c.id === vodEntry(file)?.creator);
    const key = creator?.id || 'clip';
    spec.headers[key] ??= { ...(creator && { logo: `vod_review/logos/${creator.id}.png`, round: true }), text: `Clips from ${creator?.name || vodEntry(file)?.author || 'my VOD'}`, sub: '' };
    return key;
  };
  const later = (list, k) => list?.length ? list.map((x) => ({ ...x, [k]: k === 'at' ? x.at + 0.4 : x.draw.map((d) => d + 0.4) })) : undefined;
  idea.items.forEach((it, i) => {
    if (it.skip) return; // kept for later, not in the Short
    const n = it.marks?.length || 0, len = Math.max(3, 1.6 + n * ST.STEP);
    if (it.kind === 'clip') spec.scenes.push({ type: 'clip', vod: it.file, abs: true, t: it.t, pre: 0, post: Math.max(0.5, it.end - it.t), header: header(it.file), items: [it.id] });
    else if (it.kind === 'scene') spec.scenes.push({ type: 'text', dur: 3, text: it.text || '(describe this scene)', header: 'none', items: [it.id] });
    else if (it.kind === 'shot') {
      const mk = ST.shotMarks(it);
      spec.scenes.push({ type: 'clip', still: true, vod: it.file, abs: true, t: it.t, pre: 0, post: len, header: header(it.file), items: [it.id],
        ...(it.photo && { photo: photoUrl(it.photo) }), ...(mk.crop && { crop: mk.crop }),
        rings: later(mk.rings, 'at'), arrows: later(mk.arrows, 'at'), shapes: later(mk.shapes, 'at') });
    } else {
      const mm = ST.mapMarks(it, String(i + 1));
      Object.assign(spec.arrows, mm.arrows);
      spec.views[`v${i + 1}`] = mm.bounds ? fit(mm.bounds, Math.max(mm.bounds.x1 - mm.bounds.x0, mm.bounds.y1 - mm.bounds.y0) * 0.25 + 150) : whole;
      spec.scenes.push({ type: 'map', view: `v${i + 1}`, dur: len, header: 'map', items: [it.id], ...(idea.poi && { show: [idea.poi], hilite: idea.poi }),
        arrows: later(mm.scene.arrows, 'draw'), rings: later(mm.scene.rings, 'draw'), cones: later(mm.scene.cones, 'draw'), shapes: later(mm.scene.shapes, 'draw') });
    }
  });
  return JSON.parse(JSON.stringify(spec)); // without the undefined lists
}

// script.md's scenes: number → { title, say, notes (the italic lines) }.
function parseShortScript(text) {
  const out = new Map();
  let cur = null;
  for (const line of text.split('\n')) {
    const m = /^## (\d+)\.\s*(.*)$/.exec(line);
    if (m) {
      out.set(Number(m[1]), (cur = { title: m[2], say: null, notes: [] }));
      continue;
    }
    if (!cur) continue;
    if (line.startsWith('**Say:**')) cur.say = line.slice(8).trim();
    else if (/^_.+_$/.test(line.trim())) cur.notes.push(line.trim().slice(1, -1));
  }
  return out;
}

// The items a scene shows: its `items`, ids or { id, from, to } (s into the scene).
const sceneItems = (s) => (s?.items || []).map((x) => (typeof x === 'string' ? { id: x } : x)).filter((x) => x.id);
// The items on screen at t.
function shortItemsAt(t) {
  const p = sv.player, s = p?.scenes[p.sceneAt(t)];
  if (!s) return [];
  const u = t - s.start;
  return sceneItems(s).filter((x) => (x.from == null || u >= x.from - 1e-6) && (x.to == null || u < x.to)).map((x) => x.id);
}
// Where each item is used: id → [{ scene, start, end }] (s in the Short).
function shortItemUsage() {
  const out = new Map();
  (sv.player?.scenes || []).forEach((s, i) => {
    for (const x of sceneItems(s)) {
      if (!out.has(x.id)) out.set(x.id, []);
      out.get(x.id).push({ scene: i, start: s.start + (x.from ?? 0), end: s.start + (x.to ?? s.len) });
    }
  });
  return out;
}

function renderShortHead(idea) {
  const head = sv.el.head;
  if (!head) return;
  if (head.contains(document.activeElement) && typing()) return;
  head.innerHTML = '';
  const row = document.createElement('div');
  row.className = 'sv-titlerow';
  const title = Object.assign(document.createElement('input'), { className: 'si-title', value: idea.title, readOnly: state.readOnly });
  title.onchange = () => {
    idea.title = title.value.trim() || idea.title;
    scheduleSave();
    renderCapture();
    renderShortsList();
  };
  row.appendChild(title);
  const actions = document.createElement('div');
  actions.className = 'sv-actions';
  const button = (text, tip, fn, active) => {
    const b = Object.assign(document.createElement('button'), { className: 'pk-done' + (active ? ' active' : ''), textContent: text, title: tip, onclick: fn });
    actions.appendChild(b);
    return b;
  };
  if (!state.readOnly) {
    button(idea.id === capture.active ? '● Capturing' : 'Capture into', idea.id === capture.active ? 'New clips and screenshots go here (VOD Review or Stations)'
      : 'Make this the idea new clips and screenshots go to', () => setActiveIdea(idea.id === capture.active ? null : idea.id), idea.id === capture.active);
    const ask = ideaNotes(idea).find((n) => n.render && n.status !== 'resolved');
    button(ask ? '✓ Render asked' : 'Ready to render', ask ? 'Claude renders it next (a note on the Short)' : 'Done reviewing the preview: leave Claude a note to render the final Short',
      () => !ask && shortAddNote(idea, { render: true, text: 'Ready: render the final Short.' }), !!ask);
    button(idea.shortCreated ? '✓ Created' : 'Mark created', idea.shortCreated ? `Short created ${idea.shortCreated}: click to undo` : 'I made this Short', () => {
      if (idea.shortCreated) delete idea.shortCreated;
      else idea.shortCreated = new Date().toLocaleDateString('sv');
      scheduleSave();
      renderShorts();
    }, !!idea.shortCreated);
    button('Delete', 'Delete this Short idea', () => deleteShortIdea(idea));
  }
  row.appendChild(actions);
  head.append(row);
}

// ------- Info: what the Short is (its map, station, spec, length), its song and its description.
function shortInfoPane(idea, pane) {
  const station = idea.poi && state.data.maps[idea.map]?.pois?.find((q) => q.id === idea.poi);
  const f = shortFolderOf(idea);
  const sub = document.createElement('div');
  sub.className = 'pk-sub sv-sub';
  sub.textContent = [idea.map && mapName(idea.map), station && poiName(station, idea.map), idea.made,
    f ? `Spec: ${f.folder}` : 'Rough cut of the items: no spec yet', f && !f.mp4 && 'not rendered', f?.mp4 && `rendered ${new Date(f.mp4).toLocaleDateString('sv')}`,
    sv.player?.duration && `${fmtShort(sv.player.duration)} long`].filter(Boolean).join(' · ');
  const desc = Object.assign(document.createElement('textarea'), { className: 'si-desc sv-desc', rows: 10, value: idea.description || '', readOnly: state.readOnly,
    placeholder: 'What this Short is, and how each clip and screenshot is used' });
  desc.oninput = () => {
    if (desc.value.trim()) idea.description = desc.value;
    else delete idea.description;
    scheduleSave();
  };
  const label = (text) => Object.assign(document.createElement('div'), { className: 'sv-info-label', textContent: text });
  pane.append(label('About'), sub, label('Music'), shortMusicRow(idea, f), label('Description'), desc);
}

// Songs already taken: file name → the Shorts (folder numbers) and other ideas using it.
function shortSongsUsed(idea) {
  const used = new Map(), add = (m, who) => m && used.set(m.split('/').pop(), [...(used.get(m.split('/').pop()) || []), who]);
  for (const f of shortsUi.folders) add(f.music, f.folder.slice(0, 3));
  for (const s of shortIdeas()) if (s !== idea && !shortFolderOf(s)) add(s.music, `"${s.title}"`);
  return used;
}
const randomFreeSong = (idea) => {
  const used = shortSongsUsed(idea), free = shortsUi.music.filter((n) => !used.has(n));
  const pool = free.length ? free : shortsUi.music;
  return pool.length ? 'shorts/music/' + pool[Math.floor(Math.random() * pool.length)] : null;
};
// An idea without a song (and without a spec that has one) gets one no Short has used yet.
function shortAutoMusic(idea) {
  if (idea.music || state.readOnly || !shortsUi.loaded || !shortsUi.music.length || shortFolderOf(idea)?.music) return;
  idea.music = randomFreeSong(idea);
  scheduleSave();
}

// The Short's song (idea.music, a shorts/music/ file, picked for it when it has none): plays
// under the preview; Claude uses it for the spec. Each song says which Shorts already use it;
// 🎲 picks another no Short has used.
function shortMusicRow(idea, folder) {
  const row = document.createElement('div');
  row.className = 'sv-music';
  const used = shortSongsUsed(idea);
  const current = idea.music || (folder?.music ?? '');
  const sel = Object.assign(document.createElement('select'), { disabled: state.readOnly, title: 'The song under this Short' });
  sel.add(new Option(folder?.music && !idea.music ? '— the spec\'s song —' : '— no music —', ''));
  for (const name of shortsUi.music) {
    const u = used.get(name)?.filter((x) => x !== folder?.folder.slice(0, 3));
    sel.add(new Option(name.replace(/\.\w+$/, '').replace(/^(\d{3})-/, '$1 · ') + (u?.length ? `  (used by ${u.join(', ')})` : ''), 'shorts/music/' + name));
  }
  sel.value = current;
  const set = (v) => {
    if (v) idea.music = v;
    else delete idea.music;
    scheduleSave();
    renderShortSide(idea);
    shortLoadSpec(idea);
  };
  sel.onchange = () => set(sel.value);
  const dice = Object.assign(document.createElement('button'), { textContent: '🎲', title: 'A song no Short has used yet', disabled: state.readOnly });
  dice.onclick = () => {
    const song = randomFreeSong(idea);
    if (song) set(song);
  };
  row.append(Object.assign(document.createElement('span'), { textContent: '♪ Music' }), sel, dice);
  if (folder && idea.music && idea.music !== folder.music) row.appendChild(Object.assign(document.createElement('span'), { className: 'si-edited', textContent: 'Changed since the spec' }));
  if (!shortsUi.music.length) row.appendChild(Object.assign(document.createElement('span'), { className: 'muted', textContent: 'No songs in shorts/music/' }));
  return row;
}

function renderShortSide(idea) {
  const { tabs, pane } = sv.el;
  if (!pane) return;
  if (pane.contains(document.activeElement) && typing()) return; // waits for the next render
  const notes = ideaNotes(idea), todo = notes.filter((n) => n.status !== 'resolved').length;
  tabs.innerHTML = '';
  for (const [k, label] of [['items', `Items (${idea.items.length})`], ['script', 'Script'], ['notes', `Notes${todo ? ` (${todo})` : ''}`], ['info', 'Info']]) {
    const b = Object.assign(document.createElement('button'), { textContent: label, className: shortsUi.side === k ? 'active' : '' });
    b.onclick = () => {
      shortsUi.side = k;
      localStorage.setItem('shortSide', k);
      renderShortSide(idea);
    };
    tabs.appendChild(b);
  }
  const scroll = pane.scrollTop;
  pane.innerHTML = '';
  if (shortsUi.side === 'items') shortItemsPane(idea, pane);
  else if (shortsUi.side === 'script') shortScriptPane(idea, pane);
  else if (shortsUi.side === 'notes') shortNotesPane(idea, pane);
  else shortInfoPane(idea, pane);
  pane.scrollTop = scroll;
  sv.live = '';
  shortOnTime(sv.player?.t ?? 0, sv.player?.playing);
}

// ------- Items: the idea's clips, screenshots and map drawings, as captured, with where the
// Short uses each (click one to go there) and today's edits (trim, draw, reorder, its point).
function shortItemsPane(idea, pane) {
  const usage = shortItemUsage(), f = shortFolderOf(idea);
  if (sp.idea === idea && sp.mode === 'edit' && !idea.items.includes(sp.item)) spStop(); // its clip was removed
  if (idea.items.some((it) => itemOpen(idea, it))) {
    const all = Object.assign(document.createElement('button'), { className: 'si-compact-all', textContent: '▴ Compact all', title: 'Fold every item back to one line' });
    all.onclick = () => {
      sv.open.clear();
      if (sp.mode === 'edit') spStop();
      sv.selected = null;
      renderShortSide(idea);
    };
    pane.appendChild(all);
  }
  idea.items.forEach((it, i) => {
    pane.appendChild(ideaItemRow(idea, it, i, usage.get(it.id) || [], f));
    if (sp.mode === 'edit' && sp.item === it) {
      pane.appendChild(sp.el);
      spControls();
    }
  });
  if (!idea.items.length) pane.appendChild(Object.assign(document.createElement('div'), { className: 'si-none',
    textContent: 'No clips yet: open a VOD (VOD Review or Stations), choose this idea under the player, and save clips and screenshots.' }));
  // The note being written sits under the item it's on.
  if (sv.composer) {
    const row = sv.composeAt && pane.querySelector(`.si-item[data-id="${sv.composeAt}"]`);
    if (row) row.after(sv.composer.el);
    else pane.prepend(sv.composer.el);
  }
}

// An item's notes, under it: each one's number, time and first line (click: show it on the frame
// and open it there, with its thread, reply box and Complete / Reopen, as in Notes).
function itemNotes(idea, it) {
  const notes = ideaNotes(idea).filter((n) => n.items?.includes(it.id)).sort((a, b) => (placeShortNote(a)?.start ?? 0) - (placeShortNote(b)?.start ?? 0));
  if (!notes.length) return null;
  const box = document.createElement('div');
  box.className = 'si-notes';
  for (const n of notes) {
    const at = placeShortNote(n);
    const b = Object.assign(document.createElement('button'), { className: `si-note st-${n.status}` + (sv.selected === n.id ? ' sel' : ''),
      title: `${SHORT_NOTE_LABEL[n.status]}\n${n.text}${n.thread?.length ? `\n— ${n.thread.at(-1).by === 'claude' ? 'Claude' : 'You'}: ${n.thread.at(-1).text}` : ''}` });
    const no = Object.assign(document.createElement('span'), { className: 'sv-note-no', textContent: `#${n.no}` });
    no.style.background = SHORT_NOTE_COLOR[n.status];
    b.append(no, Object.assign(document.createElement('code'), { textContent: at ? fmtShort(at.start) : '' }),
      Object.assign(document.createElement('span'), { className: 'si-note-text', textContent: n.text.split('\n')[0] || '(drawing)' }));
    b.onclick = (e) => {
      e.stopPropagation();
      shortSelectNote(n);
    };
    box.appendChild(b);
    if (sv.selected === n.id) {
      const card = shortNoteCard(idea, n, at);
      // Clicks and typing in it stay in it: not the item's (go to its scene, drag).
      card.onclick = (e) => e.stopPropagation();
      if (!state.readOnly) {
        card.onpointerenter = () => (card.closest('.si-item').draggable = false);
        card.onpointerleave = () => (card.closest('.si-item').draggable = true);
      }
      box.appendChild(card);
    }
  }
  return box;
}

// Where a new item goes: right after the items of the scene at the playhead (the nearest earlier
// scene with items, for one without), or first.
function shortInsertAt(idea) {
  const p = sv.player;
  for (let i = p?.spec ? p.sceneAt() : -1; i >= 0; i--) {
    const at = Math.max(-1, ...sceneItems(p.scenes[i]).map((x) => idea.items.findIndex((it) => it.id === x.id)));
    if (at >= 0) return at + 1;
  }
  return p?.spec ? 0 : idea.items.length;
}

function shortAddMap() {
  const idea = shortIdeas().find((s) => s.id === sv.id);
  if (!idea || state.readOnly) return;
  if (!idea.map) return setSaveState('This idea has no map', true);
  sv.player.pause();
  addMapDrawing(idea, shortInsertAt(idea));
}

// + Scene: a scene described in words (what you want there), for Claude to build; it shows as a
// card in the rough cut.
function shortAddScene() {
  const idea = shortIdeas().find((s) => s.id === sv.id);
  if (!idea || state.readOnly) return;
  sv.player.pause();
  const it = { id: newId(), kind: 'scene', text: '' };
  idea.items.splice(shortInsertAt(idea), 0, it);
  sv.open.add(it.id);
  touchItem(it);
  scheduleSave();
  shortsUi.side = 'items';
  localStorage.setItem('shortSide', 'items');
  renderShorts();
  const ta = sv.el.pane.querySelector(`.si-item[data-id="${it.id}"] textarea`);
  ta?.scrollIntoView({ block: 'center' });
  ta?.focus();
}

// What an item is, for its row's heading: "3. Clip 8:20:36–8:20:39 (2 s) · creator · date".
const ideaItemTitle = (idea, it, i) => it.kind === 'map' ? `${i + 1}. ${ideaKinds.map} · ${mapName(idea.map)}` : it.kind === 'scene' ? `${i + 1}. Scene (described)`
  : `${i + 1}. ${ideaKinds[it.kind]} ${ideaItemTime(it)} · ${vodCredit(it.file)}`;

// A skipped item: one row, its heading (and its point) and the button that brings it back.
function skippedItemRow(idea, it, i) {
  const r = document.createElement('div');
  r.className = 'si-item si-skipped';
  r.dataset.id = it.id;
  r.title = it.text || '';
  r.append(Object.assign(document.createElement('span'), { className: 'si-skip-tag', textContent: 'Skipped' }),
    Object.assign(document.createElement('span'), { className: 'si-skip-name', textContent: ideaItemTitle(idea, it, i) + (it.text ? ` · ${it.text.split('\n')[0]}` : '') }));
  if (!state.readOnly) {
    r.appendChild(Object.assign(document.createElement('button'), { textContent: '↺ Unskip', title: 'Use it in the Short again', onclick: (e) => {
      e.stopPropagation();
      skipIdeaItem(idea, it);
    } }));
    dragIdeaItem(r, idea, it);
  }
  return r;
}

// Items start compact (one line each, so a long list fits and reorders with a short drag); a row
// opens when clicked, or while its clip is being trimmed or one of its notes is selected.
const itemOpen = (idea, it) => sv.open.has(it.id) || (sp.mode === 'edit' && sp.item === it)
  || (!!sv.selected && ideaNotes(idea).some((n) => n.id === sv.selected && n.items?.includes(it.id)));

// A compact item: its number, kind and the first line of its text. Click: open it and go to where
// the Short shows it (or to its frame).
function compactItemRow(idea, it, i, uses) {
  const r = document.createElement('div');
  r.className = 'si-item si-compact';
  r.dataset.id = it.id;
  r.title = (it.text ? it.text + '\n\n' : '') + 'Click: open it' + (uses.length ? ' and go to where the Short shows it' : '');
  const text = it.text.split('\n')[0];
  r.append(Object.assign(document.createElement('span'), { className: 'si-no', textContent: i + 1 }),
    Object.assign(document.createElement('span'), { className: `si-kind k-${it.kind}`, textContent: it.kind === 'shot' ? 'Shot' : it.kind === 'map' ? 'Map' : ideaKinds[it.kind] }),
    Object.assign(document.createElement('span'), { className: 'si-ctext' + (text ? '' : ' muted'), textContent: text || '(no description)' }));
  r.onclick = () => {
    sv.open.add(it.id);
    if (uses.length) {
      sv.player.pause();
      sv.player.seek(uses[0].start + 1e-3);
    } else if (it.kind === 'shot') playIdeaItem(it);
    renderShortSide(idea);
  };
  if (!state.readOnly) dragIdeaItem(r, idea, it);
  return r;
}

function ideaItemRow(idea, it, i, uses, folder) {
  if (it.skip) return skippedItemRow(idea, it, i);
  if (!itemOpen(idea, it)) return compactItemRow(idea, it, i, uses);
  const r = document.createElement('div');
  const editing = sp.mode === 'edit' && sp.item === it;
  r.className = 'si-item' + (editing ? ' editing' : '');
  r.dataset.id = it.id;
  const clip = it.kind === 'clip';
  const drawable = it.kind === 'map' || (it.kind === 'shot' && it.photo);
  r.title = 'Click: fold it back to one line';
  r.onclick = () => {
    sv.open.delete(it.id);
    if (editing) spStop();
    if (sv.selected && ideaNotes(idea).some((n) => n.id === sv.selected && n.items?.includes(it.id))) sv.selected = null;
    renderShortSide(idea);
  };
  if (drawable && (it.marks?.length || it.kind === 'map')) {
    const thumb = markThumb(idea, it);
    thumb.onclick = (e) => {
      e.stopPropagation();
      openAnnotator(idea, it);
    };
    thumb.appendChild(svgEl('title')).textContent = state.readOnly ? 'See the drawing' : 'Draw circles and arrows on it';
    r.appendChild(thumb);
  } else if (it.photo) {
    const img = Object.assign(document.createElement('img'), { className: 'si-thumb', src: photoUrl(it.photo), alt: '', loading: 'lazy' });
    img.title = state.readOnly ? 'See it full size' : 'Draw circles and arrows on it';
    img.onclick = (e) => {
      e.stopPropagation();
      if (state.readOnly) openLightbox(it.photo);
      else openAnnotator(idea, it);
    };
    r.appendChild(img);
  } else r.appendChild(Object.assign(document.createElement('span'), { className: 'si-thumb si-clip', textContent: it.kind === 'scene' ? '✎' : '▶' }));
  const body = document.createElement('div');
  body.className = 'si-body';
  const head = document.createElement('div');
  head.className = 'si-head';
  head.textContent = ideaItemTitle(idea, it, i);
  if (it.marks?.length) head.textContent += ` · ✎ ${plural(it.marks.length, 'shape')}`;
  const use = document.createElement('div');
  use.className = 'si-use';
  for (const u of uses) {
    const b = Object.assign(document.createElement('button'), { className: 'si-scene', textContent: `Scene ${u.scene + 1} · ${fmtShort(u.start)}–${fmtShort(u.end)}`, title: 'Go there in the Short' });
    b.onclick = (e) => {
      e.stopPropagation();
      sv.player.pause();
      sv.player.seek(u.start + 1e-3);
    };
    use.appendChild(b);
  }
  if (!uses.length && folder) use.appendChild(Object.assign(document.createElement('span'), { className: 'si-unused', textContent: 'Not in the Short' }));
  if (folder && it.edited && Date.parse(it.edited) > folder.spec) {
    use.appendChild(Object.assign(document.createElement('span'), { className: 'si-edited', textContent: 'Edited since the spec',
      title: "The preview still shows the spec's version: Claude updates the Short from the item next time" }));
  }
  const text = document.createElement('textarea');
  text.rows = 2;
  text.value = it.text;
  text.readOnly = state.readOnly;
  text.placeholder = clip ? 'The point this clip makes' : it.kind === 'map' ? 'What the drawing shows (e.g. where enemies come from)'
    : it.kind === 'scene' ? 'What you want in this scene: what it shows and the point it makes' : 'What to explain at this pause';
  text.onclick = (e) => e.stopPropagation();
  text.oninput = () => {
    it.text = text.value;
    touchItem(it);
    scheduleSave();
    // A described scene's card in the rough cut follows the text.
    if (it.kind === 'scene' && sv.draft) {
      clearTimeout(sv.textTimer);
      sv.textTimer = setTimeout(() => shortLoadSpec(idea), 600);
    }
  };
  body.append(head, use, text);
  const notes = itemNotes(idea, it);
  if (notes) body.appendChild(notes);
  r.appendChild(body);
  if (!state.readOnly) {
    const tools = document.createElement('div');
    tools.className = 'si-tools';
    for (const [label, title, fn] of [...(clip && !hosted() ? [['✂', 'Play and trim the clip here', () => spEdit(idea, it)]] : []),
      ...(drawable ? [['✎', 'Draw circles and arrows', () => openAnnotator(idea, it)]] : []),
      ['⊘', 'Skip: keep it here but leave it out of the Short for now', () => skipIdeaItem(idea, it)],
      ['×', 'Remove', () => removeIdeaItem(idea, it)]]) {
      const b = document.createElement('button');
      b.textContent = label;
      b.title = title;
      b.onclick = (e) => {
        e.stopPropagation();
        fn();
      };
      tools.appendChild(b);
    }
    r.appendChild(tools);
    dragIdeaItem(r, idea, it);
    // Typing in the note selects text instead of dragging the clip.
    text.onpointerenter = () => (r.draggable = false);
    text.onpointerleave = () => (r.draggable = true);
  }
  return r;
}

// ------- Script: each scene's voiceover line (script.md's "**Say:**", saved there as you type;
// before there's a spec, the item's `say`), its word budget (~2.5 words/s) and what was recorded.
function shortScriptPane(idea, pane) {
  const p = sv.player, scenes = p?.scenes || [];
  const hint = (text) => pane.appendChild(Object.assign(document.createElement('p'), { className: 'sv-hint', textContent: text }));
  if (!scenes.length) return hint('No scenes yet: add clips, screenshots or map drawings to the idea.');
  if (!sv.draft && !sv.script) hint('No script.md yet: Claude writes the draft lines with the spec.');
  if (sv.draft) hint('Lines written here go with the items into the spec, as the draft script.');
  scenes.forEach((s, i) => {
    const row = document.createElement('div');
    row.className = 'sv-line';
    row.dataset.scene = i;
    const head = Object.assign(document.createElement('div'), { className: 'sv-line-head', title: 'Go to this scene' });
    head.textContent = `${i + 1}. ${sceneKind(s)} · ${fmtShort(s.start)}–${fmtShort(s.start + s.len)} (${round1(s.len)} s, ~${Math.round(s.len * 2.5)} words)`;
    head.onclick = () => {
      p.pause();
      p.seek(s.start + 1e-3);
    };
    row.appendChild(head);
    const names = sceneItems(s).map((x) => idea.items.findIndex((it) => it.id === x.id)).filter((k) => k >= 0).map((k) => `${k + 1}. ${ideaKinds[idea.items[k].kind]}`);
    if (names.length) row.appendChild(Object.assign(document.createElement('div'), { className: 'sv-line-items', textContent: names.join(' · ') }));
    const sec = sv.script?.get(i + 1);
    const item = sv.draft && idea.items.find((it) => it.id === sceneItems(s)[0]?.id);
    for (const n of sec?.notes || (item?.text ? [item.text] : [])) row.appendChild(Object.assign(document.createElement('div'), { className: 'sv-line-note', textContent: n }));
    const ta = Object.assign(document.createElement('textarea'), { className: 'sv-say', rows: 2, readOnly: state.readOnly || (!sv.draft && !sec) });
    ta.value = (sv.draft ? item?.say : sec?.say) || '';
    ta.placeholder = sv.draft || sec ? 'What you say over this scene ("(silent)" to let it play)' : sv.script ? 'No section for this scene in script.md' : '';
    const count = Object.assign(document.createElement('span'), { className: 'sv-words' });
    const counted = () => {
      const n = ta.value.trim() && ta.value.trim() !== '(silent)' ? ta.value.trim().split(/\s+/).length : 0;
      count.textContent = `${n} / ~${Math.round(s.len * 2.5)} words`;
      count.classList.toggle('over', n > s.len * 2.5 + 1);
    };
    counted();
    ta.oninput = () => {
      counted();
      if (!sv.draft) return;
      if (ta.value.trim()) item.say = ta.value;
      else delete item.say;
      scheduleSave();
    };
    ta.onchange = async () => {
      if (sv.draft || !sec) return;
      try {
        const res = await fetch('api/short-script', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ folder: sv.folder, scene: i + 1, say: ta.value }) });
        if (!res.ok) throw new Error((await res.json()).error || res.statusText);
        sec.say = ta.value.trim();
        setSaveState(`Scene ${i + 1}'s line saved to script.md`);
      } catch (e) {
        setSaveState('Saving the line failed: ' + e.message, true);
      }
    };
    row.append(ta, count);
    // What was recorded over it (the captions).
    const said = (sv.words || []).filter((w) => p.voiceT?.ranges.some((r) => r.scene === i && !r.silent && w.t >= r.a - 0.05 && w.t < r.b)).map((w) => w.w).join(' ');
    if (said) row.appendChild(Object.assign(document.createElement('div'), { className: 'sv-said', textContent: `Recorded: ${said}` }));
    pane.appendChild(row);
  });
}

// ------- Notes on the Short (as the Trailer Studio's): on a frame or an In → Out interval, with
// shapes drawn on the frame, or on the whole Short. open (waiting on Claude) → addressed (Claude
// changed something: check it) → resolved; replies make a thread.
const shortNotes = () => (state.shortNotes ??= { version: 1, notes: [] }).notes;

function shortAddNote(idea, fields) {
  const no = Math.max(0, ...ideaNotes(idea).map((n) => n.no || 0)) + 1;
  const note = { id: newId(), idea: idea.id, no, t: null, scene: null, items: [], shapes: [], text: '', status: 'open', created: new Date().toISOString(), thread: [], ...fields };
  if (sv.folder) note.spec = sv.folder;
  shortNotes().push(note);
  scheduleShortNoteSave();
  renderShortsList();
  renderShortHead(idea);
  renderShortSide(idea);
  renderShortBar();
  return note;
}

function updateShortNote(n, patch) {
  Object.assign(n, patch);
  scheduleShortNoteSave();
  const idea = shortIdeas().find((s) => s.id === n.idea);
  renderShortsList();
  if (idea) {
    renderShortHead(idea);
    renderShortSide(idea);
  }
  renderShortBar();
}

// Where a note sits in the Short now: { start, end } (s), from its scene and the time into it
// (so it moves with the scene when the timing changes), else its time; null on the whole Short.
function placeShortNote(n) {
  const s = n.scene != null && sv.player?.scenes[n.scene];
  const start = s ? s.start + (n.st ?? 0) : n.t;
  if (start == null) return null;
  return { start, end: n.t2 != null ? start + (n.t2 - n.t) : start };
}

function shortNotesPane(idea, pane) {
  const notes = ideaNotes(idea).map((n) => ({ n, at: placeShortNote(n) }))
    .sort((a, b) => (a.at?.start ?? -1) - (b.at?.start ?? -1) || a.n.no - b.n.no);
  const counts = { todo: notes.filter((x) => x.n.status !== 'resolved').length, resolved: notes.filter((x) => x.n.status === 'resolved').length, all: notes.length };
  const filters = document.createElement('div');
  filters.className = 'sv-filters';
  for (const [k, label] of [['todo', 'To do'], ['resolved', 'Complete'], ['all', 'All']]) {
    const b = Object.assign(document.createElement('button'), { className: shortsUi.noteFilter === k ? 'active' : '', textContent: `${label} ${counts[k]}` });
    b.onclick = () => {
      shortsUi.noteFilter = k;
      renderShortSide(idea);
    };
    filters.appendChild(b);
  }
  pane.appendChild(filters);
  const shown = notes.filter((x) => shortsUi.noteFilter === 'all' || (shortsUi.noteFilter === 'resolved') === (x.n.status === 'resolved'));
  if (!shown.length) pane.appendChild(Object.assign(document.createElement('p'), { className: 'sv-hint',
    textContent: shortsUi.noteFilter === 'todo' ? 'Nothing to do. Pause on a frame and press N (or + Note) to write one.' : 'No notes here.' }));
  for (const { n, at } of shown) pane.appendChild(shortNoteCard(idea, n, at));
  if (!state.readOnly) {
    const general = Object.assign(document.createElement('input'), { type: 'text', className: 'sv-general', placeholder: 'A note on the whole Short…' });
    general.onkeydown = (e) => {
      e.stopPropagation();
      if (e.key !== 'Enter' || !general.value.trim()) return;
      shortAddNote(idea, { text: general.value.trim() });
    };
    pane.appendChild(general);
  }
}

function shortNoteCard(idea, n, at) {
  const card = document.createElement('article');
  card.className = `sv-note st-${n.status}` + (sv.selected === n.id ? ' sel' : '');
  const head = Object.assign(document.createElement('div'), { className: 'sv-note-head', title: 'Show it on the frame' });
  const no = Object.assign(document.createElement('span'), { className: 'sv-note-no', textContent: `#${n.no}` });
  no.style.background = SHORT_NOTE_COLOR[n.status];
  head.appendChild(no);
  const when = !at ? 'whole Short' : n.t2 != null ? `${fmtShort(at.start)}–${fmtShort(at.end)}` : fmtShort(at.start);
  head.append(Object.assign(document.createElement('code'), { textContent: when }));
  if (n.scene != null) head.append(Object.assign(document.createElement('span'), { className: 'muted', textContent: `scene ${n.scene + 1}` }));
  const names = (n.items || []).map((id) => idea.items.findIndex((it) => it.id === id)).filter((k) => k >= 0).map((k) => `item ${k + 1}`);
  if (names.length) head.append(Object.assign(document.createElement('span'), { className: 'muted', textContent: names.join(', ') }));
  if (n.shapes?.length) head.append(Object.assign(document.createElement('span'), { className: 'muted', textContent: n.shapes.map((s) => s.id).join(' ') }));
  const st = Object.assign(document.createElement('span'), { className: 'sv-note-status', textContent: SHORT_NOTE_LABEL[n.status] });
  st.style.color = SHORT_NOTE_COLOR[n.status];
  head.appendChild(st);
  head.onclick = () => shortSelectNote(n);
  card.appendChild(head);
  const text = Object.assign(document.createElement('textarea'), { className: 'sv-note-text', value: n.text, rows: Math.min(6, n.text.split('\n').length + 1), readOnly: state.readOnly });
  text.onchange = () => updateShortNote(n, { text: text.value.trim() });
  card.appendChild(text);
  for (const m of n.thread || []) {
    const msg = Object.assign(document.createElement('div'), { className: `sv-msg by-${m.by}` });
    msg.append(Object.assign(document.createElement('b'), { textContent: m.by === 'claude' ? 'Claude' : 'You' }),
      Object.assign(document.createElement('span'), { className: 'muted', textContent: ` · ${new Date(m.at).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}` }),
      Object.assign(document.createElement('div'), { textContent: m.text }));
    card.appendChild(msg);
  }
  if (!state.readOnly) {
    const acts = document.createElement('div');
    acts.className = 'sv-note-acts';
    const act = (label, fn, cls = '') => acts.appendChild(Object.assign(document.createElement('button'), { textContent: label, className: cls, onclick: fn }));
    if (n.status === 'addressed') {
      act('✓ Mark complete', () => updateShortNote(n, { status: 'resolved' }), 'primary');
      act('Reopen', () => updateShortNote(n, { status: 'open' }));
    } else if (n.status === 'resolved') act('Reopen', () => updateShortNote(n, { status: 'open' }));
    else act('✓ Complete', () => updateShortNote(n, { status: 'resolved' }));
    act('Delete', () => {
      if (!confirm(`Delete note #${n.no}?`)) return;
      state.shortNotes.notes = shortNotes().filter((x) => x !== n);
      if (sv.selected === n.id) sv.selected = null;
      scheduleShortNoteSave();
      renderShorts();
    }, 'danger');
    card.appendChild(acts);
    const reply = Object.assign(document.createElement('input'), { type: 'text', className: 'sv-reply', placeholder: n.status === 'addressed' ? "Not quite? Say what's still off…" : 'Reply…' });
    reply.onkeydown = (e) => {
      e.stopPropagation();
      if (e.key !== 'Enter' || !reply.value.trim()) return;
      updateShortNote(n, { thread: [...(n.thread || []), { by: 'you', text: reply.value.trim(), at: new Date().toISOString() }], ...(n.status === 'addressed' && { status: 'open' }) });
    };
    card.appendChild(reply);
  }
  return card;
}

function shortSelectNote(n) {
  sv.selected = sv.selected === n.id ? null : n.id;
  const at = sv.selected && placeShortNote(n);
  if (at) {
    sv.player.pause();
    sv.player.seek(at.start + 1e-3);
  }
  const idea = shortIdeas().find((s) => s.id === n.idea);
  if (idea) renderShortSide(idea);
  renderShortBar();
}

function shortNewNote(range) {
  const p = sv.player, idea = shortIdeas().find((s) => s.id === sv.id);
  if (!p?.spec || sv.composer || !idea || state.readOnly) return;
  p.pause();
  const t = range?.from ?? p.t;
  if (range) p.seek(range.from + 1e-3);
  const i = p.sceneAt(t), s = p.scenes[i];
  const label = range ? `${fmtShort(range.from)}–${fmtShort(range.to)} · scene ${i + 1}` : `${fmtShort(t)} · scene ${i + 1}`;
  sv.overlay.show([]);
  // Written under the item on screen (or the scene's first item), in Items.
  sv.composeAt = shortItemsAt(t)[0] || sceneItems(s)[0]?.id || null;
  sv.composer = openNoteComposer({
    label, interval: !!range, overlay: sv.overlay,
    onSave: ({ shapes, text }) => {
      sv.composer = null;
      const r3 = (x) => Math.round(x * 1000) / 1000;
      document.activeElement?.blur(); // the side redraws with the note under its item
      shortAddNote(idea, { t: r3(t), ...(range && { t2: r3(range.to) }), scene: i, st: r3(t - s.start), items: shortItemsAt(t), shapes, text });
    },
    onCancel: () => {
      sv.composer = null;
      sv.live = '';
      shortOnTime(p.t, p.playing);
    },
  });
  shortsUi.side = 'items';
  localStorage.setItem('shortSide', 'items');
  renderShortSide(idea);
  sv.composer.el.scrollIntoView({ block: 'nearest' });
}

function shortMarkIn() {
  if (!sv.player?.spec || sv.composer) return;
  sv.inPoint = sv.player.t;
  sv.el.inBtn.classList.add('active');
  shortOnTime(sv.player.t, sv.player.playing);
}
function shortMarkOut() {
  if (sv.inPoint == null) return shortMarkIn();
  const [from, to] = [Math.min(sv.inPoint, sv.player.t), Math.max(sv.inPoint, sv.player.t)];
  shortClearIn();
  if (to - from < 1 / 30) return shortNewNote();
  shortNewNote({ from, to });
}
function shortClearIn() {
  sv.inPoint = null;
  sv.el.inBtn?.classList.remove('active');
  if (sv.el.pending) sv.el.pending.hidden = true;
}

// The bar under the player: the scenes, the notes above them, the playhead.
function renderShortBar() {
  const p = sv.player, e = sv.el;
  if (!p || !e.bar) return;
  const D = p.duration || 1, pct = (x) => `${(100 * x) / D}%`;
  e.bar.replaceChildren(...p.scenes.map((s, i) => {
    const seg = Object.assign(document.createElement('div'), { className: 'sv-seg', title: `Scene ${i + 1}: ${sceneKind(s)}${s.note ? ' · ' + s.note : ''}` });
    seg.dataset.scene = i;
    Object.assign(seg.style, { left: pct(s.start), width: pct(s.len) });
    seg.appendChild(Object.assign(document.createElement('span'), { textContent: `${i + 1}` }));
    return seg;
  }), e.headPos);
  const idea = shortIdeas().find((s) => s.id === sv.id);
  e.marks.replaceChildren(...(idea ? ideaNotes(idea) : []).flatMap((n) => {
    const at = placeShortNote(n);
    if (!at) return [];
    const m = Object.assign(document.createElement('div'), { className: `sv-mark ${n.t2 != null ? 'band' : 'pin'}${sv.selected === n.id ? ' sel' : ''}`, title: `#${n.no} ${n.text}` });
    Object.assign(m.style, { left: pct(at.start), background: SHORT_NOTE_COLOR[n.status], ...(n.t2 != null && { width: pct(Math.max(at.end - at.start, D / 400)) }) });
    m.onpointerdown = (ev) => {
      ev.stopPropagation();
      shortSelectNote(n);
    };
    return [m];
  }), e.pending);
  renderShortMode();
  e.warn.textContent = (p.warnings || []).join(' · ');
  sv.live = '';
  shortOnTime(p.t, p.playing);
}

// The Preview / Render switch: shown once the Short has a rendered mp4; it says when the spec
// changed after that render (the render is older than what the preview shows).
function renderShortMode() {
  const e = sv.el, p = sv.player, idea = shortIdeas().find((s) => s.id === sv.id);
  const f = idea && shortFolderOf(idea);
  e.mode.replaceChildren();
  if (!f?.mp4) return;
  const stale = f.spec > f.mp4 || (f.voice ?? 0) > f.mp4 || (f.words ?? 0) > f.mp4;
  for (const [on, label, tip] of [[false, 'Preview', 'Drawn live from the spec: your changes show right away'],
    [true, 'Render', `The rendered mp4 (${new Date(f.mp4).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })})${stale ? ': the spec changed since' : ''}`]]) {
    const b = Object.assign(document.createElement('button'), { textContent: label + (on && stale ? ' (older)' : ''), title: tip, className: p.useRender === on ? 'active' : '' });
    b.onclick = () => {
      localStorage.setItem('shortRender', on ? '1' : '0');
      p.showRender(on);
      renderShortMode();
    };
    e.mode.appendChild(b);
  }
}

// Every frame while it plays (and on a seek): the playhead, the time, the items and script line
// lit for the scene on screen, and the notes' shapes on the frame.
function shortOnTime(t, playing) {
  const p = sv.player, e = sv.el;
  if (!p || !e.bar) return;
  const D = p.duration || 1, i = p.sceneAt(t), s = p.scenes[i];
  e.headPos.style.left = `${(100 * t) / D}%`;
  e.time.textContent = `${fmtShort(t)} / ${fmtShort(p.duration)}`;
  e.scene.textContent = s ? `Scene ${i + 1} · ${sceneKind(s)}` : '';
  e.play.textContent = playing ? '❚❚' : '▶';
  if (sv.inPoint != null) {
    const [a, b] = [Math.min(sv.inPoint, t), Math.max(sv.inPoint, t)];
    Object.assign(e.pending.style, { left: `${(100 * a) / D}%`, width: `${Math.max((b - a) / D, 0.002) * 100}%`, background: SHORT_NOTE_COLOR.open });
    e.pending.hidden = false;
  }
  const ids = shortItemsAt(t);
  const idea = shortIdeas().find((x) => x.id === sv.id);
  const shown = sv.composer || !idea ? [] : ideaNotes(idea).filter((n) => {
    if (!n.shapes?.length || (n.status === 'resolved' && sv.selected !== n.id)) return false;
    const at = placeShortNote(n);
    if (!at) return false;
    if (sv.selected === n.id) return true;
    return n.t2 != null ? t >= at.start && t <= at.end : Math.abs(t - at.start) < 1.5 / 30;
  });
  const key = [i, ids.join(), shown.map((n) => n.id + n.status).join()].join('|');
  if (key === sv.live) return;
  sv.live = key;
  for (const r of e.pane.querySelectorAll('.si-item')) r.classList.toggle('live', ids.includes(r.dataset.id));
  for (const r of e.pane.querySelectorAll('.sv-line')) r.classList.toggle('live', Number(r.dataset.scene) === i);
  for (const r of e.bar.querySelectorAll('.sv-seg')) r.classList.toggle('on', Number(r.dataset.scene) === i);
  // Follow the playing scene's item or line in the list.
  if (playing) e.pane.querySelector('.si-item.live, .sv-line.live')?.scrollIntoView({ block: 'nearest' });
  if (!sv.composer) sv.overlay.show(shown.map((n) => ({ shapes: n.shapes, color: SHORT_NOTE_COLOR[n.status], prefix: String(n.no) })));
}

// Keys on the Shorts tab's player (not while trimming a clip, drawing, or typing).
function onShortViewKey(e) {
  const p = sv.player;
  if (state.page !== 'shorts' || !p?.spec || sp.mode || annOpen() || !$('lightbox').hidden) return;
  if (e.target.matches('input, select, textarea')) return;
  if (sv.composer?.key(e)) return e.preventDefault(), e.stopPropagation();
  if (e.metaKey || e.ctrlKey) return;
  const i = p.sceneAt(), s = p.scenes[i];
  if (e.code === 'Space') p.toggle();
  else if (e.code === 'ArrowRight' && e.shiftKey) p.seek(p.scenes[i + 1]?.start ?? p.duration);
  else if (e.code === 'ArrowLeft' && e.shiftKey) p.seek(p.t - s.start > 0.25 ? s.start : p.scenes[Math.max(0, i - 1)].start);
  else if (e.code === 'ArrowRight') e.altKey ? p.seek(p.t + 1) : p.step(1);
  else if (e.code === 'ArrowLeft') e.altKey ? p.seek(p.t - 1) : p.step(-1);
  else if (e.code === 'Home') p.seek(0);
  else if (e.code === 'KeyN') shortNewNote();
  else if (e.code === 'KeyI') shortMarkIn();
  else if (e.code === 'KeyO') shortMarkOut();
  else if (e.code === 'KeyM') sv.el.mute.click();
  else if (e.code === 'Escape' && (sv.inPoint != null || sv.selected)) {
    shortClearIn();
    sv.selected = null;
    renderShortBar();
    const idea = shortIdeas().find((x) => x.id === sv.id);
    if (idea) renderShortSide(idea);
  } else return;
  e.preventDefault();
  e.stopPropagation();
}

// Drag a clip or screenshot to its place in the Short; it lands above or below the row it's
// dropped on, whichever half the pointer is in.
let ideaDrag = null; // { idea, it } while dragging
function dragIdeaItem(r, idea, it) {
  r.draggable = true;
  const clear = () => r.classList.remove('drop-before', 'drop-after');
  const after = (e) => e.clientY > r.getBoundingClientRect().top + r.offsetHeight / 2;
  r.addEventListener('dragstart', (e) => {
    ideaDrag = { idea, it };
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', it.id);
    r.classList.add('dragging');
  });
  r.addEventListener('dragend', () => {
    ideaDrag = null;
    for (const x of document.querySelectorAll('.si-item.dragging, .si-item.drop-before, .si-item.drop-after'))
      x.classList.remove('dragging', 'drop-before', 'drop-after');
  });
  r.addEventListener('dragover', (e) => {
    if (ideaDrag?.idea !== idea || ideaDrag.it === it) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const a = after(e);
    r.classList.toggle('drop-after', a);
    r.classList.toggle('drop-before', !a);
  });
  r.addEventListener('dragleave', (e) => {
    if (!r.contains(e.relatedTarget)) clear();
  });
  r.addEventListener('drop', (e) => {
    e.preventDefault();
    clear();
    if (ideaDrag?.idea === idea) dropIdeaItem(idea, ideaDrag.it, it, after(e));
  });
}

// ------- Shorts tab clip trimmer
// Under a clip in the Items list (`edit`): play it in its VOD, trim its In / Out, split it, or
// save a frame as a screenshot.
const sp = { mode: null, idea: null, item: null, cur: 0, stopAt: null, win: null, el: null, raf: 0 };
const fmtTenth = (t, d) => {
  const r = round1(t);
  return fmtTime(r, d) + '.' + (Math.round(r * 10) % 10);
};
const spVideo = () => sp.videos[sp.cur];

function spInit() {
  if (sp.el) return;
  sp.el = document.createElement('div');
  sp.el.className = 'si-player';
  sp.el.onclick = (e) => e.stopPropagation();
  const stage = document.createElement('div');
  stage.className = 'si-stage';
  sp.videos = [0, 1].map(() => {
    const v = document.createElement('video');
    v.preload = 'auto';
    v.playsInline = true;
    v.hidden = true;
    // A seek asked for before the video was loaded.
    v.addEventListener('loadedmetadata', () => v.wantT != null && (v.currentTime = v.wantT));
    v.onplay = v.onpause = () => spControls();
    v.onerror = () => v.dataset.file && setSaveState('Could not play ' + v.dataset.file, true);
    stage.appendChild(v);
    return v;
  });
  sp.bar = document.createElement('div');
  sp.bar.className = 'si-bar';
  sp.bar.onpointerdown = (e) => {
    sp.bar.setPointerCapture(e.pointerId);
    spScrub(e);
    sp.bar.onpointermove = spScrub;
  };
  sp.bar.onpointerup = () => (sp.bar.onpointermove = null);
  sp.controls = document.createElement('div');
  sp.controls.className = 'si-controls';
  sp.el.append(stage, sp.bar, sp.controls);
}

// Load `file` in `v` and seek it to `t`, paused.
function spCue(v, file, t) {
  if (v.dataset.file !== file) {
    v.dataset.file = file;
    v.src = vodSrc(file);
  }
  v.pause();
  v.wantT = t;
  if (v.readyState > 0) v.currentTime = t;
}

function spShow(i) {
  sp.cur = i;
  sp.videos[i].hidden = false;
  sp.videos[1 - i].hidden = true;
  sp.videos[1 - i].pause();
}

function spOpen(mode, idea, item = null) {
  spInit();
  Object.assign(sp, { mode, idea, item, stopAt: null });
  sv.player?.pause();
  cancelAnimationFrame(sp.raf);
  sp.raf = requestAnimationFrame(spFrame);
}

function spStop() {
  if (!sp.mode) return;
  cancelAnimationFrame(sp.raf);
  for (const v of sp.videos) v.pause();
  Object.assign(sp, { mode: null, idea: null, item: null });
  sp.el.remove();
}

// Click a clip: the player under it (click again to close it), playing the clip once.
function spEdit(idea, it) {
  if (sp.mode === 'edit' && sp.item === it) {
    spStop();
    return renderShorts();
  }
  spOpen('edit', idea, it);
  sp.win = null;
  spWindow();
  spCue(sp.videos[0], it.file, it.t);
  spShow(0);
  sp.videos[0].controls = true;
  renderShorts();
  spPlayClip();
}

// The scrub bar's span: the clip and 10 s either side, growing as the clip's In / Out move.
function spWindow() {
  const it = sp.item;
  const [a, b] = sp.win || [Infinity, -Infinity];
  sp.win = [Math.max(0, Math.min(a, it.t - 10)), Math.max(b, it.end + 10)];
}

function spPlayClip() {
  const v = spVideo();
  if (v.readyState > 0) v.currentTime = sp.item.t;
  else v.wantT = sp.item.t;
  sp.stopAt = sp.item.end;
  v.play().catch(() => {});
}

function spToggle() {
  const v = spVideo();
  if (!v.paused) return v.pause();
  sp.stopAt = sp.mode === 'edit' && v.currentTime < sp.item.end - 0.05 ? sp.item.end : null;
  v.play().catch(() => {});
}

// Set the clip's In / Out (`which`: 't' or 'end') to `t` and show that frame.
function spSet(which, t) {
  const it = sp.item;
  t = round1(Math.max(0, t));
  if (which === 't' ? t > it.end - 0.2 : t < it.t + 0.2) return setSaveState(which === 't' ? 'In must be before Out' : 'Out must be after In', true);
  it[which] = t;
  touchItem(it);
  spVideo().pause();
  spVideo().currentTime = t;
  spWindow();
  scheduleSave();
  renderShorts();
}

// Split the clip at the playhead into two, one after the other in the Short (same point to start).
function spSplit() {
  const it = sp.item, idea = sp.idea;
  const p = round1(spVideo().currentTime);
  if (!(p >= it.t + 0.2 && p <= it.end - 0.2)) return setSaveState('Move the playhead inside the clip to split it', true);
  spVideo().pause();
  idea.items.splice(idea.items.indexOf(it) + 1, 0, { ...it, id: newId(), t: p });
  it.end = p;
  touchItem(it);
  scheduleSave();
  setSaveState(`Split at ${fmtTenth(p)}: two clips`);
  renderShorts();
}

// A screenshot of the frame at the playhead (the server's ffmpeg), as an item of its own
// after the clip (and after the clip's earlier screenshots), to draw on.
async function spShot() {
  const it = sp.item, idea = sp.idea;
  if (sp.busy) return;
  spVideo().pause();
  const t = round1(spVideo().currentTime);
  sp.busy = true;
  spControls();
  try {
    setSaveState('Saving screenshot…');
    const res = await fetch('api/frame', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ file: it.file, t }) });
    const j = await res.json();
    if (!res.ok) throw new Error(j.error || res.statusText);
    const fromClip = (x) => x?.kind === 'shot' && x.file === it.file && x.t >= it.t && x.t <= t;
    let at = idea.items.indexOf(it) + 1 || idea.items.length;
    while (fromClip(idea.items[at])) at++;
    idea.items.splice(at, 0, { id: newId(), kind: 'shot', file: it.file, t, text: '', photo: j.file });
    scheduleSave();
    renderCapture();
    setSaveState(`Screenshot at ${fmtTenth(t)} saved as item ${at + 1}`);
  } catch (e) {
    setSaveState('Screenshot failed: ' + e.message, true);
  } finally {
    sp.busy = false;
    renderShorts();
  }
}

function spScrub(e) {
  const r = sp.bar.getBoundingClientRect();
  const f = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
  sp.stopAt = null;
  spVideo().currentTime = sp.win[0] + f * (sp.win[1] - sp.win[0]);
}

// Every frame: the playhead, the time, and the clip's end (pause there).
function spFrame() {
  sp.raf = requestAnimationFrame(spFrame);
  const v = spVideo();
  if (sp.stopAt != null && !v.paused && v.currentTime >= sp.stopAt) {
    v.pause();
    sp.stopAt = null;
  }
  spDraw();
}

function spDraw() {
  const v = spVideo();
  const head = sp.bar.querySelector('.si-head-pos'), time = sp.controls.querySelector('.si-now');
  if (head) head.style.left = (100 * (v.currentTime - sp.win[0])) / (sp.win[1] - sp.win[0]) + '%';
  if (time) time.textContent = fmtTenth(v.currentTime, vodEntry(sp.item.file)?.duration);
}

// The bar and buttons for the mode.
function spControls() {
  if (!sp.mode) return;
  const c = sp.controls;
  const btn = (label, title, fn, cls = '') => {
    const b = document.createElement('button');
    b.textContent = label;
    b.title = title;
    b.className = cls;
    b.onclick = fn;
    return b;
  };
  const row = (...els) => {
    const r = document.createElement('div');
    r.className = 'si-crow';
    r.append(...els);
    return r;
  };
  const span = (cls, text = '') => Object.assign(document.createElement('span'), { className: cls, textContent: text });
  const playing = !spVideo().paused;
  c.innerHTML = '';
  sp.bar.innerHTML = '';
  {
    const it = sp.item, d = vodEntry(it.file)?.duration, [w0, w1] = sp.win;
    const pct = (t) => (100 * (t - w0)) / (w1 - w0) + '%';
    const clip = span('si-bar-clip');
    clip.style.left = pct(it.t);
    clip.style.right = `calc(100% - ${pct(it.end)})`;
    sp.bar.append(clip, span('si-head-pos'), span('si-bar-l', fmtTime(w0, d)), span('si-bar-r', fmtTime(w1, d)));
    const edge = (which, label) => row(span('si-edge', `${label} ${fmtTenth(it[which], d)}`),
      btn('−1', '1 s earlier', () => spSet(which, it[which] - 1)), btn('−.1', '0.1 s earlier', () => spSet(which, it[which] - 0.1)),
      btn(`Set ${label}`, `${label} at the playhead (${label[0]})`, () => spSet(which, spVideo().currentTime), 'primary'),
      btn('+.1', '0.1 s later', () => spSet(which, it[which] + 0.1)), btn('+1', '1 s later', () => spSet(which, it[which] + 1)));
    c.append(
      row(btn(playing ? '⏸ Pause' : '▶ Play', 'Play / pause (Space)', spToggle), btn('↺ Play clip', 'Play the clip from its In to its Out', spPlayClip),
        span('si-now'), span('si-len', `${round1(it.end - it.t)} s`)),
      edge('t', 'In'), edge('end', 'Out'),
      row(btn('✂ Split here', 'Split the clip in two at the playhead (S)', spSplit),
        btn(sp.busy ? 'Saving…' : '📷 Screenshot', 'Save the frame at the playhead as a screenshot after this clip, to draw on (C)', spShot),
        btn('Open in VOD Review', 'Go to this clip in VOD Review', () => playIdeaItem(it)), btn('Done', 'Close the player (Esc)', () => (spStop(), renderShorts()))));
  }
  spDraw();
}

// Shorts tab, with the player open: Space, ←→ (1 s; Shift 0.1 s), I / O / S / C (a clip), Esc.
function onShortsKey(e) {
  if (state.page !== 'shorts' || !sp.mode || !$('lightbox').hidden || e.target.matches('input, select, textarea')) return;
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const v = spVideo(), k = e.key.toLowerCase();
  if (k === ' ' || k === 'k') spToggle();
  else if (k === 'escape') spStop(), renderShorts();
  else if (sp.mode !== 'edit') return;
  else if (k === 'arrowleft' || k === 'arrowright') {
    sp.stopAt = null;
    v.currentTime += (k === 'arrowleft' ? -1 : 1) * (e.shiftKey ? 0.1 : 1);
  } else if (k === 'i') spSet('t', v.currentTime);
  else if (k === 'o') spSet('end', v.currentTime);
  else if (k === 's') spSplit();
  else if (k === 'c') spShot();
  else return;
  e.preventDefault();
  e.stopPropagation();
}

// ------- Drawings on a Short idea's screenshots and maps
// Circles and arrows over a screenshot or the idea's map, kept as shapes (the picture
// stays as it is) so the Short can draw them in, one after another in their order:
// it.marks = [{ id, type: 'ring', c: [x, y], rx, ry, color } | { id, type: 'arrow', from: [x, y], to, color }
//   | { id, type: 'box', a: [x, y], b (opposite corners), color } | { id, type: 'poly', pts: [[x, y], …], color }
//   | { id, type: 'cone', c: [x, y] (the player), to (where they look; its length the cone's), color }
//   | { id, type: 'route', pts: [[x, y], …] (an arrow with corners, to its last point), color }]
// (view cones and routes on maps only). A screenshot's `crop` [x, y, w] is the 4:5 part the Short shows
// (its px, height w × 5/4; smaller than the frame's height zooms in): the centre, full
// height, when there's none (an older `cropX` is its left edge at full height).
// A screenshot's are in its pixels (the VOD frame, it.size = [w, h]); a map's (an item
// { kind: 'map', text, marks }) in frame px (north-up, origin at the map's centre), like a
// Short spec's arrows and views. tools/shorts/idea-marks.mjs turns them into spec entries.
const MARK_COLORS = [['#f5c518', 'Yellow'], ['#ff2d9b', 'Pink'], ['#ff6b81', 'Red (enemies)'], ['#3cc8ff', 'Cyan'], ['#ffffff', 'White'], [VIEW_COLOR, 'Purple (player view)']];
const MARK_DARK = 'rgba(17,19,23,0.9)';
const SVG_NS = 'http://www.w3.org/2000/svg';
const svgEl = (tag, attrs = {}) => {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
};
const shotSize = (it) => it.size || [1920, 1080];
const CROP_ZOOM_MAX = 4;
// A screenshot's 4:5 crop [x, y, w, h] (its px), kept inside the frame.
function shotCrop(it) {
  const [W, H] = shotSize(it), full = (H * 4) / 5;
  const [x, y, w] = it.crop || [it.cropX ?? (W - full) / 2, 0, full];
  const cw = Math.min(Math.max(w, full / CROP_ZOOM_MAX), full), ch = (cw * 5) / 4;
  return [Math.min(Math.max(x, 0), W - cw), Math.min(Math.max(y, 0), H - ch), cw, ch];
}

// What a drawing is drawn on: { box: [x, y, w, h] (all of it), g (the picture), crop (a
// screenshot: the 4:5 part the Short shows), u (a screenshot: its px per Short px) }.
function markBackdrop(idea, it) {
  if (it.kind === 'shot') {
    const [w, h] = shotSize(it), crop = shotCrop(it);
    const g = svgEl('g');
    g.appendChild(svgEl('image', { href: photoUrl(it.photo), width: w, height: h }));
    return { box: [0, 0, w, h], g, crop, u: crop[2] / 1080 };
  }
  const map = state.maps.find((m) => m.id === idea.map), m = state.data.maps[idea.map];
  const { width: W, height: H } = m.imageSize, { width: gw, height: gh } = m.gridSize;
  const g = svgEl('g');
  const img = svgEl('g', { transform: `rotate(${m.rotation || 0}) translate(${-W / 2} ${-H / 2})` });
  img.appendChild(svgEl('image', { href: 'images/' + encodeURIComponent(map.file), width: W, height: H }));
  (m.zones || []).forEach((z, i) => {
    const d = z.polygons.map((poly) => 'M' + poly.map(([x, y]) => `${x} ${y}`).join('L') + 'Z').join('');
    img.appendChild(svgEl('path', { d, fill: 'none', stroke: `hsla(${(i * 137.5) % 360}, 90%, 65%, 0.7)`, 'stroke-width': 1.5, 'vector-effect': 'non-scaling-stroke' }));
  });
  for (const p of m.pois.filter((p) => p.type === 'cashout_station')) {
    const hot = p.id === idea.poi;
    img.appendChild(svgEl('circle', { cx: p.imagePos.x, cy: p.imagePos.y, r: hot ? 26 : 16, fill: hot ? 'rgba(245,197,24,0.35)' : 'rgba(255,255,255,0.2)',
      stroke: hot ? '#f5c518' : '#fff', 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke' }));
  }
  g.appendChild(img);
  return { box: [-gw / 2, -gh / 2, gw, gh], g };
}

// One shape, `u` units per px of line: a dark outline under the colour, as the Short draws it.
// On a screenshot the sizes follow make-short's rings and freeze arrows; on a map its route arrows.
function markShape(m, u, onMap) {
  const g = svgEl('g', { 'data-id': m.id, class: 'an-mark' });
  if (m.type === 'cone') {
    // The player's view: a see-through wedge with an outline, a dot where they stand.
    const { r, ends: [[x0, y0], [x1, y1]] } = coneEdges(m);
    const d = `M${m.c[0]} ${m.c[1]}L${x0} ${y0}A${r} ${r} 0 0 1 ${x1} ${y1}Z`;
    g.append(svgEl('path', { d, fill: m.color, 'fill-opacity': 0.32, stroke: MARK_DARK, 'stroke-width': 9 * u, 'stroke-linejoin': 'round' }),
      svgEl('path', { d, fill: 'none', stroke: m.color, 'stroke-width': 5 * u, 'stroke-linejoin': 'round' }),
      svgEl('circle', { cx: m.c[0], cy: m.c[1], r: 9 * u, fill: m.color, stroke: MARK_DARK, 'stroke-width': 4 * u }));
    return g;
  }
  if (m.type === 'box' || m.type === 'poly') {
    // A polygon being drawn is still open: its last point follows the pointer.
    const at = { points: markPts(m).map((p) => p.join(',')).join(' '), fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
    const tag = m.open ? 'polyline' : 'polygon';
    const [lw, dark] = onMap ? [5, 9] : [8, 16];
    g.append(svgEl(tag, { ...at, stroke: MARK_DARK, 'stroke-width': dark * u }), svgEl(tag, { ...at, stroke: m.color, 'stroke-width': lw * u }));
    return g;
  }
  if (m.type === 'ring') {
    const at = { cx: m.c[0], cy: m.c[1], rx: Math.max(m.rx, 1), ry: Math.max(m.ry, 1), fill: 'none' };
    const [lw, dark] = onMap ? [5, 9] : [8, 16];
    g.append(svgEl('ellipse', { ...at, stroke: MARK_DARK, 'stroke-width': dark * u }), svgEl('ellipse', { ...at, stroke: m.color, 'stroke-width': lw * u }));
    return g;
  }
  // An arrow, or a route's along its corners (repeated points dropped): the head on the last leg.
  let pts = m.type === 'route' ? m.pts.filter((q, k) => !k || q[0] !== m.pts[k - 1][0] || q[1] !== m.pts[k - 1][1]) : [m.from, m.to];
  if (pts.length < 2) pts = [pts[0], pts[0]];
  const [x0, y0] = pts[pts.length - 2], [x1, y1] = pts[pts.length - 1];
  const len = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / len, uy = (y1 - y0) / len;
  const [lw, dark, head] = onMap ? [9, 14, 26] : [18, 30, 54];
  const h = Math.min(head * u, len), nx = x1 - ux * h * 0.8, ny = y1 - uy * h * 0.8;
  const tip = [[x1, y1], [x1 - ux * h - uy * h * 0.6, y1 - uy * h + ux * h * 0.6], [x1 - ux * h + uy * h * 0.6, y1 - uy * h - ux * h * 0.6]].map((p) => p.join(',')).join(' ');
  const shaft = { points: [...pts.slice(0, -1), [nx, ny]].map((p) => p.join(',')).join(' '), fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  g.append(svgEl('polyline', { ...shaft, stroke: MARK_DARK, 'stroke-width': dark * u }),
    svgEl('polygon', { points: tip, fill: MARK_DARK, stroke: MARK_DARK, 'stroke-width': 12 * u, 'stroke-linejoin': 'round' }),
    svgEl('polyline', { ...shaft, stroke: m.color, 'stroke-width': lw * u }), svgEl('polygon', { points: tip, fill: m.color }));
  return g;
}

// A box's or polygon's corners, in order round it.
const markPts = (m) => (m.type === 'box' ? [m.a, [m.b[0], m.a[1]], m.b, [m.a[0], m.b[1]]] : m.pts);
const markBounds = (m) => {
  if (m.type === 'ring') return [m.c[0] - m.rx, m.c[1] - m.ry, m.c[0] + m.rx, m.c[1] + m.ry];
  const pts = m.type === 'arrow' ? [m.from, m.to] : m.type === 'cone' ? [m.c, m.to, ...coneEdges(m).ends] : markPts(m), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};
const MARK_NAMES = { ring: 'circle', arrow: 'arrow', box: 'box', poly: 'shape', cone: 'view', route: 'route' };
// A view cone's edges: 90° wide (a 90° FOV, like the clue cones), its radius c → to.
function coneEdges(m) {
  const r = Math.hypot(m.to[0] - m.c[0], m.to[1] - m.c[1]), a = Math.atan2(m.to[1] - m.c[1], m.to[0] - m.c[0]);
  return { r, ends: [-1, 1].map((k) => [m.c[0] + r * Math.cos(a + (k * Math.PI) / 4), m.c[1] + r * Math.sin(a + (k * Math.PI) / 4)]) };
}

// A list thumbnail: the screenshot (or the map around the drawing) with its shapes.
function markThumb(idea, it) {
  const bd = markBackdrop(idea, it), marks = it.marks || [];
  let box = bd.box;
  if (it.kind === 'map' && marks.length) {
    const b = marks.map(markBounds).reduce((a, c) => [Math.min(a[0], c[0]), Math.min(a[1], c[1]), Math.max(a[2], c[2]), Math.max(a[3], c[3])]);
    const pad = Math.max(b[2] - b[0], b[3] - b[1]) * 0.25 + 150;
    box = [b[0] - pad, b[1] - pad, b[2] - b[0] + 2 * pad, b[3] - b[1] + 2 * pad];
  }
  const svg = svgEl('svg', { class: 'si-thumb si-drawn', viewBox: box.join(' '), preserveAspectRatio: 'xMidYMid slice' });
  svg.appendChild(bd.g);
  const u = bd.u || box[2] / 128 / 2.5;
  for (const m of marks) svg.appendChild(markShape(m, u, it.kind === 'map'));
  return svg;
}

// The drawing window: tools, colours, the picture to draw on, and the shapes in their order.
// `poly`: the polygon being drawn, a click at a time, until a click back on its first point.
const ann = { idea: null, item: null, tool: 'ring', color: MARK_COLORS[0][0], sel: null, view: null, bd: null, drag: null, poly: null, undo: [], space: false, edit: false };
const annOpen = () => !$('annotator').hidden;
const annMarks = () => (ann.item.marks ??= []);
const annToolFits = (t, it) => (t !== 'cone' && t !== 'route') || it.kind === 'map';

function openAnnotator(idea, it) {
  if (it.kind === 'map' && !state.data.maps[idea.map]?.imageSize) return setSaveState('Open this map once in Maps first', true);
  Object.assign(ann, { idea, item: it, sel: null, drag: null, poly: null, undo: [], edit: !state.readOnly });
  $('annotator').hidden = false;
  // View cones are for maps (where the player stood and looked).
  for (const b of $('an-tools').querySelectorAll('[data-tool]')) b.hidden = !annToolFits(b.dataset.tool, it);
  if (!annToolFits(ann.tool, it)) ann.tool = 'ring';
  $('an-title').textContent = `${idea.title} · ${it.kind === 'map' ? 'Map' : `Screenshot ${ideaItemTime(it)}`}`;
  $('an-crop-row').hidden = it.kind !== 'shot';
  $('an-tools').hidden = $('an-colors').hidden = $('an-undo').hidden = !ann.edit;
  const svg = $('an-svg');
  svg.innerHTML = '';
  const start = (bd) => {
    ann.bd = bd;
    svg.append(bd.g, svgEl('g', { id: 'an-crop' }), svgEl('g', { id: 'an-marks' }), svgEl('g', { id: 'an-ui' }));
    for (const id of ['an-crop-x', 'an-crop-zoom']) $(id).disabled = !ann.edit;
    annFit();
  };
  if (it.kind !== 'shot') return start(markBackdrop(idea, it));
  // The screenshot's own size (frames are saved at the VOD's resolution).
  const img = new Image();
  img.onload = () => {
    if (ann.item !== it) return;
    it.size = [img.naturalWidth, img.naturalHeight];
    start(markBackdrop(idea, it));
  };
  img.onerror = () => start(markBackdrop(idea, it));
  img.src = photoUrl(it.photo);
}

function closeAnnotator() {
  if (!annOpen()) return;
  annPolyEnd(true);
  $('annotator').hidden = true;
  const it = ann.item;
  if (it && !it.marks?.length) delete it.marks;
  ann.item = null;
  renderShorts();
}

// The screenshot's 4:5 crop: the rest dimmed (drag it to move the crop), a dashed frame round it.
function annDrawCrop() {
  const c = $('an-crop');
  c.innerHTML = '';
  if (!ann.bd.crop) return;
  const [x, y, w, h] = ann.bd.crop, [, , W, H] = ann.bd.box;
  c.append(svgEl('path', { d: `M0 0H${W}V${H}H0Z M${x} ${y}h${w}v${h}h${-w}Z`, 'fill-rule': 'evenodd', class: 'an-out' }),
    svgEl('rect', { x, y, width: w, height: h, class: 'an-cropline', 'vector-effect': 'non-scaling-stroke' }));
  Object.assign($('an-crop-x'), { max: Math.round(W - w), value: Math.round(x) });
  $('an-crop-zoom').value = (H * 4) / 5 / w;
}

// Put the 4:5 crop at `x`, `y` (its top left, screenshot px), `w` wide; none kept when it's
// back to the whole height in the middle. The shapes' line widths follow (the Short's px).
function annSetCrop(x, y, w) {
  const it = ann.item, [W, H] = ann.bd.box, full = (H * 4) / 5;
  delete it.cropX;
  it.crop = [x, y, w];
  const c = shotCrop(it);
  it.crop = c.slice(0, 3).map(Math.round);
  if (c[2] > full - 1 && Math.abs(c[0] - (W - full) / 2) < 1) delete it.crop;
  ann.bd.crop = shotCrop(it);
  ann.bd.u = ann.bd.crop[2] / 1080;
  touchItem(it);
  scheduleSave();
  annRender();
}

// Zoom the crop in (`z` × the whole height), keeping its middle where it is.
function annZoomCrop(z) {
  const [x, y, w, h] = ann.bd.crop, nw = (ann.bd.box[3] * 4) / 5 / z;
  annSetCrop(x + (w - nw) / 2, y + (h - (nw * 5) / 4) / 2, nw);
}

function annFit() {
  const [x, y, w, h] = ann.bd.box, pad = ann.bd.crop ? 0 : 0.02;
  ann.view = [x - w * pad, y - h * pad, w * (1 + 2 * pad), h * (1 + 2 * pad)];
  annRender();
}

// Picture units per screen px (the svg fits the view, keeping its shape).
function annScale() {
  const r = $('an-svg').getBoundingClientRect();
  return Math.max(ann.view[2] / r.width, ann.view[3] / r.height) || 1;
}

function annPoint(e) {
  const svg = $('an-svg'), p = svg.createSVGPoint();
  p.x = e.clientX;
  p.y = e.clientY;
  const q = p.matrixTransform(svg.getScreenCTM().inverse());
  return [q.x, q.y];
}

function annRender() {
  const svg = $('an-svg'), px = annScale();
  svg.setAttribute('viewBox', ann.view.join(' '));
  $('an-crop').style.display = $('an-crop-on').checked ? '' : 'none';
  annDrawCrop();
  const marks = $('an-marks'), ui = $('an-ui');
  marks.innerHTML = ui.innerHTML = '';
  const onMap = ann.item.kind === 'map', u = ann.bd.u || px;
  annMarks().forEach((m, i) => {
    marks.appendChild(markShape(m, u, onMap));
    // Its number in the Short's order (here only), by its start.
    const [bx, by] = m.type === 'ring' ? [m.c[0] - m.rx * 0.72, m.c[1] - m.ry * 0.72] : m.type === 'arrow' ? m.from : m.type === 'cone' ? m.c : markPts(m)[0];
    const badge = svgEl('g', { class: 'an-badge' + (m.id === ann.sel ? ' sel' : ''), 'data-id': m.id, transform: `translate(${bx} ${by}) scale(${px})` });
    badge.append(svgEl('circle', { r: 11 }), Object.assign(svgEl('text', { y: 4.5 }), { textContent: i + 1 }));
    ui.appendChild(badge);
  });
  const sel = annMarks().find((m) => m.id === ann.sel);
  if (ann.poly) {
    // The point that ends it (a shape's first, a route's last), bigger when the pointer is on it,
    // and what the next click does, by the pointer.
    const route = ann.poly.type === 'route', fixed = annPolyFixed(), ends = annPolyEnds();
    const [x, y] = route ? fixed[fixed.length - 1] : fixed[0], [cx, cy] = ann.poly.pts[ann.poly.pts.length - 1];
    if (!route || fixed.length > 1) ui.appendChild(svgEl('circle', { cx: x, cy: y, r: (ends ? 11 : 7) * px, class: 'an-handle an-close', 'vector-effect': 'non-scaling-stroke' }));
    const tip = ends ? (route ? 'Click to finish the route' : 'Click to close the shape')
      : route ? (fixed.length > 1 ? 'Click: a corner · click the last point (or Enter) to finish' : 'Click: the next point')
      : 'Click: a point · click the first point to close';
    ui.appendChild(Object.assign(svgEl('text', { class: 'an-tip', transform: `translate(${cx} ${cy}) scale(${px})`, x: 16, y: -14 }), { textContent: tip }));
  } else if (sel && ann.edit) {
    const handles = sel.type === 'ring' ? { rx: [sel.c[0] + sel.rx, sel.c[1]], ry: [sel.c[0], sel.c[1] + sel.ry] }
      : sel.type === 'arrow' ? { from: sel.from, to: sel.to } : sel.type === 'cone' ? { c: sel.c, to: sel.to }
      : Object.fromEntries(markPts(sel).map((p, k) => [(sel.type === 'box' ? 'c' : 'p') + k, p]));
    const [x0, y0, x1, y1] = markBounds(sel);
    ui.prepend(svgEl('rect', { x: x0 - 6 * px, y: y0 - 6 * px, width: x1 - x0 + 12 * px, height: y1 - y0 + 12 * px, class: 'an-selbox', 'vector-effect': 'non-scaling-stroke' }));
    for (const [k, [x, y]] of Object.entries(handles)) ui.appendChild(svgEl('circle', { cx: x, cy: y, r: 7 * px, class: 'an-handle', 'data-handle': k, 'vector-effect': 'non-scaling-stroke' }));
  }
  annRenderList();
}

function annRenderList() {
  const tools = $('an-tools');
  for (const b of tools.querySelectorAll('[data-tool]')) b.classList.toggle('active', b.dataset.tool === ann.tool);
  const colors = $('an-colors');
  colors.innerHTML = '';
  for (const [c, name] of MARK_COLORS) {
    const b = document.createElement('button');
    b.className = 'an-swatch' + (c === ann.color ? ' active' : '');
    b.style.background = c;
    b.title = name + (ann.sel ? ' (and the selected shape)' : '');
    b.onclick = () => annSetColor(c);
    colors.appendChild(b);
  }
  const list = $('an-list');
  list.innerHTML = '';
  const marks = annMarks();
  marks.forEach((m, i) => {
    const li = document.createElement('li');
    li.className = m.id === ann.sel ? 'sel' : '';
    const sw = Object.assign(document.createElement('span'), { className: 'an-dot' });
    sw.style.background = m.color;
    const name = MARK_COLORS.find(([c]) => c === m.color)?.[1].split(' ')[0] || '';
    li.append(Object.assign(document.createElement('span'), { className: 'an-n', textContent: i + 1 }), sw,
      Object.assign(document.createElement('span'), { className: 'an-name', textContent: `${name} ${MARK_NAMES[m.type]}` }));
    li.onclick = () => annSelect(m.id);
    if (ann.edit) {
      for (const [label, title, fn] of [['↑', 'Earlier in the Short', () => annMove(m, -1)], ['↓', 'Later in the Short', () => annMove(m, 1)], ['×', 'Delete (⌫)', () => annDelete(m)]]) {
        const b = Object.assign(document.createElement('button'), { textContent: label, title });
        b.disabled = (label === '↑' && i === 0) || (label === '↓' && i === marks.length - 1);
        b.onclick = (e) => {
          e.stopPropagation();
          fn();
        };
        li.appendChild(b);
      }
    }
    list.appendChild(li);
  });
  if (!marks.length) list.appendChild(Object.assign(document.createElement('li'), { className: 'an-empty',
    textContent: !ann.edit ? 'Nothing drawn.' : ann.item.kind === 'shot' ? 'Nothing drawn yet: drag on the picture for a circle, arrow or box, or click point by point for a shape.'
      : 'Nothing drawn yet: drag on the map for a circle, arrow, box or view (from the player to where they look), or click point by point for a route or shape.' }));
}

// Before every change: what Undo goes back to.
function annCheckpoint() {
  ann.undo.push(JSON.stringify(annMarks()));
  if (ann.undo.length > 100) ann.undo.shift();
}
function annChanged() {
  touchItem(ann.item);
  scheduleSave();
  annRender();
}
function annUndo() {
  if (!ann.undo.length) return;
  ann.poly = null;
  ann.item.marks = JSON.parse(ann.undo.pop());
  if (!annMarks().some((m) => m.id === ann.sel)) ann.sel = null;
  annChanged();
}
function annSelect(id) {
  ann.sel = id;
  const m = annMarks().find((x) => x.id === id);
  if (m) ann.color = m.color;
  annRender();
}
function annSetColor(c) {
  ann.color = c;
  const m = annMarks().find((x) => x.id === ann.sel);
  if (m && ann.edit && m.color !== c) {
    annCheckpoint();
    m.color = c;
    return annChanged();
  }
  annRender();
}
function annMove(m, by) {
  const marks = annMarks(), i = marks.indexOf(m), j = i + by;
  if (j < 0 || j >= marks.length) return;
  annCheckpoint();
  [marks[i], marks[j]] = [marks[j], marks[i]];
  annChanged();
}
function annDelete(m) {
  annCheckpoint();
  ann.item.marks = annMarks().filter((x) => x !== m);
  if (ann.sel === m.id) ann.sel = null;
  annChanged();
}
function annSetTool(t) {
  if (ann.item && !annToolFits(t, ann.item)) return;
  annPolyEnd(true);
  // A view is purple, like the clue cones; the other tools get back the colour they had.
  if (t === 'cone' && ann.tool !== 'cone') [ann.colorBefore, ann.color] = [ann.color, VIEW_COLOR];
  else if (t !== 'cone' && ann.tool === 'cone' && ann.color === VIEW_COLOR && ann.colorBefore) ann.color = ann.colorBefore;
  ann.tool = t;
  annRender();
}

// The polygon shape or route being drawn: its points so far, and the one following the pointer.
const annPolyFixed = () => ann.poly.pts.slice(0, -1);
const annPolyMin = () => (ann.poly.type === 'route' ? 2 : 3);
// The pointer is on the point that ends it (a shape's first, closing it; a route's last), and
// there are enough points.
function annPolyEnds() {
  const pts = ann.poly.pts, fixed = annPolyFixed(), [x, y] = pts[pts.length - 1];
  const [x0, y0] = ann.poly.type === 'route' ? fixed[fixed.length - 1] : fixed[0];
  return fixed.length >= annPolyMin() && Math.hypot(x - x0, y - y0) < 12 * annScale();
}
// Finish it (`keep`: if it has enough points) or drop it.
function annPolyEnd(keep) {
  const m = ann.poly;
  if (!m) return;
  m.pts = annPolyFixed();
  const min = annPolyMin();
  ann.poly = null;
  delete m.open;
  if (keep && m.pts.length >= min) return annChanged();
  ann.undo.pop();
  ann.item.marks = annMarks().filter((x) => x !== m);
  annRender();
}
function annPolyClick(e) {
  const m = ann.poly;
  if (annPolyEnds()) return annPolyEnd(true);
  const p = roundPt(annPoint(e)), last = m.pts[m.pts.length - 2];
  if (Math.hypot(p[0] - last[0], p[1] - last[1]) < 4 * annScale()) return; // a double click (on a route, it ends it above)
  m.pts.splice(-1, 1, p, p);
  annRender();
}

const roundPt = ([x, y]) => [Math.round(x), Math.round(y)];

function annPointerDown(e) {
  const svg = $('an-svg');
  svg.setPointerCapture(e.pointerId);
  let p = annPoint(e);
  const handle = e.target.closest('[data-handle]')?.dataset.handle;
  const hit = e.target.closest('[data-id]')?.dataset.id;
  // Middle / right button, Space or no editing: pan. On a shape or a handle: move it.
  const pan = e.button === 1 || e.button === 2 || ann.space || !ann.edit;
  if (ann.poly && !pan) return annPolyClick(e);
  if (!pan && e.target.classList?.contains('an-out')) {
    ann.drag = { kind: 'crop', p, orig: [...ann.bd.crop] };
    return;
  }
  if (!pan && (handle || hit)) {
    annCheckpoint();
    const m = annMarks().find((x) => x.id === (handle ? ann.sel : hit));
    if (!handle) annSelect(m.id);
    ann.drag = { kind: handle ? 'handle' : 'move', handle, m, p, orig: JSON.parse(JSON.stringify(m)), moved: false };
    return;
  }
  if (pan || ann.tool === 'pan') {
    ann.drag = { kind: 'pan', start: [e.clientX, e.clientY], view: [...ann.view], px: annScale() };
    svg.classList.add('panning');
    return;
  }
  annCheckpoint();
  p = roundPt(p);
  if (ann.tool === 'poly' || ann.tool === 'route') {
    ann.poly = { id: newId(), type: ann.tool, pts: [p, p], color: ann.color, open: true };
    annMarks().push(ann.poly);
    ann.sel = null;
    return annRender();
  }
  const m = ann.tool === 'ring' ? { id: newId(), type: 'ring', c: p, rx: 0, ry: 0, color: ann.color }
    : ann.tool === 'box' ? { id: newId(), type: 'box', a: p, b: p, color: ann.color }
    : { id: newId(), type: ann.tool === 'cone' ? 'cone' : 'arrow', ...(ann.tool === 'cone' ? { c: p } : { from: p }), to: p, color: ann.color };
  annMarks().push(m);
  ann.sel = null;
  ann.drag = { kind: 'new', m, p };
  annRender();
}

function annPointerMove(e) {
  const d = ann.drag;
  if (ann.poly && d?.kind !== 'pan') {
    // The next point follows the pointer, snapping to the one that ends it when it's close.
    const pts = ann.poly.pts;
    pts[pts.length - 1] = roundPt(annPoint(e));
    if (annPolyEnds()) pts[pts.length - 1] = ann.poly.type === 'route' ? pts[pts.length - 2] : pts[0];
    return annRender();
  }
  if (!d) return;
  if (d.kind === 'crop') {
    const [x, y] = annPoint(e), [ox, oy, w] = d.orig;
    return annSetCrop(ox + x - d.p[0], oy + y - d.p[1], w);
  }
  if (d.kind === 'pan') {
    ann.view[0] = d.view[0] - (e.clientX - d.start[0]) * d.px;
    ann.view[1] = d.view[1] - (e.clientY - d.start[1]) * d.px;
    return annRender();
  }
  const p = annPoint(e), m = d.m;
  const dx = p[0] - d.p[0], dy = p[1] - d.p[1];
  d.moved = true;
  if (d.kind === 'new') {
    if (m.type === 'arrow' || m.type === 'cone') m.to = roundPt(p);
    else if (m.type === 'box') {
      // Corner to corner (Shift: a square).
      let bx = Math.abs(dx), by = Math.abs(dy);
      if (e.shiftKey) bx = by = Math.max(bx, by);
      m.b = roundPt([d.p[0] + Math.sign(dx || 1) * bx, d.p[1] + Math.sign(dy || 1) * by]);
    } else {
      // Corner to corner (Shift: a circle).
      let rx = Math.abs(dx) / 2, ry = Math.abs(dy) / 2;
      if (e.shiftKey) rx = ry = Math.max(rx, ry);
      m.c = roundPt([d.p[0] + Math.sign(dx || 1) * rx, d.p[1] + Math.sign(dy || 1) * ry]);
      Object.assign(m, { rx: Math.round(rx), ry: Math.round(ry) });
    }
  } else if (d.kind === 'move') {
    const sh = ([x, y]) => roundPt([x + dx, y + dy]);
    if (m.type === 'ring') m.c = sh(d.orig.c);
    else if (m.type === 'cone') Object.assign(m, { c: sh(d.orig.c), to: sh(d.orig.to) });
    else if (m.type === 'box') Object.assign(m, { a: sh(d.orig.a), b: sh(d.orig.b) });
    else if (m.type === 'poly' || m.type === 'route') m.pts = d.orig.pts.map(sh);
    else Object.assign(m, { from: roundPt([d.orig.from[0] + dx, d.orig.from[1] + dy]), to: roundPt([d.orig.to[0] + dx, d.orig.to[1] + dy]) });
  } else if (d.handle === 'rx') m.rx = Math.round(Math.abs(p[0] - m.c[0]));
  else if (d.handle === 'ry') m.ry = Math.round(Math.abs(p[1] - m.c[1]));
  else if (m.type === 'box') Object.assign(m, { a: markPts(d.orig)[(+d.handle.slice(1) + 2) % 4], b: roundPt(p) }); // its opposite corner stays
  else if (m.type === 'poly' || m.type === 'route') m.pts[+d.handle.slice(1)] = roundPt(p);
  else m[d.handle] = roundPt(p);
  annRender();
}

function annPointerUp() {
  const d = ann.drag;
  ann.drag = null;
  $('an-svg').classList.remove('panning');
  if (!d || d.kind === 'pan' || d.kind === 'crop') return;
  if (d.kind === 'new') {
    // A click, not a drag: nothing drawn (clicking empty picture deselects).
    const [x0, y0, x1, y1] = markBounds(d.m), px = annScale();
    if (Math.max(x1 - x0, y1 - y0) < 8 * px) {
      ann.undo.pop();
      ann.item.marks = annMarks().filter((x) => x !== d.m);
      return annRender();
    }
    // Not left selected: the next colour picked is for the next shape (click a shape to change it).
  } else if (!d.moved) return ann.undo.pop();
  annChanged();
}

function annWheel(e) {
  e.preventDefault();
  const [px, py] = annPoint(e), [x, y, w, h] = ann.view;
  const k = Math.exp(e.deltaY * (e.ctrlKey ? 0.01 : 0.0015));
  const bw = ann.bd.box[2], nw = Math.min(Math.max(w * k, bw / 40), bw * 1.5), f = nw / w;
  ann.view = [px - (px - x) * f, py - (py - y) * f, w * f, h * f];
  annRender();
}

// While the drawing window is open, its keys only (none reach the VOD or Shorts keys):
// R / A / L / B / P / V / H tools, 1–5 colours, ⌫ delete, ⌘Z undo, F fit, Space-drag pan, Esc.
// Drawing a polygon shape or a route: Enter (or a click on the shape's first point, the route's
// last) finishes it, ⌫ takes back its last point, Esc drops it.
function onAnnotatorKey(e) {
  if (!annOpen()) return;
  if (e.target.matches('input, select, textarea') && e.key !== 'Escape') return;
  const k = e.key.toLowerCase(), mod = e.metaKey || e.ctrlKey;
  const sel = annMarks().find((m) => m.id === ann.sel);
  e.stopImmediatePropagation();
  if (k === ' ') ann.space = e.type === 'keydown';
  else if (e.type !== 'keydown') return;
  else if (ann.poly && k === 'escape') annPolyEnd(false);
  else if (ann.poly && k === 'enter') annPolyEnd(true);
  else if (ann.poly && (k === 'backspace' || k === 'delete')) {
    if (ann.poly.pts.length <= 2) annPolyEnd(false);
    else ann.poly.pts.splice(-2, 1), annRender();
  } else if (k === 'escape') sel ? annSelect(null) : closeAnnotator();
  else if (mod && k === 'z' && ann.edit) annUndo();
  else if ((k === 'backspace' || k === 'delete') && sel && ann.edit) annDelete(sel);
  else if (!mod && k === 'r') annSetTool('ring');
  else if (!mod && k === 'a') annSetTool('arrow');
  else if (!mod && k === 'b') annSetTool('box');
  else if (!mod && k === 'p') annSetTool('poly');
  else if (!mod && k === 'l') annSetTool('route');
  else if (!mod && k === 'v') annSetTool('cone');
  else if (!mod && k === 'h') annSetTool('pan');
  else if (!mod && k === 'f') annFit();
  else if (!mod && k >= '1' && k <= String(MARK_COLORS.length)) annSetColor(MARK_COLORS[k - 1][0]);
  else return;
  e.preventDefault();
}

function bindAnnotator() {
  const svg = $('an-svg');
  svg.addEventListener('pointerdown', annPointerDown);
  svg.addEventListener('pointermove', annPointerMove);
  svg.addEventListener('pointerup', annPointerUp);
  svg.addEventListener('pointercancel', annPointerUp);
  svg.addEventListener('wheel', annWheel, { passive: false });
  svg.addEventListener('contextmenu', (e) => e.preventDefault());
  for (const b of $('an-tools').querySelectorAll('[data-tool]')) b.onclick = () => annSetTool(b.dataset.tool);
  $('an-undo').onclick = annUndo;
  $('an-fit').onclick = annFit;
  $('an-done').onclick = closeAnnotator;
  $('an-crop-on').onchange = annRender;
  $('an-crop-x').oninput = () => annSetCrop(+$('an-crop-x').value, ann.bd.crop[1], ann.bd.crop[2]);
  $('an-crop-x').ondblclick = () => annSetCrop((ann.bd.box[2] - ann.bd.crop[2]) / 2, ann.bd.crop[1], ann.bd.crop[2]); // back to the middle
  $('an-crop-zoom').max = CROP_ZOOM_MAX;
  $('an-crop-zoom').oninput = () => annZoomCrop(+$('an-crop-zoom').value);
  $('an-crop-zoom').ondblclick = () => annZoomCrop(1);
  new ResizeObserver(() => annOpen() && ann.bd && annRender()).observe(svg);
  // Before the VOD and Shorts keys, so they don't play or move anything underneath.
  window.addEventListener('keydown', onAnnotatorKey, true);
  window.addEventListener('keyup', onAnnotatorKey, true);
}

// A map drawing in the idea (after its last item), opened to draw on.
// A new map drawing, after the items of the scene playing in the Shorts tab (or at the end).
function addMapDrawing(idea, at = idea.items.length) {
  const it = { id: newId(), kind: 'map', text: '', marks: [] };
  idea.items.splice(at, 0, it);
  scheduleSave();
  openAnnotator(idea, it);
}

const vodNavButton = () => document.querySelector('#view-nav [data-view="vod"]');

async function setView(view) {
  if (!['drills', 'coaches', 'maps', 'matches', 'shorts', 'questions', 'predictions', 'stations', 'vod'].includes(view)
    || (['vod', 'stations', 'questions', 'predictions'].includes(view) && vodNavButton().hidden)
    || (['questions', 'predictions', 'coaches'].includes(view) && hosted())) view = 'maps';
  state.page = view;
  if (view !== 'shorts') {
    spStop();
    sv.player?.pause();
  }
  localStorage.setItem('view', view);
  for (const b of document.querySelectorAll('#view-nav [data-view]')) b.classList.toggle('active', b.dataset.view === view);
  document.body.dataset.view = view;
  $('stage').hidden = ['drills', 'coaches', 'matches', 'shorts'].includes(view);
  $('drills-view').hidden = view !== 'drills';
  $('coaches-view').hidden = view !== 'coaches';
  $('matches-view').hidden = view !== 'matches';
  $('shorts-view').hidden = view !== 'shorts';
  if (view === 'drills') renderDrills();
  if (view === 'coaches') renderCoaches();
  if (view === 'matches') renderMatches();
  if (view === 'shorts') renderShorts();
  // Stations: the same player, with the selected station's Defends in place of the VOD's timestamps;
  // Questions: with Claude's questions there, the open one's map on the left; Predictions: the ones to review.
  const stations = view === 'stations', questions = view === 'questions', predictions = view === 'predictions';
  $('station-col').hidden = !stations;
  $('question-col').hidden = !questions;
  $('pred-col').hidden = !predictions;
  $('vod-ts-col').hidden = stations || questions || predictions; // the form column stays: Check and Shorts open there
  // An untouched form from VOD review (not a prediction to check) would sit in the form column.
  const ed = vod.draft?.editing;
  if ((stations || questions || predictions) && vod.draft && !(isStationPhase(ed) || ((questions || predictions) && isSpawnTs(ed))) && !draftDirty()) discardDraft();
  if (stationsLayout() && settings().hiddenTypes.includes('cashout_station')) setTypeVisible('cashout_station', true);
  renderStationClips();
  renderQuestions();
  renderPredictions();
  await toggleVodPanel(view === 'vod' || stations || questions || predictions);
  if ($('stage').hidden === false) mapShown();
  if (openQuestion()) showQuestionOnMap(openQuestion());
  if (predictions && predUi.map !== 'all' && predUi.map !== state.currentId && state.maps.some((m) => m.id === predUi.map)) selectMap(predUi.map);
}

// Stations, Questions or Predictions: the map and the player, with a list in place of the VOD's timestamps.
const stationsLayout = () => ['stations', 'questions', 'predictions'].includes(state.page);

// iPhone held upright: VOD review shows the video on top and the map or the
// timestamps (with the draft) below it, in tabs.
const portrait = matchMedia('(orientation: portrait) and (max-width: 820px)');
const vodTabs = () => portrait.matches && (state.page === 'vod' || stationsLayout());

function setVodTab(tab) {
  document.body.dataset.vodTab = tab;
  for (const b of document.querySelectorAll('#vod-tabs [data-vod-tab]')) b.classList.toggle('active', b.dataset.vodTab === tab);
  if (tab === 'map') mapShown();
}
const showMapTab = () => vodTabs() && setVodTab('map');

async function toggleVodPanel(open) {
  $('vod-panel').hidden = !open;
  if (!open) return vodPause();
  renderVod();
  if (!vod.files.length) await refreshVods();
}

async function refreshVods() {
  // The hosted site has no videos, just the reviewed VODs in map-data.json
  // (and, when editing, the YouTube ones still to review).
  if (hosted()) {
    vod.files = Object.entries(state.data.vods || {})
      .filter(([, v]) => v.timestamps?.length || (state.remote && v.source === 'youtube'))
      .map(([file, v]) => ({ file, name: v.name || file.replace(/\.[^.]+$/, '') }))
      .sort((a, b) => b.file.localeCompare(a.file));
  } else try {
    const res = await fetch('api/vods');
    if (!res.ok) throw new Error(res.statusText);
    const yt = Object.entries(state.data.vods || {})
      .filter(([, v]) => v.source === 'youtube')
      .map(([file, v]) => ({ file, name: '▶ ' + (v.name || file) }));
    // A downloaded creator's VOD shows its title.
    const local = (await res.json()).map((f) => ({ ...f, name: vodEntry(f.file)?.name || f.name }));
    vod.files = [...local, ...yt].sort((a, b) => b.file.localeCompare(a.file));
  } catch (e) {
    setSaveState('Could not list VODs: ' + e.message, true);
  }
  const sel = $('vod-select');
  sel.innerHTML = '<option value="">— choose a video —</option>';
  for (const f of vod.files) {
    const o = document.createElement('option');
    o.value = f.file;
    o.textContent = f.name + (vodEntry(f.file)?.timestamps?.length ? ` (${vodEntry(f.file).timestamps.length})` : '');
    sel.appendChild(o);
  }
  sel.value = vod.file || '';
  const last = localStorage.getItem('lastVod');
  if (!vod.file && vod.files.some((f) => f.file === last)) loadVod(last);
}

// Ask before throwing away a draft that has something in it.
function draftDirty(d = vod.draft) {
  if (!d) return false;
  if (!d.editing) return !!(d.text.trim() || d.link || d.photos.length || d.interesting);
  const e = d.editing;
  return d.text !== e.text || d.t !== e.t || (d.end ?? null) !== endOf(e)
    || JSON.stringify(d.link) !== JSON.stringify(e.link ?? null)
    || d.photos.join() !== (e.photos || []).join() || !!d.spawnLinks?.size;
}
const okToDiscard = () => !draftDirty() || confirm('Discard the unsaved timestamp?');

function loadVod(file) {
  if (file === vod.file) return true;
  if (!okToDiscard()) {
    $('vod-select').value = vod.file || '';
    return false;
  }
  discardDraft();
  vod.file = file || null;
  vod.open = new Set(); // every match collapsed
  localStorage.setItem('lastVod', file || '');
  $('vod-select').value = file || '';
  const local = localVideo(file);
  const yt = hosted() || (isYoutubeVod(file) && !local);
  ytLoad(yt ? file : null);
  if (!hosted()) {
    video.hidden = yt;
    video.removeAttribute('src');
    if (file && !yt) video.src = vodSrc(file);
    video.load();
  }

  if (file) {
    // The VOD's map: the one it was reviewed on, else a map named in the file name.
    const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
    const guess = [...state.maps].sort((a, b) => b.name.length - a.name.length).find((m) => norm(file).includes(norm(m.name)));
    const mapId = state.maps.find((m) => m.id === vodEntry(file)?.map)?.id || guess?.id || state.currentId;

    // First open of a video with a hand-written .txt: import it.
    const txt = vod.files.find((f) => f.file === file)?.txt;
    const imported = !vodEntry(file) && txt ? parseTimestampTxt(txt) : [];
    if (imported.length) {
      state.data.vods[file] = { map: mapId, timestamps: imported };
      scheduleSave();
    }
    if (mapId !== state.currentId && !stationsLayout()) selectMap(mapId);
  }
  renderVod();
  return true;
}

function vodMapChanged(id) {
  if (state.readOnly || stationsLayout()) return;
  const entry = vod.file && vodEntry(vod.file);
  if (entry && entry.map !== id) {
    entry.map = id;
    scheduleSave();
  }
}

// ------- playback
// Locally the <video> plays the file from vod_review/. The read-only site plays
// the VOD's YouTube upload in an embedded player (IFrame API) instead, as do
// YouTube VODs locally.

// pending: seek before the player is ready. holdPause: re-pause after a seek (see seekTo).
const ytEmbed = { player: null, ready: false, id: null, pending: null, holdPause: false };

let ytApi = null;
const loadYtApi = () =>
  (ytApi ??= new Promise((resolve) => {
    window.onYouTubeIframeAPIReady = () => resolve(window.YT);
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(s);
  }));

async function ytLoad(file) {
  const id = file ? youtubeId(vodEntry(file)?.youtube || '') : null;
  $('vod-yt-wrap').hidden = !id;
  if (!id) {
    ytEmbed.id = null;
    if (ytEmbed.ready) ytEmbed.player.stopVideo();
    return renderVodTime();
  }
  if (id === ytEmbed.id) return;
  ytEmbed.id = id;
  if (ytEmbed.player) {
    if (ytEmbed.ready) ytEmbed.player.cueVideoById(id);
    return;
  }
  const YT = await loadYtApi();
  ytEmbed.player = new YT.Player('vod-yt', {
    videoId: id,
    playerVars: { rel: 0, playsinline: 1 },
    events: {
      onReady: () => {
        ytEmbed.ready = true;
        if (ytEmbed.player.getVideoData().video_id !== ytEmbed.id) ytEmbed.player.cueVideoById(ytEmbed.id); // switched while loading
        if (ytEmbed.pending != null) ytEmbed.player.seekTo(ytEmbed.pending, true);
        ytEmbed.pending = null;
        if (!state.readOnly) onYtState(ytEmbed.player.getPlayerState());
        renderVodTime();
      },
      onStateChange: (e) => {
        if (!state.readOnly) onYtState(e.data);
        renderVodTime();
      },
    },
  });
}

// Reviewing a YouTube VOD: the same draft handling as the <video> events below.
// States: -1 unstarted, 1 playing, 2 paused, 5 cued.
function onYtState(s) {
  if (s === 1 && ytEmbed.holdPause) {
    ytEmbed.holdPause = false;
    return ytEmbed.player.pauseVideo();
  }
  const entry = vodEntry(vod.file);
  const dur = round1(ytEmbed.player.getDuration());
  if (entry && dur && entry.duration !== dur) {
    entry.duration = dur;
    scheduleSave();
  }
  if (s === 2) vod.clipEnd = null;
  if ([-1, 2, 5].includes(s)) ensureDraft();
  else if (s === 1 && vod.draft && !vod.draft.editing && !draftDirty()) {
    discardDraft();
    renderVod();
  }
}

const vodTime = () => (ytMode() ? (ytEmbed.ready ? ytEmbed.player.getCurrentTime() : ytEmbed.pending ?? 0) : video.currentTime);
const vodDuration = () => (ytMode() ? (ytEmbed.ready && ytEmbed.player.getDuration()) || vodEntry(vod.file)?.duration : video.duration);
const vodLoaded = () => (ytMode() ? ytEmbed.ready && !!ytEmbed.id : video.readyState > 0);
// YouTube states 1 = playing, 3 = buffering.
const vodPaused = () => (ytMode() ? !(ytEmbed.ready && [1, 3].includes(ytEmbed.player.getPlayerState())) : video.paused);
const vodPlay = () => (ytMode() ? ytEmbed.ready && ytEmbed.player.playVideo() : video.play().catch(() => {}));
const vodPause = () => (ytMode() ? ytEmbed.ready && ytEmbed.player.pauseVideo() : video.pause());

const seekTo = (t) => {
  if (ytMode()) {
    if (ytEmbed.ready) {
      // Seeking a video that hasn't started plays it; while reviewing, keep it paused.
      ytEmbed.holdPause = !state.readOnly && [-1, 5].includes(ytEmbed.player.getPlayerState());
      ytEmbed.player.seekTo(Math.max(t, 0), true);
    } else ytEmbed.pending = t;
  } else if (video.readyState === 0) video.addEventListener('loadedmetadata', () => seekTo(t), { once: true });
  else video.currentTime = Math.min(Math.max(t, 0), video.duration || t);
};
const seekBy = (dt) => seekTo(vodTime() + dt);
const togglePlay = () => (vodPaused() ? vodPlay() : vodPause());

// Space / ←→ / ⌃⌘←→ / Enter / S. Capture phase so the native <video> controls
// don't also handle the arrows.
function onVodKey(e) {
  if ($('vod-panel').hidden || !vod.file || !$('lightbox').hidden) return;
  if (e.target.matches('input, select, textarea')) return;
  const mod = e.metaKey || e.ctrlKey || e.altKey;
  if ((e.key === ' ' || e.key === 'k') && !mod) togglePlay();
  else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !e.altKey) {
    // 3 s: ⌃⌘ (Mac) or Shift (anywhere; Ctrl+Win+arrow switches desktops on Windows).
    const plain = !e.ctrlKey && !e.metaKey;
    const step = (e.ctrlKey && e.metaKey && !e.shiftKey) || (e.shiftKey && plain) ? 3 : plain ? 10 : 0;
    if (!step) return; // leave other combos (e.g. ⌘← = back) to the browser
    seekBy(e.key === 'ArrowLeft' ? -step : step);
  } else if (state.readOnly) {
    return;
  } else if ((e.key === 'i' || e.key === 'I') && !mod) setCaptureIn(); // a Short's clip
  else if ((e.key === 'o' || e.key === 'O') && !mod) setCaptureOut();
  else if (stationsLayout()) {
    return;
  } else if (e.key === 'Enter' && !mod && vodPaused()) {
    ensureDraft();
    $('draft-text').focus();
  } else if ((e.key === 's' || e.key === 'S') && !mod) takeScreenshot();
  else return;
  e.preventDefault();
  e.stopPropagation();
}

// ------- draft

function ensureDraft() {
  // Stations only opens Defends (Check), no new timestamps.
  if (vod.draft || !vod.file || !vodPaused() || !vodLoaded() || stationsLayout()) return renderDraft();
  vod.draft = newDraft(vodTime());
  renderDraft();
}

const newDraft = (t) => ({ t, end: null, text: '', autoText: '', link: null, photos: [], interesting: false, editing: null });

function discardDraft() {
  const d = vod.draft;
  if (!d) return;
  const keep = new Set(d.editing?.photos || []);
  for (const f of d.photos) if (!keep.has(f)) deletePhotoFile(f);
  vod.draft = null;
  stopLinkNext();
}

function stopLinkNext() {
  if (!vod.linkNext) return;
  vod.linkNext = false;
  setTool('select');
}

function editTimestamp(ts) {
  if (state.readOnly) {
    // Hosted site: nothing to edit, just play from here and show the icon.
    seekTo(ts.t);
    vod.clipEnd = endOf(ts);
    vodPlay();
    if (ts.link) goToLink(ts.link);
    return;
  }
  if (vod.draft?.editing === ts) return seekTo(ts.t);
  if (!okToDiscard()) return;
  discardDraft();
  capture.open = false;
  vodPause();
  seekTo(ts.t);
  vod.draft = {
    t: ts.t, end: endOf(ts), text: ts.text, autoText: autoDescription(ts.link), link: ts.link ?? null,
    photos: [...(ts.photos || [])], interesting: !!ts.interesting, editing: ts,
  };
  renderVod();
  if (ts.link) goToLink(ts.link);
  else if (ts.map && ts.map !== state.currentId && state.maps.some((m) => m.id === ts.map)) selectMap(ts.map);
  if (!ts.link && (ts.predicted?.poi || ts.predicted?.at)) setTypeVisible(isSpawnTs(ts) ? 'spawn' : 'cashout_station', true); // to see its ring
}

async function playTimestamp(file, ts) {
  await setView('vod');
  if (!vod.files.some((f) => f.file === file)) await refreshVods();
  if (!vod.files.some((f) => f.file === file)) return setSaveState('Video not in vod_review/: ' + file, true);
  if (!loadVod(file)) return;
  focusMatchOf(ts, file);
  editTimestamp(ts);
}

// Play a clip (a timestamp with an end) from VOD review, pausing at its end. From
// another view (not the clip's ▶ in the list: `fromList`), only its match is open.
async function playClip(file, ts, fromList = false) {
  await setView('vod');
  if (!vod.files.some((f) => f.file === file)) await refreshVods();
  if (!vod.files.some((f) => f.file === file)) return setSaveState('Video not in vod_review/: ' + file, true);
  if (!loadVod(file)) return;
  if (!fromList) {
    focusMatchOf(ts, file);
    renderTsList();
  }
  if (ts.link) goToLink(ts.link);
  seekTo(ts.t);
  ytEmbed.holdPause = false; // play, even if the embed hadn't started
  vod.clipEnd = endOf(ts);
  vodPlay();
}

// Pause at the end of the clip being played.
function checkClipEnd() {
  if (vod.clipEnd == null || vodPaused()) return;
  if (vodTime() >= vod.clipEnd) {
    vod.clipEnd = null;
    vodPause();
  }
}

// Why the draft can't be saved yet, or '' if it can.
function draftProblem(d) {
  if (!d.text.trim()) return 'Add a description.';
  const r = d.link && resolveLink(d.link);
  const c = r?.child;
  if (c?.type === 'drill' && !c.drillId) return 'Choose which drill this is.';
  if (c?.type === 'enemy' && c.direction == null) return "Drag the enemy's arrow on the map to set their direction.";
  if (d.end != null && d.end <= d.t) return 'The end has to be after the start.';
  const allowed = allowedIcons(d.editing);
  if (r && !iconAllowed(allowed, r.poi, r.child)) return `This one can only be linked to a ${allowedLabel(allowed)} icon.`;
  return '';
}

async function saveDraft() {
  const d = vod.draft;
  if (!d || vod.saving) return;
  const text = d.text.trim();
  if (draftProblem(d)) {
    renderDraft();
    if (!text) $('draft-text').focus();
    return;
  }
  // A new timestamp gets a screenshot of this moment (a YouTube embed can't be captured).
  if (!d.editing && !d.photos.length && !ytMode() && video.videoWidth) {
    vod.saving = true;
    renderDraft();
    try {
      setSaveState('Saving screenshot…');
      d.photos.push(await uploadPhoto(await resizePhoto(video)));
    } catch (e) {
      setSaveState('Screenshot failed: ' + e.message, true);
    } finally {
      vod.saving = false;
    }
    if (vod.draft !== d) return renderDraft(); // discarded meanwhile
  }
  const entry = vodEntry(vod.file, true);
  // A marker belongs to no map; the match's map comes from its linked icons.
  if (!isMarker(text)) entry.map = state.currentId;
  if (vodDuration()) entry.duration = round1(vodDuration());
  const ts = d.editing || { id: newId() };
  for (const f of ts.photos || []) if (!d.photos.includes(f)) deletePhotoFile(f);
  const clip = hasEnd(d.editing);
  Object.assign(ts, {
    t: round1(d.t), text, link: d.link || undefined, photos: d.photos.length ? d.photos : undefined,
    interesting: d.interesting ? ts.interesting || new Date().toISOString() : undefined,
    end: clip ? (d.end != null ? round1(d.end) : undefined) : isEnemyLink(d.link) ? ts.end : undefined,
  });
  // Linked: its icon has the place (and map) now.
  if (ts.link) ts.pending = ts.map = undefined;
  // An Enemy Appears moved off its detected time: the detector was wrong by that much.
  if (isEnemyAppears(ts) && ts.predicted?.t != null) {
    if (enemyOffset(ts.t, ts.predicted)) ts.verdict = 'moved';
    else if (ts.verdict === 'moved') ts.verdict = undefined;
  }
  // A New Drill's description is also the icon's text on the map.
  const r = d.link && resolveLink(d.link);
  if (r?.child?.type === 'new_drill' && !r.child.text) r.child.text = text;
  if (!d.editing) entry.timestamps.push(ts);
  // An Attack's spawns picked in its form (attackSpawnBlock).
  for (const [s, link] of d.spawnLinks || []) {
    s.link = link;
    s.pending = s.map = undefined;
  }
  entry.timestamps.sort((a, b) => a.t - b.t);
  openMatchOf(ts); // keep a new timestamp in sight
  vod.draft = null;
  stopLinkNext();
  $('draft-text').blur();
  ensureDraft();
  renderVod();
  renderSelected();
  scheduleSave();
}

function deleteTimestamp(ts) {
  const entry = vodEntry(vod.file);
  if (vod.draft?.editing === ts) discardDraft();
  for (const f of ts.photos || []) deletePhotoFile(f);
  entry.timestamps = entry.timestamps.filter((x) => x !== ts);
  ensureDraft();
  renderVod();
  renderSelected();
  scheduleSave();
}

// A saved timestamp's star saves at once (from its row or the form); a new
// timestamp's waits in the draft until it's created.
function toggleInteresting(ts) {
  ts.interesting = ts.interesting ? undefined : new Date().toISOString();
  if (vod.draft?.editing === ts) vod.draft.interesting = !!ts.interesting;
  setSaveState(ts.interesting ? 'Marked as interesting: ' + ts.text : 'Unmarked: ' + ts.text);
  renderVod();
  scheduleSave();
}

// End a clip at the current time (its End button in the timestamp list).
function endClipNow(ts) {
  const t = round1(vodTime());
  if (t <= ts.t) return setSaveState('The end has to be after the start (' + fmtTime(ts.t) + ')', true);
  ts.end = t;
  if (vod.draft?.editing === ts) vod.draft.end = t;
  setSaveState('Clip ends at ' + fmtTime(t));
  renderVod();
  renderSelected();
  if (state.page === 'drills') renderDrills();
  scheduleSave();
}

// A "New" icon button was used and the icon has just been placed.
function vodLinkPlaced(poi, child) {
  if (!vod.linkNext || !vod.draft) return;
  vod.draft.link = linkOf(poi, child);
  stopLinkNext();
  renderDraft();
  // Back to the draft, unless there's an enemy's direction to drag on the map.
  if (vodTabs() && !(child?.type === 'enemy' && child.direction == null)) setVodTab('ts');
}

async function takeScreenshot() {
  if (!vod.file || ytMode() || !video.videoWidth) return; // a YouTube embed can't be captured
  if (!video.paused) video.pause();
  if (!vod.draft) vod.draft = newDraft(video.currentTime);
  const d = vod.draft;
  const btn = $('draft-shot');
  btn.disabled = true;
  try {
    setSaveState('Saving screenshot…');
    const file = await uploadPhoto(await resizePhoto(video));
    if (vod.draft === d) d.photos.push(file);
    else deletePhotoFile(file); // the draft was saved / discarded meanwhile
    setSaveState('Screenshot added');
  } catch (e) {
    setSaveState('Screenshot failed: ' + e.message, true);
  } finally {
    btn.disabled = false;
    renderDraft();
  }
}

// ------- rendering

function renderVod() {
  $('vod-select').value = vod.file || '';
  const ytInput = $('vod-youtube');
  const ytSource = isYoutubeVod(vod.file);
  ytInput.disabled = !vod.file || ytSource; // a YouTube VOD's link is its video
  const creator = $('vod-creator');
  creator.hidden = !hasMatches(vod.file);
  if (!creator.hidden) {
    creator.innerHTML = '<option value="">— content creator —</option>';
    for (const c of state.creators) creator.add(new Option(c.name, c.id));
    creator.value = vodEntry(vod.file).creator || '';
  }
  if (document.activeElement !== ytInput) ytInput.value = (vod.file && vodEntry(vod.file)?.youtube) || '';
  ytInput.classList.toggle('invalid', !!ytInput.value.trim() && !youtubeId(ytInput.value));
  const yt = vod.file && youtubeUrl(vod.file);
  $('vod-youtube-open').hidden = !yt;
  if (yt) $('vod-youtube-open').href = yt;
  // Only when something's missing: the list keeps the space otherwise.
  $('vod-file-hint').textContent = state.readOnly
    ? vod.file && !yt ? 'No YouTube link for this VOD.' : vod.files.length ? '' : 'No reviewed VODs yet.'
    : vod.file || vod.files.length ? '' : 'No videos in vod_review/.';
  $('vod-file-hint').hidden = !$('vod-file-hint').textContent;
  renderVodTime();
  renderTsList();
  renderQuestions();
  renderPredictions();
  renderDraft();
  renderCapture();
  renderStationClips();
}

function renderVodTime() {
  $('vod-play').textContent = vodPaused() ? '▶' : '❚❚';
  const loaded = vod.file && vodLoaded();
  $('vod-time').textContent = loaded ? `${fmtTime(vodTime())} / ${fmtTime(vodDuration())}` : '';
  if (vod.draft) $('draft-time').textContent = fmtTime(vod.draft.t);
  markCurrentTs();
}

function renderTsList() {
  const list = $('ts-list');
  list.innerHTML = '';
  $('ts-open').innerHTML = '';
  $('ts-open-wrap').hidden = true;
  // The hosted site leaves out icons whose place isn't set yet.
  const items = ((vod.file && vodEntry(vod.file)?.timestamps) || []).filter((ts) => !(state.readOnly && isPending(ts)));
  $('ts-count').textContent = items.length;
  if (!vod.file) return;
  // A creator's VOD: each Start with how many timestamps its match has, and which are
  // listed (a collapsed match shows only its Start; the one being edited always shows).
  const inMatch = new Map();
  const startOf = new Map();
  const preds = new Map(); // Start → { todo, total } predictions in its match
  if (hasMatches(vod.file)) {
    let start = null;
    for (const ts of items) {
      if (isStart(ts.text)) {
        start = ts;
        inMatch.set(ts, 0);
        preds.set(ts, { todo: 0, total: 0 });
      } else if (start) {
        inMatch.set(start, inMatch.get(start) + 1);
        startOf.set(ts, start);
        const r = predictionReview(ts);
        if (r) {
          preds.get(start).total++;
          if (r === 'todo') preds.get(start).todo++;
        }
      }
    }
  }
  // A badge before the name: a prediction to review (or reviewed), or on a Start, how many its match has left.
  const reviewBadge = (li, ts) => {
    if (state.readOnly) return;
    const r = predictionReview(ts);
    const c = isStart(ts.text) && preds.get(ts);
    let text, title, cls;
    if (r === 'todo') {
      [text, title, cls] = ['Review', isDefend(ts) ? 'Station predicted: link the actual station'
        : isAttack(ts) ? 'Attacked station predicted: link the actual station'
        : isSpawnTs(ts) ? 'Spawn predicted: link the actual spawn' : 'Detected: give it a verdict', 'todo'];
    } else if (r === 'done') {
      [text, title, cls] = ['✓', 'Prediction reviewed', 'done'];
    } else if (c?.todo) {
      [text, title, cls] = [`${c.todo} to review`, `${c.todo} of this match's ${c.total} predictions to review`, 'todo'];
    } else if (c?.total) {
      [text, title, cls] = ['✓ predictions', `All ${c.total} predictions reviewed`, 'done'];
    } else return;
    li.classList.add('review-' + cls);
    const b = document.createElement('span');
    b.className = 'review-badge ' + cls;
    if (r && isSpawnTs(ts)) li.classList.add('spawn-pred'), b.classList.add('spawn');
    b.textContent = text;
    b.title = title;
    li.insertBefore(b, li.querySelector('.name'));
  };
  const shown = (ts) => !startOf.has(ts) || vod.open.has(startOf.get(ts)) || vod.draft?.editing === ts;
  const row = (t, text, ts, into = list) => {
    const li = document.createElement('li');
    li.dataset.t = t;
    li.classList.toggle('selected', !!ts && vod.draft?.editing === ts);
    li.innerHTML = '<span class="ts"></span><span class="name"></span>';
    const clip = hasEnd(ts);
    li.querySelector('.ts').textContent = fmtTime(t) + (clip ? '–' + (ts.end != null ? fmtTime(ts.end) : '…') : '');
    li.querySelector('.name').textContent = text;
    li.classList.toggle('marker', isMarker(text) && hasMatches(vod.file));
    if (into === list && inMatch.has(ts) && isStart(text)) {
      const open = vod.open.has(ts);
      const toggle = document.createElement('button');
      toggle.className = 'ts-toggle';
      toggle.textContent = open ? '▾' : `▸ ${inMatch.get(ts)}`;
      toggle.title = open ? 'Collapse this match' : `Show this match's ${inMatch.get(ts)} timestamps`;
      toggle.onclick = (e) => {
        e.stopPropagation();
        if (open) vod.open.delete(ts);
        else vod.open.add(ts);
        renderTsList();
      };
      li.prepend(toggle);
    }
    if (youtubeUrl(vod.file)) li.prepend(youtubeLink(vod.file, t));
    if (ts) {
      reviewBadge(li, ts);
      li.title = state.readOnly ? 'Play' : isPending(ts) ? 'Set its location on the map' : 'Edit (and show its icon on the map)';
      if (ts.link) li.appendChild(linkChip(ts.link));
      else if (isPending(ts)) li.appendChild(pendingChip(ts));
      if (clip && ts.end != null) {
        const play = document.createElement('button');
        play.className = 'clip-play';
        play.title = `Play the clip ${fmtTime(ts.t)}–${fmtTime(ts.end)}`;
        play.textContent = '▶';
        play.onclick = (e) => {
          e.stopPropagation();
          playClip(vod.file, ts, true);
        };
        li.appendChild(play);
      }
      if (clip) {
        const end = document.createElement('button');
        end.className = 'end-btn' + (ts.end == null ? ' missing' : '');
        end.title = 'End this clip at the current time';
        end.textContent = 'End';
        end.onclick = (e) => {
          e.stopPropagation();
          endClipNow(ts);
        };
        li.appendChild(end);
      }
      if (ts.photos?.length) {
        const n = document.createElement('span');
        n.className = 'val';
        n.textContent = '📷' + ts.photos.length;
        li.appendChild(n);
      }
      // ★ Interesting: a candidate for a Short.
      const star = document.createElement('button');
      star.className = 'star-btn' + (ts.interesting ? ' on' : '');
      star.title = ts.interesting ? 'Interesting (a Short candidate): click to unmark' : 'Mark as interesting (a Short candidate)';
      star.textContent = ts.interesting ? '★' : '☆';
      star.onclick = (e) => {
        e.stopPropagation();
        toggleInteresting(ts);
      };
      li.appendChild(star);
      const del = document.createElement('button');
      del.title = 'Delete timestamp';
      del.textContent = '×';
      del.onclick = (e) => {
        e.stopPropagation();
        deleteTimestamp(ts);
      };
      li.appendChild(del);
      if (ts.match && isStart(text)) {
        const m = document.createElement('div');
        m.className = 'match-line';
        m.textContent = [matchWhere(ts), matchSummary(ts.match)].filter(Boolean).join(' — ');
        m.title = 'Map, round and loadout' + (ts.match.unsure?.length ? ' (? = best guess)' : '') + (ts.match.note ? '\n' + ts.match.note : '');
        li.appendChild(m);
      }
      if (ts.result && isFinish(text)) {
        const m = document.createElement('div');
        m.className = 'match-line';
        m.textContent = ts.result;
        li.appendChild(m);
      }
    }
    li.onclick = () => (ts ? editTimestamp(ts) : seekTo(0));
    into.appendChild(li);
  };
  // Phases still waiting for their End get their own list above the draft, so End is in reach.
  const open = items.filter((ts) => hasEnd(ts) && ts.end == null);
  $('ts-open-wrap').hidden = !open.length;
  $('ts-open-count').textContent = open.length;
  for (const ts of open) row(ts.t, ts.text, ts, $('ts-open'));
  if (!hasMatches(vod.file)) row(0, 'Start', null); // a creator's VOD has its own Start timestamps
  for (const ts of items) if (!open.includes(ts) && shown(ts)) row(ts.t, ts.text, ts);
  markCurrentTs();
  // A newly opened timestamp goes to the top of the list (when the list scrolls on its own).
  const editing = vod.draft?.editing || null;
  const sel = editing && editing !== vod.scrolledTo && list.querySelector('li.selected');
  if (sel && list.scrollHeight > list.clientHeight) list.scrollTop = sel.offsetTop;
  vod.scrolledTo = editing;
}

// Highlight the timestamp the playhead is in, without rebuilding the list.
function markCurrentTs() {
  const now = vodTime() + 0.25;
  const lis = [...$('ts-list').children, ...$('ts-open').children];
  // The latest one started (open clips are in their own list: see renderTsList).
  let current = null;
  for (const li of lis) if (Number(li.dataset.t) <= now && !(Number(current?.dataset.t) > Number(li.dataset.t))) current = li;
  for (const li of lis) li.classList.toggle('current', li === current);
}

function renderDraft() {
  const d = vod.draft;
  // The Shorts form takes the form's place while it's open.
  $('vod-draft').hidden = !d || $('vod-panel').hidden || capture.open;
  $('vod-draft-empty').hidden = !!d || state.readOnly || capture.open || (!vod.file && !stationsLayout());
  $('vod-draft-empty').textContent = state.page === 'stations'
    ? 'Click Check on a Defend to check its station here, or Shorts to save clips and screenshots.'
    : state.page === 'questions' ? "Click Check on a question's prediction to check it here, or Shorts to save clips and screenshots."
    : state.page === 'predictions' ? 'Click a prediction to check it here, or Shorts to save clips and screenshots.'
    : 'Pause the video to add a timestamp, or click one to edit it.';
  render(); // an open Defend's predicted station has a ring on the map
  if (!d) return;
  // The description follows the linked icon (e.g. "Drill 001: …") until it's typed over.
  const auto = autoDescription(d.link);
  if (auto !== d.autoText) {
    if (!d.text.trim() || d.text === d.autoText) d.text = auto;
    d.autoText = auto;
  }
  $('draft-time').textContent = fmtTime(d.t);
  if (document.activeElement !== $('draft-text')) $('draft-text').value = d.text;
  const clip = hasEnd(d.editing);
  $('draft-end-wrap').hidden = !clip || d.end == null;
  $('draft-star').textContent = d.interesting ? '★' : '☆';
  $('draft-star').classList.toggle('on', d.interesting);
  $('draft-star').title = d.interesting ? 'Interesting (a Short candidate): click to unmark' : 'Mark as interesting (a Short candidate)';
  if (d.end != null) $('draft-end').textContent = fmtTime(d.end);
  const problem = draftProblem(d);
  $('draft-save').textContent = vod.saving ? 'Saving…' : d.editing ? 'Save changes' : 'Create timestamp';
  $('draft-save').disabled = !!problem || vod.saving;
  $('draft-retime').hidden = !d.editing;
  $('draft-end-now').hidden = !d.editing || !clip;
  $('draft-markers').hidden = !hasMatches(vod.file) || !!d.editing;
  $('draft-shot').disabled = ytMode();
  $('draft-shot').title = ytMode() ? "Screenshots aren't possible from a YouTube video" : 'Save the current frame as a photo (S)';

  const chip = $('draft-link');
  chip.replaceChildren(d.link ? linkChip(d.link) : document.createTextNode('none'));
  $('draft-unlink').hidden = !d.link;
  const sel = state.selectedPoi;
  const allowed = allowedIcons(d.editing);
  const selOk = sel && iconAllowed(allowed, sel, state.selectedChild);
  const selBtn = $('draft-link-selected');
  selBtn.disabled = !selOk;
  selBtn.title = !sel ? 'Select an icon on the map first'
    : !selOk ? `Only a ${allowedLabel(allowed)} icon can be linked to this one`
    : 'Link ' + (state.selectedChild ? childName(sel, state.selectedChild) : poiName(sel));

  // Setting a tagged icon's location: point at the button for its type.
  const pending = !d.link && d.editing?.pending;
  const tag = !d.link && d.editing?.tag;
  for (const b of document.querySelectorAll('#draft-primary .new-icon, #draft-secondary .new-icon')) {
    const isChild = b.dataset.tool.startsWith(CHILD_TOOL_PREFIX);
    const ok = !allowed || allowed.includes(isChild ? b.dataset.tool.slice(CHILD_TOOL_PREFIX.length) : b.dataset.tool);
    b.disabled = !ok || (isChild && !sel);
    b.title = !ok ? `Only a ${allowedLabel(allowed)} icon can be linked to this one`
      : b.disabled ? 'Select the primary icon (Spawn, Vault or Cashout Station) it belongs to first' : b.dataset.title;
    b.classList.toggle('active', vod.linkNext && state.tool === b.dataset.tool);
    b.classList.toggle('suggested', b.dataset.tool === pending || (tag === 'enemy_appears' && b.dataset.tool === CHILD_TOOL_PREFIX + 'enemy'));
  }

  const linked = d.link && resolveLink(d.link)?.child;
  const fields = $('draft-fields');
  const start = d.editing && hasMatches(vod.file) && isStart(d.editing.text) ? d.editing : null;
  const finish = d.editing && hasMatches(vod.file) && isFinish(d.editing.text) ? d.editing : null;
  const defend = d.editing && hasMatches(vod.file) && isDefend(d.editing) ? d.editing : null;
  // An Attack has the station fields once it has a prediction (or "How I found it", or spawns to review), as a Spawn.
  const attack = d.editing && hasMatches(vod.file) && isAttack(d.editing)
    && (d.editing.predicted || d.editing.howFound || attackSpawns(vod.file, d.editing).length) ? d.editing : null;
  const enemy = d.editing && hasMatches(vod.file) && isEnemyAppears(d.editing) ? d.editing : null;
  // A Spawn has the fields once it has a prediction (or the user's "How I found it").
  const spawn = d.editing && hasMatches(vod.file) && isSpawnTs(d.editing) && (d.editing.predicted || d.editing.howFound) ? d.editing : null;
  fields.hidden = !start && !finish && !defend && !attack && !enemy && !spawn && (!linked || !hasIconFields(linked));
  if (start) renderMatchFields(fields, start);
  else if (finish) renderResultField(fields, finish);
  else if (defend || attack || spawn) renderStationFields(fields, defend || attack || spawn);
  else if (enemy) renderEnemyFields(fields, enemy);
  else if (!fields.hidden) renderIconFields(fields, linked);

  const photos = $('draft-photos');
  photos.innerHTML = '';
  for (const file of d.photos) {
    const tile = document.createElement('div');
    tile.className = 'draft-photo';
    tile.innerHTML = '<img alt="" /><button title="Remove">×</button>';
    tile.querySelector('img').src = photoUrl(file);
    tile.querySelector('img').onclick = () => openLightbox(file);
    tile.querySelector('button').onclick = () => {
      d.photos = d.photos.filter((f) => f !== file);
      if (!d.editing?.photos?.includes(file)) deletePhotoFile(file);
      renderDraft();
    };
    photos.appendChild(tile);
  }

  const pendingLabel = pending && state.poiTypes.find((t) => t.id === pending)?.label;
  $('draft-hint').textContent = vod.linkNext
    ? 'Click the map to place the new icon — it will be linked to this timestamp.'
    : pendingLabel ? `Location not set: press ${pendingLabel} above and click the map, or select an existing ${pendingLabel} on the map and press Use selected. Then save.`
    : tag && allowed ? `Icon not set: press ${allowedLabel(allowed)} above and click the map, or select an existing ${allowedLabel(allowed)} on the map and press Use selected. Then save.`
    : tag ? 'Icon not set: press the icon it belongs to above and click the map, or select an existing icon on the map and press Use selected. Then save.'
    : d.text.trim() && problem ? problem
    : clip && !d.editing ? 'Starts here. After saving, play to where it ends and press End on the timestamp.'
    : d.editing ? 'Editing a saved timestamp.' : '';
}

// ------- setup

function initVod() {
  // Primary icons need nothing else; secondary ones go on the selected primary icon.
  const addNewBtn = (list, t, tool, title) => {
    const b = document.createElement('button');
    b.className = 'new-icon';
    b.dataset.tool = tool;
    b.dataset.title = title;
    b.innerHTML = '<img alt="" /><span></span>';
    b.querySelector('img').src = t.src;
    b.querySelector('span').textContent = t.label;
    b.onclick = () => {
      if (vod.linkNext && state.tool === tool) return stopLinkNext();
      setTool(tool);
      vod.linkNext = state.tool === tool;
      if (vod.linkNext) showMapTab(); // to place it
      renderDraft();
    };
    $(list).appendChild(b);
  };
  for (const t of state.poiTypes) addNewBtn('draft-primary', t, t.id, `New ${t.label} — click the map to place it`);
  for (const t of placeableSecondaryTypes()) {
    addNewBtn('draft-secondary', t, CHILD_TOOL_PREFIX + t.id, `New ${t.label} on the selected primary icon — click the map to place it`);
  }

  $('vod-close').onclick = () => setView('maps');
  // A Short idea's clips and screenshots.
  $('vod-shorts').onclick = toggleCapture;
  $('no-station').onclick = () => {
    stationsUi.noStation = !stationsUi.noStation;
    if (stationsUi.noStation && state.selectedPoi) selectPoi(null); // renders the list
    else renderStationClips();
  };
  $('cap-close').onclick = closeCapture;
  $('pred-map').onchange = (e) => {
    predUi.map = e.target.value;
    savePredUi();
    renderPredictions();
    if (predUi.map !== 'all' && predUi.map !== state.currentId) selectMap(predUi.map);
  };
  $('cap-short').onchange = (e) => setActiveIdea(e.target.value);
  $('cap-new').onclick = () => createShortIdea(state.page === 'stations' && state.selectedPoi?.type === 'cashout_station' ? state.selectedPoi : null);
  $('cap-in').onclick = setCaptureIn;
  $('cap-out').onclick = setCaptureOut;
  $('cap-clip').onclick = saveCaptureClip;
  $('cap-shot').onclick = saveCaptureShot;
  $('cap-text').onkeydown = (e) => {
    if (e.key === 'Enter' && !$('cap-clip').disabled) saveCaptureClip();
    if (e.key === 'Escape') e.target.blur();
  };
  $('si-new').onclick = () => createShortIdea();
  $('vod-refresh').onclick = refreshVods;
  $('vod-add-yt').onclick = addYoutubeVod;
  $('vod-creator').onchange = (e) => {
    const entry = vodEntry(vod.file);
    if (!entry) return;
    if (e.target.value) entry.creator = e.target.value;
    else delete entry.creator;
    scheduleSave();
  };
  $('vod-select').onchange = (e) => loadVod(e.target.value);
  $('vod-youtube').oninput = (e) => {
    if (!vod.file) return;
    const url = e.target.value.trim();
    if (url) vodEntry(vod.file, true).youtube = url;
    else if (vodEntry(vod.file)) delete vodEntry(vod.file).youtube;
    renderVod();
    renderSelected();
    scheduleSave();
  };
  $('vod-play').onclick = togglePlay;
  for (const b of document.querySelectorAll('#vod-tabs [data-vod-tab]')) b.onclick = () => setVodTab(b.dataset.vodTab);
  setVodTab('ts');
  portrait.addEventListener('change', mapShown);
  for (const b of document.querySelectorAll('[data-seek]')) b.onclick = () => seekBy(Number(b.dataset.seek));
  $('vod-new').onclick = () => {
    if (!vod.file || !okToDiscard()) return;
    discardDraft();
    vodPause();
    vod.draft = newDraft(vodTime());
    renderVod();
  };

  video.addEventListener('loadedmetadata', () => {
    const entry = vodEntry(vod.file);
    if (entry && entry.duration !== round1(video.duration)) {
      entry.duration = round1(video.duration);
      scheduleSave();
    }
    ensureDraft();
    renderVod();
  });
  video.addEventListener('pause', () => {
    vod.clipEnd = null;
    ensureDraft();
    renderVodTime();
  });
  // Playing drops an empty new timestamp (pausing makes another), but a saved one being edited
  // stays open: play, pause and mark a clue moment. ＋ New or another timestamp replaces it.
  video.addEventListener('play', () => {
    if (vod.draft && !vod.draft.editing && !draftDirty()) {
      discardDraft();
      renderVod();
    }
    renderVodTime();
  });
  video.addEventListener('timeupdate', () => {
    // A new draft's time follows the playhead while paused (seeking to the moment).
    const d = vod.draft;
    if (d && !d.editing && video.paused) d.t = video.currentTime;
    checkClipEnd();
    renderVodTime();
  });
  video.addEventListener('error', () => {
    if (vod.file) setSaveState('Could not play ' + vod.file, true);
  });
  bindAnnotator();
  window.addEventListener('keydown', onVodKey, true);
  window.addEventListener('keydown', onShortsKey, true);
  window.addEventListener('keydown', onShortViewKey, true);

  $('draft-text').oninput = (e) => {
    vod.draft.text = e.target.value;
    renderDraft();
  };
  $('draft-text').onkeydown = (e) => {
    if (e.key === 'Enter') saveDraft();
    else if (e.key === 'Escape') e.target.blur();
  };
  $('draft-time').onclick = () => seekTo(vod.draft.t);
  $('draft-save').onclick = saveDraft;
  $('draft-cancel').onclick = () => {
    discardDraft();
    ensureDraft();
    renderVod();
  };
  $('draft-retime').onclick = () => {
    vod.draft.t = vodTime();
    renderDraft();
  };
  $('draft-end').onclick = () => seekTo(vod.draft.end);
  $('draft-end-now').onclick = () => {
    vod.draft.end = vodTime();
    renderDraft();
  };
  for (const [id, text] of [['draft-start', 'Start'], ['draft-finish', 'Finish']]) {
    $(id).onclick = () => {
      vod.draft.text = text;
      vod.draft.link = null; // markers aren't linked to icons
      $('draft-text').value = text;
      saveDraft();
    };
  }
  $('draft-link-selected').onclick = () => {
    if (!state.selectedPoi) return;
    vod.draft.link = linkOf(state.selectedPoi, state.selectedChild);
    renderDraft();
  };
  $('draft-unlink').onclick = () => {
    vod.draft.link = null;
    renderDraft();
  };
  $('draft-shot').onclick = takeScreenshot;
  $('draft-star').onclick = () => {
    const d = vod.draft;
    if (d.editing) return toggleInteresting(d.editing);
    d.interesting = !d.interesting;
    renderDraft();
  };

  // Drag the panel's left edge to resize it.
  const panel = $('vod-panel');
  const setWidth = (w) => (panel.style.width = Math.max(VOD_MIN_WIDTH, Math.min(w, window.innerWidth - 400)) + 'px');
  if (localStorage.getItem('vodWidth')) setWidth(Number(localStorage.getItem('vodWidth')));
  $('vod-resizer').addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const move = (ev) => setWidth(window.innerWidth - ev.clientX);
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      panel.classList.remove('resizing');
      localStorage.setItem('vodWidth', parseInt(panel.style.width, 10));
    };
    panel.classList.add('resizing');
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  });

  // Hosted site: only offer VOD review once there are reviewed VODs.
  if (state.readOnly) vodNavButton().hidden = !Object.values(state.data.vods || {}).some((v) => v.timestamps?.length);
  $('sh-hide-created').onchange = (e) => {
    shortsUi.hideCreated = e.target.checked;
    localStorage.setItem('shortsHideCreated', shortsUi.hideCreated ? '1' : '0');
    renderShorts();
  };
  $('pk-pred').innerHTML = Object.entries(PRED_FILTERS).map(([k, f]) => `<option value="${k}">${f.label}</option>`).join('');
  $('pk-pred').onchange = (e) => {
    picker.pred = e.target.value;
    savePicker();
    renderMatches();
  };
  $('pk-hide-reviewed').onchange = (e) => {
    picker.hideReviewed = e.target.checked;
    savePicker();
    renderMatches();
  };
  // The embed has no timeupdate event: poll it. A new draft follows the playhead while paused.
  setInterval(() => {
    if ($('vod-panel').hidden || !ytMode() || !ytEmbed.ready) return;
    const d = vod.draft;
    if (d && !d.editing && vodPaused()) d.t = vodTime();
    checkClipEnd();
    renderVodTime();
  }, 250);
}

// --------------------------------- init -----------------------------------

async function init() {
  const revs = [];
  const getJson = (url) =>
    fetch(url).then((r) => {
      if (!r.ok) throw new Error(url + ': ' + r.status);
      if (r.headers.has('X-Data-Rev')) revs.push(Number(r.headers.get('X-Data-Rev')));
      return r.json();
    });
  // Local server first (after getting what the iPhone saved to GitHub); the
  // GitHub Pages build ships static files instead. A copy drawing a Short's map frames
  // (EMBED) only reads.
  const pull = EMBED ? null : await fetch('api/pull', { method: 'POST' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  let [config, data, drills] = await Promise.all([getJson('api/config'), getJson('api/data'), getJson('api/drills')]).catch(() =>
    Promise.all([getJson('config.json'), getJson('map-data.json'), getJson('drills.json').catch(() => ({ version: 1, drills: [] }))]),
  );
  if (revs.length) sync.rev = Math.min(...revs);
  if (config.git && pull && !pull.off) Object.assign(sync, { mode: 'git', unsynced: pull.unsynced });
  // The hosted site opened with ?edit (e.g. from the iPhone's Home Screen): edit the repo's data.
  if (config.readOnly && config.github && new URLSearchParams(location.search).has('edit')) {
    gh.repo = config.github;
    for (let again = false; (gh.token = ghToken(again)); again = true) {
      try {
        ({ data, drills } = await ghLoad());
        state.remote = true;
        config.readOnly = false;
        sync.mode = 'github';
        break;
      } catch (e) {
        if (e.status !== 401 && e.status !== 403 && e.status !== 404) {
          alert('Could not load the data from GitHub (' + e.message + '). Showing the read-only site.');
          break;
        }
      }
    }
  }
  state.readOnly = !!config.readOnly || EMBED;
  document.body.classList.toggle('remote', state.remote);
  document.body.classList.toggle('readonly', state.readOnly);
  for (const el of document.querySelectorAll('#sel-x, #sel-y, #sel-label')) el.disabled = state.readOnly;
  $('sel-text').readOnly = state.readOnly; // still readable on the hosted site
  if (state.readOnly) setSaveState('Read-only');
  if (pull?.warning) setSaveState(pull.warning, true);
  renderSync();
  state.maps = config.maps;
  state.poiTypes = config.poiTypes;
  state.secondaryTypes = config.secondaryTypes || [];
  state.creators = config.creators || [];
  state.data = data;
  state.drills = drills;
  if (!hosted()) state.questions = await getJson('api/questions').catch(() => ({ version: 1, questions: [] }));
  if (!hosted()) state.shortNotes = await getJson('api/short-notes').catch(() => ({ version: 1, notes: [] }));
  if (!hosted()) state.coachGuide = await getJson('api/coach-guide').catch(() => null);
  $('coaches-nav').hidden = hosted() || !state.coachGuide?.topics?.length;
  $('questions-nav').hidden = hosted();
  $('predictions-nav').hidden = hosted();
  if (!hosted()) startServerSync();
  for (const t of [...state.poiTypes, ...state.secondaryTypes]) {
    const img = new Image();
    img.onload = render;
    img.src = t.src;
    state.poiIcons[t.id] = img;
  }

  renderTools();
  bindControls();
  initVod();

  const last = localStorage.getItem('lastMap');
  const first = state.maps.find((m) => m.id === last) ?? state.maps[0];
  if (first) selectMap(first.id);
  else renderMapList();
  await setView(EMBED ? 'maps' : localStorage.getItem('view') || 'maps');
  window.appReady = true; // for the Shorts preview's and the renderer's map frames
}

init().catch((e) => {
  $('loading').hidden = false;
  $('loading').textContent = 'Failed to start: ' + e.message + ' (is server.js running?)';
});
