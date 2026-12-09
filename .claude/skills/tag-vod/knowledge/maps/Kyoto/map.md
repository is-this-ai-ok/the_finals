# Kyoto

`stations.jpg`: the map north-up with stations `S1`–`S7` and the zones (redrawn 2026-12-09 with
S1–S7; Kyoto has no spawn or vault icons in the app yet). Variants seen (tagged matches):
Suspended Structures (10), Standard Issue (6), Moving Platforms (5). [data]

**Starter file (2026-12-08)**; first review round 2026-12-09 (Perzzon R1, Appoh R1, impieux R1,
all Standard Issue, 10 Defends). Every Defend was at an icon the user added in that review
(S1–S7). Entries without `[you: …]` are still unconfirmed.

The grid is 1616.5 × 1599.7 units (map-data `gridSize`: the bounding box of the 1365 × 910
Ape Squad image turned −43.5°; one grid unit = one image pixel). **The playable island is only
~880 × 950 units** (zones span x ~373–1252, y ~318–1265), about 330 × 350 m. North (larger y)
is Hillside and Pavilion; the west edge is Training Quarters and Guest House; the south is
Entrance; the east and south-east are Cliffside and Villa Compound. The in-game compass matches
the app's north: the user's facings fit the icons every time. [you: all 10 notes, 2026-12-09]

## Scale

**~2.7 grid units per HUD metre** (middle of 2.5–3.1). Use 2.7. [data, 2026-12-09] From the
user's positions and the station's marker in their photos (long readings):

| Answer | User's spot → station | Units | Marker | u/m |
|---|---|---|---|---|
| Appoh 4:04:12 | (775, 1008) → S6 | 132 | 52 m | 2.5 |
| Perzzon 7:35:50 | (1139, 839) → S5 | 161 | 63 m (high up) | 2.6 |
| impieux 2:39:18 | (546, 797) → S1 | 120 | 45 m (on a roof) | 2.7 |

and from the predictors' marker readings between stations the user then linked: S1 → S5
700 units / 262 m = 2.7 at a bearing of 104° (read 104°) (impieux 2:38:20, 2:39:06); S3 → S4
419 / ~150 m = 2.8; S2 → S3 581 / ~190 m = 3.1 (impieux 2:43:30–2:44:05); S6 → S7 271 / 104 m = 2.6
(Appoh 4:06:08). Short readings (≤ 20 m: 1.8–3.4) scatter, as on every map. [data]

- **`station.py scale Kyoto` says "answers 11.5": wrong, don't use it.** The script keeps only
  ratios of 6–20 u/m (other maps' range), so on Kyoto it kept stray HUD numbers. Use 2.7 until
  the script is fixed. [data, 2026-12-09]
- The starter guess of 4–7 u/m (from the grid size alone) was wrong too: the 4.5 and 5 u/m used
  in round 1 put every long projection 1.7–1.9× too far (Appoh 4:06:47 landed 87 m off, in the
  wrong zone). The predictor that worked the scale out from the match's own markers (station-to-
  station distances must fit inside the island) got 2.0, the closest. [data: round 1]
- At 2.7 u/m, 15 m is ~40 units and 100 m ~270: the whole island is ~330 m across, so a marker
  over ~300 m is a misread or a pinned edge marker.

## Zones and how to recognise them

Zones are the app's (the user's) zone polygons.

| Zone | Where (grid, from the zone polygon) | What it looks like |
|---|---|---|
| **Hillside** | x ~796–1063, y ~1008–1265 (centre ~913, 1153) | The north edge: dense tall bamboo, dirt paths, small wooden huts, little red torii, white banners with a red circle; the pink arena boundary banner close on the N; reached from the S through a wooden gate; straw-and-bamboo-pole ground (S7). [you: Appoh 4:07:34 photo; the look from the predictor's frames 4:06:36–4:06:47, mine] **Bamboo isn't Bamboo Forest**: this was read as Bamboo Forest and was Hillside. |
| **Pavilion** | x ~453–803, y ~905–1188 (centre ~622, 1056) | The **red pavilion**: a two-storey red-lacquered building on stilts at the north edge of a pond, white vertical banners, red railings; inside everything is red (walls, beams, a narrow red corridor) (S6). Bamboo NE of it, autumn maples around. [you: Appoh 4:04:12 photo; impieux 2:41:32 ("red building in screen is pavilion zone")] Seen from Admin to the NW (~50–70 m). |
| **Admin** | x ~760–980, y ~902–1092 (centre ~848, 1004) | A two-storey wooden building with a balcony and dark tiled roof (S2), engawa corridors, a gold wall painting of cranes / birds; on its NE side a **covered wooden platform / walkway along a rock face** between Admin and Hillside. From the roof the pagoda (Temples) shows to the SSW, ~110 m. [you: Perzzon 7:33:24, 7:33:42 photos; impieux 2:41:32 photo] A big mossy stone retaining wall with bamboo and a red/white sponsor banner was seen here **and** at S4 (Training Quarters): not a tell. [mine: impieux 2:41:42, 2:46:01] |
| **Bamboo Forest** | x ~919–1192, y ~920–1115 (centre ~1065, 1028) | — (no answer here yet; two round-1 ✕s were put here only for the bamboo, both wrong) |
| **Cliffside** | x ~980–1217, y ~780–948 (centre ~1110, 885) | High ground on the east side looking S down over Villa Compound's grey roofs and red maples; a raised stone terrace with a zipline anchor, rocks, bamboo, a vault, a pink-and-white striped wall close to the N. [you: Perzzon 7:35:50 photo (1139, 839); the terrace from the predictor's frames 7:35:46, mine] |
| **Residential** | x ~624–842, y ~745–968 (centre ~737, 893) | Its west edge is a fence: going W over it = into Training Quarters. [you: Appoh 3:59:46] Red-and-white diagonal striped walls round a compound, seen E of Training Quarters' roofs. [mine: Perzzon 7:31:39; impieux 2:46:11 photo] |
| **Training Quarters** | x ~373–640, y ~756–918 (centre ~503, 865) | The west edge: long low buildings with **thatched (straw) roofs** with bamboo-pole ridges, small thatched huts, wooden verandas over a sandy courtyard, red maples, bamboo by the roofs; to the W the **red LED screen wall / red-white boundary = the map's edge**. [you: impieux 2:39:18 photo, Perzzon 7:30:46 photo, Appoh 3:59:46 photo] Inside (S1): a red-painted hall with red/white sun banners, tatami rooms with gold mountain murals. [mine: impieux 2:38:14–2:39:06] From the roofs the pagoda is far to the E (~100–110°, ~90 m). |
| **Temples** | x ~676–1030, y ~584–960 (centre ~839, 796) | **The five-tier pagoda** (dark wood, grey tiered roofs, a chained spire) — the user's "temples building". [you: Perzzon 7:33:42 photo] A temple with a wide wooden stage and red railings, a paved stone path and a stone wall beside the pagoda. [mine: impieux 2:43:30–35] |
| **Guest House** | x ~382–709, y ~553–792 (centre ~534, 678) | — |
| **Villa Compound** | x ~718–1252, y ~318–862 (centre ~993, 631) | A sprawl of grey-roofed houses with red maples, seen from Cliffside; S5 is upstairs in one (shoji and lattice windows). [you: Perzzon 7:35:50 ("marker inside villa compound building"), photo; the room from the predictor's frame 7:36:03, mine] |
| **Entrance** | x ~474–773, y ~353–663 (centre ~650, 528) | The south: **a jump pad and a building in the centre** of the zone; a temple gate with red/white banners and stone lanterns. [you: impieux 2:45:06, facing N, photo] High roofs at its S end look N over the whole town to the pagoda (~110 m). [you: impieux 2:44:19 photo] Dark tatami / shoji house with a garden, stone lantern and stepping stones (S3). [mine: impieux 2:43:49, 2:44:10] |

## Landmarks (coordinates)

| Landmark | x, y | Source |
|---|---|---|
| **The five-tier pagoda (Temples)**. Visible from everywhere (seen from S1, S4, S2, S3, S5 in round 1), always 90–140 m off. Its centre: **(813, 735)**, the square finial roof on the map image. | 813, 735 | in Temples [you: Perzzon 7:33:42 photo]; the spot [you: 2026-12-09 answer] |
| Red pavilion over the pond (Pavilion) = S6 | 678, 1098 | [you: Appoh 4:03:15, 4:04:12 photo] |
| Training Quarters roof (thatched, long): the user stood here in 3 answers; S1 ~45 m W, S4 ~15 m N, the red LED edge wall W | 547, 798 | [you: Perzzon 7:30:46, impieux 2:39:18, 2:46:11; photos] |
| Fence between Residential and Training Quarters (going W over it) | 630, 891 | [you: Appoh 3:59:46, facing W, photo] |
| Covered wooden platform between Admin and Hillside (the user stood on it at 893, 1039; also seen on the right from 974, 1087 facing SW) | ~893–930, 1039–1080 | [you: Perzzon 7:33:24, Appoh 4:07:34; photos] |
| Admin roof right above S2 (pagoda in the background, SSW) | 861, 1014 | [you: Perzzon 7:33:42, facing SW, photo] |
| Admin, by S2, looking NW at the red pavilion | 816, 1012 | [you: impieux 2:41:32, photo] |
| Cliffside high ground looking S into Villa Compound (S5 63 m S) | 1139, 839 | [you: Perzzon 7:35:50, photo] |
| Entrance: high roof by S3, looking N to the pagoda | 708, 432 | [you: impieux 2:44:19, photo] |
| Entrance: jump pad and central building ahead (N) | seen from 667, 515; the yellow pad on the map ~665, 565 | [you: impieux 2:45:06, photo]; the pad's spot [mine] |
| **A second pagoda, in Cliffside** (number of tiers unknown) | 1160, 874 | [you: 2026-12-09 answer]. Two pagodas, ~350 units (~130 m) apart: name which one before taking a bearing on it |

## Cashout Stations

`Defends` = linked Defends in all VODs [data]. All Standard Issue so far.

| Station | x, y | Zone | Defends | What's known |
|---|---|---|---|---|
| S1 | 436, 845 | Training Quarters | 1 | **At the west edge**, the red LED screen wall right beside it. From the Training Quarters roof (546, 797) facing W, A 45 m ahead. [you: impieux 2:39:18 photo] impieux carried the box in and plugged in himself (2:38:14–2:38:20). The building: wooden veranda over a sandy courtyard, a red-painted hall with red/white sun banners, tatami rooms with gold mountain murals. [mine: impieux 2:38:10–2:39:06] **S1 vs S4** (40 m apart, both Training Quarters): S1 is at the edge wall to the W; S4 is ~100 units E, by the Residential fence. |
| S2 | 864, 1010 | Admin | 2 | In Admin's two-storey wooden building; the user stood on its roof right above the box at (861, 1014) facing SW, the pagoda in the background. Reached along a wooden engawa corridor heading E, or from the covered platform to the NE (893, 1039). From beside it (816, 1012) facing NW, the red pavilion (S6) is in view through the window and the marker is right behind (14 m). [you: Perzzon 7:33:24, 7:33:42; impieux 2:41:32; photos] Seen from Admin, the red pavilion means Admin, not Pavilion. |
| S3 | 711, 449 | Entrance | 1 | Entrance's south end. The user stood at (708, 432) facing N, on a high roof looking N over the town to the pagoda; at (667, 515) facing N the jump pad and central building are ahead. [you: impieux 2:44:19, 2:45:06; photos] The box: in a dark house with tatami and shoji, a garden with a stone lantern and stepping stones outside. [mine: impieux 2:43:49, 2:44:10] |
| S4 | 542, 832 | Training Quarters | 3 | Training Quarters' east part, ~15 m N of the long thatched roof (547, 798); from the fence at (630, 891) facing W it's ~35 m ahead over a small thatched hut, a bigger thatched hall behind. [you: Appoh 3:59:46, Perzzon 7:30:46, impieux 2:46:11; photos] On the veranda of a thatched building, bamboo beside the roof; under the eaves of a long low building, a big mossy stone wall and a red/white banner. [mine: Perzzon 7:30:24, 7:31:13; impieux 2:46:01] From its roof the pagoda is E, ~90 m (a bearing of ~103°). The busiest station so far (3 of 10). |
| S5 | 1116, 679 | Villa Compound | 1 | Upstairs in a Villa Compound building (shoji, lattice windows). From the Cliffside high ground (1139, 839) facing S, the marker is 63 m ahead in the villas; Perzzon got down to it in ~13 s (a zipline or a jump). [you: Perzzon 7:35:50 photo; the room from the predictor's frame 7:36:03, mine] |
| S6 | 678, 1098 | Pavilion | 1 | **In the red pavilion over the pond** (two storeys, red inside, a narrow red corridor). From (775, 1008) facing NW it's 52 m across a slope of autumn trees. [you: Appoh 4:03:15, 4:04:12 photo] The only round-1 spot placed right (1 unit off): a unique building with the marker on it. |
| S7 | 944, 1152 | Hillside | 1 | In Hillside's bamboo by the north boundary, at a small hut (dense bamboo, little red torii, white red-circle banners, the pink boundary banner close to the N). From (974, 1087) facing SW the platform between Admin and Hillside is on the right. [you: Appoh 4:07:34 photo; the look from the predictor's frames, mine] ~100 m ENE of S6. |

## Mistakes made here

- **A wrong Cashout Attack tag (Appoh 4:06:08, deleted 2026-12-09)**: "near station, $18,000,
  ~13–22 m". The team had just completed a cashout and was moving to the next vault, not
  attacking: the $18,000 marker was the next station (our own cashout started there at 4:06:47).
  [you: 2026-12-09 answer]

Round 1 (2026-12-09): every answer was a new icon, so "none" was right 10 of 10; these are
about the spot (`at`), measured at 2.7 u/m.

- **Appoh 3:59:53**: ✕ (510, 575) in Entrance / Guest House, was **S4** (Training Quarters),
  96 m off. Bamboo + the boundary close to the W was read right (west edge), but the player was
  put on "the only bamboo strip by the W edge" found on the map image; bamboo is everywhere on
  Kyoto. The user's spot: (630, 891) at the Residential fence, facing W. [you: Appoh 3:59:46]
- **Appoh 4:06:47**: ✕ (1140, 1020) in Bamboo Forest, was **S7** (Hillside), 87 m off. Projected
  104 m from the red pavilion at 4.5 u/m (470 units; at 2.7 it's 280, which lands ~40 m from S7),
  and "bamboo = Bamboo Forest". Hillside is the bamboo by the north boundary. [you: Appoh 4:07:34]
- **Perzzon 7:30:23**: ✕ (695, 790) in Residential, was **S4**, 59 m off. Anchored on the pagoda
  (spot right: Temples) with its distance judged from the tier spacing: 25 m; it was ~90 m. The
  bearing (~112°) was nearly right (~103°). [you: Perzzon 7:30:46]
- **Perzzon 7:33:12**: ✕ (872, 857) in Temples, was **S2** (Admin), 57 m off. Same: the pagoda
  "26 m" away was ~110 m. [you: Perzzon 7:33:42]
- **Perzzon 7:35:58**: ✕ (843, 685) in Temples, was **S5** (Villa Compound), 101 m off. The pagoda
  "12–15 m" away at 7:35:56 was far; the player had come off the Cliffside high ground (1139, 839)
  with the box 63 m S. [you: Perzzon 7:35:50]
- **impieux 2:38:20**: ✕ (510, 1066) in Pavilion, was **S1** (Training Quarters' west edge), 86 m
  off. A marker fit at 2.0 u/m with no landmark, rotated onto the map with the pagoda taken to be
  the Pavilion's square roof (that's the red pavilion, S6). The red LED edge wall to the W said
  west edge. [you: impieux 2:39:18]
- **impieux 2:41:32**: ✕ (1164, 1026) in Bamboo Forest, was **S2** (Admin), 111 m off. Marker fit
  only, and bamboo read as Bamboo Forest; the red pavilion was in view to the NW. [you: impieux
  2:41:32]
- **impieux 2:44:10**: ✕ (1098, 648) in Villa Compound, was **S3** (Entrance), 161 m off. The
  pagoda at 2:43:30 was taken for the Cliffside square roof; with the Temples pagoda and 2.7 u/m,
  "D 123 m @190" lands ~20 m from S3. [you: impieux 2:44:19, 2:45:06]
- **impieux 2:46:01**: ✕ (1020, 938) on the Cliffside / Bamboo Forest edge, was **S4**, 181 m
  off. "B" was taken to be the 2:38:20 B (262 m ESE of A); that B was S5, this one S4: **the
  letters are reused within a round** once a cashout ends. [you: impieux 2:46:11]
- Right: **Appoh 4:03:15** ✕ (678, 1097), S6 placed 1 unit away: the red pavilion with the
  marker on it. [you: Appoh 4:04:12]

**Patterns**: (1) the scale: 4.5–5 u/m instead of 2.7; (2) the pagoda: one tall tower seen from
the whole map, its distance judged by eye 3–7× short (12–26 m for 90–140 m), and twice taken
for another square roof on the map image; (3) bamboo read as the Bamboo Forest zone (it grows in
Hillside, Training Quarters, Admin, Pavilion); (4) a marker letter followed across cashouts.

## To check [mine]

- impieux's predictor thought it saw two pagodas: there are two (Temples, Cliffside) [you:
  2026-12-09]; which one each of its sightings was isn't checked. [mine]
- The 2:38:20 "B" (impieux) was S5: 262 m at 104° from S1 lands on it at 2.7 u/m. [mine]
  [mine: the Appoh predictor]
- Kyoto's compass is faint white text, unreadable against the sky, the white stadium roof or the
  crowd; readable over dark backgrounds (indoors, eaves, dark roofs). [mine: Perzzon, impieux
  predictors]
