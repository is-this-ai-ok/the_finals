# Kyoto

`stations.jpg`: the map north-up with stations `S1`–`S7` and the zones (redrawn 2026-12-09 with
S1–S7; Kyoto has no spawn or vault icons in the app yet). Redrawn 2026-12-10 with S1–S11. Variants seen (tagged matches):
Suspended Structures (10), Standard Issue (6), Moving Platforms (5). [data]

**Starter file (2026-12-08)**; first review round 2026-12-09 (Perzzon R1, Appoh R1, impieux R1,
all Standard Issue, 10 Defends). Every Defend was at an icon the user added in that review
(S1–S7). Round 2 (2026-12-09, carnifexGG R1 Standard Issue, R2 Suspended Structures, Final
Moving Platforms, 10 Defends): 10 of 10 right, 4 of them "none" at new icons S8–S11 (S9, S10 on
suspended structures: `Suspended Structures.md`). Entries without `[you: …]` are still
unconfirmed.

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

- `station.py scale Kyoto` once said "answers 11.5" (it kept only 6–20 u/m ratios); **fixed: it
  now says 2.9 (middle half 2.3–3.1, n=6)**, which agrees with this table. Use the script's
  figure (2.7–2.9). [data, 2026-12-09]
- Round 2's long marker readings between stations the user linked: S2 → S5 416 units / 148 m =
  2.8 (carnifex 0:47:27); S6 → S5 606 / ~202 m = 3.0 (0:45:50, from the pavilion gallery);
  S10 → S5 554 / 195 m = 2.8 (1:00:47). [data] **The scale held; the bearings didn't**: see the next
  point.
- **On carnifexGG's stream, bearings off the screen centre come out ~1.7× too small** with a
  100° FOV: marker read at 338° vs 323° real (0:47:27), 122° vs 134° (0:45:50), 119° vs 130°
  (1:00:47); each offset from the heading was ~0.6 of the real one, always toward the centre
  (the FOV is ~125–130°, as the Round 2 predictor found from the B marker, f ≈ 450 px on 1920). A
  11–15° error on a 150–200 m back-projection moves the ✕ 30–45 m sideways. [data: S2, S5, S6,
  S10 all linked] Calibrate the FOV on each stream before taking a bearing from a screen offset.
- The starter guess of 4–7 u/m (from the grid size alone) was wrong too: the 4.5 and 5 u/m used
  in round 1 put every long projection 1.7–1.9× too far (Appoh 4:06:47 landed 87 m off, in the
  wrong zone). The predictor that worked the scale out from the match's own markers (station-to-
  station distances must fit inside the island) got 2.0, the closest. [data: round 1]
- At 2.7 u/m, 15 m is ~40 units and 100 m ~270: the whole island is ~330 m across, so a marker
  over ~300 m is a misread or a pinned edge marker.

## Zones and how to recognise them

Zones are the app's (the user's) zone polygons. Answers so far by zone: Training Quarters 6,
Villa Compound 5, Admin 3, Entrance 3, Pavilion 2, Hillside 1; none yet in Bamboo Forest,
Cliffside, Residential, Temples or Guest House. [data]

| Zone | Where (grid, from the zone polygon) | What it looks like |
|---|---|---|
| **Hillside** | x ~796–1063, y ~1008–1265 (centre ~913, 1153) | The north edge: dense tall bamboo, dirt paths, small wooden huts, little red torii, white banners with a red circle; the pink arena boundary banner close on the N; reached from the S through a wooden gate; straw-and-bamboo-pole ground (S7). [you: Appoh 4:07:34 photo; the look from the predictor's frames 4:06:36–4:06:47, mine] **Bamboo isn't Bamboo Forest**: this was read as Bamboo Forest and was Hillside. |
| **Pavilion** | x ~453–803, y ~905–1188 (centre ~622, 1056) | The **red pavilion**: a two-storey red-lacquered building on stilts at the north edge of a pond, white vertical banners, red railings; inside everything is red (walls, beams, a narrow red corridor) (S6). Bamboo NE of it, autumn maples around. [you: Appoh 4:04:12 photo; impieux 2:41:32 ("red building in screen is pavilion zone")] Seen from Admin to the NW (~50–70 m). In Suspended Structures a red frame structure (S10) hangs over the pond ~24 m S of the pavilion. [you: carnifex 1:00:35 photo] |
| **Admin** | x ~760–980, y ~902–1092 (centre ~848, 1004) | A two-storey wooden building with a balcony and dark tiled roof (S2), engawa corridors, a gold wall painting of cranes / birds; on its NE side a **covered wooden platform / walkway along a rock face** between Admin and Hillside. From the roof the pagoda (Temples) shows to the SSW, ~110 m. [you: Perzzon 7:33:24, 7:33:42 photos; impieux 2:41:32 photo] A big mossy stone retaining wall with bamboo and a red/white sponsor banner was seen here **and** at S4 (Training Quarters): not a tell. [mine: impieux 2:41:42, 2:46:01] |
| **Bamboo Forest** | x ~919–1192, y ~920–1115 (centre ~1065, 1028) | — (no answer here yet; two round-1 ✕s were put here only for the bamboo, both wrong) |
| **Cliffside** | x ~980–1217, y ~780–948 (centre ~1110, 885) | High ground on the east side looking S down over Villa Compound's grey roofs and red maples; a raised stone terrace with a zipline anchor, rocks, bamboo, a vault, a pink-and-white striped wall close to the N. [you: Perzzon 7:35:50 photo (1139, 839); the terrace from the predictor's frames 7:35:46, mine] |
| **Residential** | x ~624–842, y ~745–968 (centre ~737, 893) | Its west edge is a fence: going W over it = into Training Quarters. [you: Appoh 3:59:46] Red-and-white diagonal striped walls round a compound, seen E of Training Quarters' roofs. [mine: Perzzon 7:31:39; impieux 2:46:11 photo] |
| **Training Quarters** | x ~373–640, y ~756–918 (centre ~503, 865) | The west edge: long low buildings with **thatched (straw) roofs** with bamboo-pole ridges, small thatched huts, wooden verandas over a sandy courtyard, red maples, bamboo by the roofs; to the W the **red LED screen wall / red-white boundary = the map's edge**. [you: impieux 2:39:18 photo, Perzzon 7:30:46 photo, Appoh 3:59:46 photo] Inside (S1): a red-painted hall with red/white sun banners, tatami rooms with gold mountain murals. [mine: impieux 2:38:14–2:39:06] From the roofs the pagoda is far to the E (~100–110°, ~90 m). **Thatch isn't only here**: thatched roofs sit right under S9 in Entrance's NW part (634, 520). [you: carnifex 0:57:25 photo] Thatch + the W edge wall = Training Quarters; thatch alone isn't. |
| **Temples** | x ~676–1030, y ~584–960 (centre ~839, 796) | **The five-tier pagoda** (dark wood, grey tiered roofs, a chained spire) — the user's "temples building". [you: Perzzon 7:33:42 photo] Its look changes with the light: red-and-white walls under grey roofs in the afternoon fog, lit wooden tiers at night; from the SW, stone steps up to a gate with red banners at its foot. [mine: carnifex 0:46:00, 1:12:12] Seen from S1, S2, S3, S4, S5, S8, S9, S11: it places nothing but a bearing. A temple with a wide wooden stage and red railings, a paved stone path and a stone wall beside the pagoda. [mine: impieux 2:43:30–35] |
| **Guest House** | x ~382–709, y ~553–792 (centre ~534, 678) | — |
| **Villa Compound** | x ~718–1252, y ~318–862 (centre ~993, 631) | A sprawl of grey-roofed houses with red maples, seen from Cliffside; S5 is upstairs in one (shoji and lattice windows). [you: Perzzon 7:35:50 ("marker inside villa compound building"), photo; the room from the predictor's frame 7:36:03, mine] **A pond inside the compound**, W / NW of S5: from (1083, 694) facing NW it's on the left, the Temples pagoda and a big red-railed temple hall ahead. [you: carnifex 1:01:50 photo] Its SW part: long grey-roofed buildings, red maples, the user on a grey tiled roof at (832, 465) with S8 ~33 m NE. [you: carnifex 0:51:11 photo] A pond with a red arched bridge was seen from S8's gallery too (0:51:51): one pond or two isn't known. [mine] Two stations so far, S5 and S8, ~99 m apart. |
| **Entrance** | x ~474–773, y ~353–663 (centre ~650, 528) | The south: **a jump pad and a building in the centre** of the zone; a temple gate with red/white banners and stone lanterns. [you: impieux 2:45:06, facing N, photo] High roofs at its S end look N over the whole town to the pagoda (~110 m). [you: impieux 2:44:19 photo] Dark tatami / shoji house with a garden, stone lantern and stepping stones (S3). [mine: impieux 2:43:49, 2:44:10] Three stations: S3 at the S end, S11 (697, 600) ~56 m N of it, near the central building and the jump pad, and S9 (Suspended Structures) over thatched roofs at (634, 520). [you: 2026-12-09 answers] From (641, 629) facing E the Temples pagoda is on the left. [you: carnifex 1:11:52 photo] |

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
| Villa Compound SW: grey tiled roof, S8's long grey-roofed building ~33 m NE, a red maple | 832, 465 | [you: carnifex 0:51:11 facing NE, photo] |
| Villa Compound pond (on the left from here, facing NW; the Temples pagoda ahead); S5 ~13 m | 1083, 694 | [you: carnifex 1:01:50, photo] |
| Entrance roof, facing E: the pagoda on the left (bearing ~58°), a white-walled hall with a curved roof ahead | 641, 629 | [you: carnifex 1:11:52, photo] |
| Red suspended structure S9 (Suspended Structures), thatched roofs below | 637, 528 | [you: carnifex 0:57:25, photo] |
| Beside the red suspended structure S10, the red pavilion and the pond on the left (facing NE) | 650, 977 | [you: carnifex 1:00:35, photo] |
| **A second pagoda, in Cliffside** (number of tiers unknown) | 1160, 874 | [you: 2026-12-09 answer]. Two pagodas, ~350 units (~130 m) apart: name which one before taking a bearing on it |

## Cashout Stations

`Defends` = linked Defends in all VODs [data]. S9 and S10 are Suspended Structures only; the others are ground stations (S5 used in all three variants).

| Station | x, y | Zone | Defends | What's known |
|---|---|---|---|---|
| S1 | 436, 845 | Training Quarters | 3 | **At the west edge**, the red LED screen wall right beside it. From the Training Quarters roof (546, 797) facing W, A 45 m ahead. [you: impieux 2:39:18 photo] impieux carried the box in and plugged in himself (2:38:14–2:38:20). The building: wooden veranda over a sandy courtyard, a red-painted hall with red/white sun banners, tatami rooms with gold mountain murals. [mine: impieux 2:38:10–2:39:06] **S1 vs S4** (40 m apart, both Training Quarters): S1 is at the edge wall to the W; S4 is ~100 units E, by the Residential fence. carnifex twice (0:48:25 plug-in, 0:50:03 steal): jumping off a thatched roof facing WNW with C 32 m ahead, a thatched building with a red/white sun banner and the pink 'Kyoto' boundary wall beyond; the box in a dark tatami room with gold murals; outside it the boundary wall and a mossy stone wall [mine: carnifex frames; S1 linked, ✕ 7–9 m]. |
| S2 | 864, 1010 | Admin | 3 | In Admin's two-storey wooden building; the user stood on its roof right above the box at (861, 1014) facing SW, the pagoda in the background. Reached along a wooden engawa corridor heading E, or from the covered platform to the NE (893, 1039). From beside it (816, 1012) facing NW, the red pavilion (S6) is in view through the window and the marker is right behind (14 m). [you: Perzzon 7:33:24, 7:33:42; impieux 2:41:32; photos] Seen from Admin, the red pavilion means Admin, not Pavilion. From the red pavilion's gallery facing ESE, A ~55 m ahead on the two-storey wooden building across the pond; then on S2's grey tiled roof with the box right below, the pagoda ahead [mine: carnifex 0:45:50–0:46:00; S2 linked, ✕ 11 m]. |
| S3 | 711, 449 | Entrance | 1 | Entrance's south end. The user stood at (708, 432) facing N, on a high roof looking N over the town to the pagoda; at (667, 515) facing N the jump pad and central building are ahead. [you: impieux 2:44:19, 2:45:06; photos] The box: in a dark house with tatami and shoji, a garden with a stone lantern and stepping stones outside. [mine: impieux 2:43:49, 2:44:10] |
| S4 | 542, 832 | Training Quarters | 3 | Training Quarters' east part, ~15 m N of the long thatched roof (547, 798); from the fence at (630, 891) facing W it's ~35 m ahead over a small thatched hut, a bigger thatched hall behind. [you: Appoh 3:59:46, Perzzon 7:30:46, impieux 2:46:11; photos] On the veranda of a thatched building, bamboo beside the roof; under the eaves of a long low building, a big mossy stone wall and a red/white banner. [mine: Perzzon 7:30:24, 7:31:13; impieux 2:46:01] From its roof the pagoda is E, ~90 m (a bearing of ~103°). 3 of 20 answers (S5 has 4). |
| S5 | 1116, 679 | Villa Compound | 4 | Upstairs in a Villa Compound building (shoji, lattice windows). From the Cliffside high ground (1139, 839) facing S, the marker is 63 m ahead in the villas; Perzzon got down to it in ~13 s (a zipline or a jump). [you: Perzzon 7:35:50 photo; the room from the predictor's frame 7:36:03, mine] From (1083, 694) facing NW, the pond on the left, D 12 m. [you: carnifex 1:01:50 photo] Used in all three variants (Standard Issue, Suspended Structures, Moving Platforms). [data] The house, from three linked Defends: a dark tatami hall with paper lanterns and red/gold murals of women in kimono; an upstairs tatami room with shoji and a lattice window over grey roofs and a red maple; red-carpet engawa corridors, a red-lit room with a round window, a courtyard with a balconied wing opposite, red THE FINALS banners at ground level to the S / SW; **through a W window the Temples pagoda over a sand garden (bearing ~280°, 114 m)**. Reached from the Temples side by a jump pad that launches E over the pond. [mine: carnifex 0:47:23–29, 1:01:09–45, 1:08:41–1:09:11; all three predicted S5 and right, ✕ 2–24 m] |
| S6 | 678, 1098 | Pavilion | 1 | **In the red pavilion over the pond** (two storeys, red inside, a narrow red corridor). From (775, 1008) facing NW it's 52 m across a slope of autumn trees. [you: Appoh 4:03:15, 4:04:12 photo] The only round-1 spot placed right (1 unit off): a unique building with the marker on it. |
| S7 | 944, 1152 | Hillside | 1 | In Hillside's bamboo by the north boundary, at a small hut (dense bamboo, little red torii, white red-circle banners, the pink boundary banner close to the N). From (974, 1087) facing SW the platform between Admin and Hillside is on the right. [you: Appoh 4:07:34 photo; the look from the predictor's frames, mine] ~100 m ENE of S6. |
| S8 | 907, 514 | Villa Compound | 1 | **Added in round 2.** Villa Compound's SW part: from (832, 465) facing NE, on a grey tiled roof, the box (D, the enemy's) ~33 m ahead in a long grey-roofed building, a red maple on the left. [you: carnifex 0:51:11 photo] At the steal: a red-railed upper gallery with the box right below, a pond with a red arched bridge, a big red THE FINALS wall, the Temples pagoda at ~330° (really 337°, 89 m). [mine: carnifex 0:51:51] **S8 vs S5**: ~99 m apart, both Villa Compound; S8 is the SW one, nearer Entrance (S3 76 m SW, S11 84 m W). [data] |
| S9 | 634, 520 | Entrance | 1 | **Suspended Structures only**: on a red suspended structure over thatched roofs. See `Suspended Structures.md`. [you: carnifex 0:57:25 photo] |
| S10 | 690, 1034 | Pavilion | 1 | **Suspended Structures only**: on a red suspended structure above the Pavilion pond, 24 m S of S6. See `Suspended Structures.md`. [you: carnifex 1:00:35 photo] |
| S11 | 697, 600 | Entrance | 1 | **Added in round 2** (carnifex Final, Moving Platforms; no variant flag on the icon). Entrance's middle: ~56 m N of S3, ~38 m NE of S9, ~17 m N of the Entrance jump pad (~665, 565, mine). A teammate (GiantDevice) carried the box in and plugged it in at 1:12:02. The user stood at (641, 629) facing E 10 s before, the pagoda on the left. [you: carnifex 1:11:52 photo] **Unclear**: in that photo the C marker reads 58 m ahead and the yellow "2" diamond with $25,000 (the carrier) 30 m ahead-right, while S11 is 23 m from the user's spot: asked. [mine] |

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

Round 2 (2026-12-09, carnifexGG 0:44:10 R1, 0:56:21 R2, 1:07:28 Final): **10 of 10 right**
(6 at icons, 4 "none" at new S8–S11). Measured at 2.7 u/m:

- **carnifex 1:12:02**: "none" right (new **S11**, Entrance), but ✕ (945, 560) in Villa Compound,
  **93 m off**, zone wrong, runner-up S5. A teammate carried the box and plugged in; the predictor
  said "the player never got closer than ~60 m" and placed from 1:12:32, 30 s after the start,
  with the player put at the pagoda's steps and the marker read at ~143° (likely near the
  screen's edge, and with this stream's offsets ~1.7× small). The user's photo at 1:11:52 (−10 s)
  has the player on an Entrance roof at (641, 629) facing E, the carrier 30 m ahead-right.
  [you: carnifex 1:11:52] Place a teammate's plug-in from the frames just before the start,
  where the carrier (the yellow numbered diamond with the $ amount) is closest.
- **carnifex 1:00:52**: "none" right (new S10, suspended, above the Pavilion pond), ✕ 41 m S of it;
  the red pavilion beside the structure wasn't used. See `Suspended Structures.md`.
- **carnifex 0:51:51**: "none" right (new **S8**), ✕ (905, 592), **29 m N** of S8, runner-up S5.
  The bearing on the pagoda (~329°, really 337°) was good; its distance was **assumed 50–60 m,
  really 89 m**: the round-1 pagoda mistake again, though `general.md` already says it gives a
  bearing only. On that bearing line, S8 lies 12 m off it; a second bearing or the 0:51:41 marker
  reading (D 30 m at ~73°) from a placed spot was needed for the distance. [you: carnifex 0:51:11]
- **carnifex 0:47:29**: S5 right, but ✕ (1050, 685) **24 m W** of it. Back-projected 148 m from A
  (S2, predicted, not linked then) at 338°; really 323° from S5. The look (a tatami hall with
  red/gold kimono murals) decided it. [data]
- Right and well placed: 0:45:54 S2 (✕ 11 m), 0:48:25 / 0:50:03 S1 (9 / 7 m), 0:57:24 S9 (9 m),
  1:01:48 S5 (2 m), 1:09:01 S5 (9 m).

**Round 2 patterns**: (1) screen-offset bearings on this stream 11–15° too close to the heading
(three linked pairs, all the same way: see Scale); the scale itself (2.7–2.9) held; (2) the pagoda's
distance judged again (0:51:51); (3) a confirmed landmark beside us not used while a long
back-projection was (1:00:52: the red pavilion); (4) a teammate's plug-in placed from frames
after the player had run off (1:12:02). What worked: the S5 house matched by its look three
times; suspended stations answered "none" (no icon on a structure); short readings (≤ 32 m) from
a user-confirmed roof or wall.

## To check [mine]

- impieux's predictor thought it saw two pagodas: there are two (Temples, Cliffside) [you:
  2026-12-09]; which one each of its sightings was isn't checked. [mine]
- The 2:38:20 "B" (impieux) was S5: 262 m at 104° from S1 lands on it at 2.7 u/m. [mine]
  [mine: the Appoh predictor]
- A yellow diamond with a number and a $ amount (e.g. "2 $25000") is a teammate carrying the
  box (the number is his slot in the team list), not a station. [mine: carnifex 1:11:52 photo,
  GiantDevice's "2"]
- Kyoto's Moving Platforms: no station on a platform yet (S5, S11 were ground icons in the
  Final). [data]
- A Mt-Fuji mural house (vault 1) ~50–60 m NNW of S9; a jump pad on the Temples side of the
  plaza launching E over the Villa Compound pond toward S5 (~85 m). [mine: carnifex 0:57:00, 1:01:09]
- A two-tier pagoda (tahoto) seen outside the pink boundary at night (1:08:26): the Cliffside
  one or off-map scenery. [mine]
- Kyoto's compass is faint white text, unreadable against the sky, the white stadium roof or the
  crowd; readable over dark backgrounds (indoors, eaves, dark roofs). [mine: Perzzon, impieux
  predictors]
