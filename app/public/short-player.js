'use strict';

// The Shorts tab's player: a Short drawn live from its spec (or, before there is one, from its
// Short idea's items), so it can be reviewed and noted without rendering. The timing and the
// drawing are the renderer's own (short-timeline.js); map frames come from a hidden read-only
// copy of the app (?shortframes) running tools/shorts/mapframes.js, as in the renderer's
// headless Chrome. Close enough to the render, not identical: header and caption fonts come
// from this browser, the voice isn't loudness-normalised, and videos can lag a frame or two.
//   window.ShortPreview, window.NoteOverlay, window.openNoteComposer (used by app.js's Shorts tab)
(() => {
  const ST = window.ShortTimeline;
  const { W, H, CH, CLIP_TOP, MAP, MAP_TOP, BAND, BG, FPS } = ST;
  const MAP_H = MAP.h * MAP.dpr;

  // ------- map frames: one hidden copy of the app per map (the last two kept)
  const mapCopies = new Map(); // `${map}|${types}` → Promise<window>
  function mapFrames(map, types = []) {
    const key = `${map}|${types.join(',')}`;
    if (mapCopies.has(key)) {
      const p = mapCopies.get(key);
      mapCopies.delete(key);
      mapCopies.set(key, p); // the latest used last
      return p;
    }
    const frame = Object.assign(document.createElement('iframe'), { src: '?shortframes', tabIndex: -1, title: 'Short map frames' });
    frame.className = 'spv-mapframe';
    Object.assign(frame.style, { width: MAP.w + 'px', height: MAP.h + 'px' });
    document.body.appendChild(frame);
    const ready = new Promise((ok, fail) => {
      frame.onload = async () => {
        try {
          const win = frame.contentWindow;
          for (let i = 0; i < 200 && !win.appReady; i++) await new Promise((r) => setTimeout(r, 100));
          if (!win.appReady) throw new Error('the map copy did not start');
          win.CFG = { map, types, bg: BG };
          for (const f of ['setup.js', 'mapframes.js']) {
            const res = await fetch('short-tools/' + f);
            if (!res.ok) throw new Error(f + ': ' + res.status);
            await win.eval(await res.text());
          }
          ok(win);
        } catch (e) {
          fail(e);
        }
      };
    });
    ready.frame = frame;
    mapCopies.set(key, ready);
    while (mapCopies.size > 2) {
      const [old, p] = mapCopies.entries().next().value;
      p.frame.remove();
      mapCopies.delete(old);
    }
    return ready;
  }

  const logoCache = new Map();
  const image = (src) => {
    if (!logoCache.has(src)) {
      const img = new Image();
      img.src = src;
      logoCache.set(src, img);
    }
    return logoCache.get(src);
  };
  const ready = (img) => img && (img.tagName === 'VIDEO' ? img.readyState >= 2 && img.videoWidth : img.complete && img.naturalWidth);

  class ShortPreview {
    constructor() {
      this.canvas = Object.assign(document.createElement('canvas'), { width: W, height: H, className: 'spv-canvas' });
      this.g = this.canvas.getContext('2d');
      this.t = 0;
      this.playing = false;
      this.muted = false;
      this.duration = 0;
      this.spec = null;
      this.handlers = { time: [], scene: [] };
      this.videos = new Map(); // scene index → <video>
      this.voice = new Audio();
      this.music = new Audio();
      for (const a of [this.voice, this.music]) a.preload = 'auto';
      this.dirty = true;
      this.mapCache = new Map(); // a still map scene's frame, by scene index
      this.capCache = new Map();
      this.sceneNow = -1;
      // The rendered mp4 (setRender), played in place of the live drawing while useRender is on;
      // the time, the scenes and the notes stay the spec's.
      this.render = Object.assign(document.createElement('video'), { preload: 'auto', playsInline: true });
      for (const ev of ['seeked', 'loadeddata']) this.render.addEventListener(ev, () => (this.dirty = true));
      this.render.addEventListener('ended', () => this.pause());
      this.useRender = false;
      this.loop = this.loop.bind(this);
      this.raf = requestAnimationFrame(this.loop);
    }

    setRender(url) {
      if (this.render.dataset.src === (url || '')) return;
      this.render.dataset.src = url || '';
      if (url) this.render.src = url;
      else {
        this.render.removeAttribute('src');
        this.showRender(false);
      }
    }
    // The rendered mp4 (on) or the live drawing of the spec (off), from the same time.
    showRender(on) {
      on = !!on && !!this.render.dataset.src;
      if (on === this.useRender) return;
      this.pause();
      this.useRender = on;
      if (on) this.render.currentTime = this.t;
      this.dirty = true;
      this.emit('time', this.t, this.playing);
    }

    on(ev, f) { this.handlers[ev].push(f); }
    emit(ev, ...a) { this.handlers[ev].forEach((f) => f(...a)); }

    // spec: the Short's spec (copied: the timeline sets scene lengths on it). env: { words (the
    // recording's words, for captions), source(scene) → { url, base } or null (VOD file time =
    // base + t − pre + s into the clip), url(repo path) → URL (logos, voice, music) }.
    async load(spec, env) {
      spec = JSON.parse(JSON.stringify(spec));
      this.env = env;
      this.warnings = [];
      this.voiceT = null;
      if (spec.voiceover) {
        try {
          this.voiceT = ST.voiceTimeline(spec);
        } catch (e) {
          this.warnings.push(e.message);
          delete spec.voiceover;
        }
      }
      for (const s of spec.scenes) {
        s.pre ??= 0;
        s.post ??= s.type === 'clip' ? 3 : undefined;
        s.dur ??= 3;
      }
      this.duration = ST.sceneTimes(spec);
      this.layout = ST.layout(spec);
      this.cues = this.voiceT && env.words?.length ? ST.captionCues(spec, this.voiceT, env.words) : [];
      this.spec = spec;
      for (const v of this.videos.values()) v.removeAttribute('src');
      this.videos.clear();
      this.mapCache.clear();
      this.capCache.clear();
      this.bullets = new Map();
      this.sceneNow = -1;
      spec.scenes.forEach((s) => {
        s._src = (s.type === 'clip' || (s.type === 'card' && s.t != null)) && !s.photo ? env.source(s) : null;
        if (s.photo) s._img = image(s.photo);
        if (s.type === 'clip' && !s.photo && !s._src) this.warnings.push(`scene ${spec.scenes.indexOf(s) + 1}: its VOD isn't downloaded`);
      });
      for (const h of Object.values(spec.headers || {})) if (h.logo) image(env.url(h.logo)).onload = () => (this.dirty = true);
      const voiceUrl = spec.voiceover && env.url(spec.voiceover.file);
      if (this.voice.dataset.src !== voiceUrl) {
        this.voice.dataset.src = voiceUrl || '';
        if (voiceUrl) this.voice.src = voiceUrl;
        else this.voice.removeAttribute('src');
      }
      const musicUrl = spec.music && env.url(spec.music);
      if (this.music.dataset.src !== musicUrl) {
        this.music.dataset.src = musicUrl || '';
        if (musicUrl) this.music.src = musicUrl;
        else this.music.removeAttribute('src');
      }
      this.map = null;
      if (spec.scenes.some((s) => s.type === 'map' || s.type === 'zoom') && spec.map) {
        mapFrames(spec.map, spec.types || []).then((win) => {
          if (this.spec !== spec) return;
          this.map = win;
          this.mapCache.clear();
          this.dirty = true;
        }, (e) => {
          this.warnings.push('map frames: ' + e.message);
          this.dirty = true;
        });
      }
      await Promise.all([ST.capFont(this.layout.caption.size), ST.capFont(76), ST.capFont(46), ST.capFont(58), ST.capFont(96), ST.capFont(44)].map((f) => document.fonts.load(f).catch(() => {})));
      this.t = Math.min(this.t, this.duration);
      this.dirty = true;
    }

    get scenes() { return this.spec?.scenes || []; }
    sceneAt(t = this.t) {
      const ss = this.scenes;
      for (let i = ss.length - 1; i >= 0; i--) if (t >= ss[i].start - 1e-6) return i;
      return 0;
    }

    play() {
      if (!this.spec) return;
      if (this.t >= this.duration - 0.01) this.t = 0;
      this.playing = true;
      if (this.useRender) {
        this.render.muted = this.muted;
        if (Math.abs(this.render.currentTime - this.t) > 0.1) this.render.currentTime = this.t;
        this.render.play().catch(() => {});
      }
      this.last = performance.now();
      this.dirty = true;
    }
    pause() {
      this.playing = false;
      this.render.pause();
      for (const v of this.videos.values()) v.pause();
      this.voice.pause();
      this.music.pause();
      this.dirty = true;
    }
    toggle() { this.playing ? this.pause() : this.play(); }
    seek(t) {
      this.t = Math.max(0, Math.min(this.duration, t));
      this.last = performance.now();
      this.dirty = true;
      if (this.useRender) this.render.currentTime = this.t;
      else this.sync(true);
      this.emit('time', this.t, this.playing);
    }
    step(frames) { this.pause(); this.seek(Math.round(this.t * FPS + frames) / FPS); }
    setMuted(m) { this.muted = this.render.muted = m; this.dirty = true; }

    destroy() {
      cancelAnimationFrame(this.raf);
      this.pause();
      for (const v of this.videos.values()) v.removeAttribute('src');
      this.videos.clear();
      this.voice.removeAttribute('src');
      this.music.removeAttribute('src');
      this.render.removeAttribute('src');
    }

    // The <video> of clip scene i, made when it's needed.
    video(i) {
      let v = this.videos.get(i);
      const s = this.scenes[i];
      if (!v && s?._src) {
        v = Object.assign(document.createElement('video'), { muted: true, preload: 'auto', playsInline: true });
        v.src = s._src.url;
        const mark = () => (this.dirty = true);
        v.addEventListener('seeked', mark);
        v.addEventListener('loadeddata', mark);
        v.addEventListener('error', () => { s._broken = true; mark(); });
        this.videos.set(i, v);
      }
      return v;
    }

    fileTime(s, at) { return s._src.base + s.t - s.pre + at; }
    // Where scene s's video is u s into it (a card over a clip plays it straight through).
    frameAt(s, u) { return s.type === 'card' ? { at: Math.max(0, Math.min(u, s.dur - 1 / FPS)), playing: true } : ST.clipFrameAt(s, u); }

    // Waiting on the current scene's video (just cut to it, or seeking): the clock holds, for up
    // to 2 s (a video that never gets ready doesn't stop the Short).
    waiting() {
      const i = this.sceneAt(), s = this.scenes[i];
      const v = !s?.photo && s?._src && !s._broken && this.video(i);
      if (!v || (v.readyState >= 3 && !v.seeking)) return (this.waitSince = null), false;
      this.waitSince ??= performance.now();
      return performance.now() - this.waitSince < 2000;
    }

    // Each video, the voice and the music where they should be at this.t.
    sync(hard = false) {
      const i = this.sceneAt(), ss = this.scenes;
      for (const [k, v] of this.videos) {
        if (k < i - 1 || k > i + 2) {
          v.removeAttribute('src');
          v.load();
          this.videos.delete(k);
        } else if (k !== i) v.pause();
      }
      const s = ss[i];
      if (s?._src) {
        const v = this.video(i), f = this.frameAt(s, this.t - s.start), want = this.fileTime(s, f.at);
        v.muted = this.muted || !(this.spec.volume > 0);
        v.volume = Math.min(1, this.spec.volume ?? 1);
        if (this.playing && f.playing) {
          if (v.paused) {
            if (Math.abs(v.currentTime - want) > 0.08) v.currentTime = want;
            v.play().catch(() => {});
          } else if (Math.abs(v.currentTime - want) > 0.3) v.currentTime = want;
        } else {
          v.pause();
          if (!v.seeking && (hard || Math.abs(v.currentTime - want) > 0.5 / FPS)) v.currentTime = want;
        }
      }
      // The next clip waits on its first frame.
      for (let k = i + 1; k < ss.length && k <= i + 2; k++) {
        const n = ss[k];
        if (!n._src || n.start - this.t > 2.5) continue;
        const v = this.video(k), want = this.fileTime(n, this.frameAt(n, 0).at);
        if (v.paused && !v.seeking && Math.abs(v.currentTime - want) > 0.05) v.currentTime = want;
      }
      this.syncAudio(hard);
      if (i !== this.sceneNow) {
        this.sceneNow = i;
        this.emit('scene', i);
      }
    }

    syncAudio(hard) {
      const t = this.t, go = this.playing && !this.waiting() && !this.muted;
      const r = this.voiceT?.ranges.find((x) => !x.silent && t >= x.out && t < x.out + x.b - x.a);
      if (go && r && this.voice.src) {
        const want = r.a + t - r.out;
        if (this.voice.paused) {
          this.voice.currentTime = want;
          this.voice.play().catch(() => {});
        } else if (hard || Math.abs(this.voice.currentTime - want) > 0.15) this.voice.currentTime = want;
      } else if (!this.voice.paused) this.voice.pause();
      const m = this.music, spec = this.spec;
      if (go && m.src && m.duration) {
        let want;
        if (spec.musicLoop) {
          const [a, b] = spec.musicLoop, len = b - a - ST.MUSIC_XFADE;
          want = t < b - a ? a + t : a + ST.MUSIC_XFADE + ((t - (b - a)) % len);
        } else want = ((spec.musicStart || 0) + t) % m.duration;
        const fade = Math.min(1, Math.max(0, (this.duration - t) / 2));
        m.volume = Math.min(1, ST.musicVolumeAt(spec, this.voiceT, t) * fade);
        if (m.paused) {
          m.currentTime = want;
          m.play().catch(() => {});
        } else if (hard || Math.abs(m.currentTime - want) > 0.3) m.currentTime = want;
      } else if (!m.paused) m.pause();
    }

    loop(now) {
      this.raf = requestAnimationFrame(this.loop);
      if (!this.spec) return;
      if (this.useRender) {
        if (this.playing) {
          this.t = Math.min(this.render.currentTime, this.duration);
          this.draw();
          this.emit('time', this.t, this.playing);
        } else if (this.dirty) this.draw();
        return;
      }
      if (this.playing) {
        const dt = Math.min((now - (this.last ?? now)) / 1000, 0.1);
        this.last = now;
        if (!this.waiting()) this.t += dt;
        if (this.t >= this.duration) {
          this.t = this.duration;
          this.pause();
        }
        this.sync();
        this.draw();
        this.emit('time', this.t, this.playing);
      } else if (this.dirty) {
        this.sync();
        this.draw();
      }
    }

    // ------- one frame
    draw() {
      this.dirty = false;
      const g = this.g, spec = this.spec, i = this.sceneAt(), s = spec.scenes[i];
      g.fillStyle = BG;
      g.fillRect(0, 0, W, H);
      if (this.useRender) {
        if (ready(this.render)) g.drawImage(this.render, 0, 0, W, H);
        else this.note('Loading the render…', H / 2);
        return;
      }
      if (!s) return;
      const u = this.t - s.start;
      this.header(spec.headers?.[s.header || (s.type === 'clip' ? 'clip' : 'map')] || {});
      if (s.type === 'clip') this.clip(i, s, u);
      else if (s.type === 'text') this.textCard(s);
      else if (s.type === 'card') this.peopleCard(i, s);
      else this.mapScene(i, s, u);
      this.caption();
    }

    // The credit above the band (as make-short's cards): the logo (round for a square avatar)
    // left of the text, in the series' condensed heavy italic, its channel under it in yellow.
    header(hd) {
      if (!hd.text && !hd.logo) return;
      const g = this.g, voiced = !!this.spec.voiceover || this.spec.captionTop != null; // the small header, as make-short's cards()
      const top = voiced ? this.layout.headerTop : 152, height = voiced ? 282 - 152 - 6 : BAND.top - 152 - 14;
      const size = voiced ? 88 : 150, gap = voiced ? 20 : 28, ts = voiced ? 46 : 76, ss = voiced ? 28 : 38, mt = voiced ? 4 : 8;
      const cy = top + height / 2;
      let x = 64;
      const logo = hd.logo && image(this.env.url(hd.logo));
      if (ready(logo)) {
        const k = Math.min(size / logo.naturalWidth, size / logo.naturalHeight), lw = logo.naturalWidth * k, lh = logo.naturalHeight * k;
        g.save();
        if (hd.round) {
          g.beginPath();
          g.arc(x + size / 2, cy, size / 2, 0, Math.PI * 2);
          g.clip();
        }
        g.drawImage(logo, x + (size - lw) / 2, cy - lh / 2, lw, lh);
        g.restore();
      }
      if (hd.logo) x += size + gap;
      const block = ts * 0.95 + mt + ss * 1.2, y0 = cy - block / 2;
      g.save();
      g.fillStyle = '#fff';
      g.textBaseline = 'alphabetic';
      g.font = ST.capFont(ts);
      g.fillText(String(hd.text || '').toUpperCase(), x, y0 + ts * 0.8);
      g.font = ST.capFont(ss);
      g.fillStyle = '#f5c518';
      g.fillText(hd.sub || '', x, y0 + ts * 0.95 + mt + ss * 0.95);
      g.restore();
    }

    clip(i, s, u) {
      const g = this.g;
      const img = s.photo ? s._img : s._src && !s._broken ? this.video(i) : null;
      g.save();
      g.translate(0, CLIP_TOP);
      g.beginPath();
      g.rect(0, 0, W, CH);
      g.clip();
      if (!ready(img)) {
        g.fillStyle = '#1b1e24';
        g.fillRect(0, 0, W, CH);
        this.note(!img ? "This clip's VOD isn't downloaded" : s._broken ? "Couldn't play this clip" : 'Loading…', CH / 2);
        if (img?.tagName !== 'VIDEO') image(s.photo).onload = () => (this.dirty = true);
      } else if (s.still) {
        ST.drawStill(g, img, s, u);
      } else {
        const [iw, ih] = ST.sizeOf(img);
        const [sx, sy, sw, sh] = s.crop || [(iw - (ih * 4) / 5) / 2, 0, (ih * 4) / 5, ih];
        g.drawImage(img, sx, sy, sw, sh, 0, 0, W, CH);
        ST.drawInsets(g, img, s.inset, ST.clipFrameAt(s, u).at);
        const f = ST.clipFrameAt(s, u), fr = f.freeze != null && s.freeze?.[f.freeze];
        if (fr?.arrow) ST.drawArrow(g, fr.arrow.from, fr.arrow.to, ST.ease(f.since / ST.ARROW_DRAW));
      }
      if (s.bullets) {
        const gap = s.bullets.gap ?? 112;
        s.bullets.items.forEach((b, k) => {
          if (u < b.at) return;
          const lit = b.lit != null ? 0.35 + 0.65 * Math.min(1, Math.max(0, (u - b.lit) / 0.25)) : s.bullets.hot != null && k !== s.bullets.hot ? 0.35 : 1;
          g.globalAlpha = (b.at > 0 ? Math.min(1, (u - b.at) / 0.25) : 1) * lit;
          g.drawImage(this.bullet(i, k, b.text), s.bullets.at[0], s.bullets.at[1] - CLIP_TOP + k * gap);
          g.globalAlpha = 1;
        });
      }
      g.restore();
    }

    bullet(i, k, text) {
      const key = `${i}:${k}`;
      if (!this.bullets.has(key)) {
        const c = Object.assign(document.createElement('canvas'), { width: 900, height: 100 });
        ST.drawBullet(c.getContext('2d'), k + 1, text);
        this.bullets.set(key, c);
      }
      return this.bullets.get(key);
    }

    mapScene(i, s, u) {
      const g = this.g;
      if (!this.map) {
        g.fillStyle = '#1b1e24';
        g.fillRect(0, MAP_TOP, W, MAP_H);
        this.note(this.warnings.find((w) => w.startsWith('map frames')) || 'Drawing the map…', MAP_TOP + MAP_H / 2);
        return;
      }
      const spec = this.spec;
      if (!ST.mapMoving(s)) {
        if (!this.mapCache.has(i)) {
          const c = Object.assign(document.createElement('canvas'), { width: W, height: MAP_H });
          c.getContext('2d').drawImage(this.map.shortDraw(ST.mapView(spec, s, 0), ST.mapOpts(spec, s, 0)), 0, 0, W, MAP_H);
          this.mapCache.set(i, c);
        }
        g.drawImage(this.mapCache.get(i), 0, MAP_TOP);
      } else g.drawImage(this.map.shortDraw(ST.mapView(spec, s, u), ST.mapOpts(spec, s, u)), 0, MAP_TOP, W, MAP_H);
    }

    caption() {
      if (!this.cues.length) return;
      let k = -1;
      for (let j = 0; j < this.cues.length && this.cues[j].at <= this.t + 1e-6; j++) k = j;
      const cue = this.cues[k];
      if (!cue || cue.blank) return;
      const cap = this.layout.caption;
      if (!this.capCache.has(k)) {
        const c = Object.assign(document.createElement('canvas'), { width: W, height: cap.h });
        ST.drawCaption(c.getContext('2d'), cue.text, cue.hot, cap);
        this.capCache.set(k, c);
      }
      this.g.drawImage(this.capCache.get(k), 0, cap.top);
    }

    // A card scene: the people (logos and names) in the middle of the band, as make-short draws it
    // (over its clip, blurred and dimmed, when it has one).
    peopleCard(i, s) {
      const g = this.g, people = s.people || [], k = ST.peopleScale(this.spec, people.length), rowH = 220 * k, gap = 70 * k;
      const v = s._src && !s._broken && this.video(i);
      if (ready(v)) {
        const [iw, ih] = ST.sizeOf(v), [sx, sy, sw, sh] = s.crop || [(iw - (ih * 4) / 5) / 2, 0, (ih * 4) / 5, ih];
        g.save();
        g.beginPath();
        g.rect(0, CLIP_TOP, W, CH);
        g.clip();
        g.filter = `blur(${ST.CARD_BLUR}px)`;
        g.drawImage(v, sx, sy, sw, sh, 0, CLIP_TOP, W, CH);
        g.filter = 'none';
        g.globalAlpha = s.dim ?? ST.CARD_DIM;
        g.fillStyle = BG;
        g.fillRect(0, CLIP_TOP, W, CH);
        g.restore();
      }
      const box = ST.peopleBox(this.spec);
      let y = box.top + (box.h - (people.length * rowH + (people.length - 1) * gap)) / 2;
      // Logos above one another, left-aligned, the block centred across the frame.
      const textW = (p) => {
        g.font = ST.capFont(96 * k);
        const w = g.measureText(String(p.text || '').toUpperCase()).width;
        g.font = ST.capFont(44 * k);
        return Math.max(w, p.sub ? g.measureText(p.sub).width : 0);
      };
      const x0 = Math.max(0, (W - (rowH + 40 * k + Math.max(0, ...people.map(textW)))) / 2);
      for (const p of people) {
        const logo = p.logo && image(this.env.url(p.logo));
        if (ready(logo)) {
          g.save();
          if (p.round) {
            g.beginPath();
            g.arc(x0 + rowH / 2, y + rowH / 2, rowH / 2, 0, Math.PI * 2);
            g.clip();
          }
          g.drawImage(logo, x0, y, rowH, rowH);
          g.restore();
        } else if (logo) logo.onload = () => (this.dirty = true);
        g.save();
        g.fillStyle = '#fff';
        g.font = ST.capFont(96 * k);
        g.fillText(String(p.text || '').toUpperCase(), x0 + rowH + 40 * k, y + rowH / 2 + (p.sub ? 10 : 34) * k);
        if (p.sub) {
          g.font = ST.capFont(44 * k);
          g.fillStyle = '#f5c518';
          g.fillText(p.sub, x0 + rowH + 40 * k, y + rowH / 2 + 66 * k);
        }
        g.restore();
        y += rowH + gap;
      }
    }

    // A scene described in words (the rough cut of a + Scene item): its description on a card.
    textCard(s) {
      const g = this.g;
      g.fillStyle = '#1b1e24';
      g.fillRect(0, CLIP_TOP, W, CH);
      g.save();
      g.fillStyle = '#f5c518';
      g.font = ST.capFont(46);
      g.fillText('SCENE TO BUILD', 70, CLIP_TOP + 120);
      g.fillStyle = '#fff';
      g.font = '500 44px -apple-system, system-ui, sans-serif';
      let y = CLIP_TOP + 200, line = '';
      for (const word of String(s.text).split(/\s+/)) {
        if (g.measureText(line + ' ' + word).width > W - 140 && line) {
          g.fillText(line, 70, y);
          y += 58;
          line = word;
          if (y > CLIP_TOP + CH - 80) break;
        } else line = line ? line + ' ' + word : word;
      }
      if (line && y <= CLIP_TOP + CH - 80) g.fillText(line, 70, y);
      g.restore();
    }

    note(text, y) {
      const g = this.g;
      g.save();
      g.fillStyle = 'rgba(255,255,255,0.6)';
      g.font = '600 34px -apple-system, system-ui, sans-serif';
      g.textAlign = 'center';
      g.fillText(text, W / 2, y);
      g.restore();
    }
  }

  // ------- notes drawn on the frame (as the Trailer Studio's): boxes, circles, arrows and
  // polygons in fractions of the frame (0..1), each with a letter (A, B…) the note's text
  // can name, tagged with the note's number once saved.
  //   { type: 'box' | 'circle', x, y, w, h } · { type: 'arrow', x1, y1, x2, y2 } · { type: 'polygon', points: [[x, y], …] }
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs = {}) => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    return e;
  };
  const INK = '#ffd400';
  const CLOSE_PX = 14; // click this close to a polygon's first point to close it

  function geometry(s, sw) {
    if (s.type === 'box') return [el('rect', { x: s.x * W, y: s.y * H, width: s.w * W, height: s.h * H, rx: sw })];
    if (s.type === 'circle') return [el('ellipse', { cx: (s.x + s.w / 2) * W, cy: (s.y + s.h / 2) * H, rx: (s.w / 2) * W, ry: (s.h / 2) * H })];
    if (s.type === 'polygon') return [el('polygon', { points: s.points.map(([x, y]) => `${x * W},${y * H}`).join(' ') })];
    const [x1, y1, x2, y2] = [s.x1 * W, s.y1 * H, s.x2 * W, s.y2 * H];
    const a = Math.atan2(y2 - y1, x2 - x1), len = sw * 5;
    const head = [[x2, y2], [x2 - len * Math.cos(a - 0.45), y2 - len * Math.sin(a - 0.45)], [x2 - len * Math.cos(a + 0.45), y2 - len * Math.sin(a + 0.45)]];
    return [el('line', { x1, y1, x2, y2 }), el('polygon', { points: head.map((p) => p.join(',')).join(' '), 'data-head': 1 })];
  }
  function shapeEls(s, color = INK, width = 8) {
    const g = el('g', { fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
    const pass = (stroke, sw) => geometry(s, width).map((e) => {
      e.setAttribute('stroke', stroke);
      e.setAttribute('stroke-width', sw);
      if (e.dataset.head) e.setAttribute('fill', stroke);
      return e;
    });
    g.append(...pass('rgba(0,0,0,0.55)', width * 2.2), ...pass(color, width));
    return g;
  }

  class NoteOverlay {
    constructor() {
      this.svg = el('svg', { class: 'spv-overlay', viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'none' });
      this.shown = [];     // [{ shapes, color, prefix }]
      this.drawing = null; // { tool, shapes, draft, onChange }
      this.svg.addEventListener('pointerdown', (e) => this.down(e));
      this.svg.addEventListener('pointermove', (e) => this.move(e));
      this.svg.addEventListener('pointerup', (e) => this.up(e));
      this.svg.addEventListener('click', (e) => { if (this.drawing) e.stopPropagation(); });
      this.svg.addEventListener('dblclick', (e) => { if (this.drawing?.tool === 'polygon') { e.stopPropagation(); this.closePolygon(); } });
    }
    show(list) { this.shown = list; this.render(); }
    startDrawing(tool, shapes, onChange) {
      this.drawing = { tool, shapes, draft: null, onChange };
      this.svg.classList.add('drawing');
      this.render();
    }
    setTool(tool) { if (this.drawing) { this.drawing.tool = tool; this.drawing.draft = null; this.render(); } }
    stopDrawing() { this.drawing = null; this.svg.classList.remove('drawing'); this.render(); }
    undo() { if (!this.drawing) return; if (this.drawing.draft) this.drawing.draft = null; else this.drawing.shapes.pop(); this.changed(); }
    cancelDraft() { if (!this.drawing?.draft) return false; this.drawing.draft = null; this.render(); return true; }
    at(e) {
      const r = this.svg.getBoundingClientRect();
      return { x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)), r };
    }
    down(e) {
      const d = this.drawing;
      if (!d) return;
      e.stopPropagation();
      e.preventDefault();
      const p = this.at(e);
      if (d.tool === 'polygon') {
        if (!d.draft) d.draft = { type: 'polygon', points: [[p.x, p.y]], cursor: [p.x, p.y] };
        else {
          const [fx, fy] = d.draft.points[0];
          if (Math.hypot((p.x - fx) * p.r.width, (p.y - fy) * p.r.height) < CLOSE_PX && d.draft.points.length >= 3) return this.closePolygon();
          d.draft.points.push([p.x, p.y]);
        }
        return this.render();
      }
      this.svg.setPointerCapture(e.pointerId);
      d.draft = { type: d.tool, from: p, to: p };
      this.render();
    }
    move(e) {
      const d = this.drawing;
      if (!d?.draft) return;
      const p = this.at(e);
      if (d.tool === 'polygon') d.draft.cursor = [p.x, p.y];
      else d.draft.to = p;
      this.render();
    }
    up(e) {
      const d = this.drawing;
      if (!d?.draft || d.tool === 'polygon') return;
      e.stopPropagation();
      const { from, to } = d.draft;
      d.draft = null;
      if (Math.hypot((to.x - from.x) * W, (to.y - from.y) * H) > H * 0.01) d.shapes.push(this.finish(d.tool, from, to));
      this.changed();
    }
    finish(type, a, b) {
      const r4 = (n) => Math.round(n * 1e4) / 1e4;
      if (type === 'arrow') return { type, x1: r4(a.x), y1: r4(a.y), x2: r4(b.x), y2: r4(b.y) };
      return { type, x: r4(Math.min(a.x, b.x)), y: r4(Math.min(a.y, b.y)), w: r4(Math.abs(b.x - a.x)), h: r4(Math.abs(b.y - a.y)) };
    }
    closePolygon() {
      const d = this.drawing;
      if (!d?.draft || d.draft.points.length < 3) return;
      d.shapes.push({ type: 'polygon', points: d.draft.points.map(([x, y]) => [Math.round(x * 1e4) / 1e4, Math.round(y * 1e4) / 1e4]) });
      d.draft = null;
      this.changed();
    }
    changed() { this.render(); this.drawing?.onChange?.(this.drawing.shapes); }
    render() {
      const kids = [], tags = [];
      for (const item of this.shown) {
        (item.shapes ?? []).forEach((s) => {
          kids.push(shapeEls(s, item.color));
          if (s.id) tags.push(this.label(`${item.prefix ?? ''}${s.id}`, s, item.color));
        });
      }
      const d = this.drawing;
      if (d) {
        for (const s of d.shapes) {
          kids.push(shapeEls(s));
          if (s.id) tags.push(this.label(s.id, s, INK));
        }
        if (d.draft?.type === 'polygon') {
          const pts = [...d.draft.points, d.draft.cursor];
          const g = el('g', { opacity: 0.85 });
          g.append(el('polyline', { points: pts.map(([x, y]) => `${x * W},${y * H}`).join(' '), fill: 'none', stroke: INK, 'stroke-width': 6, 'stroke-dasharray': '18 11' }),
            el('circle', { cx: d.draft.points[0][0] * W, cy: d.draft.points[0][1] * H, r: 15, fill: 'none', stroke: INK, 'stroke-width': 6 }));
          kids.push(g);
        } else if (d.draft) kids.push(shapeEls(this.finish(d.draft.type, d.draft.from, d.draft.to)));
      }
      this.svg.replaceChildren(...kids, ...tags);
    }
    label(text, s, color) {
      const [x, y] = s.type === 'arrow' ? [s.x1, s.y1] : s.type === 'polygon' ? s.points[0] : [s.x, s.y];
      const size = 46, w = size * (0.72 * String(text).length + 0.6);
      const left = Math.min(Math.max(x * W - size * 0.2, 0), W - w);
      const top = y * H - size * 1.3 < 0 ? y * H + size * 0.15 : y * H - size * 1.3;
      const g = el('g');
      const t = el('text', { x: left + size * 0.3, y: top + size * 0.9, 'font-size': size, 'font-family': 'system-ui, sans-serif', 'font-weight': 800, fill: '#000' });
      t.textContent = text;
      g.append(el('rect', { x: left, y: top, width: w, height: size * 1.15, rx: size * 0.2, fill: color || INK, stroke: 'rgba(0,0,0,0.6)', 'stroke-width': 3 }), t);
      return g;
    }
  }

  const NOTE_TOOLS = [
    ['box', '▭', 'B', 'Box: drag'],
    ['circle', '◯', 'C', 'Circle: drag'],
    ['arrow', '↗', 'A', 'Arrow: drag from tail to head'],
    ['polygon', '⬠', 'P', 'Polygon: click points, click the first point (or double-click) to close'],
  ];
  const mk = (tag, props = {}, ...kids) => {
    const e = Object.assign(document.createElement(tag), props);
    e.append(...kids.filter((k) => k != null));
    return e;
  };

  // Writing a note on the frame (or an In → Out interval): shapes drawn on the frame, each with
  // the next free letter and a line "A: " in the text. { el, key(e) → handled, close() }.
  function openNoteComposer({ label, interval, overlay, onSave, onCancel }) {
    const shapes = [];
    let tool = 'box';
    const count = mk('span', { className: 'muted', textContent: 'no shapes yet' });
    const hint = mk('span', { className: 'muted' });
    const toolBtns = new Map(NOTE_TOOLS.map(([name, icon, key, tip]) => [name, mk('button', { className: 'nc-tool', title: `${tip} (${key})`, onclick: () => pick(name) }, icon, mk('small', { textContent: key }))]));
    const text = mk('textarea', { className: 'nc-text', rows: 3, placeholder: interval ? 'From here to here… what should change?' : 'What should change here?' });
    const save = mk('button', { className: 'primary', textContent: 'Save note', onclick: () => commit() });
    const cancel = mk('button', { textContent: 'Cancel', onclick: () => close(true) });
    const elx = mk('section', { className: 'nc' },
      mk('div', { className: 'nc-head' }, mk('strong', { textContent: interval ? 'Interval note' : 'Frame note' }), mk('code', { textContent: label })),
      mk('div', { className: 'nc-tools' }, ...toolBtns.values(), mk('button', { className: 'nc-tool', title: 'Undo the last shape (⌫)', textContent: '↶', onclick: () => overlay.undo() }), count, hint),
      text,
      mk('div', { className: 'nc-row' }, save, cancel, mk('span', { className: 'muted', textContent: '⌘↩ save · Esc cancel' })));
    const pick = (name) => {
      tool = name;
      overlay.setTool(name);
      toolBtns.forEach((b, n) => b.classList.toggle('on', n === name));
      hint.textContent = name === 'polygon' ? 'click points; click the first point or double-click to close' : '';
    };
    const ids = new Set();
    overlay.startDrawing(tool, shapes, (list) => {
      for (const sh of list) {
        if (sh.id) continue;
        sh.id = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].find((c) => !list.some((o) => o.id === c));
        const sep = !text.value || text.value.endsWith('\n') ? '' : '\n';
        text.value += `${sep}${sh.id}: `;
      }
      for (const id of ids) if (!list.some((o) => o.id === id)) text.value = text.value.replace(new RegExp(`(^|\n)${id}: *(?=\n|$)`), '').replace(/^\n/, '');
      ids.clear();
      list.forEach((o) => ids.add(o.id));
      overlay.render();
      count.textContent = list.length ? list.map((o) => o.id).join(' ') : 'no shapes yet';
      text.focus({ preventScroll: true });
      text.setSelectionRange(text.value.length, text.value.length);
    });
    pick('box');
    text.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); commit(); }
      if (e.key === 'Escape') { e.preventDefault(); close(true); }
    });
    async function commit() {
      if (!text.value.trim() && !shapes.length) return text.focus();
      save.disabled = true;
      try {
        await onSave({ shapes: [...shapes], text: text.value.trim() });
        close(false);
      } catch (e) {
        save.disabled = false;
        save.textContent = 'Save failed: retry';
        save.title = e.message;
      }
    }
    function close(cancelled) {
      overlay.stopDrawing();
      elx.remove();
      if (cancelled) onCancel?.();
    }
    function key(e) {
      const t = NOTE_TOOLS.find(([, , k]) => e.code === `Key${k}`);
      if (t) { pick(t[0]); return true; }
      if (e.code === 'Backspace') { overlay.undo(); return true; }
      if (e.code === 'Enter' && tool === 'polygon') { overlay.closePolygon(); return true; }
      if (e.code === 'Escape') { if (!overlay.cancelDraft()) close(true); return true; }
      return false;
    }
    requestAnimationFrame(() => text.focus({ preventScroll: true }));
    return { el: elx, key, close: () => close(true) };
  }

  Object.assign(window, { ShortPreview, NoteOverlay, openNoteComposer });
})();
