---
name: positioning-short
description: Build a "map positioning" Short (vertical, 1080×1920) for THE FINALS beginners from another creator's reviewed VOD — map zoom into one cashout/zone, the creator's clips, enemy-route arrows, the user's voiceover with captions, The Finals music — in shorts/NNN_<Map>_<Zone>_<Attack|Defend>/. Use when the user wants a new positioning/guide Short, to storyboard or script one, to process a recorded voiceover, to re-render or retime one, or invokes /positioning-short. Thumbnail and upload are the short-thumbnail and short-upload skills.
---

# Positioning Short

A ~60 s vertical Short teaching one positioning idea at one spot, for players who
find positioning hard. The first one is `shorts/001_Nozomi-Citadel_Cybercafe_Defend/`
(spec, script, voiceover, captions): copy from it. Run everything from the repo root.

**Who does what.** The user picks the spot and the moments, writes and records the
narration in their own words, and approves each cut. The agent finds the data,
builds and renders, and gives feedback on the script; it doesn't rewrite the user's
lines unless asked (grammar fixes are fine).

## The format

Scenes, in order (001 is the model):
1. Full map: zone overlay, no grid, only the relevant POI type (e.g. `cashout_station`).
2. Zoom into the spot (the POI highlighted).
3. The creator's clips at the spot.
4. Zoomed map, arrows drawing the routes enemies come from.
5. Per route: that arrow highlighted (others dimmed), then the clip of that push.
6. Outro line over the last clip (no separate outro scene).

Layout (from is_this_ai_ok's Shorts): content in a band at y 352–1704 (clips are a
centre 4:5 crop of the 16:9 VOD, which also drops face cams and overlays), header and
captions above it inside TikTok's safe zone (y ≥ 152). Header: the creator's round
logo + "Clips from <creator>" + channel on clips only; Ape Squad's logo + "Map by Ape
Squad" + apesquad.org/maps on map and zoom scenes. No other on-screen titles. Captions
(52 px, spoken word yellow) sit right above the band.

Sound: game audio muted (`"volume": 0`), the voiceover normalised to -16 LUFS, The
Finals track (`shorts/music/the-finals.mp3`, Embark's "The World's Greatest Game Show 2
(PRIME TIME Edition)", git-ignored) at `"musicVolume": 0.16`, about 12 dB under the voice.

## Steps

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
   It transcribes (on-device, cached in `words.raw.txt`), cuts the pauses between
   scenes, trims the ends, and writes `words.json` (the captions) once. Fix the words
   it lists as not in the script (misheard: "bond"→spawn, "Kmit"→Commit, "cash app"→
   cashout, digits→words, joined names like "Cybercafe") and capitals, keeping each
   `t`. Captions follow what was said, not the script. Then:
   - A scene's length is its voice. To keep a clip longer (the user wanted 001's
     scene 3 as a full 13 s clip), move the `vo` boundary into the next scene's line;
     the voice and captions run on across the cut.
   - Time each arrow's `draw` to the word naming its route:
     `word t − the scene's vo start` (from words.json).
   - With a voiceover, `dur`/`post` are ignored: the voice sets them.

8. **Final render**, then hand the `.mp4` to the `short-reviewer` agent and fix what it
   finds. Update script.md's scene times to the rendered cut.

9. Thumbnail: `short-thumbnail` skill. Upload rows and scheduling: `short-upload` skill.

Remind the user to get the creator's OK before publishing their footage.

## Files

- `tools/shorts/make-short.mjs`: the renderer (map frames in the read-only app via
  map-my-vod's `cdp.mjs`/`setup.js`, scenes encoded one by one and concatenated,
  captions and the voice/music mix in a final pass). Spec format in its header.
- `tools/shorts/mapframes.js`: in-page map drawing (zones, POIs, arrows, labels).
- `tools/shorts/voice-cuts.mjs`, `transcribe.swift`, `script-skeleton.mjs`.
