---
name: positioning-short
description: Build a "map positioning" Short (vertical, 1080×1920) for THE FINALS beginners from another creator's reviewed VOD — map zoom into one cashout/zone, the creator's clips, enemy-route arrows, the user's voiceover with captions, The Finals music — in shorts/NNN_<Map>_<Zone>_<Attack|Defend>/. Use when the user wants a new positioning/guide Short, to storyboard or script one, to process a recorded voiceover, to re-render or retime one, or invokes /positioning-short. Thumbnail and upload are the short-thumbnail and short-upload skills.
---

# Positioning Short

A ~60 s vertical Short teaching one positioning idea at one spot, for players who
find positioning hard. Copy the spec from the latest one,
`shorts/002_Las-Vegas_Glamor-District_Defend/`: it has the current caption, header and
music settings. 001 (`shorts/001_Nozomi-Citadel_Cybercafe_Defend/`) uses the older
layout and an uncleaned voice; leave it as it is. Run everything from the repo root.

**Who does what.** The user picks the spot and the moments, writes and records the
narration in their own words, and approves each cut. The agent finds the data,
builds and renders, and gives feedback on the script; it doesn't rewrite the user's
lines unless asked (grammar fixes are fine).

## The format

Scenes, in order (001 and 002 are the models):
1. Full map: zone overlay, no grid, only the relevant POI type (e.g. `cashout_station`).
2. Zoom into the spot (the POI highlighted).
3. The creator's clips at the spot.
4. Zoomed map, arrows drawing the routes enemies come from.
5. Per route: that arrow highlighted (others dimmed), then the clip of that push.
6. Outro line over the last clip (no separate outro scene).

Layout (from is_this_ai_ok's Shorts): content in a band at y 352–1704 (clips are a
centre 4:5 crop of the 16:9 VOD, which also drops face cams and overlays). The header
(the credit) sits right above the band (y ≈ 222–346), inside TikTok's safe zone
(y ≥ 152): the creator's round logo + "Clips from <creator>" + channel on clips only;
Ape Squad's logo + "Map by Ape Squad" + apesquad.org/maps on map and zoom scenes. No
other on-screen titles. Captions (spoken word yellow) sit in the band's bottom third:
`"captionTop": 1380, "captionSize": 68` (68 px, 30% over the old 52). At the one-third
line (y ≈ 1220) they covered the cashout icon on the maps; at 1380 they clear the map
icons and sit above the gun in clips. Check that they don't cover the highlighted POI
or an arrow in the new Short's map scenes. Below y 728 the renderer caps
captions at 776 px wide (centred, clear of TikTok's buttons at x ≥ 936) and shrinks
longer chunks, printing `caption shrunk to …px` for each; if many shrink, lower
`captionSize`. (Without `captionTop`, as in 001, captions
are 52 px just above the band and the header is above them at y 152.)

Sound: game audio muted (`"volume": 0`). The voiceover is cleaned with the
`audio-post` skill (step 7) and the renderer brings it to -16 LUFS. Music: a different
song for every Short, from `shorts/music/` (git-ignored): THE FINALS soundtrack playlist
(https://youtube.com/playlist?list=PLBO2h-GzDvIay21NXskw5g6s9k7tBkhOY), 92 songs saved
as `NNN-<title>.mp3` in playlist order. 001 and 002 use the older copies
`the-finals.mp3` (= 082) and `here-we-go.mp3` (= 081). Pick the song with
`node tools/shorts/pick-music.mjs` when making the spec: it prints a random song no
Short has used yet; once all 92 are used it starts a new round and picks at random
again until each is used once more. Name the song and its link in `musicNote` for the
upload credit. If the song is shorter than the Short, set `"musicLoop": [a, b]` (s in
the song) to repeat only its loud middle, crossfaded; a plain loop runs through its
quiet ending and intro (007: an 8 s near-silence under two silent clips). `"musicVolume": 0.16` keeps it about 12 dB
under the voice; `"musicGapVolume": 0.45` raises it wherever the voice pauses for
1.5 s or more (quiet clip openings and endings), easing back down 0.4 s before the
voice returns, so silences aren't dead air but the music stays under the voice level.

## Steps

0. **Short idea (from 2026-12-08).** The user plans a Short in the app as a Short idea:
   `map-data.json` `shorts[]` = `{ id, title, map, poi (the station, if made from the
   Stations tab), made, shortCreated?, description?, items }`. `description` is the
   user's own notes on what the Short is and how each clip is used: follow it. `items` are in the Short's order:
   `{ kind: 'clip', file (VOD key), t, end, text }` or `{ kind: 'shot', file, t, text,
   photo }`. Times are seconds in that VOD (the app's clock), `text` is the point the
   clip makes or what to explain at that pause, and `photo` is the full-size frame in
   `app/data/photos/`. When the user names an idea, start from its description and items: they're the
   storyboard (the clips can come from several VODs). Don't ask for times again.

   **Drawings (from 2026-12-10).** In the Shorts tab the user draws circles and arrows on
   a screenshot (`marks` on the shot item, in the frame's px, `size` [w, h]) or on the
   idea's map (a `{ kind: 'map', text, marks }` item, frame px). The photo is never
   changed: the Short draws the shapes in over the clean frame, **one after another in
   the `marks` order** (the user sets it). Colours are THE FINALS ones the app offers:
   yellow `#f5c518` (default), pink `#ff2d9b`, red `#ff6b81` (enemies; the map arrows'
   default), cyan `#3cc8ff`, white. Use the user's shapes where they drew them; don't
   invent rings or arrows of your own for those items. Convert them with
   ```bash
   node tools/shorts/idea-marks.mjs <idea id or part of its title>
   ```
   - A screenshot's drawing becomes its still clip's `rings` / `arrows` (output px, the
     centre 4:5 crop; `t` = `vodT` − the match's Start). `outside` counts shapes the crop
     cuts off: tell the user. Each `at` is a placeholder (0.8 s apart, in order); retime
     them to the words (step 7), keeping the order.
   - A map drawing gives `arrows` (merge into the spec's `arrows`, keeping the names) and
     a map `scene` entry (`arrows` with `draw` windows, `rings` with `draw`), in order;
     `bounds` is the box around the drawing, a start for that scene's view. Its `text`
     says what it's for (e.g. where enemies come from).

1. **Pick the VOD and spot.** The VOD must be reviewed in the map app (timestamps
   linked to icons in `app/data/map-data.json`) and downloaded by map-my-vod
   (`vod_review/youtube/source/<id>_<start>-<end>.mp4`; if missing, run map-my-vod's
   `video` step for that match). A POI's app name ("Cashout Station 6") is its type
   label + its position among that map's POIs of the same type:
   ```bash
   node -e 'const d=require("./app/data/map-data.json"),m=d.maps["Nozomi-Citadel.webp"];
   m.pois.filter(p=>p.type=="cashout_station").forEach((p,i)=>console.log(i+1,p.id,JSON.stringify(p.imagePos)))'
   ```
   List the VOD's timestamps linked to it (`vods[<vod>].timestamps[].link.poi`), and
   its enemy icons' `direction` (compass degrees): they show where pushes came from.

2. **Folder.** `shorts/NNN_<Map>_<Zone>_<Attack|Defend>/` with the next 3-digit number,
   map and zone as in the app (hyphens for spaces), e.g. `002_Monaco_Hotel_Attack`.
   The spec is `<same name>.json`; copy 001's and change it.

3. **Times.** The user gives times in the creator's YouTube video (the app's clock).
   A clip's `t` in the spec is seconds from the match's `Start` timestamp:
   `t = video seconds − Start.t` (001: Start is 71.5, so 24:28 → 1468 − 71.5 = 1396.5).
   Confirm which clock if it's ambiguous. Draft clips get `pre`/`post`; maps get `dur`.

4. **Views, labels and arrows** are in frame px (north-up, origin at the image centre,
   y down). Get zone boxes in frame px to frame them:
   ```bash
   node -e 'const d=require("./app/data/map-data.json"),m=d.maps["Nozomi-Citadel.webp"];
   const W=m.imageSize.width,H=m.imageSize.height,r=m.rotation*Math.PI/180,c=Math.cos(r),s=Math.sin(r);
   const f=(u,v)=>[(u-W/2)*c-(v-H/2)*s,(u-W/2)*s+(v-H/2)*c];
   for(const z of m.zones){const p=z.polygons.flat().map(([u,v])=>f(u,v)),x=p.map(q=>q[0]),y=p.map(q=>q[1]);
   console.log(z.name,Math.round(Math.min(...x)),Math.round(Math.max(...x)),Math.round(Math.min(...y)),Math.round(Math.max(...y)))}'
   ```
   The image spans ±gridSize/2: keep `x1` ≤ half the grid width or the map edge shows
   black. Views fill the map canvas width (540×608 CSS, aspect 0.888); a wider box is
   letterboxed. `labels.<view>` moves names of zones only partly in view; arrows are
   named once in `arrows` and listed per scene (`draw: [start, end]` s, `hot`, `dim`).
   Icons outside `types` go in a scene's `show` (ids); a name under one comes only
   from `iconLabels`. Spawn points get no label (the user removed "Spawn 5"/"Spawn 19"
   from 002): only label an icon whose meaning isn't obvious, e.g. a drill ("Take high
   ground").
   If the user sends a screenshot of the framing they want, match its zone outlines
   to the boxes above to get the view.

5. **Draft render + script skeleton.**
   ```bash
   node tools/shorts/make-short.mjs shorts/NNN_.../NNN_....json      # ~1–2 min → NNN_....mp4
   node tools/shorts/script-skeleton.mjs shorts/NNN_...              # → script.md
   ```
   Check frames (`ffmpeg -ss <t> -i <mp4> -frames:v 1 f.png`) of the overview, the
   zoom's end, each arrow and a clip. Show the user the draft and the skeleton.

6. **Script feedback.** When the user has written their lines, check them for the
   beginner audience: a hook in the first 2 s (the problem, not the map name), the
   lesson said out loud so it carries to other spots, cause → effect in the clips
   ("he was already watching, so he shot first"), facts checked against the map data
   (spawns, routes; the user's game knowledge wins, e.g. no spawns within 50 m of a
   cashout or the defending team), ~2.5 words/s against each scene's length, and an
   outro question (the series asks viewers for advice). Suggest scene lengths that fit.

7. **Voiceover.** The user saves `voiceover.wav` in the folder, read from script.md in order.
   ```bash
   node tools/shorts/voice-cuts.mjs shorts/NNN_...           # check the ranges it found
   node tools/shorts/voice-cuts.mjs shorts/NNN_... --write   # set each scene's "vo"
   ```
   It transcribes `voiceover.wav` (on-device, cached in `words.raw.txt`), cuts the
   pauses between scenes, trims the ends, and writes `words.json` (the captions) once.
   Then clean the recording with the `audio-post` skill, keeping its timing so the
   `vo` ranges and caption times still fit:
   ```bash
   uv run -q ~/.claude/skills/audio-post/scripts/vo.py analyze shorts/NNN_.../voiceover.wav
   uv run -q ~/.claude/skills/audio-post/scripts/vo.py process shorts/NNN_.../voiceover.wav --skip trim --lufs -18
   ```
   This writes `voiceover_post.wav` (the original stays untouched); point
   `voiceover.file` in the spec at it. `--skip trim` is required: trimming would shift
   every time. `-18` rather than -16 because at -16 the limiter worked 12% of 002's
   voice by up to 10 dB (2.9%, ≤ 7 dB at -18); the renderer raises it to -16 anyway.
   Give the user the two `! afplay ...` lines to compare, and change only the step
   they say sounds processed.

   Fix the words in `words.json` that
   voice-cuts lists as not in the script (misheard: "bond"→spawn, "Kmit"→Commit,
   "cash app"/"cash out"→cashout, "glamour"→Glamor, digits→words, joined names like
   "Cybercafe") and capitals, keeping each `t`. Check where it split lines between
   scenes: move a `vo` boundary into the pause if a scene ends on the start of the
   next line ("Let's look at the"). Captions follow what was said, not the script. Then:
   - A scene's length is its voice. To keep a clip longer (the user wanted 001's
     scene 3 as a full 13 s clip), move the `vo` boundary into the next scene's line;
     the voice and captions run on across the cut.
   - To play a clip in full whatever its voice length (002's scenes 3 and 8), give it
     `"full": true`: it keeps `pre` + `post`, and after the voice only the music plays
     (the last caption clears 0.6 s after the voice).
   - A scene the user leaves quiet ("let the clip do the talking") is written
     `**Say:** (silent)` in script.md: voice-cuts gives it `"vo": []` and it plays its
     clip in full under the music.
   - `"voDelay": <s>` opens a scene with that many quiet seconds before its voice
     (002: 9 s into scene 3, 4 s into 8, 3 s into 10), to let the action play first.
     On a non-`full` clip it lengthens the scene.
   - To keep every scene's length with its line centred (007): give each voiced scene
     `"full": true` (maps too: a `full` map keeps its `dur`) and `"voDelay": (length −
     voice) / 2`. A line longer than its scene still lengthens it.
   - To stop a clip and point at something, give it `"freeze": [{ "at", "dur",
     "arrow": { "from", "to" } }]` (`at` s into the clip, arrow in output px, drawn in
     yellow); to drop dead time (003: commit standing still), `"cut": [[a, b]]`. Both
     use clip seconds as in the render before the edit, so user times convert as
     `Short time − scene start`. The voice plays on through them.
   - Time each arrow's `draw` to the word naming its route:
     `word t − the scene's vo start` (from words.json), plus its `voDelay`. The same for
     a drawing's still `at`s and map rings' `draw`, keeping the user's order.
   - With a voiceover, `dur`/`post` are ignored (except on `full` clips): the voice
     sets them.

8. **Final render**, then hand the `.mp4` to the `short-reviewer` agent and fix what it
   finds. Update script.md's scene times to the rendered cut. After any later change
   (layout, voice, music), render and run the reviewer again before calling it done.

9. Thumbnail: `short-thumbnail` skill. Upload rows and scheduling: `short-upload` skill.

Remind the user to get the creator's OK before publishing their footage.

## Files

- `tools/shorts/make-short.mjs`: the renderer (map frames in the read-only app via
  map-my-vod's `cdp.mjs`/`setup.js`, scenes encoded one by one and concatenated,
  captions and the voice/music mix in a final pass). Spec format in its header.
- `tools/shorts/mapframes.js`: in-page map drawing (zones, POIs, arrows, rings, labels).
- `tools/shorts/idea-marks.mjs`: a Short idea's drawings (Shorts tab) as spec entries.
- `tools/shorts/voice-cuts.mjs`, `transcribe.swift`, `script-skeleton.mjs`.
