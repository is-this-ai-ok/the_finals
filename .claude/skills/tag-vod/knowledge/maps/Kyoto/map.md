# Kyoto

`stations.jpg`: the map north-up with stations `S1`–`S7` and the zones (redrawn 2026-12-09 with
S1–S7; Kyoto has no spawn or vault icons in the app yet). Redrawn 2026-12-10 with S1–S11; **S12–S19 (added 2026-12-15 and 2026-12-16) aren't on it yet**: use the station table. Variants seen (tagged matches):
Suspended Structures (10), Standard Issue (6), Moving Platforms (5). [data]

**Starter file (2026-12-08)**; first review round 2026-12-09 (Perzzon R1, Appoh R1, impieux R1,
all Standard Issue, 10 Defends). Every Defend was at an icon the user added in that review
(S1–S7). Round 2 (2026-12-09, carnifexGG R1 Standard Issue, R2 Suspended Structures, Final
Moving Platforms, 10 Defends): 10 of 10 right, 4 of them "none" at new icons S8–S11 (S9, S10 on
suspended structures: `Suspended Structures.md`). Round 3 (2026-12-15 review of the
2026-12-10 predictions: lamp R1 Moving Platforms + R2 Suspended Structures, Appoh R2 + Final,
Perzzon R2 + Final, carnifexGG 5:37–5:43 Final; 15 Defends, all predicted "none"): 12 right at
new icons S12–S16 (S12, S14 suspended, S15, S16 moving platforms: `Suspended Structures.md`,
`Moving Platforms.md`; S13 a ground station in Guest House), 3 misses at S9, S2, S4. Round 4
(2026-12-16 answers: digcron R2, luiboolin Final, notbubbaa_ Final; 3 Defends): 1 right (S10),
2 misses whose runner-up `none` was right, at new icons S18 (Guest House, ground) and S19
(a Villa Compound NE platform). Round 5 (2026-12-18 answer: EkaZo Final, Standard Issue, snow;
1 Defend): a miss, "none" in Residential, was the old **S4**. Entries without `[you: …]` are still unconfirmed.

VOD short names used here (not yet in README's list): **lamp** = `2026-11-18_twitch_2932592999`,
**digcron** = `2026-12-09_twitch_2953549055`, **luiboolin** = `2026-12-10_twitch_2955123035`,
**notbubbaa_** = `2026-12-14_twitch_2958849301`, **EkaZo** = `2026-12-17_yt_MAeoUOidm14`.

The grid is 1616.5 × 1599.7 units (map-data `gridSize`: the bounding box of the 1365 × 910
Ape Squad image turned −43.5°; one grid unit = one image pixel). **The playable island is only
~880 × 950 units** (zones span x ~373–1252, y ~318–1265), about 330 × 350 m. North (larger y)
is Hillside and Pavilion; the west edge is Training Quarters and Guest House; the south is
Entrance; the east and south-east are Cliffside and Villa Compound. The in-game compass matches
the app's north: the user's facings fit the icons every time. [you: all 10 notes, 2026-12-09]

## Scale

**~2.7 grid units per HUD metre** (middle of 2.5–3.1). Use 2.7. [data, 2026-12-09] Round 3's long readings give 2.9–3.0: **use 2.9** (below). [data, 2026-12-15] From the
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
- **Round 3 (2026-12-15) held 2.9–3.0** from the user's spots against the marker in their photos:
  Appoh 4:22:29 (813, 610) → S14 140 units / A 47 m = 3.0; Perzzon 7:57:59 (877, 852) → S12 89 /
  A 30 m = 3.0; carnifex 5:37:07 (1000, 883) → S12 52 / A 17 m = 3.1; Perzzon 7:49:50 (892, 1028)
  → S2 33 / A 12 m = 2.75; carnifex 5:40:16 (550, 798) → S13 132 / the carrier ~53 m = 2.5 (from
  a high roof: height). Use **2.9**. [data] (On a suspended structure or a moving platform the
  icon isn't always where the box is: those don't calibrate anything.)
- **Field of view, checked on the user's facings (2026-12-15)**: carnifexGG **~125°** again
  (5:40:16: the pagoda 55° left of the 159° facing is at 470 px of 640 from centre, f ≈ 333 px on
  a 1280 frame; 5:37:07: A 49° right lands on S12 within 4°). lamp **~120°** (0:25:25: the pagoda
  49° right of the 339° facing at 430 px, f ≈ 375). [data] With 100° assumed both streams read
  offsets ~0.6–0.7 of the real angle. EkaZo **~120°** (the predictor's pagoda check at 1:09:30). [mine]
- **Round 5 (2026-12-18) held it again**: EkaZo 1:05:33, inside the big temple hall (~877, 852),
  A pinned at the left edge facing N reads **121 m**; S4 is 335 units W = 2.8 u/m. In the same
  match the predictor read A at 220 m from S5's house (1:03:52); S5 → S4 is 594 units = 2.7.
  [data: S4 linked] **Why Kyoto's scale looks odd next to other maps (12–19 u/m)**: Kyoto's grid
  is the Ape Squad image's own pixels (1616 units across), not the larger grid the other maps
  use; ~2.9 is right for it, checked against the user's spots 11 times. [data]

## Spawns

The first 4 Spawn icons, made by the user in the 2026-12-21 review (Attack round r6, lamp R2
Suspended Structures 0:15:50); photos on the icons (`spawn.py evidence Kyoto`).
- **sp1 (761, 795), Residential's SE edge by Temples**: team respawn; facing ~73°, S12 (A) ~72–75 m
  at ~61°, the route over the big temple hall roof. [you: lamp 0:17:15, photo `mxxtm2q35wrhm.jpg`;
  predicted "none" ✕ ~0.5 m]
- **sp2 (1036, 1066)**: a coin-in, before the 0:18:09 S12 Attack. [you: lamp 0:18:17, photo
  `mxxtmo3d4xjdc.jpg`; the detector missed it then (the countdown went unread under other text)]
- **sp3 (1069, 554), Villa Compound east of the pond (~35 m S of S5)**: a coin-in; upstairs in a
  dark tatami room, D (S14) 51 m at ~281°. [you: lamp 0:21:54, photo `mxxtqfqqae170.jpg`;
  predicted "none" ✕ ~15 m]
- **sp4 (885, 407), Villa Compound south**: team respawn; A (S9) ~76–79 m, the Temples pagoda
  40–41° clockwise of A (no compass digits under a bright sky). [you: lamp 0:23:47, photo
  `mxxtrxm97qy7x.jpg`; predicted "none" ✕ ~6 m]

- **sp5 (1140, 720), Villa Compound, in S5's house area** (new, 2026-12-22): a match start. A
  dark tatami room with shoji, facing ~315°; vault 1 ~92 m WNW (the all-red big temple hall),
  the five-tier pagoda ~20° left of it outside. [you: luiboolin 3:43:15, photo `mxzivut0z6fsj.jpg`;
  predicted "none" ✕ ~17 m; sp3 rejected on the pagoda bearing: right]
- **sp6 (809, 787), Temples, ~18 m E of sp1** (new, 2026-12-22): a respawn beside an ornate
  red-and-gold temple hall on a stone base, stone lanterns, a rope barrier; facing ~150°.
  [you: luiboolin 3:46:20, photo `mxzizbm04rdgw.jpg`; predicted sp1 (wrong), ✕ ~14 m] **sp6 vs
  sp1**: 18 m apart, one marker can't split them; sp1's photo is a wooden veranda (autumn), sp6
  the temple hall's stone base.
- **sp7 (483, 629), Guest House** (new, 2026-12-22): a respawn up stone steps, a red-white wall
  on the left, a wooden building on the right; B 33 m ahead. [you: luiboolin 3:47:46, photo
  `mxzj2siswzfcb.jpg`; predicted "none" ✕ ~47 m] **Asked** (Questions tab): from here S1 and S4
  are both ~80 m, not 33.
- **sp8 (776, 970), Admin** (new, 2026-12-22): a respawn in a snowy courtyard with a decorated
  Christmas tree, a red THE FINALS lettered rim wall, a small 3-tier pagoda ahead-left; B (S4)
  99 m behind after the jump pad (facing E). [you: luiboolin 3:48:39, photo `mxzj6e8ncko0z.jpg`;
  predicted sp1 (wrong), ✕ ~50 m: the 99 m circle was right, the pick slid along it to sp1]

Spawn predictions here: 6 right of 8 ("none" ×5 right: sp1, sp3, sp4, sp5, sp7; sp2 right; sp6 and
sp8 wrong, both given sp1 with a look that wasn't sp1's photo) [data].

## Attack round b1 (2026-12-22: luiboolin Final 3:43:15, Moving Platforms, snow)

- **Stations 4 of 5** (+ the 3:48:39 "not an attack?" flag right): 3:44:37 and 3:45:10 S19 from
  the chain (after steal, our S19 platform box); 3:46:50 S4 was the runner-up (predicted S1),
  3:47:46 linked S1 (asked: same B cashout as 3:46:50). Spawns 3 of 5 (sp5, sp7 "none", sp2
  right; sp6, sp8 wrong). [you; data]
- **The miss: B trilaterated between S1 and S4 (40 m apart) from 222 m and 210 m readings at
  2.9 u/m**. At ~2.65 the same readings land on S4; and the predictor had B at 41 m by 3:47:00
  (the user's spot then: the fence at (629, 884), facing W: S4's own reference view) and didn't
  use it. Long readings can't split stations 40 m apart; the shortest reading from a placed spot
  does. [you: 3:47:02 note; data]
- **Scale from this match, B = S4 at 4 linked spawns**: sp5 610 u / 222 m = 2.75, sp2 546 / 210
  = 2.6, sp6 271 / 106 = 2.55, sp8 272 / 99 = 2.75 (S1 would need 3.05–3.65). A snowy Final:
  ~2.65, the low end of 2.7–2.9. [data]
- The match drop-in (3:43:15) isn't an Attack's spawn: "first thing is to go to the vault then
  cashout attack" [you]; `attack.py attempts` now leaves it out.

## Attack round r6 (2026-12-21: lamp 0:15:50, impieux 2:37:12, carnifex 0:44:10)

- **Stations 10 of 10**: 9 from the chain (all your Defends linked), carnifex 0:46:29 checked on
  frames (S5: we left our S2 box before it was stolen and went for B), impieux 2:47:09 S5 from the
  S4 marker + the pagoda line (likely). Spawns 3 of 3 "none" right (new sp1, sp3, sp4). [you; data]
- At 2.9 u/m the S2 → S5 reading (148 m, 416 u) gave 2.81: the scale holds. [data]

## Zones and how to recognise them

Zones are the app's (the user's) zone polygons. Answers so far by zone (39, after round 5):
Villa Compound 13 (S14 alone 6), Training Quarters 8, Admin 5, Entrance 4, Temples 3, Pavilion 3,
Guest House 2, Hillside 1; none yet in Bamboo Forest, Cliffside or Residential. [data]

| Zone | Where (grid, from the zone polygon) | What it looks like |
|---|---|---|
| **Hillside** | x ~796–1063, y ~1008–1265 (centre ~913, 1153) | The north edge: dense tall bamboo, dirt paths, small wooden huts, little red torii, white banners with a red circle; the pink arena boundary banner close on the N; reached from the S through a wooden gate; straw-and-bamboo-pole ground (S7). [you: Appoh 4:07:34 photo; the look from the predictor's frames 4:06:36–4:06:47, mine] **Bamboo isn't Bamboo Forest**: this was read as Bamboo Forest and was Hillside. |
| **Pavilion** | x ~453–803, y ~905–1188 (centre ~622, 1056) | The **red pavilion**: a two-storey red-lacquered building on stilts at the north edge of a pond, white vertical banners, red railings; inside everything is red (walls, beams, a narrow red corridor) (S6). Bamboo NE of it, autumn maples around. [you: Appoh 4:04:12 photo; impieux 2:41:32 ("red building in screen is pavilion zone")] Seen from Admin to the NW (~50–70 m). In Suspended Structures a red frame structure (S10) hangs over the pond ~24 m S of the pavilion. [you: carnifex 1:00:35 photo] |
| **Admin** | x ~760–980, y ~902–1092 (centre ~848, 1004) | A two-storey wooden building with a balcony and dark tiled roof (S2), engawa corridors, a gold wall painting of cranes / birds; on its NE side a **covered wooden platform / walkway along a rock face** between Admin and Hillside. From the roof the pagoda (Temples) shows to the SSW, ~110 m. [you: Perzzon 7:33:24, 7:33:42 photos; impieux 2:41:32 photo] A big mossy stone retaining wall with bamboo and a red/white sponsor banner was seen here **and** at S4 (Training Quarters): not a tell. [mine: impieux 2:41:42, 2:46:01] From the covered walkway (892, 1028) facing NE (35°): wooden roof beams overhead, a mossy rock face and a dirt path below, the pink boundary banner to the N; S2 11 m behind-left (the marker pinned at the left edge). [you: Perzzon 7:49:50 photo] In Moving Platforms a platform circles Admin and Temples (S16, `Moving Platforms.md`): from (915, 1008) facing ENE (74°) on the bamboo slope by the pink boundary wall, it passes right below. [you: lamp 0:13:58 photo] |
| **Bamboo Forest** | x ~919–1192, y ~920–1115 (centre ~1065, 1028) | — (no answer here yet; two round-1 ✕s were put here only for the bamboo, both wrong) |
| **Cliffside** | x ~980–1217, y ~780–948 (centre ~1110, 885) | High ground on the east side looking S down over Villa Compound's grey roofs and red maples; a raised stone terrace with a zipline anchor, rocks, bamboo, a vault, a pink-and-white striped wall close to the N. [you: Perzzon 7:35:50 photo (1139, 839); the terrace from the predictor's frames 7:35:46, mine] |
| **Residential** | x ~624–842, y ~745–968 (centre ~737, 893) | Its west edge is a fence: going W over it = into Training Quarters. [you: Appoh 3:59:46] Red-and-white diagonal striped walls round a compound, seen E of Training Quarters' roofs. [mine: Perzzon 7:31:39; impieux 2:46:11 photo] |
| **Training Quarters** | x ~373–640, y ~756–918 (centre ~503, 865) | The west edge: long low buildings with **thatched (straw) roofs** with bamboo-pole ridges, small thatched huts, wooden verandas over a sandy courtyard, red maples, bamboo by the roofs; to the W the **red LED screen wall / red-white boundary = the map's edge**. [you: impieux 2:39:18 photo, Perzzon 7:30:46 photo, Appoh 3:59:46 photo] Inside (S1): a red-painted hall with red/white sun banners, tatami rooms with gold mountain murals. [mine: impieux 2:38:14–2:39:06] From the roofs the pagoda is far to the E (~100–110°, ~90 m). **Thatch isn't only here**: thatched roofs sit right under S9 in Entrance's NW part (634, 520). [you: carnifex 0:57:25 photo] Thatch + the W edge wall = Training Quarters; thatch alone isn't. **In the snow look** the thatch is a thick white-grey snowy roof (smooth, rounded, no visible straw), a tall bamboo grove just beyond it, small white-roofed buildings with red posts below: the user's free camera at (556, 801) facing N (3°), S4's A marker ahead-below (~11 m). [you: EkaZo 1:07:15 photo] From a grey tiled roof ~33 m E of S4 facing W: snowy grey roofs ahead, A over a small building, tall bamboo right and beyond, the stadium stands behind. [mine: EkaZo 1:05:43] |
| **Temples** | x ~676–1030, y ~584–960 (centre ~839, 796) | **The five-tier pagoda** (dark wood, grey tiered roofs, a chained spire) — the user's "temples building". [you: Perzzon 7:33:42 photo] Its look changes with the light: red-and-white walls under grey roofs in the afternoon fog, lit wooden tiers at night; from the SW, stone steps up to a gate with red banners at its foot. [mine: carnifex 0:46:00, 1:12:12] Seen from S1, S2, S3, S4, S5, S8, S9, S11: it places nothing but a bearing. A temple with a wide wooden stage and red railings, a paved stone path and a stone wall beside the pagoda. [mine: impieux 2:43:30–35] **The big temple hall** NE of the pagoda (a wide grey tiled roof, two storeys of red-railed galleries, a stone base with stairs) is where you stand to see S12: the user on its roof at (877, 852) facing NNE (23°), the red THE FINALS wall below on the left, a cluster of red suspended frames on cables ahead with A 30 m. [you: Perzzon 7:57:59 photo] From S12's deck at (1000, 883) facing WSW (237°) the hall's roof fills the view ahead with the pagoda right behind it. [you: carnifex 5:37:07 photo] One station so far: **S12** (Suspended Structures), above the hall's NE side. **Vault 2 was in this hall** in EkaZo's Final (Standard Issue, snow): stone steps up to it from the SE, all-red rooms inside, a cusped round window with the pagoda close at ~215°; from inside, facing N, the S4 cashout's A pinned left at 121 m (S4 is 115 m due W). The team was at S4's ground 15 s later: a zipline line runs from the hall (1:05:33–38). [mine: EkaZo 1:05:18–1:05:38; S4 linked] |
| **Guest House** | x ~382–709, y ~553–792 (centre ~534, 678) | First answer 2026-12-15: **S13** (557, 666). From the Training Quarters thatched roof (550, 798) facing S (159°), the pagoda far on the left (bearing ~104°), Guest House's grey roofs and red maples ahead, the carrier (yellow "2", $25,000) and B ~53 m ahead, slightly right. [you: carnifex 5:40:16 photo] Close by the box: an upstairs room in a wooden house beside thatched buildings, a red veranda over a courtyard with a well, red-and-white walls, stone steps. [mine: carnifex 5:40:29–5:40:46] So thatch borders it too. **Its west edge** (S18, 449, 680): a
dirt path through woods with mossy boulders, big trees and autumn maples, a low stone wall, the
arena boundary's blue grid lines on the ground; the user (spectating the carrier) at (518, 610)
facing NW (319°), S18 34 m straight ahead. [you: digcron 3:48:33 photo] At the box: a dark
tatami room with grey ink tree murals, a mossy retaining wall with stone steps under a
red-and-white building, a crawl space under a house, the blue boundary wall beside it. [mine:
digcron 3:48:44–3:49:09] Stations: S13 (E part, upstairs by thatch), S18 (W edge, ~37 m W of
S13). |
| **Villa Compound** | x ~718–1252, y ~318–862 (centre ~993, 631) | A sprawl of grey-roofed houses with red maples, seen from Cliffside; S5 is upstairs in one (shoji and lattice windows). [you: Perzzon 7:35:50 ("marker inside villa compound building"), photo; the room from the predictor's frame 7:36:03, mine] **A pond inside the compound**, W / NW of S5: from (1083, 694) facing NW it's on the left, the Temples pagoda and a big red-railed temple hall ahead. [you: carnifex 1:01:50 photo] Its SW part: long grey-roofed buildings, red maples, the user on a grey tiled roof at (832, 465) with S8 ~33 m NE. [you: carnifex 0:51:11 photo] A pond with a red arched bridge was seen from S8's gallery too (0:51:51): one pond or two isn't known. [mine] **In Suspended Structures, S14 hangs over the pond's NW part** (953, 607): red box-frames on cables, below them the pond with a wooden walkway and a red arched bridge, the big red THE FINALS lettering wall and a red flower field with white THE FINALS letters; the pagoda NW (~312°, 65 m), the big temple hall to the N. [you: carnifex 5:42:55 photo; Appoh 5:36:16, 5:49:36 notes ("on suspended structure inside villa compound")] **The pond, the red bridge and the FINALS wall are this area's, not one station's**: they're seen from S8's gallery, from S14 and from the pond itself. In Moving Platforms a platform roams between Entrance and Villa Compound (S15, `Moving Platforms.md`). [you: lamp 0:06:09 note] **A second platform runs at its NE edge by Cliffside** (S19, 1140, 757), "on a different path to S15": from its deck at (1156, 781) facing W (268°) the pagoda straight ahead. [you: luiboolin 3:43:48 photo, 2026-12-16 answer] Stations: S5, S8, S14 (suspended), S15, S19 (platforms). |
| **Entrance** | x ~474–773, y ~353–663 (centre ~650, 528) | The south: **a jump pad and a building in the centre** of the zone; a temple gate with red/white banners and stone lanterns. [you: impieux 2:45:06, facing N, photo] High roofs at its S end look N over the whole town to the pagoda (~110 m). [you: impieux 2:44:19 photo] Dark tatami / shoji house with a garden, stone lantern and stepping stones (S3). [mine: impieux 2:43:49, 2:44:10] Three stations: S3 at the S end, S11 (697, 600) ~56 m N of it, near the central building and the jump pad, and S9 (Suspended Structures) over thatched roofs at (634, 520); the user stood on a red structure with the box 5 m below-left at (707, 535), 26 m E of S9's icon, and linked S9. [you: 2026-12-09 answers; lamp 0:25:25 photo] The S15 moving platforms pass over Entrance's NW thatch (A 24 m from (672, 519)). [you: lamp 0:06:09 photo] From (641, 629) facing E the Temples pagoda is on the left. [you: carnifex 1:11:52 photo] |

## Landmarks (coordinates)

| Landmark | x, y | Source |
|---|---|---|
| **The five-tier pagoda (Temples)**. Visible from everywhere (seen from S1, S4, S2, S3, S5 in round 1), always 90–140 m off. Its centre: **(813, 735)**, the square finial roof on the map image. | 813, 735 | in Temples [you: Perzzon 7:33:42 photo]; the spot [you: 2026-12-09 answer] |
| Red pavilion over the pond (Pavilion) = S6 | 678, 1098 | [you: Appoh 4:03:15, 4:04:12 photo] |
| Training Quarters roof (thatched, long): the user stood here in 4 answers; S1 ~45 m W, S4 ~15 m N, the red LED edge wall W; facing S (159°) the pagoda far left (~104°) and S13 45 m ahead in Guest House | 547, 798 | [you: Perzzon 7:30:46, impieux 2:39:18, 2:46:11, carnifex 5:40:16 (550, 798); photos] |
| Training Quarters thatched roof just S of S4: facing S (164°), the A marker on the roof ahead-below (S4 16 m), the pagoda far left | 535, 879 | [you: Appoh 4:13:07, photo] |
| Fence between Residential and Training Quarters (going W over it) | 630, 891 | [you: Appoh 3:59:46, facing W, photo] |
| Covered wooden platform between Admin and Hillside (the user stood on it at 893, 1039 and at 892, 1028 facing NE, S2 11 m behind-left; also seen on the right from 974, 1087 facing SW) | ~893–930, 1028–1080 | [you: Perzzon 7:33:24, 7:49:50, Appoh 4:07:34; photos] |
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
| **The big temple hall's roof** (Temples, NE of the pagoda): facing NNE, S12's red frames 30 m ahead, the red THE FINALS wall below-left | 877, 852 | [you: Perzzon 7:57:59, photo] |
| S12's deck (red structure): facing WSW (237°), the hall's roof ahead, the pagoda behind it (bearing 232°, 82 m), A 17 m to the right | 1000, 883 | [you: carnifex 5:37:07, photo] |
| S14's deck (red structure over the Villa Compound pond): facing NW (318°), the C box on the next red frame ~13 m ahead-left, the pagoda and the big hall ahead-right; a Gateway (blue glass cube) on the deck | 989, 597 | [you: carnifex 5:42:55, photo; the Gateway mine] |
| Villa Compound W, by the pond's W side: A 47 m (S14 is 48 m E) | 813, 610 | [you: Appoh 4:22:29 facing S (172°), photo; the marker is ahead-right, not E. Not chased: the user's angles are approximate and any structure box here is S14 [you: 2026-12-15 answer]] |
| Entrance, on a red suspended structure over the thatch (S9's): facing NNW (339°), A 5 m below-left, the pagoda ahead-right (28°, 78 m) | 707, 535 | [you: lamp 0:25:25, photo] |
| Entrance NW thatch: facing NNW (328°), two S15 moving platforms below with A 24 m (spectating FundedVertex) | 672, 519 | [you: lamp 0:06:09, photo] |
| Admin, bamboo slope by the pink boundary wall: facing ENE (74°), the S16 moving platform right below, ahead-left | 915, 1008 | [you: lamp 0:13:58, photo] |
| Guest House W: dirt path through woods (mossy boulders, a big tree on the left, a low stone wall, the boundary's blue grid lines on the right); facing NW (319°), S18 34 m ahead | 518, 610 | [you: digcron 3:48:33, photo] |
| Training Quarters snowy thatched roof (free camera after a wipe): facing N (3°), S4's A ahead-below (~11 m), a tall bamboo grove beyond, small white-roofed buildings with red posts below | 556, 801 | [you: EkaZo 1:07:15, photo] |
| A big red THE FINALS lettered wall at ground level beside a long low building, ~32 m from S4 (likely E of it, the A marker W at 1:05:44) | ~635, 835 | [mine: EkaZo 1:05:48; the distance from S4 data]. **Another FINALS wall**: they also stand by the big temple hall, the Villa Compound pond (S14) and S19's rim: never an anchor alone |
| S19's platform deck (Villa Compound NE, Moving Platforms): facing W (268°), a red THE FINALS rim wall on the left, the pagoda straight ahead (bearing 262°, 119 m), a grey-roofed hall ahead-right, a grassy slope with a red-railed building up on the right; A 3 m on the deck | 1156, 781 | [you: luiboolin 3:43:48, photo] |

## Cashout Stations

`Defends` = linked Defends in all VODs [data]. S9, S10, S12, S14 are Suspended Structures only; S15, S16, S17, S19 Moving Platforms only; the others are ground stations (S5 used in all three variants; S2, S4 answered in Moving Platforms too).

| Station | x, y | Zone | Defends | What's known |
|---|---|---|---|---|
| S1 | 436, 845 | Training Quarters | 3 | **At the west edge**, the red LED screen wall right beside it. From the Training Quarters roof (546, 797) facing W, A 45 m ahead. [you: impieux 2:39:18 photo] impieux carried the box in and plugged in himself (2:38:14–2:38:20). The building: wooden veranda over a sandy courtyard, a red-painted hall with red/white sun banners, tatami rooms with gold mountain murals. [mine: impieux 2:38:10–2:39:06] **S1 vs S4** (40 m apart, both Training Quarters): S1 is at the edge wall to the W; S4 is ~100 units E, by the Residential fence. carnifex twice (0:48:25 plug-in, 0:50:03 steal): jumping off a thatched roof facing WNW with C 32 m ahead, a thatched building with a red/white sun banner and the pink 'Kyoto' boundary wall beyond; the box in a dark tatami room with gold murals; outside it the boundary wall and a mossy stone wall [mine: carnifex frames; S1 linked, ✕ 7–9 m]. |
| S2 | 864, 1010 | Admin | 3 | In Admin's two-storey wooden building; the user stood on its roof right above the box at (861, 1014) facing SW, the pagoda in the background. Reached along a wooden engawa corridor heading E, or from the covered platform to the NE (893, 1039). From beside it (816, 1012) facing NW, the red pavilion (S6) is in view through the window and the marker is right behind (14 m). [you: Perzzon 7:33:24, 7:33:42; impieux 2:41:32; photos] Seen from Admin, the red pavilion means Admin, not Pavilion. From the red pavilion's gallery facing ESE, A ~55 m ahead on the two-storey wooden building across the pond; then on S2's grey tiled roof with the box right below, the pagoda ahead [mine: carnifex 0:45:50–0:46:00; S2 linked, ✕ 11 m]. **Also a Moving Platforms answer**: Perzzon 7:49:42 (R2), from the covered walkway (892, 1028) facing NE, S2 11 m behind-left [you: Perzzon 7:49:50 photo]; the predictor saw the box on a red moving platform by a mossy rock face and bamboo at 7:50:08–14 [mine]. The user then moved it to the platform icon **S16** (28 m S): a box on the Admin platform is S16, not S2. [you: 2026-12-15 answer] |
| S3 | 711, 449 | Entrance | 1 | Entrance's south end. The user stood at (708, 432) facing N, on a high roof looking N over the town to the pagoda; at (667, 515) facing N the jump pad and central building are ahead. [you: impieux 2:44:19, 2:45:06; photos] The box: in a dark house with tatami and shoji, a garden with a stone lantern and stepping stones outside. [mine: impieux 2:43:49, 2:44:10] |
| S4 | 542, 832 | Training Quarters | 4 | Training Quarters' east part, ~15 m N of the long thatched roof (547, 798); from the fence at (630, 891) facing W it's ~35 m ahead over a small thatched hut, a bigger thatched hall behind. [you: Appoh 3:59:46, Perzzon 7:30:46, impieux 2:46:11; photos] On the veranda of a thatched building, bamboo beside the roof; under the eaves of a long low building, a big mossy stone wall and a red/white banner. [mine: Perzzon 7:30:24, 7:31:13; impieux 2:46:01] From its roof the pagoda is E, ~90 m (a bearing of ~103°). **Also a Moving Platforms answer**: Appoh 4:12:40 (R2 steal), from the thatched roof (535, 879) facing S (164°) the A marker 16 m ahead-below [you: Appoh 4:13:07 photo]; the predictor saw the box on a grey-floored platform with red rails and F-logo walls at 4:12:05–15 and the steal from an upstairs tatami room beside it [mine]. The user then moved it to a new platform icon, **S17** (615, 817). [you: 2026-12-15 answer] **EkaZo 1:05:48 (Final, Standard Issue, snow)**: a teammate carried the box from vault 2 in the big temple hall (~115 m E) and plugged in; at 1:07:15 (free camera after our wipe) the user put the player on the snowy TQ thatched roof at (556, 801) facing N (3°), the A ahead-below (S4 ~11 m). [you: EkaZo 1:07:15 photo] On the way: A 33 m dead ahead facing W from a grey roof at 1:05:44, the red FINALS wall at 1:05:48 (A 32 m), the box in a dark crawl space under a house at 1:05:53 (A 5 m). [mine: EkaZo frames] **S4 vs S17** (25 m E, Moving Platforms only): S4 when the box is on the ground. **luiboolin 3:46:50 (Final, Moving Platforms, snow)**: the opponent's B ($25,000, grey all match: a ground box); the user at (629, 884) facing W (261°), B 41 m ahead (the fence view again). [you: luiboolin 3:47:02 note] |
| S5 | 1116, 679 | Villa Compound | 4 | Upstairs in a Villa Compound building (shoji, lattice windows). From the Cliffside high ground (1139, 839) facing S, the marker is 63 m ahead in the villas; Perzzon got down to it in ~13 s (a zipline or a jump). [you: Perzzon 7:35:50 photo; the room from the predictor's frame 7:36:03, mine] From (1083, 694) facing NW, the pond on the left, D 12 m. [you: carnifex 1:01:50 photo] Used in all three variants (Standard Issue, Suspended Structures, Moving Platforms). [data] The house, from three linked Defends: a dark tatami hall with paper lanterns and red/gold murals of women in kimono; an upstairs tatami room with shoji and a lattice window over grey roofs and a red maple; red-carpet engawa corridors, a red-lit room with a round window, a courtyard with a balconied wing opposite, red THE FINALS banners at ground level to the S / SW; **through a W window the Temples pagoda over a sand garden (bearing ~280°, 114 m)**. Reached from the Temples side by a jump pad that launches E over the pond. [mine: carnifex 0:47:23–29, 1:01:09–45, 1:08:41–1:09:11; all three predicted S5 and right, ✕ 2–24 m] |
| S6 | 678, 1098 | Pavilion | 1 | **In the red pavilion over the pond** (two storeys, red inside, a narrow red corridor). From (775, 1008) facing NW it's 52 m across a slope of autumn trees. [you: Appoh 4:03:15, 4:04:12 photo] The only round-1 spot placed right (1 unit off): a unique building with the marker on it. |
| S7 | 944, 1152 | Hillside | 1 | In Hillside's bamboo by the north boundary, at a small hut (dense bamboo, little red torii, white red-circle banners, the pink boundary banner close to the N). From (974, 1087) facing SW the platform between Admin and Hillside is on the right. [you: Appoh 4:07:34 photo; the look from the predictor's frames, mine] ~100 m ENE of S6. |
| S8 | 907, 514 | Villa Compound | 1 | **Added in round 2.** Villa Compound's SW part: from (832, 465) facing NE, on a grey tiled roof, the box (D, the enemy's) ~33 m ahead in a long grey-roofed building, a red maple on the left. [you: carnifex 0:51:11 photo] At the steal: a red-railed upper gallery with the box right below, a pond with a red arched bridge, a big red THE FINALS wall, the Temples pagoda at ~330° (really 337°, 89 m). [mine: carnifex 0:51:51] **S8 vs S5**: ~99 m apart, both Villa Compound; S8 is the SW one, nearer Entrance (S3 76 m SW, S11 84 m W). [data] **S8 vs S14 (2026-12-15)**: the pond, red arched bridge, red FINALS wall and pagoda in S8's steal note are the view from its gallery, and they're S14's surroundings (36 m NE, on a red frame over that pond). S8 was the runner-up 6 times in round 3 for them, never right. What tells S8: a ground gallery in a long grey-roofed building, the box below it, the user's roof at (832, 465). [data] |
| S9 | 634, 520 | Entrance | 2 | **Suspended Structures only**: on a red suspended structure over thatched roofs. The user stood at (637, 528) with A 7 m and at (707, 535) with A 5 m (26 m E of the icon), both S9. See `Suspended Structures.md`. [you: carnifex 0:57:25, lamp 0:25:25 photos] |
| S10 | 690, 1034 | Pavilion | 2 | **Suspended Structures only**: on a red suspended structure above the Pavilion pond, 24 m S of S6. See `Suspended Structures.md`. [you: carnifex 1:00:35 photo] A box on a structure ~26 m S of the icon is S10 too: "as long as it's on a suspended structure and in this area". [you: notbubbaa_ 1:03:49 answer] |
| S11 | 697, 600 | Entrance | 1 | **Added in round 2** (carnifex Final, Moving Platforms; no variant flag on the icon). Entrance's middle: ~56 m N of S3, ~38 m NE of S9, ~17 m N of the Entrance jump pad (~665, 565, mine). A teammate (GiantDevice) carried the box in and plugged it in at 1:12:02. The user stood at (641, 629) facing E 10 s before, the pagoda on the left. [you: carnifex 1:11:52 photo] **Unclear**: in that photo the C marker reads 58 m ahead and the yellow "2" diamond with $25,000 (the carrier) 30 m ahead-right, while S11 is 23 m from the user's spot: asked. [mine] |
| S12 | 951, 900 | Temples | 3 | **Added 2026-12-15. Suspended Structures only**: red frames above the big temple hall's NE side, by the Admin / Bamboo Forest corners. See `Suspended Structures.md`. [you: lamp 0:17:47 ("suspended structure in this area"), Perzzon 7:57:59, carnifex 5:37:07 photos] |
| S13 | 557, 666 | Guest House | 1 | **Added 2026-12-15**, a ground icon (no variant; the match was Suspended Structures). From the Training Quarters roof (550, 798) facing S, 45 m ahead (the carrier ~53 m). [you: carnifex 5:40:16 photo] Upstairs in a wooden house next to thatched buildings, a red veranda over a courtyard with a well [mine: 5:40:29–46]. **S13 vs S4**: 57 m apart; from the TQ roof S4 is 15 m N, S13 45 m S. **S13 vs S9**: 57 m; S9 is up on a red frame. **S13 vs S18** (37 m W, both ground, Guest House): S18 is at the zone's W edge by the blue boundary, in woods; S13 is upstairs by the thatch on the TQ side. [data] |
| S14 | 953, 607 | Villa Compound | 6 | **Added 2026-12-15. Suspended Structures only**: red frames over the Villa Compound pond, the busiest station on Kyoto (6 of 35). See `Suspended Structures.md`. [you: lamp 0:20:33, Appoh 4:22:21, 4:24:20, 5:36:16, 5:49:36, carnifex 5:42:59] |
| S15 | 822, 464 | Villa Compound | 1 | **Added 2026-12-15. Moving Platforms only**: the platform that roams Entrance and Villa Compound; the icon is a nominal spot. See `Moving Platforms.md`. [you: lamp 0:05:10] |
| S16 | 869, 931 | Admin | 2 | **Added 2026-12-15. Moving Platforms only**: the platform circling Admin and Temples; the icon is a nominal spot (28 m S of S2). See `Moving Platforms.md`. [you: lamp 0:12:53; Perzzon 7:49:42 moved here 2026-12-15] |
| S17 | 615, 817 | Training Quarters | 1 | **Added 2026-12-15. Moving Platforms only**: the platform over Training Quarters, ~25 m E of S4. See `Moving Platforms.md`. [you: Appoh 4:12:40, 2026-12-15 answer] |
| S18 | 449, 680 | Guest House | 1 | **Added 2026-12-16**, a ground icon (no variant; the match was Suspended Structures). Guest House's **W edge, by the blue boundary wall**. A teammate carried the box from vault 6 and plugged in while digcron was dead; spectating the carrier at (518, 610) facing NW (319°) on a woodland dirt path, S18 34 m ahead. [you: digcron 3:48:33 photo; "I've added a new s18"] Around the box: a dark tatami room with grey ink tree murals, a mossy retaining wall with stone steps under a red-and-white building, a crawl space under a house, rocks and bamboo by the boundary. [mine: digcron 3:48:44–3:49:09] **S18 vs S13** (37 m E): S13 is upstairs by the thatch, S18 in the woods at the boundary. **S18 vs S1** (57 m N, Training Quarters' W edge): both by the boundary wall and a mossy wall, both tatami rooms with murals (S1 gold mountains, S18 grey ink trees); the zone line between them is ~y 790. [data] |
| S19 | 1140, 757 | Villa Compound | 1 | **Added 2026-12-16. Moving Platforms only**: a platform at Villa Compound's NE edge by Cliffside, "on a different path to S15" (149 m SW). See `Moving Platforms.md`. [you: luiboolin 3:43:48 photo, 2026-12-16 answer] **S19 vs S5** (28 m SSW, ground, upstairs in a house): S19 only when the box is on the deck. |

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

Round 3 (2026-12-15; predicted 2026-12-10: lamp 0:05–0:25, Appoh 4:12–5:49, Perzzon 7:49 / 7:57,
carnifex 5:37–5:43): **12 of 15 right**, all "none" at icons the user then added (S12 ×3, S13, S14
×6, S15, S16); zone 12 of 15; 14 "guess", 1 "likely" (a miss). Measured at 2.9 u/m:

- **lamp 0:25:22**: "none" at (765, 620) in Temples, runner-up S11, was **S9** (Entrance,
  suspended), ✕ **57 m** off and 37 m from the user's spot (707, 535). The predictor had the
  player right at 0:24:06 (705, 515), 7 m from the user's spot, on the thatch E of S9, with "two
  red structures straight ahead at the foot of the pagoda": they were S9's, right there, not at
  the pagoda's foot 78 m on. Then "the pagoda big and close" (40–60 m judged) pulled the spot NE,
  and S9 was dropped because the pagoda is at 40° from its icon against 18–26° read; from the
  box (~707, 535) it's 28°. **A red frame over Entrance's NW thatch is S9**; S11 is a ground
  station 35 m NE. [you: lamp 0:25:25 photo]
- **Perzzon 7:49:42**: "none" (likely) at (845, 990), runner-up S2, was **S2**, ✕ 10 m. The spot
  was right; "none" came from the box seen on a red moving platform with no platform icon. The
  user has since moved it to **S16** (the Admin–Temples platform). [you: 2026-12-15 answer]
- **Appoh 4:12:40**: "none" at (585, 875), runner-up S4, was **S4**, ✕ 21 m; the player placed at
  4:13:01 (595, 885) from an assumed pagoda bearing on a TQ roof, 21 m from the user's (535, 879)
  at 4:13:07. The "none" was **right**: the user moved it to a new platform station, **S17**
  (615, 817; Training Quarters). [you: 2026-12-15 answer]
- Right, spot far: **lamp 0:12:53** S16 ✕ 73 m in the wrong zone (Pavilion): an all-red room with
  a round window at 12:58 was taken for the red pavilion; the user was on Admin's bamboo slope at
  13:58 (915, 1008). Red rooms repeat (S5's house has a red-lit room with a round window). [you:
  lamp 0:13:58] **lamp 0:05:10** S15 ✕ 80 m (a roaming platform: the icon is nominal). **S14 ×4**
  (lamp 0:20:33, Appoh 4:22:21, 4:24:20, 5:36:16): ✕ 20–31 m, all W of S14 at (866–905, 585–640),
  toward the pond's W side and S8; anchors were assumed (a pagoda bearing, the FINALS wall). Appoh
  4:22:21's player (925, 715) is 53 m from the user's spot 8 s later (813, 610), yet its A reading
  (48 m at 211°) fits S14 from the predictor's spot better than from the user's. **The user
  counts any station on a suspended structure in the Villa Compound as S14; the exact spot
  isn't critical there.** [you: 2026-12-15 answer] **lamp
  0:17:47** S12 ✕ 23 m, placed by assuming B at S5.
- Right and well placed: carnifex 5:37:00 S12 ✕ 6 m, 5:40:16 S13 9 m, 5:42:59 S14 11 m (FOV ~128°
  measured, pagoda bearings, the carrier read just before the start); Appoh 5:49:36 S14 7 m;
  Perzzon 7:57:48 S12 15 m.

**Round 3 patterns**: (1) the variant's structures and platforms had no icons, so "none" was
right 12 times; now S12, S14 (suspended) and S15, S16 (platforms) exist and the lean to "none"
for a structure box is over; (2) S8 was the runner-up six times for the pond / red bridge / FINALS
wall, which are S14's surroundings seen from S8's gallery: a view isn't a station's tell; (3) depth
along a pagoda bearing again: things in line with the pagoda put at its foot, its distance judged
from its size (round 1, round 2, round 3); (4) repeated decor: a red room = the red pavilion;
(5) a structure icon rejected by a bearing taken from the icon's point (the box was 26 m from it);
(6) what worked: the stream's FOV measured (carnifex, 3 of 3 within 11 m), the carrier read just
before a teammate's plug-in (S13, 9 m).

Round 4 (2026-12-16 answers; predicted under the "`none` needs a confirmed anchor" rule): **1 of
3 right**, all "guess"; zone 3 of 3. Both misses had `none` as the runner-up, at the spot the
user then gave a new icon; the readings were good, the rule picked the icon. Measured at 2.9 u/m:

- **digcron 3:48:39** (Suspended Structures R2): guessed **S13**, was the new **S18** (449, 680).
  ✕ (450, 675) **2 m** from S18, 37 m from S13. Two marker bearings from different frames agreed
  (310° from vault 6's frame, 77 vs 90 m) and the blue boundary wall beside the box at +10 fit the
  zone's W edge; S13 FAILed by distance and bearing in the predictor's own checks. The anchor
  (vault 6 under a red frame, put at S9's icon) was `assumed`, so `none` couldn't be written.
  **What tells them apart**: S18 is at the boundary in woods, S13 upstairs by the thatch 37 m E.
  [you: digcron 3:48:33 photo, 2026-12-16 answer]
- **luiboolin 3:43:48** (Moving Platforms Final): guessed **S15**, was the new **S19** (1140, 757).
  ✕ (1140, 782) **9 m** from S19, 155 m from S15; the predictor's pagoda bearing (262°) is exactly
  the bearing from the user's spot (1156, 781). S15 was taken under "a box anywhere on the circuit
  is the circuit's icon", though the spot was ~130 m from it, past the 50–80 m seen. `station.py
  set`'s check said "the pick is ~38 m from the estimated spot": it used 12 u/m (Kyoto has no
  distanceRefs), so it understated 155 m by 4×. **What tells them apart**: a platform at Villa
  Compound's NE edge with the pagoda due W is S19; S15's platforms pass over Entrance's NW thatch
  and Villa Compound's SW. [you: luiboolin 3:43:48 photo, 2026-12-16 answer]
- Right: **notbubbaa_ 1:03:49** S10, ✕ (677, 960) 26 m S of the icon, a teammate's plug-in placed
  from the carrier's "2" sitting on C (65 m) from an assumed TQ spot; the box on a red frame on
  cables, grey roofs and snowy trees below. A structure box anywhere in the area is S10. [you:
  2026-12-16 answer]

**Round 4 patterns**: (1) the 2026-12-15 rule "`none` needs a confirmed anchor" turned two right
`none`s into misses: on a map whose last rounds keep adding icons (S12–S17, then S18, S19), the
assumed-anchor ban costs more than it saves; both spots were within 9 m; (2) the platform
"circuit" rule was stretched to 130 m: Villa Compound has two platform paths; (3) the far-pick
check used the wrong scale on Kyoto; (4) what worked: two independent bearings agreeing, a
boundary wall beside the box, the pagoda bearing (exact this time, since only the bearing was used).

Round 5 (2026-12-18 answer; EkaZo Final 1:05:48, Standard Issue, snow; predicted 2026-12-18):
**0 of 1**, "guess". Measured at 2.9 u/m:

- **EkaZo 1:05:48**: guessed **"none"** at (775, 858) in Residential (runner-up S2), was **S4**
  (542, 832), ✕ **81 m** off, zone wrong. The anchor was good: vault 2 in the big temple hall
  (877, 852) [you: Perzzon 7:57:59], with the pagoda at ~215° through its round window (209° from
  the user's roof spot). The error: the player was put "on a roof just W of the hall" at 1:05:44
  and A's 33 m was projected from there, but between 1:05:33 (inside the hall, **A 121 m**, pinned
  left facing N) and 1:05:44 (**A 33 m**) the player covered ~88 m in 11 s (8 m/s: a zipline from
  the hall), so at 1:05:44 he was ~33 m E of S4 (~638, 832), 80 m from where he was put. From the
  hall, 121 m to the W lands 6 m from S4. S4 was then rejected as "113 m W vs 33 m" from the
  misplaced spot: the scale and the bearing (A due W) were right, the position wasn't. Two more
  pointers to S4 were in the predictor's own notes: A at 220 m / ~284° from S5's house at 1:03:52
  (the previous Defend, same letter, no cashout at A in between) lands at (495, 834), 16 m from S4;
  and the frames at 1:05:43 show TQ's look (grey snowy roofs, tall bamboo, the stadium behind = the
  W edge). The red FINALS wall at 1:05:48 was taken for the one below the hall (repeated decor).
  The user's spot (556, 801) at 1:07:15 is a free camera after our wipe, 11 m from S4. **What
  tells them apart**: the A marker's distance falling fast (121 → 33 m in 11 s) means the player
  moved; place him again from the long reading at the anchor, not from the short one after the
  move. [you: EkaZo 1:07:15 photo]

**Round 5 patterns**: (1) a placed anchor carried to a later frame after the player had moved
fast (zipline): the marker's own distance change (> ~6 m/s) is the tell, as for Gateways; (2) the
long reading taken at the anchor itself (121 m, pinned: side + distance) was skipped as "pinned"
when its distance alone fixed the station; (3) the same letter read in the previous Defend's
frames (A 220 m from S5) already pointed at S4; (4) a red FINALS wall used as a second anchor:
there are at least four (the hall, the S14 pond, S19's rim, ~32 m from S4).

## To check [mine]

- impieux's predictor thought it saw two pagodas: there are two (Temples, Cliffside) [you:
  2026-12-09]; which one each of its sightings was isn't checked. [mine]
- The 2:38:20 "B" (impieux) was S5: 262 m at 104° from S1 lands on it at 2.7 u/m. [mine]
  [mine: the Appoh predictor]
- A yellow diamond with a number and a $ amount (e.g. "2 $25000") is a teammate carrying the
  box (the number is his slot in the team list), not a station. [mine: carnifex 1:11:52 photo,
  GiantDevice's "2"] Placing S13 from SharpCash's "2" just before his plug-in put the ✕ 9 m off.
  [data: carnifex 5:40:16] Again at notbubbaa_ 1:03:49: UNI's "2" on C put S10 right (✕ 26 m,
  a structure). [data]
- A Mt-Fuji mural house (vault 1) ~50–60 m NNW of S9; a jump pad on the Temples side of the
  plaza launching E over the Villa Compound pond toward S5 (~85 m). [mine: carnifex 0:57:00, 1:01:09]
- A two-tier pagoda (tahoto) seen outside the pink boundary at night (1:08:26): the Cliffside
  one or off-map scenery. [mine]
- A Gateway (blue glass cube) sits on S14's deck (carnifex 5:42:55 photo); lamp reached S12 through
  a Gateway (0:17:22). Whether the structures always have one isn't known. [mine]
  luiboolin went through a Gateway (3:43:28–33) just before landing on S19's platform deck. [mine]
- Vault 6 hung on a red frame over a courtyard with a thatched house below (digcron 3:48:09–19,
  Suspended Structures); the predictor put it at S9's icon (634, 520) and the readings from it
  landed 2 m from S18, so it's likely near there. [mine]
- Kyoto has a snow look (snowy roofs and trees: luiboolin, notbubbaa_, EkaZo): the same buildings, so
  the zone signatures should hold. [mine] The TQ thatch, snowed over, looks like a smooth white
  roof with bamboo beyond [you: EkaZo 1:07:15 photo]; the other zones in snow aren't confirmed.
- A blue grid overlay with blue "+" particles around the box in dark crawl spaces under houses,
  next to black SUPER CASHBALL crates (EkaZo 1:03:52–57 at S5's house, 1:06:10–30 at S4), far from
  any edge: not the arena boundary, so not an edge tell. [mine: EkaZo predictor]
- Kyoto's compass is faint white text, unreadable against the sky, the white stadium roof or the
  crowd; readable over dark backgrounds (indoors, eaves, dark roofs). [mine: Perzzon, impieux
  predictors]
