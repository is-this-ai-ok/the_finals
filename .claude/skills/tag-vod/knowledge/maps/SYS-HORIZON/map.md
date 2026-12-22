# SYS-HORIZON

`stations.jpg`: the map north-up with spawns `sp1`–`sp29`, zones and stations `S1`–`S7` (redrawn
2026-12-09 after round 1's review; on the new, turned grid). Redrawn 2026-12-10 with S1–S9.
**Redrawn 2026-12-22 with S1–S19 and sp1–sp33** (S10–S17 added 2026-12-15 to 12-18; **S18** in Work Space
between S7 and S12 and **S19** on the Campus courtyard's west side, both added by the user in
Defend reviews).
Variants seen (tagged matches): Standard Issue (15). [data]
**Lighting changes by match**: Perzzon's matches and commit's R1 / R2 were in daylight (pink-beige
roofs, blue sky); commit's Final (10:22–10:33) was night / neon (purple-blue exteriors, an
"ENGIMO OPEN" LED ring, red ENGIMO billboards with 提供). The Library's teal corridors look the same
in both; outdoor colours don't carry over. [mine: commit frames; the matches' stations are linked]
digcron's R1 (2:53–3:00) and Final (3:20–3:25) were in a deep blue light: blue-grid cubes, blue
walls, the chrome sphere dark [you: photos `2953549055_025723`, `_032256` (positions); the
lighting mine].

VOD short names used here: **Perzzon** = `2026-11-25_twitch_2940202040`; **commit** (lycommit) =
`2026-12-01_yt_bZsmUqUAiNw`; **digcron** = `2026-12-09_twitch_2953549055` (HUD name Digcron.TTV).

**Round 1 reviewed (2026-12-09)**: Perzzon R1 (Start 7:00:14), R2 (7:10:50), Final (7:21:04), 9
Defends. The map had no icons: all 9 predictions were "none"; the user added S1–S7 and linked
all 9. Everything not tagged `[you: …]` is still Claude's reading.

**Round 2 reviewed (2026-12-09)**: commit R1 (Start 9:59:14), R2 (10:11:14), Final (10:22:32), 10
Defends, 7 right; the user added S8 (Campus NW) and S9 (Library west block) and linked all 10.

**Round 3 reviewed (2026-12-15)**: digcron R1 2:57:23 and Final 3:23:00 (plus 3:24:55, the same
cashout, no prediction), old "none"s from 2026-12-10. Both "none"s right: the user added **S10**
(W of the chrome-sphere plaza) and **S11** (inside a Campus building), but the spots were 30 and
140 m off.

**Attack round r3 reviewed (2026-12-18)**: carnifexGG R1 (Start 3:12:00), Perzzon R1 (2:32:06),
impieux R2 (0:54:36), digcron R2 (3:05:07). Stations 10 of 11 right (the miss at the new S15), 2 of 2
"not an attack" right; spawns 3 of 6 (two misses at the new sp33). See `## Spawns` and `## Attacks`.
VOD short names added: **carnifexGG** = `2026-12-04_twitch_2948777350`, **impieux** =
`2026-12-03_twitch_2948184012`.

**Batch 3 reviewed (2026-12-18)**: balise Final 1:17:05 and perzzon12 Final 2:42:24, both predicted
`none` (independent checks), both right: the user added **S17** (Art Gallery) and **S16** (Campus
courtyard north); ✕ 8 / 3 m (at 15.3). VOD short names added: **balise** =
`2026-12-12_twitch_2956818736`, **perzzon12** = `2026-12-14_twitch_2958437039` (Perzzon's later VOD).

The map is 3504 × 5466 grid units.

**Turned 180° on 2026-12-09** (the app's rotation 90 → 270): the map was upside down, north at the
bottom, as the in-game compass showed [you: 2026-12-09]. The icons stayed on the same spots of the
art; every grid coordinate changed to **(3504 − x, 5466 − y)**. The user's notes and the predicted
spots in map-data.json were converted. Coordinates in anything written before (the 2026-12-09
prediction files `vod_review/station-predictions/h1_*.json` / `.notes.md`, and the `why` of those
predictions) are on the old grid: convert them before use. The in-game compass now matches the app's
north. **Every round-1 R1/R2 compass reading was right; only the map under it was upside down**
(the R1 predictor's "Museum's SW part" and "Campus's east side by the sea" were where S1 and S3
are) [data: round 1].

**Layout (north up)**: Campus in the north (y ~3580–4610) with the sea beyond the north edge; the
Museum (west) and Art Gallery (middle) side by side in the centre, Work Space on the east side; the
Library's two teal-roofed blocks in the south (y ~1160–1950) on the south edge: **the west block
(x ~667–1380) holds S9, the east block (x ~1380–2320) S2 and S5**; S9 is ~60 m W of S2. Dark
void strips with a purple grid run between the blocks. [you: positions in round 1; the layout from
`stations.jpg`]

## Scale

**`station.py scale` gives 15.3 grid units per HUD metre** after round 2 (answers, n = 6 of 14,
middle half 13.6–18.9); round 1 alone gave 18.9 (n = 4); no distanceRefs [data, 2026-12-09].
Round 2's readings from the user's positions: 65 m → 1041 units to S7 (16.0) [you: commit
10:05:13]; 66 m → 945 to S9 (14.3) [you: 10:25:09]; ~61 m (blurred) → 980 to S8 (16.1) [you:
10:01:23]; a free-camera 17 m → 154 to S9 (camera height) [you: 10:24:41] [the readings mine,
photos]. Round 2's predictor found 16–16.4 fitted and 18.9 put C off the map's edge: it was right.
Round 1's figures: From the user's positions against the clue photos'
markers: 9 m → 138 units at S2 (15.1), 21 m → 302 at S4 (14.4), 12 m → 184 at S5 (15.3),
9 m → 180 at S1 (20.0), 29 m → 435 at S6 (15.0), 39 m → 770 at S7 (19.7) [you: Perzzon 7:04:01,
7:11:14, 7:14:35, 7:17:29, 7:22:00, 7:25:17 (positions); photos; the readings mine]. **Use ~15.5
for long projections (14–16 fits nearly every reading over 50 m); 19–20 only came from short
ones**; the map is ~220–230 m wide. Round 3's two readings are short and from above / with
stairs: 7 m → 136 units to S10 (19.4), 21 m → 208 to S11 (9.9) [you: digcron 2:57:23, 3:22:56
(positions); the readings mine]: don't measure on them. Attack round r3's long readings from the user's spawns fit 15.3 within ~10 %: sp27 → S2 91–93 m (103 m at 15.3), sp1 → S2 124 m (124), sp13 → S14 92–93 m (97), sp33 → S2 96–103 m (96); the short one, (777, 1736) → S15 11 m for 130 units (11.8), is from below a stairwell [you: spawns and the 1:01:41 position; the readings mine]. **Never 11–12**: round 1's
predictors assumed that (other maps' middle) and every long projection came out ~40 % short.
Batch 3 (2026-12-18): from the user's (2290, 3574) at perzzon12 2:42:02, C 68 m → 991 units to S16
(14.6) and B 143 m → 2223 units to S10 (15.5; B unlinked, the fit mine); the short 7 m → 144
units to S17 from (1967, 2597) (20.6) is a close box [you: positions; photos `2958437039_024202`,
`2956818736_011740`; the readings mine]. **`station.py scale` now says 11.4 (n = 11 of 22)**, pulled
down by short readings: the long ones still fit 15.3 within ~5 %. **Use 15.3**; at 11.4 the main
session's metres came out ~35 % long (S16 "87 m" from the 2:42:02 spot; the HUD read 68).

## Zones and how to recognise them

Zones are the app's (the user's) zone polygons, on the new grid.

| Zone | Where (grid, from the zone polygon) | What it looks like |
|---|---|---|
| **Library** | x ~667–2323, y ~1159–1952 (label ~1935, 1544); two teal-roofed blocks: the west one (x ~667–1380) holds S9, the east one (x ~1380–2320) S2 and S5 | **Green / teal interiors with bookshelves, long reading tables and chairs, stairs with black railings, tall windows** [you: Perzzon 7:14:35 "player is inside library"; photo `2940202040_071435`; the description mine]. A dark teal corridor with a long wall of glowing grid glass on its south side = the map's south edge ("grid on the left side indicate edge of map", facing W) [you: Perzzon 7:04:01; photo]. Outside, seen from the Museum facing S: white-lilac buildings with columns and tall windows across a dark void strip [you: Perzzon 7:01:10 "looking out from museum and see library"; photo `2940202040_070110`]. Round 1's predictors took these green shelved rooms for Campus twice: they are the Library. **Four stations: S9 and S15 (west block, 27 m apart), S2 and S5 (east block, ~24 m apart).** S2's box also counts at the east block's east end (~2330, 1300), a pink-lit room with big grid windows and stairs going up [you: Perzzon 2:39:38, "a slight variation of S2"]. S15 is on the west block's north side, in a blue-lit open stairwell, not a teal room [you: impieux 1:01:41; photo `2948184012_010141`]. **Both blocks sit on the south edge and both have the dark teal south corridor with the edge-grid glass on the left when facing W**: the view in S2's photo (`2940202040_070401`) is also the view 5–15 m from S9 (commit 10:17:42–44, 10:24:12–17, linked S9). The corridor doesn't tell the blocks apart; the approach and a placed frame do: S9 was reached heading S from the Museum's south side (commit 10:23:47–52, then B 66 m SSE from (541, 2094) at 10:25:09), S2 from the strip south of the Art Gallery / Work Space heading S then W (Perzzon 7:03:53). [you: commit 10:18:05, 10:24:41, 10:25:09 (positions in the west block / due N of it); photos `bZsmUqUAiNw_101805`, `_102441`, `_102509`; the route reading mine] |
| **Work Space** | x ~2704–3349, y ~1882–3211 (label ~2981, 2533) | **Orange / warm-wood multi-storey offices**: wood beams and floors, a blue-grid glass skylight roof, desks and chairs, a palm-like plant by a window [you: Perzzon 7:25:17, 7:25:23 ("marker is inside work space zone"); photos `2940202040_072517`, `_072523`; the description mine]. Outside, from the SW: purple-blue facades with orange panels and blue balconies [mine, photo `2940202040_072512`]. **The orange / red-lit building with vaults, wooden slat walls, wide wooden stairs and a glass dome is Work Space: its glass ceiling is at (2994, 2542)** [you: 2026-12-09 answer; seen R1 7:00:17, 7:03:27–52, R2 7:13:28–40, 7:14:20–27]. Three stations: S7 (NE corner), **S18 (3158, 2542), the middle, ~11 m E of the glass ceiling** [you: perzzon 2:19:17, 6:49:11 and 3 more linked] and **S12 (3195, 2092), the south end** (Defends carnifexGG 4:43:42, 5:02:19; Attack 3:15:50) [you: linked]. Inside the building S7 and S12 are ~68 m apart N–S: a box S of you from under the glass ceiling / the wide wooden stairs is S12 [you: carnifexGG 3:15:50 linked S12; the reading mine]; a box level with the glass ceiling, just E of it, is S18 [you: 5 Defends linked S18; the reading mine]. Under commit's lighting the inside reads **orange-red rooms with plain salmon walls, glass double doors, a palm plant in a planter, an orange room with stacked cardboard boxes and a pillar**, entered from the NE through a high opening or a window in a purple wall [you: commit 10:12:10, 10:27:07 linked S7; the description mine]. From the Art Gallery's east side (2261, 3105), facing E across the void strip: Work Space's pink facade with orange-lit floors, S7's marker 65 m ahead [you: commit 10:05:13; photo `bZsmUqUAiNw_100513`]. **Red-lit rooms aren't only Work Space**: in commit's Final a red-lit room with a broken south wall, heading S to S9, was north of the Library's west block (10:23:47–52) [mine: frames; S9 linked]. |
| **Art Gallery** | x ~1431–2313, y ~2356–3388 (label ~1870, 2863) | **One station: S17 (1972, 2453), the south part** [you: balise 1:17:05 linked]. **Red-lit halls with white light-panel ceilings, glass railings and red stairs**: "facing south (177°)" at (1967, 2597), the box 7 m dead ahead at its terminal, a glass railing on the left [you: balise 1:17:40; photo `2956818736_011740`; the look mine]. Entered from the SE: the jump pad at the south end of the void strip between the Art Gallery and Work Space launches you NW, through the glass, onto a long wide red staircase with huge THE FINALS lettering on the right wall [mine, balise 1:16:59–1:17:05]. **Red-lit vs Work Space's orange**: Work Space has wood beams, slat walls and wooden stairs; the Art Gallery's red halls have white panel ceilings and glass railings, no wood [mine]. **sp13 (2238, 3006) is inside it**: the drop-in is a **red-lit hall with tall windows on the right and escalators / stairs on the left** (carnifexGG overtime 3:21:28, A = S14 92 m ahead, heading N) [you: sp13 linked; the app's sp13 photo; the look mine]. **Not the gold skeleton hall**: that is the Museum [you: Perzzon 7:11:14, 7:17:29]. **It has a station** that no tagged VOD had used yet [you: 2026-12-09 answer]: S17 is probably that one [mine]; the zone may hold more (it is ~75 × 90 m). |
| **Museum** | x ~230–1412, y ~2349–3330 (label ~742, 2868) | **Gold / mustard-lit exhibition halls** with track spotlights and perforated ceiling panels; **a big whale skeleton (bones, ribcage), "distinct indicator of museum south west corner"** (S1) [you: Perzzon 7:17:29; photo `2940202040_071729`]. A long gold corridor on the west side with windows onto the purple void on the left when facing N; S4 at its north end ("other side of museum") [you: Perzzon 7:11:14; photo `2940202040_071114`]. Outside: pale lavender / purple walls (the team broke in through one at 7:01:03) [you: Perzzon 7:01:01 "looking at museum"; photo `2940202040_070101`]. **The whale skeleton is the only skeleton on the map** [you: 2026-12-09 answer]. Also seen inside: big "WELCO(ME)" letters, an upper gallery with glass railings [mine, round 1 frames]. NE corner: a yellow-lit office behind a dark-glass facade with a yellow grid, next to a bridge to the Art Gallery (S6) [you: Perzzon 7:22:00; photo `2940202040_072200`]. **Three stations: S1 (SW), S4 (W, 28 m N of S1), S6 (NE).** |
| **Campus** | x ~373–2289, y ~3578–4611 (label ~1903, 3730) | Pink-beige roofs with stepped blocks, gravel, parapets; **the sea over the north parapet** (facing NE it's on the left) [you: Perzzon 7:06:36 (position, facing NE); photo `2940202040_070636`; the description mine]. A sunken courtyard with a jump pad and trees in its middle, a chrome-sphere plaza at its NW (see landmarks) [mine]. **S8 in its NW part** (1145, 4332), east of the chrome-sphere plaza: a salmon / orange block with a blue-lit stairwell opening, C's marker inside it when facing N with the sphere on the left [you: commit 10:16:29 (position facing N); photo `bZsmUqUAiNw_101629`; the description mine]. Station S3 is just outside its polygon to the E. **Inside a Campus building: a pale white / light-blue hall with white light-strip ceilings, wide white stairs going up, glass grid windows on one side**: "inside the campus building" at (706, 3655) facing 299°, S11's marker 21 m ahead up the stairs [you: digcron 3:22:56; photo `2953549055_032256`; the description mine]. A predictor took this hall for the Art Gallery by look (Mistakes): **white / light-blue halls are Campus**. **S10 just W of its polygon**, on a roof of blue-grid cubes W of the chrome-sphere plaza [you: digcron 2:57:23]. Campus stations: S8, S11, **S13 (1990, 3732, the S edge, a night-blue gravel roof by a parapet)** [you: carnifexGG 4:54:56 linked; photo `2948777350_045508`], **S14 (2128, 4482, the NE block, 22 m W of S3)** [you: carnifexGG 3:20:06, 3:21:28 linked], **S16 (1663, 4341), the block on the sunken courtyard's north side** [you: perzzon12 2:42:24 linked] (S10 and S3 just outside, W and E). **The courtyard at night (perzzon12's Final, blue light)**: a blue-lit glass-walled space, blue-lit trees, a jump pad on a raised block with a tree on each side, the arena's light ring overhead [mine, 2:42:04–2:42:26; the icon fits]. |

## Landmarks (coordinates)

| Landmark | x, y | Source |
|---|---|---|
| Museum, SW corner, the whale skeleton hall, upper level; facing W: S1's marker 9 m ahead-right and below (308°, 180 units) | 572, 2422 | [you: Perzzon 7:17:29; photo `2940202040_071729`] |
| Museum's west gold corridor, facing N with the void through the windows on the left: S4's marker 21 m dead ahead (9°, 302 units) | 357, 2770 | [you: Perzzon 7:11:14; photo `2940202040_071114`] |
| Inside the Museum's SW window, facing S: the Library's white columned buildings across the void strip; S1 behind-right | 599, 2367 | [you: Perzzon 7:01:10; photo `2940202040_070110`] |
| Outside the Museum's south wall, facing N at its lavender wall: S1 ~23 m ahead-left (338°, 442 units) | 596, 2122 | [you: Perzzon 7:01:01; photo `2940202040_070101`] |
| Library east block, south corridor by the edge-grid glass, facing W: S2's marker 9 m ahead (279°, 138 units) | 2109, 1266 | [you: Perzzon 7:04:01; photo `2940202040_070401`] |
| Library east block, green hall by the stairs, facing SE: S5's marker 12 m on the right (204°, 184 units) | 1707, 1768 | [you: Perzzon 7:14:35; photo `2940202040_071435`] |
| The strip south of the Art Gallery / Work Space (pink-salmon facades, pink-blossom trees, an elevated purple walkway, a curving dark void path), facing S: S2 ~57 m ahead in the Library's east block (205°, 1070 units) | 2423, 2258 | [you: Perzzon 7:03:53 ("marker inside library east building"); photo `2940202040_070353`; the description mine] |
| Campus north roofs (pink-beige, sea on the left), facing NE: S3 ~19 m ahead on a walking platform (62°, 352 units) | 2139, 4228 | [you: Perzzon 7:06:36; photo `2940202040_070636`] |
| High in the strip between Campus and the Museum, facing S: S6 29 m ahead, by the bridge between buildings (191°, 435 units) | 1179, 3564 | [you: Perzzon 7:22:00; photo `2940202040_072200`] |
| Route into Work Space from the SW, facing NE: (2387, 2173) outside; (2800, 2554) S7 39 m ahead (41°); (3254, 3081) the window at the building's NE end, S7 6 m | see x, y | [you: Perzzon 7:25:12, 7:25:17, 7:25:23; photos] |
| Chrome sphere on a round planter ring, raked purple gravel (blue orb on the map image, Campus NW, by sp24); open sea beyond it when facing ~330; a vault beside it in the Final | ~610, 4330 | [mine, Final predictor 7:21:44–56 (old grid 2885, 1151, converted)]; fits the user's 10:16:29 spot (sphere on the left, ~32 m at ~307°, facing N) [you: commit 10:16:29 position; photo] |
| Roof of blue-grid cubes W of the chrome-sphere plaza, facing E (97°): the chrome sphere ~19 m ahead (vault 4's marker 91 m beyond it); S10's marker 7 m below, behind-left (bottom band; 136 units at ~328°) | 320, 4335 | [you: digcron 2:57:23; photo `2953549055_025723`; bearings data]. Also confirms the sphere's spot (~610, 4330) from the E side [you: the position; the sphere's distance mine] |
| Inside a Campus building, a white / light-blue hall with wide white stairs, facing 299°: S11's marker 21 m ahead, up the stairs (208 units at ~294°) | 706, 3655 | [you: digcron 3:22:56 ("inside the campus building"); photo `2953549055_032256`; bearings data] |
| Campus NW, facing N with the chrome sphere on the left (NW): S8's marker ~30–39 m ahead (blurred) in a salmon block's blue-lit stairwell opening | 1000, 4031 | [you: commit 10:16:29; photo `bZsmUqUAiNw_101629`] |
| Campus roofs by the courtyard's roof opening, facing NW (ENGIMO OPEN ring and a red 提供 billboard ahead): S8's marker ~61 m ahead-left | 1970, 3802 | [you: commit 10:01:23; photo `bZsmUqUAiNw_100123`; the reading mine] |
| Art Gallery's east side, at a window facing E across the void strip at Work Space's pink facade: S7's marker 65 m ahead | 2261, 3105 | [you: commit 10:05:13; photo `bZsmUqUAiNw_100513`] |
| High above the Library west block's teal interior, facing NE | 921, 1470 | [you: commit 10:18:05; photo `bZsmUqUAiNw_101805`] |
| Library west block, free camera after a death, facing S: light-blue pigeonhole shelves, S9's marker 17 m below-right | 1037, 1457 | [you: commit 10:24:41; photo `bZsmUqUAiNw_102441`] |
| Purple street south of the Museum (night), facing S at a purple building with trees: S9's marker 66 m ahead | 541, 2094 | [you: commit 10:25:09; photo `bZsmUqUAiNw_102509`] |
| sp23, the Museum's north edge: the Final predictor's assumed spawn (not linked); the S6 spot from it came out 25 m off | 701, 3351 | [data: the app's icon; mine] |
| Work Space's glass ceiling (dome), over the orange wood building with wide wooden stairs | 2994, 2542 | [you: 2026-12-09 answer] |
| Library west block, N side: a blue-lit open walkway with a railing on the right and a blue wall with white tiles on the left, facing S (181°): S15's marker 11 m dead ahead at the walkway's end (130 units at ~181°; a grey cloud-like mass at the box, sculpture or smoke) | 777, 1736 | [you: impieux 1:01:41; photo `2948184012_010141`; the description mine] |
| Campus S roofs, facing 335°: pink-purple roofs, a dark void strip running N below on the right, sea and floating cubes on the horizon; S14's A marker ahead on the far roofs (S14 is 67 m at 343° at 15.3) | 2432, 3502 | [you: carnifexGG 3:20:28; photo `2948777350_032028`; the bearing data] |
| Work Space S end, orange wood atrium with glass cubes, facing NW (314°): S12's C marker in the bottom band (behind; S12 is 13 m at 187°) | 3218, 2288 | [you: carnifexGG 4:43:52; photo `2948777350_044352`; the reading mine] |
| Campus S edge, a night-blue gravel roof with a parapet, facing 345°: S13's D marker ahead-left, 20 m (S13 is 12 m at 290°: height or a misread) | 2169, 3667 | [you: carnifexGG 4:55:08; photo `2948777350_045508`; the reading mine] |
| Art Gallery S part, a red-lit hall with a white light-panel ceiling and a glass railing on the left, facing S (177°): S17's box 7 m dead ahead at its terminal (144 units at ~178°) | 1967, 2597 | [you: balise 1:17:40; photo `2956818736_011740`; the reading mine] |
| High above the void strip S of Campus's east end, 2 s after a void-floor jump pad, facing NW (325°; the HUD compass in the photo reads ~345°): S16's C 68 m ahead-left down on a glass-walled block (991 units at 321°), B 143 m further left (S10 at 293°, 2223 units, if B = S10); a huge live stat board ("BOUNCYR… ELIMINATION STREAKS") on the left | 2290, 3574 | [you: perzzon12 2:42:02; photo `2958437039_024202`; the readings and the compass mine] |
| Campus sunken courtyard: the jump pad on a raised block in its middle, a tree E and W of it (the dark ring on the map image). Placed from it, 2:42:26's C 11 m N landed 3 m from S16 | ~1665, 4050 | [mine: the map image; the fit with the user's S16 is the only check] |

No vault icons on this map yet.

## Cashout Stations

`Defends` = linked Defends in all VODs [data: evidence 2026-12-18].

| Station | x, y | Zone | Defends | What's known |
|---|---|---|---|---|
| S1 | 430, 2532 | Museum (SW corner) | 11 | **In the whale skeleton hall, the Museum's SW corner**, at floor level; from the upper level the marker shows 4–9 m below [you: Perzzon 7:17:29 (whale bone), 7:01:01, 7:01:10; photos]. Reached from the south: across the plaza and void strip from the Library, in through the lavender south wall [you: 7:01:01 position; the route mine]. **S1 vs S4**: the same gold look, 28 m apart; S1 is at the skeleton in the SW corner, S4 at the north end of the west corridor. |
| S4 | 404, 3068 | Museum (W) | 2 | At the north end of the long gold west corridor (void through the windows on the left facing N), "other side of museum" from S1 [you: Perzzon 7:11:14; photo]. 7:12:44 (the steal back, same cashout) was here too [you: linked]. |
| S6 | 1093, 3138 | Museum (NE) | 1 | In a yellow-lit office behind a dark-glass facade with a yellow grid, "next to bridge between building" (the bridge to the Art Gallery, on the map at ~1210–1410, 3010–3140) [you: Perzzon 7:22:00; photo]. Approached from the north (high in the Campus–Museum strip, facing S) [you]. |
| S2 | 1973, 1287 | Library (east block, south side) | 2 | In a dark teal room / corridor with long tables and a wall of edge-grid glass on its south side (the map's edge) [you: Perzzon 7:04:01, 7:03:53; photos]. **S2 vs S5**: 24 m apart in the same block; S2 is in the dark teal south corridor by the edge glass, S5 in the pale-green hall with the stairs and shelves further NW. Commit 10:03:09: GiantSpark (spectated) 1 m from the box, the edge glass on the right facing ESE [you: linked]. **S2 vs S9**: the same corridor view in the other block, ~60 m W; see S9. **A slight variation of S2 at ~(2330, 1300)**, ~23 m E of the icon: the same south corridor's east end (edge glass on the RIGHT facing E, long tables), a pink-lit room with big grid windows and stairs going up; the user counts a box there as S2 [you: Perzzon 2:39:38 "estimated location is correct and consider that location as a slight variation of S2", 2:41:45 linked S2; the look mine, frames 2:41:55–2:42:00]. Placed from the linked S9 that cashout read 92 m almost due E (S2's icon is 60 m): a reading 20–30 m long toward the block's east end is still S2. **S2 vs S5 from the north**: from the S5 photo's railing (1707, 1768) facing SE, B read 35–36 m at ~160° (S2 is 36 m at 151°; S5 would be 12 m) [you: impieux 0:55:49, 0:57:10 linked S2; the readings mine]; the close-box frame facing E had the box on the right (S), long tables and a blue-lit south wall [mine, 0:56:43]. From the west strip (sp27) S2 is ~95 m due E; from sp1 124 m at 229° [you: carnifexGG 3:13:28, 3:14:08 linked S2]. |
| S5 | 1632, 1600 | Library (east block, middle) | 1 | In / by the pale-green hall with reading tables, tall bookshelves, stairs with black railings, tall windows high on the N wall [you: Perzzon 7:14:35; photo; the description mine]. |
| S3 | 2451, 4392 | — (just E of Campus's polygon) | 2 | "On top of walking platform" over the void strip east of Campus, below the pink-beige Campus roofs, with the sea to the north [you: Perzzon 7:06:36; photo]. Reached over the north roofs heading NE [you]. Again at Perzzon 2:36:39 (Attack, the same view as the S3 photo from (2139, 4228), D 24 m at ~66°; the box lay on black stepped cubes on the dark purple-grid void floor at the strip's north end) [you: linked S3; the look mine]. **S3 vs S14**: 22 m apart; S3 is out over the void strip E of Campus, S14 22 m W inside / on the Campus NE block. At night: walking E along a rooftop walkway, dark stepped blocks rising on the left, a red ENGIMO billboard on the right, the box on a raised platform ~20 m ahead at ~82° [you: commit 10:31:24 linked; the description mine]. |
| S7 | 3302, 3138 | Work Space (NE corner) | 4 | In the orange wood office building's NE end; "window indicate we are at the north east end of the building" [you: Perzzon 7:25:23; photos `_072512`, `_072517`, `_072523`]. Reached from the SW through the building, heading NE [you]. Also reached from the NE through a high opening (commit 10:12:10, heading SE, box in an orange room with stacked cardboard boxes) and by a Gateway into an orange wood office with a window onto the edge skyline (10:05:17) [you: linked]. |
| S8 | 1145, 4332 | Campus (NW) | 2 | **Added 2026-12-09 (round 2).** East of the chrome-sphere plaza, just N of sp20: a salmon / orange block with a blue-white stairwell inside; the box on a yellow pillar on a blue stairwell landing [you: commit 10:16:29 position; the stairwell mine (10:16:32–36)]. Reached heading N from the Museum's north side (10:16:17–27) or W over the Campus roofs (10:01:14–38) [you: 10:01:23 position; route mine]. Nearest other icons are far: S6 ~78 m S, S3 ~85 m E (at 15.3). |
| S9 | 1058, 1303 | Library (west block, south side) | 7 | **Added 2026-12-09 (round 2).** In the west block's dark teal south corridor: edge-grid glass on the left facing W, office desks with black chairs at the end, light-blue pigeonhole shelves near the box, a stairwell with black railings beside it [you: commit 10:18:05, 10:24:41 positions; photos; the description mine]. **S9 vs S2**: the same corridor view; S9 is the west block (approach from the Museum's south side heading S; from (541, 2094) the marker reads 66 m SSE (~147°), S2 would be ~107 m ESE (~119°)). Light-blue pigeonholes are a possible S9 tell (`[mine]`, see To check). **S9 vs S15**: 27 m apart in the same block; S9 is in the dark teal south corridor (edge glass, desks), S15 on the block's north side in a blue-lit open stairwell (multi-flight stairs, railings, a green-lit doorway). Approaching heading S from the red-lit 'Tickets' room north of the block, a box ~10 m away up a blue stairwell is S15 (see S15). |
| S10 | 247, 4450 | — (just W of Campus's polygon, the NW corner) | 2 | **Added 2026-12-15 (round 3)** [you: digcron 2:57:23 linked]. On a roof of blue-grid cubes W of the chrome-sphere plaza: from (320, 4335) facing E, the sphere ahead, the marker 7 m below behind-left [you: digcron 2:57:23; photo]. A teammate plugged in while we stood ~7 m above it; approach from vault 3 (a red-pink hall with pink cloud sculptures and quilted walls), a Gateway, then W along a dark tree-lined street [mine, digcron 2:56:58–2:57:23]. ~25 m W of the sphere, ~59 m W of S8, ~50 m NNW of S11 [data, at 15.3]. **S10 vs S8**: both by the sphere; S10 W of it on the cubes, S8 E of it in the salmon block's stairwell. |
| S11 | 517, 3741 | Campus (W, indoors) | 2 | **Added 2026-12-15 (round 3)** [you: digcron 3:23:00, 3:24:55 linked]. "Inside the campus building": a white / light-blue hall with white light strips and wide white stairs; from (706, 3655) facing 299° the marker 21 m ahead up the stairs [you: digcron 3:22:56; photo]. Reached by a Gateway (3:22:50, "E USE"); at the start the box 3 m away at a yellow terminal; through the glass on one side the void's blue grid; the stolen box later lay on a dark purple-grid void floor (3:24:50) [mine, digcron 3:22:50–3:24:50]. ~50 m SSE of S10, ~45 m N of S4 (Museum W), ~55 m NW of S6 [data, at 15.3]. |
| S12 | 3195, 2092 | Work Space (S end) | 2 | **Added by the user (Defend review, carnifexGG).** In the orange wood building's south end: an orange-lit atrium with glass cubes and wood beams, a conference room with a long table [you: carnifexGG 4:43:52 position; photo `2948777350_044352`; the look mine]. Reached from the north end through the building heading S: from the wide wooden stairs under the glass ceiling (2994, 2542) facing ~170, C 40 m dead ahead, then 26 m and 21 m SSE [you: carnifexGG 3:15:50 Attack linked S12; the readings mine]. **S12 vs S7**: ~68 m apart at the building's two ends; S7 NE, S12 S; a box south of the glass ceiling is S12. **S18 sits between them** (29 m N of S12, 40 m S of S7): see S18. The unlinked 3:16:05 Defend (the same box, predicted S7) is probably S12 [mine]. |
| S13 | 1990, 3732 | Campus (S edge) | 1 | **Added by the user (Defend review, carnifexGG 4:54:56).** By a night-blue gravel roof with a parapet and vent fans at Campus's south edge, a vault opened ~10 m away; later frames a pale white-cyan concrete interior with stairs [you: 4:55:08 position (2169, 3667) facing 345°; photo `2948777350_045508`; the look mine]. ~50 m S of S14, ~53 m SW of S3 [data, at 15.3]. |
| S14 | 2128, 4482 | Campus (NE block) | 0 | **Confirmed by two Attacks** (carnifexGG 3:20:06, 3:21:28, the pink team's A $18000) [you: linked S14]. From (2432, 3502) facing 335° over pink-purple roofs with a void strip running N below on the right, the A marker ahead on the far roofs (67 m at 343°) [you: 3:20:28; photo `2948777350_032028`]. From sp13 (Art Gallery E) heading N: A 92–75 m ahead through a red-lit hall with tall windows, then pink cloud sculptures [you: sp13 linked; the frames mine]. **S14 vs S3**: see S3. |
| S15 | 780, 1606 | — (Library west block, N side; at the zone polygon's edge) | 0 | **Added 2026-12-18 (Attack review)** [you: impieux 1:01:41 linked S15]. "Player at (777, 1736) facing S (181°)": a blue-lit open walkway / stairwell with a railing on the right, a blue wall with white tiles on the left, B 11 m dead ahead at its end [you: photo `2948184012_010141`]. Approach: S through a red-lit room with a 'Tickets' counter, out facing S at a building with trees and a central stair entrance (B 63 m at ~210°), a Gateway (green-grid transit room), then a blue stairwell, B 10 m up it [mine, 1:00:57–1:01:31]. The steal at 1:02:40 was in the same blue stairwell: multi-flight stairs, railings, a green-lit doorway, a grey cloud-like mass by the box [mine, frames 1:02:31–1:02:40]; the 1:02:40 Defend (still linked S9) predictor had written "not S9's dark teal south corridor". 27 m NW of S9 [data, at 15.3]. **S15 vs S9**: see S9. |
| S16 | 1663, 4341 | Campus (the courtyard's north side) | 1 | **Added 2026-12-18 (batch-3 Defend review)** [you: perzzon12 2:42:24 linked]. In the block on the sunken courtyard's north side, ~19 m N of the courtyard pad (~1665, 4050). From (2290, 3574), high after the void-floor jump pad S of Campus, C read 68 m at ~320° (65 m at 15.3) [you: 2:42:02 position; photo `2958437039_024202`; the reading mine]. Approach (mine, 2:41:50–2:42:26): vault 2's pink hall with a red apple sculpture, N over the void-floor pad, down into the blue-lit glass-walled courtyard (trees, the pad on a raised block); at 2:42:22 the yellow CASHOUT terminal 15 m ahead-left through glass facing ~45°; at 2:42:26 facing ~175° over the pad, C 11 m behind (N). **S16 vs S8**: 34 m apart; S8 is W, in the separate salmon block with the blue stairwell by the chrome sphere; S16 is on the courtyard. **vs S14** 32 m ENE (the NE block), **vs S13** 45 m SSE (the S-edge roof), **vs S3** 52 m E over the void [data, at 15.3]. |
| S17 | 1972, 2453 | Art Gallery (S part) | 1 | **Added 2026-12-18 (batch-3 Defend review), the zone's first icon** [you: balise 1:17:05 linked]. In a red-lit hall with a white light-panel ceiling and glass railings: from (1967, 2597) facing 177° the box 7 m dead ahead at its terminal [you: 1:17:40; photo `2956818736_011740`]. Reached by the jump pad at the S end of the void strip between the Art Gallery and Work Space (Work Space's '..._SPACE' lettering on the right, the pink bridge NNE), launched NW through the glass, then W up a long wide red staircase with THE FINALS lettering on the right wall, C 15 → 11 m ahead at ~280–286° [mine, balise 1:16:59–1:17:05]. Nearest icons: S5 60 m S (Library), S6 73 m WNW (Museum NE), S12 83 m ESE (Work Space) [data, at 15.3]; sp12 (2242, 2562) is 19 m E. |
| S18 | 3158, 2542 | Work Space (middle, ~11 m E of the glass ceiling) | 5 | **Added by the user (Defend reviews)** [you: perzzon 2:47:06 (2940202040), perzzon 2:19:17 and 2:21:24 (2958437039), perzzon 6:49:11 and 9:56:18 (2961081182) linked]. The user's spots: (3190, 2413) facing 303° at 2:47:16 (box 17 m ahead-left, 9 m on the grid); (2817, 2681) facing 143° at 2:19:37; (2921, 2542) facing 275° at 2:21:26 (the steal back, looking down through a glass-grid floor between orange beams); (3146, 2654) facing 168° at 6:49:18, box 0 m ("ATTACH"), 7 m N of the icon; (3206, 2414) facing 27° at 9:55:57 with A 10 m ahead-right, and **"station is pulled out from original position"** for 9:56:18 [you: the spots and the note; photos `2940202040_024716`, `2958437039_021937`, `_022126`, `2961081182_064918`, `_095557`; the marker readings mine]. Look [mine, from those photos and frames]: the orange / red-lit wood-beam rooms of Work Space under the purple-blue glass skylight, white ceiling panels, palm plants and pink trees in planters, a cylinder planter, a tall window on the W onto the purple-grid void floor; nearby orange lockers (an NFINITE sticker), glowing white pigeonhole shelves and a big white muscular statue (2:21:18); red corridors with a wood-slat ceiling and EXIT signs on the way in from the NE (9:55:30–42). Approaches [mine]: a void-floor jump pad from the W strip (2:47:03, the marker 66 → 10 m in 2 s); from the Library heading N/NE with a vault on the way (~37 s, 2:18:40–2:19:17); a Gateway from the pink roofs (6:49:16). **S18 vs S12 / S7**: one building, one look: S12 29 m S (the south end atrium), S7 40 m N (the NE corner, the window onto the edge skyline); S18 is level with the glass ceiling (2994, 2542), 11 m E [data, at 15.3]. The predictors put all 5 on S12 (4) or S7 (1): the look can't separate the three; only a placed spot or a close marker with its side can [data: evidence 2026-12-22]. Before S18 existed the S7/S12 split was "N or S of the glass ceiling": a box beside it is S18 [mine]. |
| S19 | 1434, 4037 | Campus (the sunken courtyard's west side) | 2 | **Added by the user (Defend review)** [you: hotcrossbuntv 2:36:56 and 2:38:38 (2956800960) linked, the same cashout]. The user's spots: (1517, 4036) facing 321° at 2:37:01, the C marker 13 m on the left (5 m on the grid, due W: it's up a floor); (1278, 4461) facing 132° at 2:38:34, C 19–23 m ahead (30 m SSE on the grid) [you: the spots; photos `2956800960_023701`, `_023834`; the marker readings mine]. Look [mine]: at night, the blue-lit glass-walled sunken courtyard (trees, the jump pad on a raised block, the arena's light ring overhead), the box high beyond the courtyard's W glass wall; from the NW, gravel roofs with vent fans and a big live stat board, looking down into the courtyard; a light-blue / white hall behind a glass door by the box (2:38:37). Approach [mine]: from vault 3 E across the courtyard rim (2:36:54–2:37:00); after a respawn on the gravel roofs NW of it, SE down into it (2:38:10–2:38:37). **S19 vs S16 / S8**: all three ring the courtyard's NW: S16 25 m NE (the block on its N side), S8 27 m NW (the salmon block by the chrome sphere); S19 is ~15 m W of the courtyard pad (~1665, 4050), ~17 m E of sp20 [data, at 15.3]. Both predictions said S8 with `none` "W of the courtyard (~1360, 4140)" as runner-up: the none spot was 8 m from S19 [data]. A box W of the courtyard pad, not N of it, is S19 [mine]. |

**With 24 Defends checked the icon list is still incomplete** (round 2 added S8 and S9, round 3 S10
and S11, later reviews S12–S15, batch 3 S16 and S17: **both of batch 3's answers were new icons**;
then S18 (Work Space middle, 5 Defends) and S19 (Campus courtyard W, 2)):
keep leaning to `none` when the spot is clear and no icon is within your placing error.

## Mistakes made here

All round 1 picks were "none" (no icons existed); the misses are the spots (✕ to the icon the user
then made) [data, 2026-12-09]:

- **The map was upside down**: R1/R2 used the right in-game compass on a map turned 180°, so
  every ✕ landed on the opposite side: 7:01:06 49 m (meant the Museum's SW, landed by S6 in the NE),
  7:06:41 108 m (meant Campus's east by the sea, landed at the west edge). The Final predictor
  noticed (the sea beyond the chrome sphere at compass ~330) and its spots were 25 / 60 m off.
  [you: 2026-12-09 rotation fix]
- **7:04:02, guessed Campus (✕ 155 m), was S2 (Library)**: green / teal shelved rooms read as
  Campus because a jump-pad courtyard found on the map image was taken as the anchor. The look
  (bookshelves, reading tables) was the Library, the runner-up zone. [you: Perzzon 7:04:01]
- **7:11:16 / 7:12:44 / 7:17:31, guessed the Art Gallery (✕ 97 / 97 / 92 m), was the Museum
  (S4, S4, S1)**: the gold skeleton hall was put in the Art Gallery from "Vault 6 95 m dead
  ahead (W)" at 7:17:30, which from the Museum would be off the map. That marker was the big
  **"VAULT" headline marker pinned at the screen centre with an arrow beside it** (the vault is
  off to the side), not a bearing. Plus the scale (11 assumed, ~19 real) and the flip.
  [you: Perzzon 7:11:14, 7:17:29; photo `2940202040_071729`]
- **7:17:31 "same hall as 7:11:16" was S1, not S4**: the Museum's gold hall holds two stations
  28 m apart. The same look isn't the same station: place yourself in the hall (the whale
  skeleton = SW corner = S1; the west corridor's north end = S4). [you: Perzzon 7:17:29]
- **7:25:31, guessed Campus E (✕ 60 m), was S7 (Work Space)**: placed from a 175 m reading at
  the match start, from an assumed spawn. The frames at the Defend (orange wood offices, a
  blue-grid skylight) were the Work Space look; 7:25:17 had the marker at 39 m. [you: Perzzon
  7:25:12–23]
- **7:14:42, ✕ 19 m off S5, 6 m from S2's spot**: right zone (Library by look), but the C was
  placed 17 m SW of a hall the frames didn't locate. The two Library stations are 24 m apart:
  only a placed close marker tells them apart. [you: Perzzon 7:14:35]

Round 2 (commit, 2026-12-09; ✕ distances at 15.3 u/m):

- **10:17:43, 10:24:17, 10:25:35, guessed S2 "likely" (✕ 60 / 61 / 61 m, runner-up S5), were S9
  (new, Library west block)**: the dark teal corridor with the edge-grid glass on the left facing
  W was matched to S2's photo, but the west block has the same corridor on the same south edge.
  The predictor noted "couldn't rule out a twin corridor there" and still wrote "likely"; the
  runner-up went to S5, S2's own block, not to the twin. 10:25:35 rested on 10:24:17's unlinked
  reading, so one error counted three times. The player's assumed spots (2172, 1333) / (2160,
  1280) were ~70–80 m E of the user's (921, 1470) / (1037, 1457). What told them apart was
  unused: in the Final the approach ran S from the Museum's south side (10:23:47–52, red-lit room,
  compass ~190), and the respawn frame at 10:25:09 (Museum south, B 66 m SSE) fits S9, not S2
  (~107 m ESE). [you: commit 10:18:05, 10:24:41, 10:25:09; photos]
- **Right but worked back from the icon**: 10:12:10 and 10:27:07 (S7) had no placed anchor; their
  `at` was S7's own spot (✕ 2 / 8 m), so the ✕ says nothing about the placing. Both were right
  because Work Space has one icon. [data]
- **"none" right twice at the new S8**: 10:16:37 ✕ 7 m (projected 74 m N of the Museum's edge,
  then ~43 m NNE; the player's own spot at 10:16:27 was ~25–35 m S of the user's 10:16:29 one, the errors cancelled), 10:00:01
  ✕ 22 m (two bearings ~15° apart, no close-marker frame). [you: commit 10:16:29, 10:01:23]

Round 3 (digcron, 2026-12-15; both "none" right, the spots off; at 15.3 u/m):

- **2:57:23 (R1), "none" right (new S10), ✕ 30 m.** The box was 7 m below us at the start (the
  user's photo: facing E, the sphere ahead, the marker behind-left), but `at` came from a T+9 s
  frame after the player had moved (36 m on the right, facing S), from a spot "N of the sphere"
  placed by eye: it landed 21 m S of the user's spot, SE of the cubes. Taking the player's spot at
  T (W of the sphere, which was ahead facing E) and the box 7 m away would have been ~9 m off.
  [you: digcron 2:57:23; photo]
- **3:23:00 (Final), "none" right (new S11), ✕ 140 m.** The white / light-blue hall was read as
  the Art Gallery "by look" (no user tell), the player placed by assuming the grey C marker was at
  S7 (unlinked), and a cross-check FAIL (25 %) only widened the error instead of dropping the
  anchor. The user: "inside the campus building", (706, 3655) facing 299°, the marker 21 m ahead.
  The general rules already forbid both anchors (a zone read from a `[mine]` look, the other
  cashout assumed at an icon). [you: digcron 3:22:56; photo]

Attack round r3 (2026-12-18; at 15.3 u/m):

- **impieux 1:01:41, predicted S9 "sure" (chain from the 1:02:40 Defend linked S9), was the new
  S15 (✕ 27 m; `at` was S9's icon, no player placed).** The chain inherited a Defend link whose
  own prediction had written "the box is on an outdoor-looking staircase landing ... not S9's dark
  teal south corridor ... a mismatch". The frames showed it: a blue-lit open stairwell with
  railings and a green-lit doorway, 10–12 m from the box, never the edge-glass corridor. A
  "sure" chain should still be checked against the station's entry when a close-box frame
  exists. [you: 1:01:41 (777, 1736) facing 181°; photo `2948184012_010141`]
- **carnifexGG 3:20:06 (not in the round), chain S9, was S14.** The Attack after our S9 box was
  stolen went for the pink team's A $18000 in Campus NE, ~210 m away, not back to S9. The same
  happened at Perzzon 2:39:38 (tagged "after steal" of B = S9; the predictor saw us move away from
  B toward A and picked A's S2: right). After-steal Attacks need the target check: which marker
  is closing. [you: 3:20:28 (2432, 3502) facing 335°; photo `2948777350_032028`]
- **Spawn carnifexGG 3:15:30, predicted sp8 (runner-up sp10), was sp10 (✕ 39 m).** Fitted on one
  marker (A at S1, unlinked) that both icons fit within 10–15 m; the look decided it and wasn't
  used: sp10's drop-in is the dark glossy purple-grid void floor under peach overhangs, facing S
  down the void strip E of Campus (the strip where S3 sits, 18 m S). One marker on an assumed
  station can't split two spawns 39 m apart. [you: sp10 linked; the app's sp10 photo]
- **Spawns impieux 0:55:49 and 0:57:10, predicted sp5 (runner-up "none" at (2880, 2450)), were
  the new sp33 (2781, 2515).** The fit was 8 m from sp33 and 37 m from sp5; the predictor wrote
  "a Spawn icon may be missing ~30 m N of sp5" and still picked sp5. A fit within ~10 m of no
  icon and 25+ m from the nearest is a `none`. [you: sp33 created; the app's sp33 photo]
- **Right, but the spot far off the icon**: Perzzon 2:39:38 / 2:41:45 `at` (2330, 1300), 23 m E
  of S2: the user says the spot is right and counts it as S2 (the east block's east end).
  [you: 2:39:38]

Batch 3 (2026-12-18; no misses, both `none` right at new icons; at 15.3 u/m):

- **balise 1:17:05, `none` "likely" → new S17 (Art Gallery), ✕ 8 m.** Worked: the zone from the
  route (a jump pad whose E neighbour carried Work Space's lettering, launched NW through glass),
  four C readings 40 → 11 m all W–NW, every icon 60–89 m off named and failed on both bearing and
  distance, and the user's 2026-12-09 "the Art Gallery has a station" used as a no-icon row.
  `at` came from the 11–15 m frames at the start. [you: 1:17:40; photo]
- **perzzon12 2:42:24, `none` "guess" → new S16 (Campus courtyard north), ✕ 3 m.** The anchor was a
  map-image feature (the courtyard pad, `[mine]`), but a second chain (B ~90 m beyond C, B taken
  as S10) agreed within 12 m and S8 / S13 failed both bearing and distance from both. The user's
  2:42:02 spot, 21 s before the start, puts S16 68 m ahead (HUD 68 m): the readings were right.
  The confidence was low for a 3 m fit: two independent placings within ~12 m and no icon within
  30 m earn "likely". [you: 2:42:02; photo]

## To check [mine]

- The Campus courtyard jump pad (dark ring on the map at ~1665, 4050; now in the landmarks: the
  2:42:26 placing from it landed 3 m from the user's S16) and pink-blossom trees in sunken
  courtyards (R1 7:03:57, 7:06:20; Final 7:21:20) — but the 7:03:53 pink-blossom street is south
  of the Art Gallery: **pink-blossom trees repeat**, not a Campus tell on their own. The pad
  hasn't been checked against the void-floor pads (S of Campus at ~2290, 3550; S of the Art
  Gallery–Work Space strip).
- **Huge wall lettering with a player's name and a stat** ("BOUNCYR(OCKER) ELIMINATION STREAKS",
  perzzon12 2:42:02; the predictor read "BOUNDLESS, LIMINAL, ELEVATION, STREAK 3 / 7" at 2:42:04–26)
  is a live stat board showing the lobby's players: not a fixed sign, no use for placing.
- **Red-lit halls = the Art Gallery?** Two user-linked points so far (sp13's hall, S17's hall), but
  Work Space is also red / orange-lit: check for wood (Work Space) vs white panel ceilings and
  glass railings (Art Gallery).
- Huge billboards ("DISCOVER", "SVNTY6", "FROM CNS WITH LOVE", test-card bars) and an LED ring
  around the arena are seen from everywhere: no use for placing.
- Bottom-band markers (a row near the bottom of the screen) look like behind-you indicators
  (centre = straight behind) [Final predictor 7:21:44–56].
- Grey letter circles are inactive stations; ours turns yellow "CASHOUT" with the box in.
- **Light-blue pigeonhole (cubby) shelves** (also on impieux's approach to S9, 0:50:43, 0:51:04, and in the east block on the way to S2, 0:55:57: so not an S9-only tell) at the west end of the S9 corridor (commit 10:24:17,
  10:24:41); S2's photo shows dark shelving and a column there. Could tell the twin corridors
  apart; needs a second look at S2.
- **A red-lit building north of the Library's west block** (seen again heading S to S9 at carnifexGG 3:19:02 and to S15 at impieux 1:00:57–1:01:16, a 'Tickets' counter; both linked) (commit Final 10:23:47–52: a red room
  with a white padded bench / broken south wall, looking S over a purple street; R2 10:17:17 a
  pink-red room with a white padded bench before a Gateway to the Library). Which zone? Not Work
  Space, by the route.
- At 10:16:29 the S8 marker reads ~30–39 m (blurred) where the user's spot is ~17 m from the
  icon at 15.3: height (a stairwell up) or a misread.

## Spawns

Spawn icons (`sp<n>`, the app's "Spawn N"), grid x, y [data: map-data.json, 2026-12-18]: sp1
(3397, 2540), sp2 (3146, 1808), sp3 (3142, 3045), sp4 (3114, 3145), sp5 (3113, 2058), sp6 (3070,
3597), sp7 (2661, 1802), sp8 (2635, 4108), sp9 (2449, 1239), sp10 (2439, 4664), sp11 (2274, 1105),
sp12 (2242, 2562), sp13 (2238, 3006), sp14 (2145, 1231), sp15 (2014, 1510), sp16 (1660, 4601), sp17
(1534, 2382), sp18 (1435, 2895), sp19 (1409, 1172), sp20 (1178, 4140), sp21 (830, 1272), sp22 (797,
2585), sp23 (701, 3351), sp24 (641, 4642), sp25 (509, 3861), sp26 (440, 1781), sp27 (394, 1256),
sp28 (335, 2627), sp29 (172, 3463), sp30 (2118, 4046), sp31 (2102, 4033), sp32 (1440, 1195),
**sp33 (2781, 2515, new 2026-12-18)**. Photos in the app (`app/data/photos/`) on sp1, sp7, sp10,
sp12, sp13, sp16, sp23, sp27, sp28, sp31, sp32, sp33.

Confirmed in Attack round r3 (distances at 15.3 u/m):

| Spawn | x, y | What's known |
|---|---|---|
| sp1 | 3397, 2540 | Work Space's east edge: a pale blue hall, a red-framed window / door ahead with a blue cube on the right; then red-orange Work Space rooms. S2 124 m at 229° (read 124 m at ~229°), S1 194 m at 270° (read 182–195 m at ~268°). [you: carnifexGG 3:14:08; the app's photo; the look mine] |
| sp10 | 2439, 4664 | The north end of the void strip E of Campus (18 m N of S3): a dark glossy purple-grid void floor under peach / orange overhangs, facing S down the strip; VAULT 3 ~100 m ahead (pinned headline). S1 191 m at 223° (read 175 m at ~229°). [you: carnifexGG 3:15:30; the app's photo; the look mine] **sp10 vs sp8**: sp8 (2635, 4108) is 39 m SSE; both fit the one A reading, only the look splits them. |
| sp13 | 2238, 3006 | The Art Gallery's east part: a red-lit hall with tall windows on the right and escalators on the left. S14 97 m at 356° (read 92–93 m, then 75 m heading N). [you: carnifexGG 3:21:28; the app's photo; the look mine] |
| sp27 | 394, 1256 | The map's SW, W of the Library west block: on a purple-grid void edge facing E at a lilac columned building with wide white stairs, bollards, a hydrant and trees; a blue glowing grid wall on the right. S2 103 m at 89° (read 91–93 m). [you: carnifexGG 3:13:10; the app's photo; the look mine] |
| sp33 | 2781, 2515 | **New 2026-12-18.** Work Space's west edge: inside a salmon / peach room with wooden posts, a big window facing SW over a dark purple plaza at a white building (the Library east block's LIBRARY-signed north face); a jump pad ~25 m SW launches you into the block's upper floor. S2 96 m at 213° (read 96–103 m at ~216–218°). [you: impieux 0:55:49, 0:57:10; the app's photo; the look mine] **sp33 vs sp5**: sp5 (3113, 2058) is 37 m SE; from sp5 S2 reads ~90 m at 236°. |

## Attacks: routes the user confirmed

Spawn (or start) → station, with what's on the way [the stations and spawns are the user's; the
routes from the predictors' frames, mine]:
- sp27 → straight E (~95 m) along the Library's south side into the east block → S2. The Attack
  starts at the spawn when we go straight for it ("time start can start from the 3:13:10 team
  spawn"). [you: carnifexGG 3:13:10–3:13:28]
- sp1 → SW through red-orange Work Space rooms, a pink-blossom street, the Library east block's big
  teal hall, a teal corridor with a glass partition → S2. [carnifexGG 3:14:08]
- sp33 → the jump pad SW → in through the east block's LIBRARY-signed north face, its upper floor,
  the S5 photo's railing (B 35 m at ~160°) → down to S2's corridor. Twice. [impieux 0:55:49, 0:57:10]
- S9's corridor (W block) → E: a jump pad in the E–W void strip, the east block's south corridor E
  → S2's east end (the pink-lit room, ~2330, 1300). [Perzzon 2:39:38, 2:41:45]
- Revived on Campus's east side → over the pink-beige north roofs facing NE (the S3 photo view)
  → down onto the void strip → S3. [Perzzon 2:36:39]
- sp10 → S along the void strip, a Gateway by VAULT 3's street into Work Space → the wide wooden
  stairs under the glass ceiling → S to S12. (The sp10 interval itself was "not an attack": the
  vault run.) [carnifexGG 3:15:30–3:16:05]
- S9's area (our box stolen) → N across the map to Campus's south roofs (2432, 3502), facing
  335° → S14. And sp13 → N through the red-lit hall, pink cloud sculptures → S14 (overtime).
  [carnifexGG 3:20:06, 3:21:28]
- The red 'Tickets' room N of the Library west block → S outdoors at a building with trees and a
  central stair entrance → a Gateway → up a blue stairwell → S15. [impieux 1:01:41]
- The Library (a green room) → out through a purple glass hall and a purple tree-lined street, a
  Gateway onto Campus W's pink roofs → into the light-blue glass hall → S11 (the box knocked a
  floor down). [digcron 3:10:48]
- Not attacks (the user's "✗ Not an attack"): carnifexGG 3:15:30 ("attacking vault") and digcron
  3:13:49 (dead, spectating, the team wiped). [you: 2026-12-18]
