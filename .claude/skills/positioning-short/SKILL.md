---
name: positioning-short
description: Build a "map positioning" Short (vertical, 1080×1920) for THE FINALS beginners from top players' reviewed VODs, usually planned as a Short idea in the app — map zoom into one cashout station, the team-wipe situation, what a low-rank player would do, several creators' clips with health/loadout insets, the user's drawings, enemy-route arrows, a draft script, the user's voiceover with captions, The Finals music — in shorts/NNN_<Map>_<Zone>_<Attack|Defend>/. Use when the user wants a new positioning/guide Short, to storyboard or script one, to process a recorded voiceover, to re-render or retime one, or invokes /positioning-short. Thumbnail and upload are the short-thumbnail and short-upload skills.
---

# Positioning Short

A ~60–120 s vertical Short teaching positioning at one cashout station, for players who
find positioning hard. Since 006 a Short compares **several top players** at the same
station. Copy the spec from the latest one, `shorts/008_Fortune-Stadium_Sector-4_Defend/`
(006 and 007 are the same format): it has the current caption, header, inset, pop-up,
drawing and music settings. 001–005 are the older single-creator format; leave them
as they are. Run everything from the repo root.

**Who does what.** The user plans the Short as a Short idea in the app (step 0), picks
the moments, records the narration and reviews each cut **in the app's Shorts tab**, which
plays the Short live from its spec (no render needed) and takes their notes on it (see
"Reviewing in the app"). The agent finds the data, builds the spec, works through the
notes, and **always writes a draft script** (step 5) from the idea's
description and item notes, in the user's voice and sized to each scene. It renders only
when the user says the Short is ready (step 8): renders take minutes and the user found
waiting on them slow. The user
rewrites it in their own words and records it; from then on the recording is the
script (captions follow what was said). Gives feedback on the lines; doesn't rewrite
them after that unless asked (grammar fixes are fine).

## The format

Scenes, in order (the story the user has used since 006; 008 is the model). Follow the
idea's item order and description where they differ, and say so if a clip's VOD time
puts it out of story order (008: Perzzon's goo clip came just before the wipe still).
1. **Hook map:** full map, zone overlay, no grid, only the station highlighted (the
   user wants one station, in `show` + `hilite`, `types: []`). Line: the problem, e.g.
   "How do top players defend this cashout?"
2. **Zoom** into the station. Line: "<Map>, <Zone>."
3. **Where the station is:** a short clip at the station.
4. **The situation:** a still at the team wipe. The kill feed (top right) grows to the
   centre, then shrinks back, then the scoreboard (top left) grows with the wiped
   team's row boxed in pink: "Your team wiped the enemy and the scoreboard shows their
   respawn timer. You have time to set up." (`pop`, below.) Box the team that was
   just wiped (check its colour/icon against the kill feed; 008's was row 4, purple).
5. **What a low-rank player like me would do:** a still with the user's drawing (rings
   on the spot or the room's openings).
6. **Top players, one or more clips each:** what each does and why (roof, ledge, break
   the zipline/stairs, goo the jump pad...). Named in captions by their handle as said
   ("carnifex", "commit", "Appoh").
7. **Routes map:** arrows draw in as each route is named; then per route that arrow
   `hot` (others `dim`), followed by its enemy clips.
8. **Enemy-appears clips:** usually `**Say:** (silent)`, letting the push play.
9. **Outro over the last clip** (no separate outro scene): "N top players …", the
   takeaways ("One, … Two, …"), "Next time on <Map>, try …", and always the question
   "Tell me your advice to low rank players like me in the comments."

**Numbered bullets** (006): when the outro lists takeaways, show them as a numbered list
(`bullets`, each item's `at` on its number word). Not every Short: decide from the
idea's description and notes. Use them when the user writes the takeaways as a list or
says the players all did the same few things (006: "get to the roof, break the
zipline, deal damage"); leave them out when the players each did something different
(007, 008) or the outro is just a question. Mention the choice when showing the draft.

**Points that run over several scenes** (009): when the user wants the takeaways listed
while their clips play, with the current one lit, give each of those clips `bullets` with
`hot` (the point's index; the others dimmed) and `at: 0` on all but the scene that brings a
point in (that one fades it in, e.g. `at: 0.3`). Only the points said so far are listed.
**Kill feed on a played clip** (009): an `inset` with `show: [from]` (s into the clip) grows
the streamer's kill feed into the band's top third once the kill shows (carnifex's
`{ crop: [1500, 10, 380, 95], at: [46, 600], scale: 2.6 }`); give the clip a `hold` so it
stays up long enough to read. **Naming the players** (009): a `card` scene shows their logos
and names in the middle of the band (`header: "none"`). Give it `vod`, `match`, `t` (and `crop`) to play a clip behind them, blurred and dimmed
(`dim`, default 0.7) so the names read and the clip shows faintly (009: commit's clip of the station).

**Several creators in one Short:** each clip has its own `vod`, `match` and `header`;
`headers` has one entry per creator (`logo` from `vod_review/logos/<name>.png`, `round:
true`, "Clips from <name>", their channel as `sub`) plus `map` (Ape Squad).

**Health bar and loadout insets on every clip and still** (006 on, the user's ask):
the 4:5 crop drops the HUD's corners, so `inset` puts the player's health bar back
bottom-left and the loadout bottom-right. **From 009 the two sit in standard boxes**
(the user's ask): `{ crop, slot: "left" }` and `{ crop, slot: "right" }` (no `at`/`scale`)
give two 500×152 plates along the band's bottom (y 1540–1692), the same size, touching at
x 540, 40 px in from the edges TikTok clips (`ST.insetBox`). Crops of the box's shape
(3.57:1) fill it; the loadout crop drops the weapon name above the icons (the icons and
their counts are what matter). The user liked this layout: use it on every new Short. Crops
(VOD px) by creator; for a new creator measure them (below) and add them here:

| header | health bar (`slot: left`) | loadout (`slot: right`) |
|---|---|---|
| carnifex | `[70,905,450,126]` | `[1440,912,420,118]` |
| commit | `[58,910,428,120]` | `[1510,905,350,98]` |
| lost (LostBoyKaleido) | `[58,912,400,112]` | `[1475,893,424,119]` |
| perzzon (11-25, 12-14 VODs) | `[62,926,390,109]` | `[1510,928,348,98]` |
| impieux (12-03 VOD; controller HUD, a cross, so it fits small) | `[70,922,422,118]` | `[1508,818,345,238]` |
| uni (uni_, 12-12 VOD) | `[62,922,372,104]` | `[1490,910,393,110]` |
| NotBubba (notbubbaa_, 12-14 2958849301 VOD) | `[62,927,390,109]` | `[1495,927,378,106]` |
| Lamp (lamp, 11-18 VOD) | `[62,935,390,109]` | `[1510,915,345,97]` |

The older Shorts (006–008) placed them with `at`/`scale`; those crops, for creators not
yet measured for the boxes:

| header | health bar | loadout |
|---|---|---|
| appoh | `{crop:[60,915,400,105], at:[16,1557], scale:1.25}` | `{crop:[1510,872,350,148], at:[626,1502], scale:1.25}` |
| impieux | `{crop:[65,925,300,110], at:[16,1550], scale:1.25}` | `{crop:[1500,760,360,275], at:[779,1470], scale:0.793}` |
| matotm | `{crop:[60,935,400,100], at:[16,1563], scale:1.25}` | `{crop:[1500,880,360,155], at:[614,1496], scale:1.25}` |
| perzzon | `{crop:[60,930,400,105], at:[16,1557], scale:1.25}` | `{crop:[1505,895,355,145], at:[620,1509], scale:1.25}` |

**Measuring a creator's boxes** (how 009's were made):
1. Grab one gameplay frame per VOD the Short uses (`ffmpeg -ss <file time> -i <VOD> -frames:v 1`,
   the file time as make-short's `sourceVideo` finds it), with the full HUD showing.
2. Zoom into both corners at 2× so the edges can be read: `crop=560:260:0:820,scale=1120:-1`
   (health bar) and `crop=520:260:1400:820,scale=1040:-1` (loadout); a point (x, y) in the zoom
   is VOD px (x/2 + 0 or 1400, y/2 + 820).
3. Health bar: from the top of the "325/325" numbers to under the player's name, the left of the
   bar to its right end, with a few px of margin. Loadout: from just under the weapon name to
   under the slot numbers (X 1 2 3 4) or the counts, across all the icons. Keep the teammates'
   rows above, the face cam and the overlay at top right out of both.
4. Widen or heighten each box to 3.57:1 (w = 3.57 × h). Grow it into empty gameplay rather than
   cutting HUD: commit's health bar is narrow (300×113), so its box takes in gameplay at the
   right. Then the crop fills the box exactly (`ST.insetBox` prints 484×136 inside a 500×152 plate).
5. Check it before showing the user: a test spec in /tmp with one short clip (`post` 2) per creator,
   and any card or still in question, renders in under a minute; look at the band's bottom
   (`crop=1080:220:0:1500`) for each clip: nothing cut, both plates the same size, meeting at x 540.
A streamer's HUD layout can change between VODs, so do this once per VOD, not once per creator.

**HUD stills** (`still: true` + `pop`, 007/008 scene 4): the kill feed grows from the
top right, `from: [732, 377, 328]` → `to: [40, 880, 1000]`, `show: [grow, back]`; the
scoreboard from the top left, `from: [20, 377, 257]` → `to: [130, 553, 820]`,
`show: [grow]`, `highlight: [x, y, w, h]` (crop px) on the wiped team's row. Crops
differ per streamer (Perzzon's feed `[1550, 18, 330, 75]`, scoreboard
`[50, 45, 240, 230]`, row 4 `[18, 178, 170, 52]`; carnifexGG's in 007). Pick a frame
where the wiped team's spawn timer already shows (crop the scoreboard over a few
seconds if it doesn't), and time `grow` to "wiped" and "scoreboard".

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
as `NNN-<title>.mp3` in playlist order. Music must start with the first frame: if the song opens in silence
(002-THE FINALS: 1.2 s), start `musicLoop`/`musicStart` past it. 001 and 002 use the older copies
`the-finals.mp3` (= 082) and `here-we-go.mp3` (= 081). If the idea has `music` (the
user picked a song in the Shorts tab, `shorts/music/...`), use that as `spec.music`;
otherwise pick the song with
`node tools/shorts/pick-music.mjs` when making the spec: it prints a random song no
Short has used yet; once all 92 are used it starts a new round and picks at random
again until each is used once more. Name the song and its link in `musicNote` for the
upload credit. The music must never go quiet: the user notices dead air (006: "I don't
like hearing no music while there is no voiceover"). Prefer a song longer than the
Short (`ffprobe` its length; pick again if it's much shorter). If it's shorter, set `"musicLoop": [a, b]` (s in
the song) to repeat only its loud middle, crossfaded; a plain loop runs through its
quiet ending and intro (007: an 8 s near-silence under two silent clips). A song with a
long quiet intro also leaves the hook scenes near-silent: start it later with
`musicStart` or pick another. `"musicVolume": 0.16` keeps it about 12 dB
under the voice; `"musicGapVolume": 0.45` raises it wherever the voice pauses for
1.5 s or more (quiet clip openings and endings), easing back down 0.4 s before the
voice returns, so silences aren't dead air but the music stays under the voice level
(0.65 made the gaps louder than the voice in 006).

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
   An item `{ kind: 'scene', text }` is a scene the user only described in words (the
   Shorts tab's + Scene, placed where they want it): build it from the description (a clip
   or still to find, a map view...) and ask if it's unclear; list it in that scene's `items`.
   An item with `skip: true` is kept for later but left out of the Short: build no scene
   from it (drop its scenes if the spec has them; idea-marks.mjs leaves it out). An item can
   also have `say` (the user's line for it, written in the Shorts tab's Script
   before there was a spec: start the draft script from those) and `edited` (ISO time the user
   last changed it in the app; see "Reviewing in the app").

   **Link the spec to the idea (from 2026-12-16, new Shorts only; 001–008 stay as they are).**
   The spec's `"idea"` is the idea's id, and every scene lists the items it shows in
   `"items"`: ids, or `{ "id", "from", "to" }` (s into the scene) when an item only shows for
   part of it (e.g. a map drawing over the last second of a still). A scene built from no
   item (the hook map, the zoom) has none. The Shorts tab lights each item up while its
   scenes play and jumps from an item to its scene, so get these right: `idea-marks.mjs`
   prints each item's `id`.

   **Drawings (from 2026-12-10).** In the Shorts tab the user draws circles and arrows
   (and, from 2026-12-16, boxes and polygon shapes, plus player view cones and routes, arrows
   with corners, on maps) on
   a screenshot (`marks` on the shot item, in the frame's px, `size` [w, h]) or on the
   idea's map (a `{ kind: 'map', text, marks }` item, frame px). The photo is never
   changed: the Short draws the shapes in over the clean frame, **one after another in
   the `marks` order** (the user sets it); on maps a later mark is drawn over the earlier
   ones (mapframes.js sorts by each mark's `draw` start). Colours are THE FINALS ones the app offers:
   yellow `#f5c518` (default), pink `#ff2d9b`, red `#ff6b81` (enemies; the map arrows'
   default), cyan `#3cc8ff`, white, purple `#c06bff` (player views). Use the user's shapes where they drew them; don't
   invent rings or arrows of your own for those items. Convert them with
   ```bash
   node tools/shorts/idea-marks.mjs <idea id or part of its title>
   ```
   - A screenshot's drawing becomes its still clip's `rings` / `arrows` / `shapes` (output px, the
     4:5 crop; when the user moved or zoomed the crop, `crop` [x, y, w, h]: copy it onto the still clip scene; `t` = `vodT` − the match's Start). `outside` counts shapes the crop
     cuts off: tell the user. Each `at` is a placeholder (0.8 s apart, in order); retime
     them to the words (step 7), keeping the order.
   - A map drawing gives `arrows` (`{ from, to }`, or `{ path }` for a route; merge into the spec's `arrows`, keeping the names) and
     a map `scene` entry (`arrows` with `draw` windows, `rings`, `cones` and `shapes` with `draw`), in order;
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
   map and zone as in the app (hyphens for spaces), e.g. `002_Monaco_Hotel_Attack`; a
   station with no name of its own takes its zone's (008: Station 1 → `Sector-4`).
   The spec is `<same name>.json`; copy 008's and change it.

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
   from `iconLabels`. A map scene's `iconsOnTop: true` draws the icons over its arrows and
   drawings (011: the user wanted the station above the platform's route). Spawn points get no label (the user removed "Spawn 5"/"Spawn 19"
   from 002): only label an icon whose meaning isn't obvious, e.g. a drill ("Take high
   ground").
   If the user sends a screenshot of the framing they want, match its zone outlines
   to the boxes above to get the view.

5. **Draft spec + draft script (always; no render).**
   ```bash
   node tools/shorts/script-skeleton.mjs shorts/NNN_...              # → script.md
   ```
   Don't render the draft: the user reviews it in the Shorts tab (it picks the folder up by
   its spec's `idea` within a few seconds). Check the spec's numbers instead: views inside
   the map, no zone label under an arrow or the caption band (y 1380–1464; move it with
   `labels.<view>`, the overview's too), drawings inside the 4:5 crop (`outside`).
   Then fill every `**Say:**` in script.md with a draft line (the items' `say` lines where the
   user wrote them) (match the line start,
   `/^\*\*Say:\*\*$/m`: the file's header mentions `**Say:**` too). Write in the user's
   voice from earlier scripts (006–008): plain words, "a low-rank player like me", the
   player's name as the subject ("Perzzon goos the jump pad so enemies can't use it,
   then goes to the ledge."), ~2.5 words/s of the scene, `(silent)` for enemy-appears
   clips, the outro pattern from the format above. Put the item's note in italics above
   each line. Show the user the draft, the table of lines, and anything you're unsure of
   (a guessed jump pad, a direction, story order, bullets or not).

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
   "cash app"/"cash out"/"kesha"→cashout, "glamour"→Glamor, "respond"→respawn,
   "lowering"→low-rank, "goose"→goos, "going"→gooing (the goo grenade), "Appo"→Appoh,
   "Perzan"→Perzzon, digits→words ("2nd"→second, "2 ideas"→two) but keep zone numbers
   as on the map ("Sector 4"), joined names like "Cybercafe") and capitals, keeping
   each `t`. Add the comma that splits a place name cleanly ("Fangwai City," /
   "Transfer Station."). Creators' names are written as they style them: commit,
   carnifex, impieux lower-case; Appoh, Perzzon, MatoTM. Check where it split lines between
   scenes: move a `vo` boundary into the pause if a scene ends on the start of the
   next line ("Let's look at the"). Captions follow what was said, not the script.

   **Check each range start against the real voice onset.** voice-cuts can start a
   range in silence before the voice (the first caption then lights up early: 006 by
   2.2 s, 008 by 0.5–0.9 s) or after it (008 scene 6 would have cut "Appoh"). Find
   onsets in the cleaned file and set each scene's first `vo` start to its onset, and
   its first word's `t` to at least that:
   ```bash
   ffmpeg -i shorts/NNN_.../voiceover_post.wav -af silencedetect=n=-32dB:d=0.2 -f null - 2>&1 | grep -o "silence_end: [0-9.]*"
   ```
   (-40 dB catches breaths and room noise as voice.) Even at -32 dB a breath before a line
  shows as voice (009: five scenes started on one, captions 0.4–0.5 s early and lines off-centre),
  and a short last word after a pause can look like a breath (009 lost "chaos."): check each
  range's first and last word against its voiced stretch, and nothing voiced left outside a range. When a start moves, recompute that
   scene's `voDelay` so the line stays centred. Then:
   - **Default since 006: every scene keeps its planned length with its line centred**
     (the user asked for it on 006 and 007; 008 too). Give each voiced scene `"full":
     true` (maps too: a `full` map keeps its `dur`) and `"voDelay": (length − voice) /
     2`. A line longer than its scene still lengthens it; lengthen a map's `dur` or a
     still's `post` to fit rather than rushing. The user then trims clips by giving
     times in the render ("cut scene 6 after 25.5 s", "start at 29 s to 34 s"): convert
     with `Short time − scene start` into `t`/`post` or `cut`.
   - Top-player clips keep their full length (006: "cut way too early... keep the
     original clip"), with the line centred and the clip playing on after it.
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
   - To keep every scene's length with its line centred (the default above): `full` +
     `voDelay` = (length − voice) / 2.
   - To stop a clip and point at something, give it `"freeze": [{ "at", "dur",
     "arrow": { "from", "to" } }]` (`at` s into the clip, arrow in output px, drawn in
     yellow); to drop dead time (003: commit standing still), `"cut": [[a, b]]`. Both
     use clip seconds as in the render before the edit, so user times convert as
     `Short time − scene start`. The voice plays on through them.
   - Time each arrow's `draw` to the word naming its route:
     `word t − the scene's vo start` (from words.json), plus its `voDelay`. The same for
     a drawing's still `at`s and map rings' `draw`, keeping the user's order, for pop-up
     `show` times ("wiped", "scoreboard") and for `bullets` items (each on its number
     word: "One", "Two", "Three"; 006's were re-timed to 1:32.7 / 1:34.4 / 1:36.5 when
     they lagged). A still that needs more time for its drawings gets a longer `post`
     (008: 5 → 6.5 s for two rings).
   - With a voiceover, `dur`/`post` are ignored (except on `full` clips): the voice
     sets them.

   **A render asked for before there's a voiceover** (010, 2026-12-18): don't render. Check
   whether the script is there (the idea's items' `say` lines, or a filled script.md). If so,
   give script feedback (step 6) **in the app** (011, the user's ask): build the spec and
   script.md, put the user's own lines in each `**Say:**` (grammar fixes only), and each
   suggested change with its reason as a `_Suggestion: …_` line above it (the Script panel
   shows `_…_` lines as notes; `*…*` lines don't show). A short summary in chat is fine, but
   not a chat-only table. The user settles the lines in the Shorts tab; if there's no script,
   say what's missing. Then the user records, and the render follows step 7.

8. **Final render** once the user says it's ready (a "Ready to render" note, `render: true`,
   or they ask), then hand the `.mp4` to the `short-reviewer` agent and fix what it
   finds. Check frames (`ffmpeg -ss <t> -i <mp4> -frames:v 1 f.png`) of the overview, the
   zoom's end, each pop-up, each drawing, each arrow and a clip's insets. Mark the render
   note addressed with what the reviewer found and fixed. Update script.md's scene times to the rendered cut (its heading lines
   `## N. Type · start–end (len s, ~words)`, and the total). After any later change
   (layout, voice, music), render and run the reviewer again before calling it done.
   Overall loudness lands around -18 LUFS on these Shorts (006 -17.8, 007 -18.2, 008
   -18.3) because of silent clips and centred-line gaps; that's expected, not a fault.

9. Thumbnail: `short-thumbnail` skill. Upload rows and scheduling: `short-upload` skill
   (Tuesday/Wednesday/Thursday slots; each creator's handle per platform).

Remind the user to get every creator's OK before publishing their footage.

## Reviewing in the app (from 2026-12-16)

The Shorts tab (app/public/short-player.js, app.js "Shorts tab") plays the Short drawn
live from its spec with the renderer's own timing and drawing (app/public/short-timeline.js,
shared with make-short.mjs; map frames from a hidden read-only copy of the app,
`/?shortframes`, running mapframes.js). Before a spec exists it plays a rough cut of the
idea's items in order. Close to the render, not identical (browser fonts, no loudness
normalisation, videos can lag a frame), so the final render still gets the reviewer.

**The user's notes** are in `app/data/short-notes.json` (`notes[]`, studio-style): `idea`
(the idea's id), `no`, `t` / `t2` (s in the Short when written; `t2`: an In → Out interval),
`scene` (0-based index, so scene `scene + 1` in script.md) and `st` (s into it, the anchor
that survives retiming), `items` (ids of the idea's items on screen), `shapes` (boxes,
circles, arrows, polygons in **fractions of the 1080×1920 frame**: × 1080, × 1920 for output
px; their letters A, B… are what the text's "A: …" lines mean), `text`, `status`, `thread`,
`spec` (the folder it was written on). `scene: null` is a note on the whole Short;
`render: true` is "Ready to render". When the user asks you to go through their notes (or
names the Short), take its `open` notes, make the changes in the spec / script.md, then
for each set `status: "addressed"` and append `{ "by": "claude", "text": <what you changed,
one or two sentences>, "at": <ISO time> }` to `thread`. Never set `resolved`: the user
does, after checking it in the preview. A note you can't do, or a question back: reply in
`thread` and leave it `open`. Write the file with a small node script (read, change,
write); the app merges it in within a few seconds.

**Items the user edited** after the spec was last written (`edited` later than the spec
file's mtime: the app marks them "Edited since the spec") are changes to carry into their
scenes (new trim → `t`/`post`, new drawing → idea-marks again, new crop). Do them along with
the notes; writing the spec clears the mark.

## Files

- `tools/shorts/make-short.mjs`: the renderer (map frames in the read-only app,
  `/?shortframes` served by app/server.js in-process, via map-my-vod's `cdp.mjs`/`setup.js`;
  scenes encoded one by one and concatenated, captions and the voice/music mix in a final
  pass). Spec format in its header. Each render serves the map on a free port, so two
  Shorts can render at once (`SHORT_PORT=<n>` forces one).
- `app/public/short-timeline.js`: the timeline (voice cuts, scene lengths, captions, music
  level) and drawing (stills, arrows, captions, bullets, idea drawings → spec entries),
  shared by the renderer and the app's preview. Change timing or look there, once.
- `tools/shorts/mapframes.js`: in-page map drawing (zones, POIs, arrows, rings, labels).
- `tools/shorts/idea-marks.mjs`: a Short idea's drawings (Shorts tab) as spec entries.
- `tools/shorts/voice-cuts.mjs`, `transcribe.swift`, `script-skeleton.mjs`.
