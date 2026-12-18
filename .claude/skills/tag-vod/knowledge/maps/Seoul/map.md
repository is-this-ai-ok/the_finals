# Seoul

`stations.jpg`: the map north-up with stations `S1`–`S6`, spawns `sp1`–`sp20` and the zones
(redrawn 2026-12-09 after round 1's review; S6's label sits next to sp2's). Redrawn 2026-12-10 with S1–S10.
Variants seen (tagged matches): Under Construction (3), Standard Issue (4), Moving Platforms (3). [data]

VOD short names used here: **commit** = lycommit `2026-12-01_yt_bZsmUqUAiNw` (YouTube),
**carnifex** = carnifexGG `2026-12-04_twitch_2948777350`, **aztract** = AztractTV
`2026-12-14_twitch_2958156610` (HUD name Az), **perzzon12** = Perzzon `2026-12-14_twitch_2958437039`
(not README's Perzzon `2940202040`).

**Round 1 reviewed (2026-12-09)**: commit R2 6:04 and R2 11:36, carnifex R1 2:34 (9 Defends, all
Standard Issue). All 9 were predicted `none` (no icons then); the user added S1–S6 and linked
them. The `none`s were right by construction, but the spots were 14–186 m off (median 105 m):
see Mistakes. Everything not tagged `[you: …]` or `[data]` is still Claude's reading.

**Round 2 reviewed (2026-12-09)**: commit R1 5:52 (Under Construction variant, 4 Defends),
carnifex R2 2:45 (Under Construction, 2) and Final 2:55 (Moving Platforms, 2). **8 of 8 right**:
S2 ×2 and S6 picked, five `none`s at the new S7, S8, S9, S10 (S10 twice). The spots were better
(✕ 0–3 m for S2, S7; 18–26 m for S6, S8, S10; 42 m for S9) and the zone was right in 7 of 8. The
variants are in `Under Construction.md` and `Moving Platforms.md`.

**Round 3 reviewed (2026-12-15)**: commit Final 6:17 and 6:20 (Moving Platforms, 2 Defends,
predicted 2026-12-10): 1 of 2 right (S6, ✕ 15 m); 6:17:32 `none` was S7 (✕ ~27–31 m). No new
icons. See Mistakes.

**Round 4 reviewed (2026-12-16)**: aztract R1 0:39:45 (Standard Issue), 1 Defend: S6, right
(✕ 6 m). The box was on a high scaffold deck above the Data Center's green-turf roof; asked
whether that's a second station, the user: "s6 could be on the roof or inside the building. due
to the similar x,y coordinates I want to consider them as the same" [you: app answer
2026-12-16]; the Defend linked to S6.

**Round 5 reviewed (2026-12-18)**: perzzon12 Final 2:03:35 (Moving Platforms), R1 7:30:19 and
7:33:12 (Standard Issue), 3 Defends, all predicted `none`: **2 of 3 right**. The user added
**S11** (1158, 2767, the Data Center's W-edge roof; ✕ 1 m) and **S12** (2348, 238, the
Apartments' S edge; ✕ ~1040 units = 74 m at 14 u/m); 7:30:19 was **S4** (the runner-up, ✕ ~476
units = 34 m). Stations now S1–S12; `stations.jpg` still shows S1–S10. See Mistakes.

**"SEOUL 2023"** on the pre-match screen of every Seoul match is the game's name for this arena,
not another map or variant [you: 2026-12-09 (checked on commit 6:04 and 11:36)].

**Season 12 reworked Seoul** (live 2026-10-20): new spaces, sightlines and traversal, and its sponsor colour is now blue. The map image is from before the rework, so buildings and colours can differ from the VODs: trust the layout over the image. [you: memory, 2026-12-07]
What the rework changed, view by view, and where the image is now wrong: **Season 12 rework (what changed)** below the zone table.
**What still matches the image** (from round 1's answers): the five zones are where the image
has them; the Mall's big glass grid roof (S4 is in it); the Apartments' logo roof with the two
dark wells (S5 at its south edge), **yellow on the image, now red / pink with the white "A"**
(Embark's "after" picture 0g40 shows its walls blue: "VOD is more accurate", so trust the VODs'
red / pink [you: 2026-12-09 answer]);
the Data Center's central mint-green building (S6); the Hospital's east block and the bridge to
it from the west wing (S1, S3). Colours changed, shapes didn't: **match the image by shape and
place (glass grid, logo, wells, bridge, helipad), not by colour.** [you: the 9 answers; the
image comparison mine]

The map is 5466 × 3504 grid units; the buildings span x ~800–4700, y ~130–3360.
Grid ↔ stations.jpg (2200 × 1800 screenshot, Fit): px ≈ 40 + x × 0.388, py ≈ 1520 − y × 0.388
[mine, from the icons' labels].

## Scale

**~14 grid units per HUD metre** (`station.py scale Seoul`: answers 14.2, n = 2, middle half
9.5–14.2) [data]. The readings in the user's photos: S5's D marker 11 m from (2255, 901), 172
units (15.6) [you: commit 6:09:12; photo]; S3's A marker 14 m from (4045, 2154), 172 units (12.3)
[you: commit 6:13:09; photo]; S5's D 5 m from (2178, 830), 71 units (14.2) [you: commit 11:44:31;
photo]. Round 2's photos: S9's A 44 m from (2332, 1566), 616 units (**14.0**) [you: commit
5:53:43; photo]; S10's C 27 m from (1978, 1926), 320 units (11.9) [you: commit 5:57:57; photo];
the short ones come out low: S9 4 m / 40 units (10), S8 12 m / 99 units (8.3, a moving
platform above), S10 13 m below / 263 units (20) [you: commit 5:53:35, carnifex 2:57:11, commit
6:00:04; photos]. **After round 2 `station.py scale Seoul` says 10.0** (middle half 9.1–11.9,
n = 7 of 15): it's pulled down by those short readings, where the HUD's height counts. **For
markers over ~25 m use 12–14**; under ~15 m the HUD distance is mostly height, use it only as
"close" [data; the reading mine]. **Round 1's predictors used 11 (another map's median): don't.** Short readings from
roofs down to a box come out long (S6's A read 16 m below the user on the Data Center roof,
268 units away [you: commit 11:37:35; photo]). Round 5: S11's B 25 m from (1206, 2635), 140
units (5.6: the box ~20 m below the roof edge) [you: perzzon12 2:04:03; photo]; S12's C 67–75 m
from S2's tower top (2600, 821) at 7:32:52–7:34:02, 635 units (8.5–9.5: ~45 m on the ground at
14, the rest the tower's height) [data: the link; the readings mine]. **From a tower top a 70 m
reading is ~45 m on the ground**: take the horizontal from the scale only after allowing the
height.

## Zones and how to recognise them

Zones are the app's (the user's) zone polygons. On the image: Mall W, Under Construction in the
middle, Data Center N, Apartments S, Hospital E (two blocks joined by a bridge, the east block
with the helipad).

| Zone | Where (grid, from the zone polygon) | What it looks like |
|---|---|---|
| **Data Center** | x ~1106–2644, y ~2517–3354 (centre ~2013, 2918) | **Inside: the server hall**, a dark blue-lit hall under ceiling pipes and blue ducts, rows of white server cabinets, red railings, big wall lettering: the box was 11–16 m away there and the user linked S6 [you: commit 6:11:58 (S6); the look mine]. **The roof** of the central building: the user stood on it at (2243, 3067) facing E with S6's marker 16 m below [you: commit 11:37:35; photo `bZsmUqUAiNw_113735`]. In that photo: green-turf roofs and mint / white blocks with red-and-white trim below, and to the E a **red lattice crane** and a **cyan tower with big vertical white lettering** with the Hospital beyond [mine]. Scaffold decks with a mint floor, blue-tarped walls and a red box on stilts by S6 (11:37:19–29) [mine; the predictor took them for Under Construction / Hospital]. **From the south** (the user at (1755, 2314), the Mall's NE corner, facing N): a red-and-white building with a big white "A" graphic, trees to its left (the garden in the zone's W half), a long grey walkway leading N to it [you: commit 6:11:18 (the spot); photo `bZsmUqUAiNw_061118`; the look mine]. S6 is one station at every height: server hall, roof, the scaffold deck above the roof [you: 2026-12-09, 2026-12-16 answers]. **The W edge (S11)**: a white roof block on the map's W boundary, the outer city straight below on the W, with the **fenced tree garden with brown dirt paths** E of it (the zone's W half) and the Mall's sloped glass roof to the S; from (1206, 2635) facing 313° the box's B 25 m ahead-right, on a lower roof beyond a railing [you: perzzon12 2:04:03; photo `2958437039_020403`; the look mine]. **Two stations now: S6 (centre) and S11 (W edge), ~70 m apart, the garden between them**: which side of the garden you're on decides [you: S11 linked]. |
| **Under Construction** | x ~1814–2572, y ~1427–2268 (centre ~2213, 1940) | **The zone, not the arena variant of the same name** (the variant is `Under Construction.md`; its 6 Defends were at S9, S10, S6, S7, S2: four zones) [data]. Two stations: S9 (2078, 2127), S10 (2273, 1802) [you: commit 5:53:35, 5:57:57, 6:00:04]. **The look: a building site**: open **red scaffold decks** with diamond-plate floors and red railings, a **red lattice crane tower** with its jib overhead, concrete floors and stairs, and **red-walled pens with giant white "THE FINALS" lettering and the red-white "A"** (S9's pen; another such wall at the zone's S edge, (2332, 1566)), the arena stands close beyond [you: the spots; photos `bZsmUqUAiNw_055335`, `_055343`, `_055757`, `_060004`; the look mine]. **The crane**: from (2332, 1566) facing W it is ahead-right (NW), which fits the image's crane base (~1966, 1763) at ~298° [you: commit 5:53:43 (the spot); the crane match mine]. From (1978, 1926) facing E a red lattice tower stands right ahead with a big pink arena billboard behind [you: commit 5:57:57; photo]. Has its own crane on the image (a second one is in the Hospital's west block): **two cranes on this map** [mine, from the image]. |
| **Hospital** | x ~2820–4689, y ~939–2890 (centre ~3681, 1823); the south edge was stretched on 2026-12-09 (x ~3580–3840, y ~940–1580) to take in the new 101 tower [you: 2026-12-09 answer; data] | **The east block (x ~4000–4700) is the blue-and-white modern tower**: "the building in view is the east side of the Hospital zone", seen from (3669, 1724) facing E with the A marker on it [you: carnifex 2:35:25; photo `2948777350_023525`]. Its look: cyan / light-blue walls with long dark window bands, white blocks, **green-turf rooftop terraces** with white rails [you: same photo; the look mine]. **Inside**: a grey elevator lobby with **"100" signs over the lift doors** ("station is inside elevator", S3) [you: commit 6:13:06; photo `bZsmUqUAiNw_061306`], a blue lobby with a **"안내 데스크" (information desk)** counter and a blue / white petal logo wall (6:12:52), a white room with a curved blue counter and long windows (carnifex 2:41:35), a ward with beds and curtains (carnifex 2:34:22) [mine]. **The bridge** from the west block to the east block is breakable: "broken bridge and marker behind player" at its east end (4045, 2154) facing SW [you: commit 6:13:09; photo `bZsmUqUAiNw_061309`]. **A white block lettered "새빛 아파트 101" (Saebit Apartments 101) with green-turf roofs is in the Hospital zone, not the Apartments**: from (3419, 1824) facing E it is close on the right [you: carnifex 2:41:57 (the spot); photo `2948777350_024157`; the sign mine]. **The block is at (3708, 1053)**, at the Hospital's south edge [you: 2026-12-09 answer]; it is new in Season 12, and the Hospital zone polygon now runs south over it ("yes" to stretching the zone) [you: 2026-12-09 answer; data]. **The SE helipad** (east block's SE corner, ~4474, 1488): a green-turf pad with a white ring line and a red-white windsock on a lamp pole, a parapet and only the arena stands beyond to the S; S7's box on its SW edge [you: carnifex 2:46:16 (S7 linked); the look mine, 2:46:16–17]. From (4326, 1590) facing NW, just W of it: **white skyways / bridges over a glass-roofed atrium**, blue towers beyond ("bridge structures in hospital") [you: carnifex 2:46:19; photo `2948777350_024619`]. **The green walkway N of the 101 tower**: from (3645, 1667) facing E the "새빛 아파트 101" lettering is on the tower to the right (S), teal "THE FINALS" panels on the walls, a glass café with blue tables on the walkway's N side; S8's moving platform is just ahead (E) [you: carnifex 2:57:11; photo `2948777350_025711`; the café 2:57:05 mine]. **So the 101 tower's lettered face looks N onto that walkway, ~600 units (40 m) N of the user's point for the tower (3708, 1053)**: "the 101 wall right beside us" is around y ~1600, not at the point [you: the two spots; the inference mine]. Four stations: S1, S3 in the east block's NW corner, S7 on the SE helipad, S8 on a moving platform (Moving Platforms only) N of the 101 tower. |
| **Mall** | x ~810–1809, y ~919–2292 (centre ~1300, 1833) | **The long sloped glass grid roof** (the image's big glass roof, still there): the user stood on it at (1464, 1641) facing N slightly W, "marker is inside mall zone" [you: commit 6:05:23; photo `bZsmUqUAiNw_060523`]. From that roof facing N: pink "A" banner buildings and a "TRISTAN" building beyond the Mall, a garden with trees on a roof (the Data Center's W half) [mine, same photo]. An atrium with a blue floor, the white petal logo and a palm (6:06:16) [mine; the same style as the Hospital's lobby: **not a zone tell**]. **The glass roof runs far N**: the user stood on it at (1191, 2096) facing 209°, the slope going down to the S and the arena's blue THE FINALS tower ahead, S4's B ahead slightly left (S4 437 units = 31 m at 204°) [you: perzzon12 7:30:13; photo `2958437039_073013`]; sliding S down it reached S4's box in 6 s. **Landing on the glass roof doesn't put you at the user's (1464, 1641)**: it spans at least (1191, 2096) to (1464, 1641). One station: S4 [you: 2026-12-18, perzzon12 7:30:19 (S4, not a second Mall station)]. |
| **Apartments** | x ~1791–2765, y ~131–1435 (centre ~2407, 966) | **The logo roof** (yellow on the image, with two dark wells / pools): now **red / pink floors and walls with a giant white THE FINALS "A"**, diamond-plate walkways, grey louvred AC blocks, red grating stairs, turbine vents; S5 is a rooftop pen on it [you: commit 6:09:12, 11:44:31 (S5 at (2110, 809)); photos `bZsmUqUAiNw_060912`, `bZsmUqUAiNw_114431`; the look mine]. A "LIVE WIRES" banner in view there [mine]. **East of it**: a grey concrete tower with yellow Korean lettering ("…레지던스", residence) on top and a window with S2 behind it; seen from (2795, 888) facing W, a "SEOUL" banner on the left (the arena edge, S) [you: carnifex 2:38:38 (the spot); photo `2948777350_023838`; the look mine]. Inside the blocks: blue-painted stairwells with big floor numbers, concrete rooms, barred windows, wall AC units; a brick courtyard with trees (the image's south garden) [mine, carnifex 2:38, commit 11:43]. **The "6자유도 레지던스" (6 Degrees of Freedom Residence) sign on S2's tower roof** is seen from much of the south half: a bearing landmark (from the green walkway W of the 101 tower facing W it is ahead; D on that tower's window 55 m ahead at 3:02:42; from the SE helipad at ~250°) [you: S2 linked at carnifex 2:48:55, 3:02:51; the bearings mine]. **The S edge (S12)**: S of S2's tower, light-blue roofs with a rooftop pool, a roof garden of trees and white planters, the arena's **"SEOUL" banner** on the S edge ahead: from (2604, 597) facing 216°, C ahead slightly left (S12 441 units = 31 m at 216°) [you: perzzon12 7:34:45; photo `2958437039_073445`]. The box in a grey concrete room with a yellow 추락주의 (fall hazard) sign (C 4 m at 7:35:11) [mine; S12 linked]; on the way a black X-ray skeleton poster and a 구내식당 (cafeteria) sign: **hospital-style decor in the Apartments, not a Hospital tell** [mine; the zone you: S12]. Three stations: S5, S2 (~35 m apart), S12 (~45 m S of both). |

## Season 12 rework (what changed)

Sources: Embark's Season 12 before / after pairs (`maps-rework/maps-rework-for-season-12-9-images-v0-<id>.webp`,
from https://www.youtube.com/watch?v=TPfoKvvuPz8) and frames of that video (`maps-rework/video-frames/`).
The camera spot and facing of each pair are the user's (`maps-rework/coordinates.csv`, the camera's
grid x / y, facing north-up) [you: S12 rework image <id>]; the zone is from the app's zone polygons
[data]; what changed and what it means is Claude's reading of the pictures [mine]. Distances use
14 units / m.

| View | Camera (grid), facing | Zone | Before → after | For predictors |
|---|---|---|---|---|
| `0g40xhanxvsh1` | 1833, 1347, SE [you: S12 rework image 0g40xhanxvsh1] | Apartments, its NW corner (Mall and Under Construction are ~50–80 units away) [data] | The block it faces is the **logo-roof block** (the image's yellow block with the two wells; on the map check its NW corner). Its walls (in Embark's pictures): **red with white diagonal "A" stripes → blue with white stripes**; same shape, same windows, AC units, pipes and the overhead walkway on the left. The sky over the arena: open sky with a red THE FINALS ring → **a white lattice canopy roof**, a giant billboard of a contestant, stands with blue / white flags, a blue "SEOUL" banner. A black railing now on the right-hand ledge. [mine] | Shapes unchanged: match by shape. S5 (2110, 809) is ~43 m SSE (153°), past this building, on the same block's south edge; S2 (2600, 821) ~66 m SE (124°). **Conflict resolved**: round 1's Dec VODs show this block's roof red / pink with the white "A" (S5's pen), while this "after" shows the walls blue. The user: "not sure. VOD is more accurate": **trust the VODs' red / pink with the white "A" for S5's block**, not this picture's blue [you: 2026-12-09 answer]. |
| `5gdmhhanxvsh1` | 1414, 1720, E, "inside the mall building" [you: S12 rework image 5gdmhhanxvsh1] | Mall, centre [data] | A food kiosk on a curved upper deck: **pink "하늘 버블" (Sky Bubble) bubble-tea kiosk → blue "김밥짝 GIMBAP PAL" kiosk** with a pink smiling face. Before, a sloped white-truss glass roof filled the left of the view; after, a **flat ceiling with a blue-framed glass skylight**, an upper gallery ring, a big floor number **"6"** and a **"계단 STAIRS"** sign by a staircase on the right, a brick-tiled café floor with round tables and planters. The after camera seems further back, so the sloped roof may be out of frame rather than gone. [mine] | Under the Mall's glass grid roof, ~90 units (7 m) from the user's round-1 roof spot (1464, 1641). A blue kiosk / "GIMBAP PAL" / "6" = Mall centre, not the Hospital (blue is now everywhere). S4 (1014, 1696) is ~29 m behind (W). [mine] **The GIMBAP PAL kiosk repeats**: a blue 김밥짝 GIMBAP PAL counter with the pink face, a floor number **"5"** and a "계단 STAIRS" sign stands ~9 m N of S4's box (perzzon12 7:30:17–18, facing S, B 9 m beyond the counter), ~30 m W of this view's "6" kiosk [mine; S4 you: perzzon12 7:30:19]. **Never an anchor**; the floor number may tell them apart (not confirmed). |
| `qxdq9hanxvsh1` | 1000, 1611, N, "inside the mall building" [you: S12 rework image qxdq9hanxvsh1] | Mall, W edge, south of the glass roof's middle [data] | A shop: **dark-blue ceiling with track lights, a giant white 3D lettering wall ("OSP UZE"-like), glass display cases on a rug, a blue-lit hall through the opening on the right (a "4" sign) → warm wood-slat ceiling, beige lit shelving, white marble counters**; the opening on the right is now a door to the outside. Room shape, far window and doorways are the same. [mine] | **S4 (1014, 1696) is ~6 m ahead (N) of this camera**: S4 is in or right by this shop, so in a VOD a **wood-slat boutique with lit shelves** = S4's area. Don't look for the blue showroom or the big lettering any more. [mine] |
| `p9w7hganxvsh1` | 3054, 1822, E [you: S12 rework image p9w7hganxvsh1] | Hospital, the west block's south edge (the grey roof with a square skylight, in the foreground of both pictures and on the image) [data; the skylight match mine] | Looking E over the rooftops. **Unchanged**: the white building on the left with green terraces, a helipad on top and a "…진료소 INFIRMARY" (clinic) sign, the blue-striped tower at far left, the grey roof and skylight in front. **Changed**: right of the dark billboard tower, a **red-walled roof pen with a green helipad and white glass rails → gone; in its place the white "새빛 아파트 101" tower with green-turf roofs** and a flat grey roof with white AC boxes; a thin **light-blue bridge** from the billboard-side building to the top of the 101 tower (new) [mine]. The billboard: "THE BASS WRECKER / seoul" waves → a contestant on a blue / white "A"; the red THE FINALS tower behind → blue; the red zipline from the left roof → blue (same line). [mine] | **The "새빛 아파트 101" block is new in Season 12**: the user put it at (3708, 1053) [you: 2026-12-09 answer], which is empty grid on the image and was outside every zone polygon; the Hospital zone has since been stretched south over it (x ~3580–3840, y ~940–1580), so it is now in the Hospital [you: 2026-12-09 answer; data]. It isn't on the map image at all: from it, don't hunt for a matching roof on the image. S1 (4158, 2051) ~80 m at 78°, S3 (4196, 2237) ~87 m at 70°, both left of this view's centre, in the east block [mine]. |
| `video_020_5s.jpg` | not known | **Mall** [you: 2026-12-09 answer ("0:20 is mall in Seoul")] | (after) A tall **glass atrium under a sloped white-truss glass roof**: teal / blue curved balconies on 3–4 floors, **two escalators**, a glass lift shaft, the white / purple **petal logo** on a blue wall, round white planters with trees, white floor [you: video 0:20 caption; mine]. | The sloped glass roof + the petal logo atrium is the Mall's atrium [you: 2026-12-09 answer], as seen in round 1 (commit 6:06:16) [mine]. The petal logo is also in the Hospital lobby: the escalators and the sloped glass roof are the Mall tell [mine]. |
| `video_027_5s.jpg` | not known | **Data Center** [you: 2026-12-09 answer ("0:27 is data center in Seoul")] | A very tall tower's roof: **red floor, giant white "THE FINALS" lettering and the "A"** on red walls, a solar-panel canopy over AC units, red ziplines, a billboard on a frame above, Korean lettering ("…성…") on the parapet, the city far below [you: video 0:27 caption ("still red, maybe before footage"); mine]. | **The Data Center still has a red THE FINALS roof** in this footage; whether the footage is before or after the rework isn't known [you: 2026-12-09 answer (the zone); mine (the look)]. So a red roof with the giant white "THE FINALS" and solar canopy can be the Data Center, not only the Apartments' logo roof (which has the two wells). Claude had guessed "more like Skyway Stadium": wrong. [mine] |

**Where the map image is now wrong** [mine unless tagged]:
- **Colours everywhere.** Red / white THE FINALS walls, trim, billboards and ziplines → blue / white
  (0g40, p9w7), but S5's logo-roof block is still red / pink with the white "A" in the VODs, and
  the VODs win over Embark's pictures [you: 2026-12-09 answer]; the image's yellow logo roof was
  already not the in-game colour. Match buildings by
  shape and place, never by colour (as round 1 found) [you: the 9 answers; this pass mine].
- **Hospital, south edge: the "새빛 아파트 101" tower (~3708, 1053) is missing from the image**
  (new building, empty grid there) [you: 2026-12-09 answer (the spot); mine (new)]. The Hospital
  zone polygon was stretched south over it on 2026-12-09 [you: 2026-12-09 answer; data]. A new light-blue bridge reaches its top from the W / N.
- **Hospital, E of the west block: the red roof pen with a helipad is gone** (where exactly it was on
  the image isn't certain). **Not the east block's SE helipad (~4474, 1488)**: that one is still
  there, with S7 on it [you: carnifex 2:46:16 (S7)].
- **Mall interiors re-dressed** (the shop at S4, the kiosk in the centre, the teal atrium): the roof
  plan on the image is unchanged; possibly the sloped glass roof over the kiosk area changed (5gdmh).
- **The arena** now has a white canopy roof and blue stands / banners (outside the playable map: a
  "this is S12 footage" tell, not a position).
- **Data Center**: no before / after pair; video 0:27 shows a red THE FINALS roof there (before or
  after footage not known) [you: 2026-12-09 answer]. Not covered by any view: Under Construction.

## Landmarks (coordinates)

| Landmark | x, y | Source |
|---|---|---|
| Mall's sloped glass roof, east half, facing N slightly W: S4's B marker ahead-left (S4 at ~277°, 453 units = 32 m) | 1464, 1641 | [you: commit 6:05:23; photo `bZsmUqUAiNw_060523`; bearing data] |
| Apartments' red "A" logo roof, facing W: S5's D marker 11 m ahead-left (238°, 172 units) | 2255, 901 | [you: commit 6:09:12; photo `bZsmUqUAiNw_060912`] |
| Apartments' logo roof by S5, facing NE: CASHOUT STARTED, D 5 m (S5 at 253°, 71 units) | 2178, 830 | [you: commit 11:44:31; photo `bZsmUqUAiNw_114431`] |
| Apartments, east of the logo roof, facing W: the grey residence tower ahead with S2 behind its window (251°, 206 units = 15 m) | 2795, 888 | [you: carnifex 2:38:38; photo `2948777350_023838`] |
| Walkway at the Mall's NE corner, facing N: the Data Center's red-white "A" building ahead, S6 at ~16°, 924 units (65 m) | 1755, 2314 | [you: commit 6:11:18; photo `bZsmUqUAiNw_061118`] |
| Data Center roof, facing E: red crane and cyan lettered tower ahead; S6's marker 16 m below behind-left (300°, 268 units) | 2243, 3067 | [you: commit 11:37:35; photo `bZsmUqUAiNw_113735`] |
| Hospital, green-turf roof W of the east block, facing E: the blue-white east block ahead, S1's A marker on it (56°, 588 units = 41 m) | 3669, 1724 | [you: carnifex 2:35:25; photo `2948777350_023525`] |
| Hospital, green terrace by the "새빛 아파트 101" block, facing E: S3's marker on the left (62°, 880 units = 62 m; S1 is at 73°, 54 m) | 3419, 1824 | [you: carnifex 2:41:57; photo `2948777350_024157`] |
| East end of the broken bridge between the Hospital blocks, facing SW: S3's A marker 14 m behind (61°, 172 units) | 4045, 2154 | [you: commit 6:13:09; photo `bZsmUqUAiNw_061309`] |
| S3's elevator lobby ("100" signs), facing ESE, the box 2 m ahead | 4212, 2289 | [you: commit 6:13:06; photo `bZsmUqUAiNw_061306`] |
| Under Construction, S9's red "THE FINALS" pen, facing E: CASHOUT STARTED, A 4 m | 2038, 2123 | [you: commit 5:53:35; photo `bZsmUqUAiNw_055335`] |
| Under Construction's S edge, on a red wall with giant white "THE FINALS A", facing W: S9's A 44 m ahead-right (336°, 616 units), the red lattice crane ahead-right | 2332, 1566 | [you: commit 5:53:43; photo `bZsmUqUAiNw_055343`] |
| Under Construction, open concrete deck, facing E: S10's C 27 m ahead (113°, 320 units), a red lattice crane tower right ahead | 1978, 1926 | [you: commit 5:57:57; photo `bZsmUqUAiNw_055757`] |
| Under Construction, red-railed ledge, facing W: S10's C 13 m below-left (S10 at 147°, 263 units) | 2129, 2022 | [you: commit 6:00:04; photo `bZsmUqUAiNw_060004`] |
| Hospital, just W of the SE helipad, facing NW: white skyways over a glass-roofed atrium; S7's B just below (S7 at 125°, 180 units) | 4326, 1590 | [you: carnifex 2:46:19; photo `2948777350_024619`] |
| Hospital, green-turf roof with white louvred AC blocks W of the east block, facing ESE (122°): a glass-grid atrium roof ahead, white blocks beyond with B (S7's cashout) on them; carrying the box to S7 | 4025, 1988 | [you: commit 6:17:24; photo `bZsmUqUAiNw_061724`] |
| Hospital, green walkway N of the 101 tower, facing E: the "새빛 아파트 101" lettering on the right, S8's A 12 m ahead on the moving platform (S8's icon at 87°, 99 units) | 3645, 1667 | [you: carnifex 2:57:11; photo `2948777350_025711`] |
| Apartments, between S5 and S2, facing W: D 22 m ahead-left (S2's icon is 15 m behind at 113°, S5 21 m at 251°: see To check) | 2396, 906 | [you: carnifex 3:03:06; photo `2948777350_030306`] |
| The "새빛 아파트 101" (Saebit Apartments 101) block, Hospital's south edge: a sign, not the Apartments zone; new in Season 12, inside the Hospital zone since the 2026-12-09 stretch | 3708, 1053 | [you: 2026-12-09 answer; data] |
| Data Center W-edge roof on the map boundary, facing 313°: the tree garden behind (E), S11's B 25 m ahead-right on a lower roof (S11 at 340°, 140 units) | 1206, 2635 | [you: perzzon12 2:04:03; photo `2958437039_020403`] |
| Mall's glass grid roof, its N end, facing 209°: the slope going down S, the arena's blue THE FINALS tower ahead; S4's B ahead slightly left (S4 at 204°, 437 units = 31 m) | 1191, 2096 | [you: perzzon12 7:30:13; photo `2958437039_073013`] |
| Apartments' S part, light-blue roof with a pool on the left, trees ahead, the "SEOUL" arena banner beyond, facing 216°: S12's C ahead (216°, 441 units = 31 m) | 2604, 597 | [you: perzzon12 7:34:45; photo `2958437039_073445`] |

**Repeated features: don't anchor on them** [you: the answers; Mistakes]:
- **Cranes**: one in Under Construction, one over the Hospital's west block (image). A crane
  "ahead N" from the Apartments roof is Under Construction's; the one seen E from the Data
  Center roof is the Hospital's [mine].
- **Red / pink walls with a big white "A"**: the Apartments' logo roof (S5), the Data Center's
  red-white building (seen from the S at 6:11:18), pink "A" banners on towers beyond the Mall
  (6:05:23) [mine, photos]; and **red pens with giant white "THE FINALS" lettering in Under
  Construction** (S9, and a wall at (2332, 1566)) [you: commit 5:53:35, 5:53:43; photos]; the
  Data Center's red THE FINALS roof in video 0:27 [you: 2026-12-09 answer]. **Three zones have
  them: never a zone tell.** Round 2 read S9's pen as the Data Center's (video 0:27) [you: S9].
- **Red lattice cranes and red scaffold decks**: Under Construction's own (S9, S10) and the
  Hospital's; seen far off from the Data Center roof too. A crane **right beside the box** (jib
  overhead) is Under Construction [you: S10 at commit 5:57:57; the rule mine].
- **"…레지던스" (residence) signs**: the yellow "6자유도 레지던스" on S2's tower roof, and a red
  "…레지던스" banner at the foot of a billboard tower seen from Under Construction (5:57:20) that
  round 2 took for S2's tower [mine, not confirmed which tower it is].
- **Blue floors and walls with the white petal logo**: the Mall's atrium and the Hospital's
  lobby [mine].
- **Green-turf roofs**: Hospital terraces, Data Center roofs, Apartments [mine].
- **The GIMBAP PAL kiosk**: at least two, one ~9 m N of S4 (floor "5"), one at the rework view
  5gdmh (1414, 1720; floor "6") [mine; S4 you: perzzon12 7:30:19]. Round 5 anchored on the
  second and missed S4 by 34 m.
- **Hospital-style decor** (an X-ray skeleton poster, a 구내식당 cafeteria sign) is inside S12's
  Apartments building too [mine; S12 you: perzzon12 7:33:12].
- **Korean words on signs aren't zone names**: "아파트" (apartment) is on a Hospital-zone block;
  "SEOUL" banners are on the arena's edges [you: carnifex 2:35:33, 2:41:35 answers].

## Cashout Stations

`Defends` = linked Defends in all VODs [data]. S1–S6 were added by the user in round 1's
review, S7–S10 in round 2's (2026-12-09), S11–S12 in round 5's (2026-12-18). S8 is a Moving Platforms station (the app's variant
toggle); the rest are ground stations, used in every variant seen.

| Station | x, y | Zone | Defends | What's known |
|---|---|---|---|---|
| S1 | 4158, 2051 | Hospital | 1 | East block's NW part: the box on a **green rooftop terrace against a blue wall with an AC unit** (9 m ahead at 2:36:03) [mine, carnifex 2:36:03; S1 linked]. Seen from (3669, 1724) facing E, the A marker on the blue-white block ahead [you: carnifex 2:35:25; photo]. **S1 vs S3**: 190 units (13 m) apart, S3 inside on the lift lobby, S1 outdoors on the terrace; from the W (the 101 block, x ~3400–3700) they are within ~10–15° of each other: only the distance from a placed spot and indoors / outdoors tell them apart. |
| S2 | 2600, 821 | Apartments | 4 | Inside the grey residence tower E of the logo roof, behind a window, beside spawn sp18 (2618, 790): from (2795, 888) facing W it is ahead (15 m) [you: carnifex 2:38:38; photo]. **The yellow "6자유도 레지던스" sign is on this tower's roof**: the round-2 predictor stood under it at 2:49:27 with C 14 m below, and saw D on the tower's window under the sign at 3:02:42; both linked S2 [you: carnifex 2:48:55, 3:02:51 (S2); the frames mine]. Reached carrying the box from a vault on a green terrace, up a blue / teal stairwell with a big "1"; the D marker 8 m straight below through a hole in the floor at 2:38:34 [mine]. The room: white walls, a teal floor with white stripes, windows S and E, the box against a white wall (2:48:55) [mine; S2 linked]. Also used in the Under Construction and Moving Platforms variants [data]. |
| S3 | 4196, 2237 | Hospital | 2 | **Inside an elevator** in the east block's NW corner: a grey lift lobby with "100" signs over the doors [you: commit 6:13:06 ("station is inside elevator"); photo]. The broken bridge's east end is 12 m to its SW [you: commit 6:13:09]. Reached through the blue lobby with the "안내 데스크" counter (6:12:52) [mine]; carnifex 2:41:35: a white room with a curved blue counter and long windows, the box 6 m away [mine; S3 linked]. Same HUD letter (A) as S1 in the same round: not the same station. |
| S4 | 1014, 1696 | Mall | 2 | Under / in the Mall's glass grid roof, W half. From (1464, 1641) on the glass roof it's ~32 m W [you: commit 6:05:23; photo]. Our teammate plugged in there after we came through a Gateway onto a green roof (6:05:19–20) [mine]. **From the glass roof's N end** (1191, 2096) facing 209° it's 31 m ahead slightly left, down the slope [you: perzzon12 7:30:13; photo]. The box (perzzon12 7:30:19, we planted, 5 m ahead): **a blue-tiled corridor with a window at its end, weapon posters on the blue tiles, a green bin**, just S of the **GIMBAP PAL kiosk** (floor "5", "계단 STAIRS" sign) [mine, 7:30:17–19; S4 you]. The rework view qxdq (wood-slat boutique, 6 m S of the icon) is the same building. **The Mall's only icon: a Mall box is S4** unless the user adds another [you: 2026-12-18 link]. |
| S5 | 2110, 809 | Apartments | 2 | **A rooftop pen on the Apartments' red "A" logo roof**, at its south edge below the two wells: pink / red walls with the giant white "A", diamond-plate floor, red gratings, louvred AC blocks [you: commit 6:09:12, 11:44:31; photos]. Reached by climbing a red pole / wall from the W side (11:44:18–29) [mine]. Spawn sp19 (2264, 775) is 11 m E. |
| S6 | 2012, 3202 | Data Center | 5 | In the central (mint-roofed) building, by spawn sp2 (2129, 3246). One Defend's box was in the **server hall** (6:11:58), the other's on / under the **roof** with scaffold decks (11:37:29) [mine; both linked S6]. The user: "station could be at similar x, y but could be on the ground floor or on the roof" [you: commit 11:37:35]. **Both levels are S6**: the server hall and the roof are one icon, as their x, y are nearly the same [you: 2026-12-09 answer]. **So is the high scaffold deck above the roof**: "s6 could be on the roof or inside the building. due to the similar x,y coordinates I want to consider them as the same" [you: 2026-12-16 answer; aztract 0:39:45 linked S6]. **Any Data Center box near (2012, 3202), at any height (server hall, roof, scaffold deck over the roof), is S6: don't answer `none` or spend the runner-up on another level.** Third Defend: a steal in the Under Construction variant on a green-floored roof under a steel lattice, a red-white sign below (commit 5:58:38–40) [mine; S6 linked at commit 5:58:40]. Fourth (Moving Platforms, Final): the same view from the S as the user's 6:11:18 photo (C 81 m ahead over the red-white building), a Gateway, a garden with trees and lawn, a yellow-lit corridor heading E, a green stairwell door, then the blue-lit server hall with giant red lettering: the box at the start [mine; your link: commit 6:20:39 (✕ 15 m)]. The server hall is now S6 twice [your links: commit 6:11:58, 6:20:39]. Fifth (aztract R1 0:39:45, we planted it): **a high scaffold deck above the green-turf roof** with the giant SEOUL billboard on a frame, blue mesh panels, a diamond-plate floor; C 10 m ahead-left and below at 0:39:44 facing ~77°, 9 m straight below at 0:39:50; from up there facing ~224° the W garden (trees, brown dirt paths) below and the Mall's sloped glass roof beyond; facing ~77° the red lattice crane (~102°) and the cyan lettered tower just left of it (~97°), as in the user's 11:37:35 roof photo but from higher up [mine, aztract 0:39:30–50; your link: S6]. |
| S7 | 4474, 1488 | Hospital | 2 | **On the SE helipad** of the east block: a green-turf pad with a white ring line, a red-white windsock on a lamp pole, a S-facing parapet with only the arena stands beyond; the box on the pad's SW edge, 8 m ahead facing SW at the start [you: carnifex 2:46:16 (S7); the look mine, frames 2:46:16–17]. From (4326, 1590) facing NW (13 m W), white skyways over a glass-roofed atrium [you: carnifex 2:46:19; photo]. The predictor picked the helipad copy by the bearing to S2's "레지던스" sign (~250°): ✕ 3 m [data]. S1 is 46 m NNW [data]. Seen in the Under Construction variant (blue holo blocks below) [data]. **Also used in Moving Platforms** [data: commit 6:17:32]. **Reached from the NW across the roofs**: from (4025, 1988) facing 122°, on a green-turf roof with AC blocks, the glass-grid atrium roof ahead [you: commit 6:17:24; photo]; then over the glass roof, a drop facing S, and a white hospital corridor (a blood-donation banner "생명을 구하는…", a counter with a "부재중입니다" (away) sign, long windows on the E side) with B 13 → 7 m ahead facing S, the box thrown ahead at the start [mine; your link: commit 6:17:32]. **So an indoor corridor at 7 m isn't a mismatch for S7**: the pad is just S of that corridor [mine]. |
| S8 | 3744, 1672 | Hospital | 1 | **Moving Platforms only: on a moving platform**, just E of the green walkway N of the 101 tower: "marker is on moving platform. moving platforms move in a path. so the position will vary" [you: carnifex 2:57:11; photo]. The icon is one point on the path; **the box can be well off it** (round 2's ✕ was 26 m off, the path isn't known). From (3645, 1667) facing E: A 12 m ahead on a teal "THE FINALS" panelled structure, the 101 tower's lettering to the right [you: same; photo]. See `Moving Platforms.md`. |
| S9 | 2078, 2127 | Under Construction | 1 | The zone's N part: **a red-walled pen with giant white "THE FINALS" lettering and the red-white "A"**, grey concrete stairs, a concrete floor; from (2038, 2123) facing E the box is 4 m ahead [you: commit 5:53:35 (S9); photo]. From the zone's S edge (2332, 1566) facing W it's 44 m ahead-right [you: commit 5:53:43; photo]. Approached from the Mall's N side (a "VEIN 정원" garden vault at 5:52:56; A 50 m at ~88° at 5:53:25) [mine]. **Not the Data Center's or S5's red "A" walls**: same look, different zones. S10 is 27 m SSE. |
| S10 | 2273, 1802 | Under Construction | 2 | The zone's centre: **open red scaffold decks with diamond-plate floors, a red lattice crane tower right beside it** (jib overhead at 5:57:56), green-turf floor nearby; from (1978, 1926) facing E, C 27 m ahead [you: commit 5:57:57 (S10); photo]. At the box (5:59:40, 2 m) a dark concrete room by a staircase, so the box is under or inside the scaffolds [mine; S10 linked]. Both Defends are one cashout (planted 5:58:03, stolen, stolen back 5:59:44, Complete 6:00:12) [you: both linked S10]. From the ledge at (2129, 2022) facing W, C 13 m below-left [you: commit 6:00:04; photo]. |
| S11 | 1158, 2767 | Data Center | 1 | **The zone's W edge, on the map's W boundary** (outer city straight below), the fenced tree garden with brown dirt paths to its E, the Mall's glass roof to the S. From (1206, 2635) facing 313° the B marker 25 m ahead-right on a lower roof (10 m on the ground) [you: perzzon12 2:04:03 (S11); photo]. A teammate plugged in after a Gateway from the Hospital side; the box 11–14 m N / NNE of us at 2:04:07–10 on a ledge over the boundary [mine]. Seen in Moving Platforms (a ground station). **S11 vs S6**: ~70 m apart across the garden; with the garden on your left facing S you're on S11's side [mine; both you]. |
| S12 | 2348, 238 | Apartments | 1 | **The zone's S edge by the arena**: light-blue roofs with a rooftop pool, a roof garden of trees, the "SEOUL" banner on the arena edge ahead; from (2604, 597) facing 216°, C 31 m ahead [you: perzzon12 7:34:45 (S12); photo]. The box in a grey concrete room with a yellow 추락주의 sign (C 4 m at 7:35:11), reached by dropping from the roof garden; X-ray poster and cafeteria sign on the way [mine]. From S2's tower top (2600, 821) it's 45 m at 203°, the HUD 67–75 m (height) [data; the readings mine]. A teammate planted it while we were on S2's tower [mine]. **S12 vs S2 / S5**: 45 m S of S2 (203°), 44 m SSE of S5 (157°). |

## Mistakes made here

Round 1 (all predicted `none`, all right as `none`; the spots were off):

- **commit 6:05:26**: spot (3600, 2200) in the Hospital, was **S4 in the Mall, ✕ 186 m off**.
  The sloped glass roof was taken for the Hospital's glass bridge; it's the Mall's glass grid
  roof, the biggest feature on the image. The blue petal-logo atrium "like the Hospital lobby"
  confirmed the wrong zone: that decor repeats. Placed after a Gateway with no fresh anchor.
  [you: commit 6:05:23]
- **commit 6:09:15**: spot (3150, 2300) on the Hospital's west block, was **S5 on the Apartments'
  logo roof, ✕ 128 m off**. The red roof with the giant white "A" is the image's yellow logo roof
  (colour changed in the rework); the crane seen N was Under Construction's, taken for the
  Hospital's. [you: commit 6:09:12]
- **commit 6:11:58**: spot (2200, 2950), was **S6, ✕ 22 m off**. Zone right (server hall); the
  spot inside the Data Center was assumed (its NE block); S6 is the central building, W of that.
  [you: commit 6:11:18]
- **commit 6:13:07**: spot (3250, 1700) in the Hospital's west block, was **S3 in the east block,
  ✕ 77 m off**. Zone right (info desk, lifts); the blue lettered tower was assumed to be the
  west / main block. The lift lobby with "100" signs and the broken bridge are the east block's.
  [you: commit 6:13:06, 6:13:09]
- **commit 11:37:29**: spot (3250, 2380) in the Hospital, was **S6 in the Data Center, ✕ 105 m
  off**. The mint floor and scaffolds were read as Hospital ("teal roofs only in the Hospital");
  the Data Center's central building is mint on the image too. The red crane and the cyan tower
  were seen to the E, far away: they're the Hospital, not where we were. [you: commit 11:37:35]
- **commit 11:44:29**: spot (2580, 1000), was **S5, ✕ 36 m off**. Zone right, at the box at the
  start; the café / atria anchor put the player 20 m E of the truth and the ✕ 20 m further E,
  while the box was W of the wells (the user at (2178, 830)). [you: commit 11:44:31]
- **carnifex 2:35:33**: spot (2750, 1500) at the Hospital / Under Construction edge, was **S1 in
  the Hospital's east block, ✕ 106 m off**. "새빛 아파트 101" was read as the Apartments' NE
  block; it's in the Hospital. "Building in view is the east side of the Hospital zone."
  [you: carnifex 2:35:25]
- **carnifex 2:38:39**: spot (2450, 950), was **S2, ✕ 14 m off**. Zone right (Apartments);
  good enough. [you: carnifex 2:38:38]
- **carnifex 2:41:35**: spot copied from 2:35:33's (2750, 1500), was **S3, ✕ 114 m off**: the
  same HUD letter and view made it "the same station", but S3 is 13 m from S1, inside, and the
  earlier spot was wrong anyway. Never copy an unlinked Defend's spot. [you: carnifex 2:41:57]

Round 2 (8 of 8 right; no wrong station, but four spots were 18–42 m off):

- **commit 5:53:35**: `none` at (2350, 2650) in the Data Center, runner-up S6, was **new S9 in
  Under Construction, ✕ 42 m off, the zone wrong**. The red pen with giant "THE FINALS" lettering
  was matched to video 0:27 (the Data Center's red roof), and the red scaffolds and crane around
  it were put down to the variant; they're Under Construction's own. The player was placed from
  Claude's own anchor (vault 2 "~50 m N" of the Mall atrium, a garden below to the NE) at (1640,
  2625), 46 m NW of where the user stood 10 s later; the 50 m at ~88° then pushed the ✕ N of the
  zone. The A marker's distance was right (47 m from that spot), its direction wasn't. [you:
  commit 5:53:35, 5:53:43]
- **commit 5:58:03 / 5:59:44**: `none` at (2550, 1850) / (2530, 1830), was **new S10, ✕ 20 / 18 m
  off**. Zone right, from the crane right beside the box. The player at 5:58:00 was put at (2340,
  1870), 26 m E of the user's spot 3 s earlier (1978, 1926), from a "레지던스" banner tower taken
  for S2's tower; then C "15 m E" added on top. [you: commit 5:57:57]
- **commit 5:58:40**: S6, right, but **✕ 24 m off** (2250, 2970): D was placed from C's
  *estimated* spot by two markers in one frame (D 13 m at 144°, C 94 m at 162°). Even from S10's
  true spot that vector lands 20 m from S6, so a 94 m marker carries ~20 m of error. [data]
- **carnifex 2:57:05**: `none` at (3900, 1350), was **new S8 on a moving platform, ✕ 26 m**
  (the box moves, so the ✕ can't be judged exactly). The player at 2:57:08 was put at (3570,
  1150), right on the user's point for the 101 tower, 37 m S of the user's spot 3 s later (3645,
  1667): "the 101 wall right beside us" was taken as standing at the tower's point, but its
  lettered N face is ~40 m N of it. The variant (Moving Platforms) wasn't weighed: no icon was
  near, and a platform station was the likeliest kind of new one. [you: carnifex 2:57:11]
- Right and close: **carnifex 2:46:16** S7 ✕ 3 m (helipad anchor, the copy picked by a bearing to
  a [you] sign); **2:48:55** and **3:02:51** S2 ✕ 0 / 1 m (the [you] tower). [data]

Round 3 (1 of 2 right, both Moving Platforms, the Final):

- **commit 6:17:32**: `none` at (4150, 1680), runner-up S1, was **S7 on the SE helipad, ✕ 377
  units (~27–31 m) WNW**. The look (Hospital) was right. Two errors: the player was placed from
  assumed anchors (the "seoul" billboard tower, the atrium's SE corner, both [mine]); the B 25 m
  at ~135° reading at 6:17:28 fits S7 within ~10 m if the player is put ~25 m further E, where the
  user's 6:17:24 spot (4025, 1988) and 4 s of running put him. And `none` rested on "the scene at
  the box doesn't match": a white corridor with B 7 m ahead, while S7's look (the helipad) is
  [mine]; the box was thrown out of that corridor onto the pad. The predictor also leaned on
  "round 2 added icons for 5 of 8": the lean had expired (this map has 19 answers; round 3 added
  none). With an assumed anchor the rule is the nearest icon in the zone that fits, `none` as
  runner-up: S7 and S1 were both 27 m off. [you: commit 6:17:24; data]
- Right: **commit 6:20:39** S6 ✕ 15 m, from the user's 6:11:18 view re-found (81 m reading). [data]

Round 4 (1 of 1 right):

- Right: **aztract 0:39:45** S6 ✕ 6 m (at (2095, 3195)): planted ourselves, box within 10 m at
  the start, `at` = our spot + the horizontal part of the reading. The predictor kept S6 but
  wrote "zone only" and a "none" runner-up because the box was on a higher deck than the user's
  roof photo: the height difference is not a station tell in the Data Center [you: 2026-12-16
  answer]. [data]

Round 5 (2 of 3 right, all `none`; perzzon12, predicted 2026-12-18):

- **perzzon12 7:30:19**: `none` at (1490, 1690), runner-up S4, was **S4, ✕ ~476 units (34 m)**.
  Zone right (the glass roof, then the Mall's interior). The player was placed at the rework
  view 5gdmh's GIMBAP PAL kiosk (1414, 1720): **that kiosk repeats**, and the one we passed (floor
  "5", 7:30:17–18) is ~9 m N of S4's box. The user stood at the glass roof's N end (1191, 2096) 6 s
  before, with S4 31 m ahead; the predictor's spot was ~470 units E of the truth. Then `none`
  in a building with one icon, argued by "the Mall is ~100 m across", and its
  `independent_checks` were bearings to S4 *from the assumed kiosk spot*: they lean on the
  anchor, so they weren't independent. The box 5 m ahead at the start with no structural
  mismatch to S4's entry = S4. [you: perzzon12 7:30:13; S4 linked]
- **perzzon12 7:33:12**: `none` at (3300, 650) "near the 101 tower", runner-up S2, was the
  **new S12 (2348, 238), ✕ ~1040 units (74 m)**; `none` right, the zone wrong (Hospital edge, not
  the Apartments). The anchor (S2's tower roof under the 레지던스 sign) was right; **all three
  bearings were misread**: 7:32:52 the compass was hidden under the STOLE CASHOUT banner and the
  facing was assumed ~265° (the 새빛 아파트 101 lettering was in view on the right, so the facing
  was ~20–30° and the bottom-band C behind = ~205°); 7:33:26 (facing ~275°, compass read) C was
  **pinned at the left edge** and taken as "behind-left = SE", but pinned left is just left (S to
  SSW); 7:34:02 (facing ~85°) C **pinned at the right edge** low, taken as "ahead-right ~135°"
  (it was behind-right, ~205°). Three bad readings agreeing isn't a check. And the route's own
  look was not used: at 7:34:44–7:35:06 the predictor saw the light-blue roofs, the pool and the
  SEOUL banner ahead (the user's clue view, the arena's S edge), and the box 4 m away at 7:35:11:
  `at` should have come from there, not from a 70 m projection. The X-ray poster pulled the zone
  to the Hospital: decor. [you: perzzon12 7:34:45; S12 linked]
- Right: **perzzon12 2:03:35** `none` at the Data Center's W edge, ✕ 1 m from the new S11: the
  zone from the garden with dirt paths, the spot from a map-boundary ledge beside the box (a
  truly independent check) and two short readings. The runner-up S6 was wrong but harmless.
  [you: perzzon12 2:04:03]

## To check [mine]

- The GIMBAP PAL kiosk by S4 (floor "5", perzzon12 7:30:17–18) and the rework view 5gdmh's
  (floor "6", camera (1414, 1720)): two kiosks, or one kiosk on two floors with the camera spot
  off? Until answered, neither is an anchor.
- S12's room (grey concrete, yellow 추락주의 sign, 7:35:11): which building, how high? Only the
  roof-garden approach from S2's tower is seen.

- commit 6:17:24 photo: facing 122° (the user's), B is left of centre (~106°) on the white block
  beyond the glass roof, but S7 is at 138° (48 m) from the user's spot. The facing, or another
  marker? The user: angles in their notes are approximate (2026-12-15). Judgement: the
  facing was likely nearer ~140° (S7's 6:20 link and the 25 m reading both fit S7); don't use
  this photo as a bearing reference [mine].

- The cyan / light-blue tower with big vertical white lettering seen E from the Data Center
  roof (11:37:35) and the "tall blue building" the A marker was inside at 6:12:42–47: is it the
  Hospital's east block (S3's)? The answers put S3 inside the east block, and the user called
  the blue-white block "the east side of the Hospital" (carnifex 2:35:25); not yet confirmed
  that the lettered tower is the same building.
- **carnifex 3:02:51 (linked S2)**: at 3:03:06 the user is at (2396, 906) facing W with D 22 m
  ahead-left. From there S2's icon is 15 m *behind* (113°); S5 is 21 m at 251°, which fits the
  side and distance. Was the box at S5, or was the facing E? (At 3:02:41–42 D was on the
  "레지던스" tower's window, 50–55 m W.) Ask the user.
- Which tower has the red "…레지던스" banner and the contestant billboard seen from Under
  Construction (commit 5:57:20, 5:57:38–45, at 190–239°)? Round 2 took it for S2's; not
  confirmed.
- S8's path: where does the moving platform go, and how far from the icon can its box be?
- Season 12 rework, p9w7: where on the map image was the red-walled roof pen with the green
  helipad that the rework removed? **Not the east block's SE helipad**: that one is still there,
  with S7 on it [you: carnifex 2:46:16 (S7)]. Still open.
- Video 0:27 (the Data Center's red THE FINALS roof): before or after footage? Not known
  [you: 2026-12-09 answer]. If after, the Data Center kept red branding.

Removed from this list (answered 2026-12-09) [you]:
- *S5's logo-roof block, red / pink (VODs) or blue (Embark's 0g40)?*: "not sure. VOD is more
  accurate": trust the VODs' red / pink with the white "A".
- *Should the Hospital zone reach the 101 tower at (3708, 1053)?*: "yes"; the zone was stretched
  over it (x 3580–3840, y 940–1580).
- *Where are video 0:20, 0:21, 0:27?*: 0:20 is the Mall, 0:27 the Data Center, 0:21 is not Seoul
  (Skyway Stadium's Open Office: see that map).
