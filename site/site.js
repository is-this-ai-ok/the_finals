'use strict';

// The public site: the maps (spawns, vaults, Cashout Stations and the station views), the
// Shorts, and the creators' tagged matches. site-data.json is written by site/build.js.
//
// Coordinate spaces (as in app/public/app.js)
//   image : map image pixels, where POIs, positions and zones are stored.
//   frame : the image rotated so north is up, centred on the image centre.
//   screen: CSS pixels on the canvas. screen = pan + zoom * frame.

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const mobile = () => matchMedia('(max-width: 820px)').matches;
const touch = () => matchMedia('(pointer: coarse)').matches;

// The platforms' logos (Simple Icons paths, 24×24). TikTok's note is drawn three times:
// cyan and pink offsets under a white one, as in its logo.
const TIKTOK_PATH = 'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z';
const LOGO = {
  youtube: '<svg class="logo" viewBox="0 0 24 24" aria-hidden="true"><path fill="#FF0033" d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z"/><path fill="#fff" d="M9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>',
  tiktok: `<svg class="logo" viewBox="-1 -1 26 26" aria-hidden="true"><path fill="#25F4EE" transform="translate(-0.7 -0.6)" d="${TIKTOK_PATH}"/><path fill="#FE2C55" transform="translate(0.7 0.6)" d="${TIKTOK_PATH}"/><path fill="#fff" d="${TIKTOK_PATH}"/></svg>`,
  twitch: '<svg class="logo" viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M6.9 1.7h13.7v9.4l-3.4 3.5h-3.5l-3 3v-3H6.9z"/><path fill="#9146FF" d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z"/></svg>',
};

const TYPES = {
  spawn: { label: 'Spawn', icon: 'icons/spawn.svg', color: '#5ec8ff' },
  vault: { label: 'Vault', icon: 'icons/vault.png', color: '#ffcf4a' },
  cashout_station: { label: 'Cashout Station', icon: 'icons/cashout_station.png', color: '#ff5d8f' },
};
const VARIANT_ICONS = { 'Suspended Structures': 'icons/arena_suspended_structures.png', 'Moving Platforms': 'icons/arena_moving_platforms.png' };
const SHORT_COLOR = '#ffd400';
const VIEW_COLOR = '#c06bff'; // station views
const VIEW_RGB = '192,107,255';

const S = {
  data: null,
  map: null,          // the map shown
  img: null,
  imgs: {},           // src -> Image
  view: { zoom: 1, panX: 0, panY: 0, fit: 1 },
  selected: null,     // a POI
  hover: null,
  focus: null,        // a legend item picked: its icons are drawn a level up, the rest a level down
  bare: false,        // icons hidden: just the map and its zones
};

// ------------------------------ data helpers ------------------------------

const mapById = (id) => S.data.maps.find((m) => m.id === id);
const mapBySlug = (s) => S.data.maps.find((m) => slug(m.name) === s);
const poiOf = (map, id) => map?.pois.find((p) => p.id === id) || null;
const viewOf = (map, id) => S.data.views.find((v) => v.id === id && v.map === map?.id) || null;
const viewsOn = (map) => S.data.views.filter((v) => v.map === map.id);
// A station's views, Defends first. They're only drawn on the map while it's selected.
const viewsAt = (map, p) => (p?.type === 'cashout_station' ? viewsOn(map).filter((v) => v.station === p.id) : [])
  .sort((a, b) => (a.side === 'attack') - (b.side === 'attack'));
const shown = () => viewsAt(S.map, S.selected);
const shortsOnMap = (map) => S.data.shorts.filter((s) => s.map === map.id);
const shortsAt = (map, p) => shortsOnMap(map).filter((s) => s.station === p.id || s.spawns.includes(p.id));
const stationShorts = (map, p) => shortsOnMap(map).filter((s) => s.station === p.id);
const mapUrl = (map, item) => `#/map/${slug(map.name)}${item ? '/' + item.id : ''}`;
const isView = (x) => !!x && 'photo' in x && !('type' in x);
const hasShots = (p) => !!p.photos?.length || viewsAt(S.map, p).length > 0;
// How much an icon has to show: 3 a station with a Short, 2 screenshots or views, 1 nothing yet.
const tier = (p) => (p.type === 'cashout_station' && stationShorts(S.map, p).length ? 3 : hasShots(p) ? 2 : 1);
// The legend's items, and the icons each one picks out.
const FOCUS = {
  spawn: (p) => p.type === 'spawn',
  vault: (p) => p.type === 'vault',
  cashout_station: (p) => p.type === 'cashout_station',
  short: (p) => tier(p) === 3,
  shots: hasShots,
};
// How bright an icon is drawn (3 biggest, 1 faded): its tier, or with a legend item picked,
// a level up for the icons it picks out and a level down for the rest.
const level = (p) => (!S.focus ? tier(p) : FOCUS[S.focus](p) ? Math.min(3, tier(p) + 1) : Math.max(1, tier(p) - 1));
// The ring pulse is only for a station with a Short, while it's drawn at the top level.
const pulses = (p) => tier(p) === 3 && level(p) === 3;

function fmtTime(t) {
  const s = Math.floor(t), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(sec).padStart(2, '0');
}

// A creator's VOD a few seconds before a time: YouTube `t=123s`, Twitch `t=1h2m3s`.
function vodLink(key, t) {
  const v = S.data.vods[key];
  if (!v) return null;
  const s = Math.max(0, Math.floor(t) - 3);
  if (v.source === 'twitch') return `${v.url}?t=${Math.floor(s / 3600)}h${Math.floor((s % 3600) / 60)}m${s % 60}s`;
  return v.url + (v.url.includes('?') ? '&' : '?') + 't=' + s + 's';
}
// Twitch deletes past broadcasts after 7 to 60 days, depending on the streamer.
function vodAge(key) {
  const v = S.data.vods[key];
  const days = Math.floor((Date.now() - new Date(v.date + 'T12:00:00Z')) / 864e5);
  return { days, risky: v.source === 'twitch' && days > 14 };
}
// "Watch on YouTube / Twitch" at that moment.
function vodButton(key, t) {
  const v = S.data.vods[key];
  const url = vodLink(key, t);
  if (!url) return '';
  const { days, risky } = vodAge(key);
  const where = v.source === 'twitch' ? 'Twitch' : 'YouTube';
  const title = `Opens ${v.author || 'the creator'}'s VOD at ${fmtTime(t)}` + (risky ? `. This Twitch VOD is ${days} days old and may have been deleted.` : '');
  return `<a class="btn watch ${v.source}" href="${esc(url)}" target="_blank" rel="noopener" title="${esc(title)}">${LOGO[v.source]}<span>Watch on ${where}<small>at ${fmtTime(t)}${risky ? ' · may be gone' : ''}</small></span></a>`;
}
function creatorTag(key) {
  const v = S.data.vods[key];
  if (!v) return '';
  const logo = v.logo ? `<img src="${esc(v.logo)}" alt="" loading="lazy" />` : '';
  const name = esc(v.author || 'creator');
  return v.authorUrl ? `<a class="creator" href="${esc(v.authorUrl)}" target="_blank" rel="noopener">${logo}${name}</a>` : `<span class="creator">${logo}${name}</span>`;
}
// The Short on YouTube and on TikTok (its own video, else the TikTok profile).
const ytShort = (s) => `https://www.youtube.com/shorts/${encodeURIComponent(s.youtube)}`;
const ttShort = (s) => s.tiktok || S.data.channels?.tiktok || null;
function shortLinks(s, cls = '') {
  const tt = ttShort(s);
  return `<div class="short-links ${cls}">
    <a class="btn plat yt" href="${ytShort(s)}" target="_blank" rel="noopener" title="Watch on YouTube">${LOGO.youtube}<span>YouTube</span></a>
    ${tt ? `<a class="btn plat tt" href="${esc(tt)}" target="_blank" rel="noopener" title="${s.tiktok ? 'Watch on TikTok' : 'Find it on TikTok'}">${LOGO.tiktok}<span>TikTok</span></a>` : ''}
  </div>`;
}

function image(src) {
  if (S.imgs[src]) return S.imgs[src];
  const img = new Image();
  img.onload = () => render();
  img.src = src;
  return (S.imgs[src] = img);
}

// ------------------------------ geometry ----------------------------------

function geometry() {
  const W = S.map.width || S.img.naturalWidth, H = S.map.height || S.img.naturalHeight;
  const rad = (S.map.rotation * Math.PI) / 180;
  const cos = Math.cos(rad), sin = Math.sin(rad);
  const ac = Math.abs(cos) < 1e-9 ? 0 : Math.abs(cos), as = Math.abs(sin) < 1e-9 ? 0 : Math.abs(sin);
  return { W, H, cos, sin, rad, gridW: W * ac + H * as, gridH: W * as + H * ac };
}
function imageToScreen(g, u, v) {
  const dx = u - g.W / 2, dy = v - g.H / 2;
  const x = dx * g.cos - dy * g.sin, y = dx * g.sin + dy * g.cos;
  return { x: S.view.panX + S.view.zoom * x, y: S.view.panY + S.view.zoom * y };
}

// ------------------------------ rendering ---------------------------------

const canvas = $('canvas');
const ctx = canvas.getContext('2d');
let rafPending = false;
function render() {
  if (rafPending) return;
  rafPending = true;
  requestAnimationFrame(() => {
    rafPending = false;
    draw();
  });
}

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const { clientWidth: w, clientHeight: h } = canvas;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
}

// Icons grow a little as you zoom in. A station with a Short is the biggest; an icon with
// nothing to show yet the smallest.
const zoomK = () => Math.sqrt(S.view.zoom / S.view.fit);
function iconSize(p) {
  const base = mobile() ? Math.max(15, Math.min(34, 17 * zoomK())) : Math.max(20, Math.min(40, 24 * zoomK()));
  return base * [0, 0.7, 1, 1.75][level(p)];
}
const viewRadius = () => Math.max(7, Math.min(12, 8 * zoomK()));

function draw() {
  resizeCanvas();
  const dpr = window.devicePixelRatio || 1;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!S.map || !S.img?.complete || !S.img.naturalWidth) return placeBeacons(null);
  const g = geometry();
  const { zoom, panX, panY } = S.view;

  ctx.setTransform(dpr * zoom, 0, 0, dpr * zoom, dpr * panX, dpr * panY);
  ctx.save();
  ctx.rotate(g.rad);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(S.img, -g.W / 2, -g.H / 2, g.W, g.H);
  // Zones: a faint outline, so the names have a shape.
  ctx.translate(-g.W / 2, -g.H / 2);
  ctx.lineWidth = 2 / zoom;
  ctx.strokeStyle = 'rgba(255,255,255,0.2)';
  for (const z of S.map.zones) for (const poly of z.polygons) {
    ctx.beginPath();
    poly.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // Zone names, upright.
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 condensed ${Math.max(12, Math.min(16, 13 * zoomK()))}px Saira, system-ui, sans-serif`;
  for (const z of S.map.zones) {
    const s = imageToScreen(g, z.label.x, z.label.y);
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(0,0,0,0.75)';
    ctx.strokeText(z.name.toUpperCase(), s.x, s.y);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillText(z.name.toUpperCase(), s.x, s.y);
  }
  if (S.bare) return placeBeacons(null);

  const sel = S.selected;
  const station = sel?.type === 'cashout_station' ? sel : null;

  // The selected station's Short shows its spawns: a dashed line from each.
  const linked = new Set();
  if (station) for (const s of stationShorts(S.map, station)) s.spawns.forEach((id) => linked.add(id));
  if (linked.size) {
    const a = imageToScreen(g, station.x, station.y);
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(94,200,255,0.9)';
    for (const id of linked) {
      const p = poiOf(S.map, id);
      if (!p) continue;
      const b = imageToScreen(g, p.x, p.y);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }

  // The selected station's views: a faint line from the station to each.
  const views = shown();
  if (views.length) {
    const a = imageToScreen(g, station.x, station.y);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = `rgba(${VIEW_RGB},0.55)`;
    for (const v of views) {
      const b = imageToScreen(g, v.x, v.y);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
  }
  // Least to most interesting, so the best ones are on top; the selected one above all.
  const pois = [...S.map.pois].sort((a, b) => level(a) - level(b) || (a === sel) - (b === sel));
  for (const p of pois) drawPoi(g, p, p === sel, linked.has(p.id), p === S.hover);
  // Then the views over the icons, the hovered one last.
  for (const v of views) if (v !== S.hover) drawView(g, v, false);
  if (views.includes(S.hover)) drawView(g, S.hover, true);
  placeBeacons(g);
}

function drawView(g, v, active) {
  const s = imageToScreen(g, v.x, v.y);
  const r = viewRadius() * (active ? 1.3 : 1);
  ctx.save();
  if (v.deg != null) {
    // The facing cone: 60° wide, north up, with a bold outline.
    const a = ((v.deg - 90) * Math.PI) / 180;
    const len = (active ? 1.6 : 1) * Math.max(40, Math.min(90, 50 * zoomK()));
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.arc(s.x, s.y, len, a - Math.PI / 6, a + Math.PI / 6);
    ctx.closePath();
    ctx.fillStyle = `rgba(${VIEW_RGB},${active ? 0.5 : 0.32})`;
    ctx.fill();
    ctx.lineJoin = 'round';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(0,0,0,0.7)';
    ctx.stroke();
    ctx.lineWidth = active ? 3.5 : 2.5;
    ctx.strokeStyle = active ? '#fff' : VIEW_COLOR;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
  ctx.fillStyle = VIEW_COLOR;
  ctx.fill();
  ctx.lineWidth = active ? 3.5 : 2.5;
  ctx.strokeStyle = active ? '#fff' : '#111';
  ctx.stroke();
  ctx.restore();
}

function drawPoi(g, p, selected, linked, hovered) {
  const s = imageToScreen(g, p.x, p.y);
  const lv = level(p);
  const hasShort = tier(p) === 3;
  const size = iconSize(p) * (hovered && !selected ? 1.25 : 1);
  const r = size / 2;
  const type = TYPES[p.type];
  const top = hasShort ? SHORT_COLOR : type.color; // the top level's ring and glow
  ctx.save();
  if (lv === 1 && !selected && !linked && !hovered) ctx.globalAlpha = 0.5;
  if (lv === 3) {
    ctx.shadowColor = top;
    ctx.shadowBlur = 22;
  }
  ctx.beginPath();
  ctx.arc(s.x, s.y, r + 3, 0, Math.PI * 2);
  ctx.fillStyle = lv === 3 && hasShort ? '#2a2200' : 'rgba(12,14,20,0.85)';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = selected || hovered || lv === 3 ? 4 : lv === 2 ? 2.5 : 1.5;
  ctx.strokeStyle = selected || hovered ? '#fff' : linked ? TYPES.spawn.color : lv === 3 ? top : type.color;
  ctx.stroke();
  const img = image(type.icon);
  if (img.complete && img.naturalWidth) ctx.drawImage(img, s.x - r * 0.78, s.y - r * 0.78, r * 1.56, r * 1.56);
  // The badges say what an icon has, whatever level it's drawn at.
  if (hasShort) {
    // A ▶ badge on stations with a Short.
    const bx = s.x + r * 0.8, by = s.y - r * 0.8, br = Math.max(9, r * 0.42);
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fillStyle = SHORT_COLOR;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(bx - br * 0.32, by - br * 0.45);
    ctx.lineTo(bx + br * 0.5, by);
    ctx.lineTo(bx - br * 0.32, by + br * 0.45);
    ctx.closePath();
    ctx.fillStyle = '#111';
    ctx.fill();
  } else if (hasShots(p)) {
    // A camera badge: there are screenshots.
    const bx = s.x + r * 0.78, by = s.y + r * 0.78, br = Math.max(6, r * 0.36);
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.fillRect(bx - br * 0.55, by - br * 0.3, br * 1.1, br * 0.75);
    ctx.beginPath();
    ctx.arc(bx, by + br * 0.07, br * 0.25, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
  }
  // A station that's only in one arena variant gets that variant's badge.
  const v = p.variant && image(VARIANT_ICONS[p.variant]);
  if (v?.complete && v.naturalWidth) {
    const vs = Math.max(12, r * 0.8);
    ctx.drawImage(v, s.x - r - vs * 0.3, s.y + r - vs * 0.7, vs, vs);
  }
  ctx.restore();
}

// A pulsing ring (CSS, so the canvas isn't redrawn every frame) over each station with a Short.
const beacons = $('beacons');
function placeBeacons(g) {
  const list = g ? S.map.pois.filter(pulses) : [];
  while (beacons.children.length < list.length) beacons.appendChild(document.createElement('span'));
  [...beacons.children].forEach((el, i) => {
    const p = list[i];
    el.hidden = !p;
    if (!p) return;
    const s = imageToScreen(g, p.x, p.y);
    const size = iconSize(p) + 6;
    el.style.cssText = `left:${s.x}px;top:${s.y}px;width:${size}px;height:${size}px`;
  });
}

// ------------------------------ view control ------------------------------

function fitView() {
  if (!S.img) return;
  const g = geometry();
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const zoom = Math.min(w / g.gridW, h / g.gridH) * 0.95;
  S.view = { zoom, fit: zoom, panX: w / 2, panY: h / 2 };
  render();
}

function zoomAt(sx, sy, factor) {
  const v = S.view;
  const zoom = Math.max(v.fit * 0.7, Math.min(v.fit * 10, v.zoom * factor));
  const k = zoom / v.zoom;
  v.panX = sx - (sx - v.panX) * k;
  v.panY = sy - (sy - v.panY) * k;
  v.zoom = zoom;
  hidePeek();
  render();
}

// Bring an icon or position into view (above the bottom sheet on a phone), zooming in if the map is fitted.
function centerOn(p) {
  const g = geometry();
  const v = S.view;
  if (v.zoom < v.fit * 2) v.zoom = v.fit * 2.5;
  const s = imageToScreen(g, p.x, p.y);
  // On a phone: the middle of the strip the open bottom sheet leaves.
  const canvasTop = canvas.getBoundingClientRect().top;
  const sheetTop = innerHeight - side.offsetHeight;
  const targetY = mobile() ? Math.max(40, (sheetTop - canvasTop) / 2) : canvas.clientHeight / 2;
  v.panX += canvas.clientWidth / 2 - s.x;
  v.panY += targetY - s.y;
  render();
}

// The icon or station view under a point: the selected station's views first (they're drawn on
// top), then the icons (the most interesting on top).
function hitTest(sx, sy) {
  if (!S.map || !S.img || S.bare) return null;
  const g = geometry();
  const slack = touch() ? 10 : 4;
  const nearest = (list, reach, better = () => false) => {
    let best = null;
    for (const p of list) {
      const s = imageToScreen(g, p.x, p.y);
      const d = Math.hypot(s.x - sx, s.y - sy);
      if (d <= reach(p) + slack && (!best || better(p, best.p) || d < best.d)) best = { p, d };
    }
    return best?.p || null;
  };
  const icon = () => nearest(S.map.pois, (p) => iconSize(p) / 2, (p, q) => level(p) > level(q));
  return nearest(shown(), () => viewRadius() + 2) || icon();
}

// Hovering a station view (or an icon with screenshots) pops its screenshot up.
const peek = $('peek');
function showPeek(item, sx, sy) {
  const photo = isView(item) ? item.photo : item.photos?.[0];
  if (!photo) return hidePeek();
  const v = isView(item) && S.data.vods[item.vod];
  peek.querySelector('img').src = 'photos/' + encodeURIComponent(photo);
  peek.querySelector('.peek-text').innerHTML = isView(item)
    ? `<b>${esc(v?.author || 'Creator')}</b> · ${item.side === 'attack' ? 'attacking' : 'defending'} · ${esc(item.kit.join(' · '))}${item.facing ? ` · looking ${esc(item.facing)}` : ''}`
    : `<b>${esc(item.name)}</b>${item.photos.length > 1 ? ` · ${plural(item.photos.length, 'screenshot')}` : ''}`;
  const wrap = canvas.getBoundingClientRect();
  const w = 320, h = 210;
  const left = sx + 18 + w > wrap.width ? sx - 18 - w : sx + 18;
  const top = Math.max(8, Math.min(wrap.height - h - 8, sy - h / 2));
  peek.style.left = left + 'px';
  peek.style.top = top + 'px';
  peek.hidden = false;
}
function hidePeek() {
  peek.hidden = true;
}

function bindCanvas() {
  const pointers = new Map();
  let drag = null; // { x, y, panX, panY, moved }
  let pinch = null;
  const pos = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, pos(e));
    hidePeek();
    if (pointers.size === 1) {
      const p = pos(e);
      drag = { ...p, panX: S.view.panX, panY: S.view.panY, moved: false };
    } else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), zoom: S.view.zoom };
      drag = null;
    }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId)) {
      if (e.pointerType !== 'mouse') return;
      const p = pos(e);
      const hit = hitTest(p.x, p.y);
      canvas.style.cursor = hit ? 'pointer' : 'grab';
      if (hit !== S.hover) {
        S.hover = hit;
        render();
      }
      if (hit) showPeek(hit, p.x, p.y);
      else hidePeek();
      return;
    }
    pointers.set(e.pointerId, pos(e));
    if (pinch && pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, (pinch.zoom * (d / pinch.d)) / S.view.zoom);
    } else if (drag) {
      const p = pos(e);
      if (Math.hypot(p.x - drag.x, p.y - drag.y) > 6) drag.moved = true;
      if (drag.moved) {
        S.view.panX = drag.panX + p.x - drag.x;
        S.view.panY = drag.panY + p.y - drag.y;
        canvas.style.cursor = 'grabbing';
        render();
      }
    }
  });
  const up = (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    if (drag && !drag.moved && pointers.size === 0) {
      const p = pos(e);
      const hit = hitTest(p.x, p.y);
      if (isView(hit)) openViewShot(hit);
      else if (hit && onlyShots(hit)) openPoiShots(hit);
      else if (hit) location.hash = mapUrl(S.map, hit);
      else if (S.selected) location.hash = mapUrl(S.map);
    }
    if (pointers.size < 2) pinch = null;
    if (pointers.size === 0) drag = null;
    canvas.style.cursor = 'grab';
  };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('pointerleave', () => {
    hidePeek();
    if (S.hover) {
      S.hover = null;
      render();
    }
  });
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const p = pos(e);
    zoomAt(p.x, p.y, Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)));
  }, { passive: false });
  const mid = () => [canvas.clientWidth / 2, canvas.clientHeight / 2];
  $('zoom-in').onclick = () => zoomAt(...mid(), 1.5);
  $('zoom-out').onclick = () => zoomAt(...mid(), 1 / 1.5);
  $('zoom-fit').onclick = fitView;
  new ResizeObserver(() => render()).observe(canvas);
}

// Picking a legend item brings its icons forward; picking it again puts them back.
function setFocus(key) {
  S.focus = S.focus === key ? null : key;
  document.querySelectorAll('[data-focus]').forEach((b) => b.classList.toggle('active', b.dataset.focus === S.focus));
  $('legend').classList.toggle('focused', !!S.focus);
  render();
}
document.querySelectorAll('[data-focus]').forEach((b) => (b.onclick = () => setFocus(b.dataset.focus)));

// Hiding the icons leaves just the map and its zones; showing them puts everything back.
function setBare(on) {
  S.bare = on;
  S.hover = null;
  hidePeek();
  for (const b of [$('icons-toggle'), $('legend-bare')]) {
    b.setAttribute('aria-pressed', on);
    b.title = on ? 'Show the icons (H)' : 'Hide the icons: just the map and its zones (H)';
  }
  $('legend-bare').querySelector('span').textContent = on ? 'Show icons' : 'Hide icons';
  document.querySelector('.map-wrap').classList.toggle('bare', on);
  render();
}
$('icons-toggle').onclick = $('legend-bare').onclick = () => setBare(!S.bare);

// ------------------------------ cards -------------------------------------

const mapLabel = (id) => mapById(id)?.name || (id || '').replace(/\.[^.]+$/, '');

// A Short: the card plays it here; its YouTube and TikTok buttons open the platforms.
function shortCard(s, compact = false) {
  const el = document.createElement('div');
  el.className = 'short-card' + (compact ? ' compact' : '');
  el.tabIndex = 0;
  el.setAttribute('role', 'button');
  el.innerHTML = `
    <div class="short-thumb">${s.thumb ? `<img src="${esc(s.thumb)}" alt="" loading="lazy" />` : ''}<span class="play">▶</span></div>
    <div class="short-text">
      <span class="short-kind ${s.side === 'Attack' ? 'attack' : 'defend'}">${s.side === 'Attack' ? 'Attack' : 'Defend'}</span>
      <b>${esc(s.zone || 'Cashout')}</b>
      <span class="short-map">${esc(mapLabel(s.map))}</span>
      ${shortLinks(s)}
    </div>`;
  el.onclick = (e) => {
    if (!e.target.closest('a')) openPlayer(s);
  };
  el.onkeydown = (e) => {
    if (e.key === 'Enter') openPlayer(s);
  };
  return el;
}

// ------------------------------ panel -------------------------------------

const panel = $('panel');
const side = $('side');

function setSheet(open) {
  side.classList.toggle('open', open);
  requestAnimationFrame(() => render());
}
$('sheet-handle').onclick = () => setSheet(!side.classList.contains('open'));

// On a phone the sheet also follows a swipe: down to close it, up to open it. From inside
// the open sheet, a swipe down only takes it when the sheet is scrolled to its top.
{
  const PEEK = 96; // px of the closed sheet left showing (as in style.css)
  let drag = null;
  side.addEventListener('touchstart', (e) => {
    if (!mobile() || document.body.dataset.view !== 'map-view') return;
    const open = side.classList.contains('open');
    const onHandle = !!e.target.closest('.sheet-handle');
    if (open && !onHandle && side.scrollTop > 0) return;
    drag = { y: e.touches[0].clientY, open, onHandle, dy: 0, moving: false };
  }, { passive: true });
  side.addEventListener('touchmove', (e) => {
    if (!drag) return;
    drag.dy = e.touches[0].clientY - drag.y;
    // An open sheet scrolls its content when swiped up; it only moves when pulled down.
    if (drag.open && !drag.onHandle && drag.dy < 0) return;
    if (Math.abs(drag.dy) < 8 && !drag.moving) return;
    drag.moving = true;
    e.preventDefault();
    const closed = side.offsetHeight - PEEK;
    const at = Math.max(0, Math.min(closed, (drag.open ? 0 : closed) + drag.dy));
    side.style.transition = 'none';
    side.style.transform = `translateY(${at}px)`;
  }, { passive: false });
  const end = () => {
    if (!drag) return;
    const { moving, dy, open } = drag;
    drag = null;
    side.style.transition = side.style.transform = '';
    if (!moving) return;
    if (open && dy > 60) setSheet(false);
    else if (!open && dy < -40) setSheet(true);
  };
  side.addEventListener('touchend', end);
  side.addEventListener('touchcancel', end);
}

function renderMapPanel() {
  const map = S.map;
  const list = shortsOnMap(map);
  const views = viewsOn(map).length;
  const shots = map.pois.filter(hasShots).length;
  panel.innerHTML = `
    <div class="panel-head">
      <img class="panel-art" src="${esc(map.art)}" alt="" />
      <div><h2>${esc(map.name)}</h2>
      <span class="muted">${plural(list.length, 'Short')} · ${plural(views, 'spot view')} · ${plural(shots, 'icon')} with screenshots</span></div>
    </div>
    <p class="tip">Tap an icon to learn more. The brighter the icon, the more it has to show. Tap a station to see where top players stood to defend or attack it.</p>
    <div id="panel-shorts"></div>
    ${list.length ? '' : `<p class="muted">No Short on ${esc(map.name)} yet.</p>`}`;
  if (list.length) {
    const box = $('panel-shorts');
    box.innerHTML = '<h3>Shorts on this map</h3>';
    const grid = document.createElement('div');
    grid.className = 'short-list';
    for (const s of list) {
      const card = shortCard(s, true);
      // Hovering a Short lights up its station on the map.
      card.onmouseenter = () => {
        S.hover = poiOf(map, s.station);
        render();
      };
      card.onmouseleave = () => {
        S.hover = null;
        render();
      };
      grid.appendChild(card);
    }
    box.appendChild(grid);
  }
}

function photoStrip(files) {
  return `<div class="photos">${files.map((f, i) =>
    `<button class="photo" data-shot="${i}"><img src="photos/${encodeURIComponent(f)}" alt="" loading="lazy" /></button>`).join('')}</div>`;
}

function renderPoiPanel(p) {
  const map = S.map;
  const type = TYPES[p.type];
  const shorts = shortsAt(map, p);
  const views = viewsAt(map, p);
  const viewGrid = (side, title) => {
    const list = views.filter((v) => v.side === side);
    return list.length ? `<h3>${title} <span class="count">${list.length}</span></h3>
      <div class="view-grid">${list.map((v) => `<button class="view-thumb" data-view="${esc(v.id)}">
        <img src="photos/${encodeURIComponent(v.photo)}" alt="" loading="lazy" /><span>${esc(S.data.vods[v.vod]?.author || '')}</span></button>`).join('')}</div>` : '';
  };
  panel.innerHTML = `
    <a class="back-link" href="${mapUrl(map)}">‹ ${esc(map.name)}</a>
    <div class="poi-head">
      <span class="poi-icon" style="--c:${type.color}"><img src="${type.icon}" alt="" /></span>
      <div><h2>${esc(p.name)}</h2>
        <span class="type-chip" style="--c:${type.color}">${type.label}</span>
        ${p.variant ? `<span class="type-chip variant"><img src="${VARIANT_ICONS[p.variant]}" alt="" />${esc(p.variant)} only</span>` : ''}
      </div>
    </div>
    <div id="poi-shorts"></div>
    ${views.length ? '<p class="tip">The purple dots on the map are where each creator stood, the cone the way they were looking.</p>' : ''}
    ${viewGrid('defend', 'Defending it')}
    ${viewGrid('attack', 'Attacking it')}
    ${p.photos?.length ? `<h3>Screenshots <span class="count">${p.photos.length}</span></h3>${photoStrip(p.photos)}` : ''}
    ${!shorts.length && !views.length && !p.photos?.length ? '<div class="card soon">Nothing here yet. Bright icons on the map have screenshots or a Short.</div>' : ''}`;

  const box = $('poi-shorts');
  if (shorts.length) {
    box.innerHTML = `<h3>${p.type === 'spawn' ? 'This spawn is in' : 'Watch the guide'}</h3>`;
    const list = document.createElement('div');
    list.className = 'short-list';
    shorts.forEach((s) => list.appendChild(shortCard(s)));
    box.appendChild(list);
  }
  panel.querySelectorAll('[data-shot]').forEach((b) => (b.onclick = () => openPoiShots(p, +b.dataset.shot)));
  // Hovering a thumbnail lights its dot on the map; clicking it enlarges the screenshot.
  panel.querySelectorAll('[data-view]').forEach((a) => {
    a.onclick = () => openViewShot(viewOf(map, a.dataset.view));
    a.onmouseenter = () => {
      S.hover = viewOf(map, a.dataset.view);
      render();
    };
    a.onmouseleave = () => {
      S.hover = null;
      render();
    };
  });
}

// ------------------------------ enlarged screenshots ---------------------
// The lightbox shows one of a set of screenshots ({ photo, caption } with the caption as
// HTML); with two or more, the arrows, the arrow keys or a swipe go through them.

const gallery = { items: [], at: 0 };
function openGallery(items, at = 0) {
  gallery.items = items;
  showShot(at);
  $('lightbox').hidden = false;
}
function showShot(at) {
  const n = gallery.items.length;
  gallery.at = (at + n) % n;
  const it = gallery.items[gallery.at];
  $('lightbox-img').src = 'photos/' + encodeURIComponent(it.photo);
  $('lightbox-caption').innerHTML = it.caption || '';
  $('lightbox-count').textContent = n > 1 ? `${gallery.at + 1} / ${n}` : '';
  $('lightbox-prev').hidden = $('lightbox-next').hidden = n < 2;
}
$('lightbox-prev').onclick = () => showShot(gallery.at - 1);
$('lightbox-next').onclick = () => showShot(gallery.at + 1);
{
  let x0 = null;
  $('lightbox-img').addEventListener('touchstart', (e) => (x0 = e.touches[0].clientX), { passive: true });
  $('lightbox-img').addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - x0;
    if (gallery.items.length > 1 && Math.abs(dx) > 40) showShot(gallery.at + (dx < 0 ? 1 : -1));
  });
}

// A station view's caption: who, the loadout, the facing, the station and the moment in their VOD.
function viewCaption(v) {
  const station = poiOf(S.map, v.station);
  return `<div class="view-facts">
      ${creatorTag(v.vod)}
      <span>${v.side === 'attack' ? 'Attacking' : 'Defending'}</span>
      ${v.kit.length ? `<span>${esc(v.kit.join(' · '))}</span>` : ''}
      ${v.facing ? `<span>Looking <b>${esc(v.facing)}</b></span>` : ''}
      ${station ? `<span>Station: <b>${esc(station.name)}</b></span>` : ''}
    </div>${S.data.vods[v.vod] ? vodButton(v.vod, v.t) : ''}`;
}
// A station view enlarged, with its station's other views a swipe away.
function openViewShot(v) {
  const set = v.station ? viewsAt(S.map, poiOf(S.map, v.station)) : [v];
  openGallery(set.map((x) => ({ photo: x.photo, caption: viewCaption(x) })), set.indexOf(v));
}
// An icon's screenshots enlarged.
function openPoiShots(p, at = 0) {
  openGallery(p.photos.map((photo) => ({ photo, caption: `<b>${esc(p.name)}</b>` })), at);
}
// An icon with nothing but screenshots opens them; one with a Short or station views opens its panel.
const onlyShots = (p) => p.photos?.length && !shortsAt(S.map, p).length && !viewsAt(S.map, p).length;

// ------------------------------ player ------------------------------------

function openPlayer(s) {
  $('player-frame').src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(s.youtube)}?autoplay=1&playsinline=1&rel=0&modestbranding=1`;
  const map = mapById(s.map);
  const station = map && poiOf(map, s.station);
  $('player-info').innerHTML = `
    <span class="short-kind ${s.side === 'Attack' ? 'attack' : 'defend'}">${s.side === 'Attack' ? 'Cashout Attack' : 'Cashout Defend'}</span>
    <h2>${esc(s.zone)} · ${esc(mapLabel(s.map))}</h2>`;
  $('player-actions').innerHTML = `
    ${shortLinks(s, 'big')}
    ${station ? `<a class="btn" href="${mapUrl(map, station)}" data-close>Show this station on the map</a>` : ''}`;
  $('player').hidden = false;
}

function closeModal(m) {
  m.hidden = true;
  if (m.id === 'player') $('player-frame').src = 'about:blank';
  if (m.id === 'help') localStorage.setItem('seenHelp', '1');
}
document.addEventListener('click', (e) => {
  const m = e.target.closest('.modal');
  if (m && (e.target === m || e.target.closest('[data-close]'))) closeModal(m);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') document.querySelectorAll('.modal:not([hidden])').forEach(closeModal);
  if ((e.key === 'h' || e.key === 'H') && !e.metaKey && !e.ctrlKey && !e.altKey && !$('map-view').hidden
    && !e.target.closest('input, select, textarea') && !document.querySelector('.modal:not([hidden])')) setBare(!S.bare);
  if (!$('lightbox').hidden && gallery.items.length > 1 && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
    showShot(gallery.at + (e.key === 'ArrowRight' ? 1 : -1));
  }
});
$('help-btn').onclick = () => ($('help').hidden = false);

// ------------------------------ Matches -----------------------------------

const loadoutIcon = (cat, name) => `picker/${cat}/${encodeURIComponent(name)}.png`;
const PICK_STEPS = [
  { key: 'map', label: 'Map', of: (x) => x.map, name: mapLabel, img: (v) => 'art/' + encodeURIComponent(mapLabel(v)) + '.jpg' },
  { key: 'variant', label: 'Arena variant', of: (x) => x.variant, name: (v) => v, img: (v) => 'picker/variants/' + encodeURIComponent(v) + '.png' },
  { key: 'class', label: 'Class', of: (x) => x.class, name: (v) => v, img: (v) => 'picker/classes/' + encodeURIComponent(v) + '.png' },
  { key: 'spec', label: 'Specialization', of: (x) => x.spec, name: (v) => v, img: (v) => loadoutIcon('specializations', v) },
  { key: 'weapon', label: 'Weapon', of: (x) => x.weapon, name: (v) => v, img: (v) => loadoutIcon('weapons', v) },
  // Up to three gadgets; a match is left if its loadout has all of them.
  { key: 'gadgets', label: 'Gadgets', multi: 3, of: (x) => x.gadgets, name: (v) => v, img: (v) => loadoutIcon('gadgets', v) },
];
const CLASS_ORDER = ['Light', 'Medium', 'Heavy'];
const picker = { pick: {}, step: 'map' };
// Whether a match fits a step's pick (for gadgets, the list picked).
const fits = (s, x, v) => (s.multi ? v.every((g) => s.of(x).includes(g)) : s.of(x) === v);
const picked = (upTo = PICK_STEPS.length) =>
  S.data.matches.filter((x) => PICK_STEPS.slice(0, upTo).every((s) => !picker.pick[s.key] || fits(s, x, picker.pick[s.key])));

// An image, or its name in a box when there's no icon for it.
function pickImg(src, alt, cls) {
  const img = document.createElement('img');
  img.className = cls;
  img.alt = img.title = alt;
  img.loading = 'lazy';
  img.src = src;
  img.onerror = () => {
    const span = document.createElement('span');
    span.className = cls + ' noimg';
    span.textContent = alt;
    img.replaceWith(span);
  };
  return img;
}

function renderMatches() {
  const stepAt = Math.max(0, PICK_STEPS.findIndex((s) => s.key === picker.step));
  const steps = $('pk-steps');
  steps.innerHTML = '';
  PICK_STEPS.forEach((s, k) => {
    const b = document.createElement('button');
    const v = picker.pick[s.key];
    const vs = v ? (s.multi ? v : [v]) : [];
    b.className = 'pk-step' + (k === stepAt ? ' active' : '') + (v ? ' picked' : '');
    for (const one of vs) b.appendChild(pickImg(s.img(one), s.name(one), 'pk-step-img'));
    const label = document.createElement('span');
    label.innerHTML = `<small>${k + 1}. ${s.label}</small>`;
    label.append(vs.length ? vs.map(s.name).join(' + ') : 'Any');
    b.appendChild(label);
    b.onclick = () => {
      picker.step = s.key;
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
    renderMatches();
  };
  steps.appendChild(clear);

  const step = PICK_STEPS[stepAt];
  const cards = $('pk-cards');
  cards.innerHTML = '';
  cards.dataset.step = step.key;
  if (step.multi) renderMultiStep(step, picked(stepAt), cards);
  else renderStep(step, stepAt, picked(stepAt), cards);

  const list = picked().sort((a, b) => b.vod.localeCompare(a.vod) || a.t - b.t);
  $('pk-count').textContent = `${list.length} match${list.length === 1 ? '' : 'es'}`;
  const rows = $('pk-list');
  rows.innerHTML = '';
  const SHOW = 60;
  list.slice(0, SHOW).forEach((x) => rows.appendChild(matchRow(x)));
  if (list.length > SHOW) {
    const more = document.createElement('button');
    more.className = 'btn more';
    more.textContent = `Show all ${list.length}`;
    more.onclick = () => {
      list.slice(SHOW).forEach((x) => rows.insertBefore(matchRow(x), more));
      more.remove();
    };
    rows.appendChild(more);
  }
  if (!list.length) rows.innerHTML = '<p class="muted">No match with these picks.</p>';
}

// A step with one pick: the card picks it and moves on to the next step.
function renderStep(step, stepAt, before, cards) {
  const counts = new Map();
  for (const x of before) if (step.of(x)) counts.set(step.of(x), (counts.get(step.of(x)) || 0) + 1);
  const card = (v, name, img, n) => {
    const b = document.createElement('button');
    b.className = 'pk-card' + (picker.pick[step.key] === v ? ' active' : '') + (v ? '' : ' any');
    if (img) b.appendChild(pickImg(img, name, 'pk-card-img'));
    b.insertAdjacentHTML('beforeend', `<span class="pk-card-name">${esc(name)}</span><span class="pk-card-num">${n}</span>`);
    b.onclick = () => {
      if (v) picker.pick[step.key] = v;
      else delete picker.pick[step.key];
      // A later pick that no longer has a match is dropped.
      PICK_STEPS.forEach((s, k) => {
        if (k <= stepAt || !picker.pick[s.key]) return;
        if (!picked(k).some((x) => fits(s, x, picker.pick[s.key]))) delete picker.pick[s.key];
      });
      picker.step = PICK_STEPS[Math.min(stepAt + 1, PICK_STEPS.length - 1)].key;
      renderMatches();
    };
    return b;
  };
  cards.appendChild(card(null, 'Any ' + step.label.toLowerCase(), null, before.length));
  const order = step.key === 'class' ? CLASS_ORDER : [...counts.keys()].sort((a, b) => counts.get(b) - counts.get(a));
  for (const v of order) if (counts.has(v)) cards.appendChild(card(v, step.name(v), step.img(v), counts.get(v)));
}

// The gadgets step: each card adds or removes one, up to `step.multi`; a card's number is how
// many matches would be left with it added.
function renderMultiStep(step, before, cards) {
  const chosen = picker.pick[step.key] || [];
  const left = before.filter((x) => fits(step, x, chosen));
  const counts = new Map();
  for (const x of left) for (const g of step.of(x)) if (!chosen.includes(g)) counts.set(g, (counts.get(g) || 0) + 1);
  const card = (v, n, disabled) => {
    const b = document.createElement('button');
    b.className = 'pk-card' + (v ? (chosen.includes(v) ? ' active' : '') : ' any' + (chosen.length ? '' : ' active'));
    b.disabled = disabled;
    if (v) b.appendChild(pickImg(step.img(v), step.name(v), 'pk-card-img'));
    b.insertAdjacentHTML('beforeend', `<span class="pk-card-name">${esc(v ? step.name(v) : 'Any gadgets')}</span><span class="pk-card-num">${n}</span>`);
    b.onclick = () => {
      const next = !v ? [] : chosen.includes(v) ? chosen.filter((g) => g !== v) : [...chosen, v];
      if (next.length) picker.pick[step.key] = next;
      else delete picker.pick[step.key];
      renderMatches();
    };
    return b;
  };
  cards.appendChild(card(null, before.length, false));
  for (const g of chosen) cards.appendChild(card(g, left.length, false));
  const full = chosen.length >= step.multi;
  for (const g of [...counts.keys()].sort((a, b) => counts.get(b) - counts.get(a))) cards.appendChild(card(g, counts.get(g), full));
  const hint = document.createElement('p');
  hint.className = 'pk-hint muted small';
  hint.textContent = full ? `${step.multi} gadgets picked: remove one to pick another.` : `Pick up to ${step.multi} gadgets. A match is shown if its loadout has all of them.`;
  cards.appendChild(hint);
}

function matchRow(x) {
  const row = document.createElement('div');
  row.className = 'pk-match';
  row.appendChild(pickImg(PICK_STEPS[0].img(x.map), mapLabel(x.map), 'pk-map'));
  const main = document.createElement('div');
  main.className = 'pk-main';
  const res = x.result ? `<span class="pk-result ${x.result === 'Winner' ? 'win' : x.result === 'Qualified' ? 'ok' : ''}">${esc(x.result)}</span>` : '';
  main.innerHTML = `
    <div class="pk-head">${esc([mapLabel(x.map), x.variant, x.round].filter(Boolean).join(' · '))} ${res}</div>
    <div class="pk-sub">${creatorTag(x.vod)} <span class="muted">${esc([S.data.vods[x.vod]?.date, x.mode].filter(Boolean).join(' · '))}</span></div>
    <div class="pk-counts" title="Cashout Defends · Attacks · enemy teams wiped">${x.n.def} Def · ${x.n.att} Att · ${x.n.wipes} wipes</div>`;
  const kit = document.createElement('div');
  kit.className = 'pk-kit';
  const icon = (cat, name, key) => {
    if (!name) return;
    const wrap = document.createElement('span');
    wrap.className = 'pk-icon' + (x.unsure.includes(key) ? ' unsure' : '');
    wrap.appendChild(pickImg(loadoutIcon(cat, name), name + (x.unsure.includes(key) ? ' (best guess)' : ''), 'pk-icon-img'));
    kit.appendChild(wrap);
  };
  icon('specializations', x.spec, 'specialization');
  icon('weapons', x.weapon, 'weapon');
  x.gadgets.forEach((g) => icon('gadgets', g, 'gadgets'));
  const go = document.createElement('div');
  go.className = 'pk-go';
  go.innerHTML = vodButton(x.vod, x.t);
  row.append(main, kit, go);
  return row;
}

// ------------------------------ home / shorts -----------------------------

function renderHome() {
  const grid = $('map-grid');
  grid.innerHTML = '';
  for (const m of S.data.maps) {
    const n = shortsOnMap(m).length;
    const a = document.createElement('a');
    a.className = 'map-card';
    a.href = mapUrl(m);
    a.innerHTML = `<img src="${esc(m.art)}" alt="" loading="lazy" /><span class="map-card-name">${esc(m.name)}</span>
      ${n ? `<span class="map-card-badge">▶ ${plural(n, 'Short')}</span>` : ''}`;
    grid.appendChild(a);
  }
  const shorts = $('home-shorts');
  shorts.innerHTML = '';
  S.data.shorts.slice(0, 4).forEach((s) => shorts.appendChild(shortCard(s)));
  if (S.data.shorts.length > 4) shorts.insertAdjacentHTML('beforeend', '<a class="see-all" href="#/shorts">All Shorts ›</a>');
}

let shortsFilter = null; // a map id
function renderShorts() {
  const maps = [...new Set(S.data.shorts.map((s) => s.map))].filter(Boolean);
  const chips = $('shorts-filter');
  chips.innerHTML = '';
  const chip = (id, label) => {
    const b = document.createElement('button');
    b.className = 'chip' + (shortsFilter === id ? ' active' : '');
    b.textContent = label;
    b.onclick = () => {
      shortsFilter = id;
      renderShorts();
    };
    chips.appendChild(b);
  };
  chip(null, 'All maps');
  maps.forEach((id) => chip(id, mapLabel(id)));
  const grid = $('shorts-grid');
  grid.innerHTML = '';
  S.data.shorts.filter((s) => !shortsFilter || s.map === shortsFilter).forEach((s) => grid.appendChild(shortCard(s)));
}

// ------------------------------ routing -----------------------------------
//   #/                     maps
//   #/map/<map>[/<item>]   a map, and the icon selected on it (a station view: its station)
//   #/shorts, #/matches

function show(view, tab) {
  for (const v of ['home-view', 'map-view', 'shorts-view', 'matches-view']) $(v).hidden = v !== view;
  document.querySelectorAll('.tabs a').forEach((a) => a.classList.toggle('active', a.dataset.tab === tab));
  document.body.dataset.view = view;
  hidePeek();
}

async function openMap(map, itemId) {
  const changed = S.map !== map;
  S.map = map;
  show('map-view', 'maps');
  $('map-select').value = map.id;
  const n = shortsOnMap(map).length;
  $('map-shorts-count').innerHTML = n ? `▶ ${plural(n, 'Short')}<span class="wide"> on this map</span>` : '';
  document.title = `${map.name} · THE FINALS Positioning Maps`;
  if (changed) {
    S.selected = null;
    S.img = image(map.image);
    if (!S.img.complete) await new Promise((r) => S.img.addEventListener('load', r, { once: true }));
    fitView();
  }
  // A station view's link opens its station, with the screenshot enlarged.
  const view = viewOf(map, itemId);
  const item = poiOf(map, view ? view.station : itemId);
  S.selected = item;
  S.hover = null;
  if (view) openViewShot(view);
  if (item) {
    renderPoiPanel(item);
    $('map-hint').hidden = true;
    setSheet(true);
    centerOn(item);
  } else {
    renderMapPanel();
    setSheet(false);
  }
  side.scrollTop = 0;
  panel.scrollTop = 0;
  render();
}

function route() {
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  side.classList.remove('open');
  if (parts[0] === 'map' && mapBySlug(parts[1])) return openMap(mapBySlug(parts[1]), parts[2]);
  document.title = 'THE FINALS Positioning Maps';
  if (parts[0] === 'shorts') {
    show('shorts-view', 'shorts');
    renderShorts();
  } else if (parts[0] === 'matches') {
    show('matches-view', 'matches');
    renderMatches();
  } else {
    show('home-view', 'maps');
    renderHome();
  }
  window.scrollTo(0, 0);
}

// ------------------------------ promo slot --------------------------------
// One spot at the foot of the map's side panel, set in site/site.json (`promo`: image, link, alt,
// label). Until an image is set it's hidden, except in the local preview (build.js --serve).

function renderPromo() {
  const promo = S.data.promo || {};
  const el = $('promo');
  if (promo.image) {
    el.href = promo.link || '#';
    el.querySelector('img').src = promo.image;
    el.querySelector('img').alt = promo.alt || '';
    el.querySelector('.promo-label').textContent = promo.label || '';
    el.hidden = false;
  } else if (S.data.preview) {
    el.classList.add('placeholder');
    el.removeAttribute('href');
    el.querySelector('img').remove();
    el.querySelector('.promo-label').textContent = 'Promo slot (460×215 image or GIF): set "promo" in site/site.json. Hidden on the live site until then.';
    el.hidden = false;
  }
}

// ------------------------------ start -------------------------------------

async function start() {
  S.data = await (await fetch('site-data.json')).json();
  document.fonts.ready.then(() => render()); // the zone names are drawn in Saira once it's loaded
  const { youtube, tiktok } = S.data.channels || {};
  if (youtube) Object.assign($('ch-youtube'), { href: youtube, hidden: false, innerHTML: LOGO.youtube });
  if (tiktok) Object.assign($('ch-tiktok'), { href: tiktok, hidden: false, innerHTML: LOGO.tiktok });
  const sel = $('map-select');
  for (const m of S.data.maps) sel.add(new Option(m.name + (shortsOnMap(m).length ? '  ▶' : ''), m.id));
  sel.onchange = () => (location.hash = mapUrl(mapById(sel.value)));
  Object.values(TYPES).forEach((t) => image(t.icon));
  bindCanvas();
  renderPromo();
  addEventListener('hashchange', route);
  route();
  if (!localStorage.getItem('seenHelp')) $('help').hidden = false;
}
start();
