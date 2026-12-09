# SYS-HORIZON

`stations.jpg`: the map north-up with spawns `sp1`–`sp29`, zones and stations `S1`–`S7` (redrawn
2026-12-09 after round 1's review; on the new, turned grid).
Variants seen (tagged matches): Standard Issue (15). [data]

VOD short name used here: **Perzzon** = `2026-11-25_twitch_2940202040`.

**Round 1 reviewed (2026-12-09)**: Perzzon R1 (Start 7:00:14), R2 (7:10:50), Final (7:21:04), 9
Defends. The map had no icons: all 9 predictions were "none"; the user added S1–S7 and linked
all 9. Everything not tagged `[you: …]` is still Claude's reading.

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
Library's two teal-roofed blocks in the south (y ~1160–1950) on the south edge. Dark
void strips with a purple grid run between the blocks. [you: positions in round 1; the layout from
`stations.jpg`]

## Scale

**`station.py scale` gives 18.9 grid units per HUD metre** (answers, n = 4, middle half
15.3–20.0); no distanceRefs [data, 2026-12-09]. From the user's positions against the clue photos'
markers: 9 m → 138 units at S2 (15.1), 21 m → 302 at S4 (14.4), 12 m → 184 at S5 (15.3),
9 m → 180 at S1 (20.0), 29 m → 435 at S6 (15.0), 39 m → 770 at S7 (19.7) [you: Perzzon 7:04:01,
7:11:14, 7:14:35, 7:17:29, 7:22:00, 7:25:17 (positions); photos; the readings mine]. **Treat
15–19 as fitting and test both ends**; the map is ~185–235 m wide. **Never 11–12**: round 1's
predictors assumed that (other maps' middle) and every long projection came out ~40 % short.

## Zones and how to recognise them

Zones are the app's (the user's) zone polygons, on the new grid.

| Zone | Where (grid, from the zone polygon) | What it looks like |
|---|---|---|
| **Library** | x ~667–2323, y ~1159–1952 (label ~1935, 1544); two teal-roofed blocks, the east one (x ~1380–2320) holds S2 and S5 | **Green / teal interiors with bookshelves, long reading tables and chairs, stairs with black railings, tall windows** [you: Perzzon 7:14:35 "player is inside library"; photo `2940202040_071435`; the description mine]. A dark teal corridor with a long wall of glowing grid glass on its south side = the map's south edge ("grid on the left side indicate edge of map", facing W) [you: Perzzon 7:04:01; photo]. Outside, seen from the Museum facing S: white-lilac buildings with columns and tall windows across a dark void strip [you: Perzzon 7:01:10 "looking out from museum and see library"; photo `2940202040_070110`]. Round 1's predictors took these green shelved rooms for Campus twice: they are the Library. **Two stations, S2 and S5, ~24 m apart.** |
| **Work Space** | x ~2704–3349, y ~1882–3211 (label ~2981, 2533) | **Orange / warm-wood multi-storey offices**: wood beams and floors, a blue-grid glass skylight roof, desks and chairs, a palm-like plant by a window [you: Perzzon 7:25:17, 7:25:23 ("marker is inside work space zone"); photos `2940202040_072517`, `_072523`; the description mine]. Outside, from the SW: purple-blue facades with orange panels and blue balconies [mine, photo `2940202040_072512`]. **The orange / red-lit building with vaults, wooden slat walls, wide wooden stairs and a glass dome is Work Space: its glass ceiling is at (2994, 2542)** [you: 2026-12-09 answer; seen R1 7:00:17, 7:03:27–52, R2 7:13:28–40, 7:14:20–27]. One station: S7 (NE corner). |
| **Art Gallery** | x ~1431–2313, y ~2356–3388 (label ~1870, 2863) | No answers yet. **Not the gold skeleton hall**: that is the Museum [you: Perzzon 7:11:14, 7:17:29]. **It has a station** that no tagged VOD has used yet, so no icon: a spot that lands here is `none` [you: 2026-12-09 answer]. |
| **Museum** | x ~230–1412, y ~2349–3330 (label ~742, 2868) | **Gold / mustard-lit exhibition halls** with track spotlights and perforated ceiling panels; **a big whale skeleton (bones, ribcage), "distinct indicator of museum south west corner"** (S1) [you: Perzzon 7:17:29; photo `2940202040_071729`]. A long gold corridor on the west side with windows onto the purple void on the left when facing N; S4 at its north end ("other side of museum") [you: Perzzon 7:11:14; photo `2940202040_071114`]. Outside: pale lavender / purple walls (the team broke in through one at 7:01:03) [you: Perzzon 7:01:01 "looking at museum"; photo `2940202040_070101`]. **The whale skeleton is the only skeleton on the map** [you: 2026-12-09 answer]. Also seen inside: big "WELCO(ME)" letters, an upper gallery with glass railings [mine, round 1 frames]. NE corner: a yellow-lit office behind a dark-glass facade with a yellow grid, next to a bridge to the Art Gallery (S6) [you: Perzzon 7:22:00; photo `2940202040_072200`]. **Three stations: S1 (SW), S4 (W, 28 m N of S1), S6 (NE).** |
| **Campus** | x ~373–2289, y ~3578–4611 (label ~1903, 3730) | Pink-beige roofs with stepped blocks, gravel, parapets; **the sea over the north parapet** (facing NE it's on the left) [you: Perzzon 7:06:36 (position, facing NE); photo `2940202040_070636`; the description mine]. A sunken courtyard with a jump pad and trees in its middle, a chrome-sphere plaza at its NW (see landmarks) [mine]. Station S3 is just outside its polygon to the E. |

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
| Chrome sphere on a round planter ring, raked purple gravel (blue orb on the map image, Campus NW, by sp24); open sea beyond it when facing ~330; a vault beside it in the Final | ~610, 4330 | [mine, Final predictor 7:21:44–56 (old grid 2885, 1151, converted)] |
| sp23, the Museum's north edge: the Final predictor's assumed spawn (not linked); the S6 spot from it came out 25 m off | 701, 3351 | [data: the app's icon; mine] |
| Work Space's glass ceiling (dome), over the orange wood building with wide wooden stairs | 2994, 2542 | [you: 2026-12-09 answer] |

No vault icons on this map yet.

## Cashout Stations

`Defends` = linked Defends in all VODs [data].

| Station | x, y | Zone | Defends | What's known |
|---|---|---|---|---|
| S1 | 430, 2532 | Museum (SW corner) | 2 | **In the whale skeleton hall, the Museum's SW corner**, at floor level; from the upper level the marker shows 4–9 m below [you: Perzzon 7:17:29 (whale bone), 7:01:01, 7:01:10; photos]. Reached from the south: across the plaza and void strip from the Library, in through the lavender south wall [you: 7:01:01 position; the route mine]. **S1 vs S4**: the same gold look, 28 m apart; S1 is at the skeleton in the SW corner, S4 at the north end of the west corridor. |
| S4 | 404, 3068 | Museum (W) | 2 | At the north end of the long gold west corridor (void through the windows on the left facing N), "other side of museum" from S1 [you: Perzzon 7:11:14; photo]. 7:12:44 (the steal back, same cashout) was here too [you: linked]. |
| S6 | 1093, 3138 | Museum (NE) | 1 | In a yellow-lit office behind a dark-glass facade with a yellow grid, "next to bridge between building" (the bridge to the Art Gallery, on the map at ~1210–1410, 3010–3140) [you: Perzzon 7:22:00; photo]. Approached from the north (high in the Campus–Museum strip, facing S) [you]. |
| S2 | 1973, 1287 | Library (east block, south side) | 1 | In a dark teal room / corridor with long tables and a wall of edge-grid glass on its south side (the map's edge) [you: Perzzon 7:04:01, 7:03:53; photos]. **S2 vs S5**: 24 m apart in the same block; S2 is in the dark teal south corridor by the edge glass, S5 in the pale-green hall with the stairs and shelves further NW. |
| S5 | 1632, 1600 | Library (east block, middle) | 1 | In / by the pale-green hall with reading tables, tall bookshelves, stairs with black railings, tall windows high on the N wall [you: Perzzon 7:14:35; photo; the description mine]. |
| S3 | 2451, 4392 | — (just E of Campus's polygon) | 1 | "On top of walking platform" over the void strip east of Campus, below the pink-beige Campus roofs, with the sea to the north [you: Perzzon 7:06:36; photo]. Reached over the north roofs heading NE [you]. |
| S7 | 3302, 3138 | Work Space (NE corner) | 1 | In the orange wood office building's NE end; "window indicate we are at the north east end of the building" [you: Perzzon 7:25:23; photos `_072512`, `_072517`, `_072523`]. Reached from the SW through the building, heading NE [you]. |

**With 9 Defends checked the icon list is surely incomplete** (the Art Gallery has none yet):
lean to `none` when the spot is clear and no icon is within your placing error.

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

## To check [mine]

- The Campus courtyard jump pad (dark ring on the map at ~1665, 4050) and pink-blossom trees in
  sunken courtyards (R1 7:03:57, 7:06:20; Final 7:21:20) — but the 7:03:53 pink-blossom street
  is south of the Art Gallery: **pink-blossom trees repeat**, not a Campus tell on their own.
- Huge billboards ("DISCOVER", "SVNTY6", "FROM CNS WITH LOVE", test-card bars) and an LED ring
  around the arena are seen from everywhere: no use for placing.
- Bottom-band markers (a row near the bottom of the screen) look like behind-you indicators
  (centre = straight behind) [Final predictor 7:21:44–56].
- Grey letter circles are inactive stations; ours turns yellow "CASHOUT" with the box in.
