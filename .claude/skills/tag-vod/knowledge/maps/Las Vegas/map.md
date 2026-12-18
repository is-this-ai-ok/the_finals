# Las Vegas

`stations.jpg`: the map north-up with stations `S1`–`S24`, spawns and zones (it already shows
S22–S24 and sp28 as of 2026-12-18). Variants seen (tagged matches): Standard Issue (6, plus grad R2 and perzzon12 Final, 2026-12-18), Sandstorm (3; impieux's R2 too, 2026-12-10). [data] Round 2's three commit matches were Standard Issue. [data]

**Starter file (2026-12-08)**, review round 1 2026-12-09 (Appoh R1 / R2 / Final, 8 Defends),
round 2 2026-12-09 (commit R1 / R2 / Final, 12 Defends answered, 1 unanswered: 2:35:46),
round 3 (predicted 2026-12-10: impieux Sandstorm R2 1:39:04, 1 Defend; no new icon).
**Attack round r2** (reviewed 2026-12-18): Appoh R2 1:16:10, lostboy R2 0:39:24, luiboolin R2
0:42:21, stewj (`2026-12-09_twitch_2954092041`) R1 0:43:42, all Standard Issue: 18 Attacks
(15 right), 2 "not an attack", 10 Spawns (8 right). New icons: **S22** (2666.6, 2300.3) and
**sp28** (1862, 4327). "stewj" below = `2026-12-09_twitch_2954092041`.
**Defend round 4** (batch 3, reviewed 2026-12-18): grad (`2026-12-13_twitch_2957393786`) R2
2:59:15 and perzzon12 (perzzonTTV, `2026-12-14_twitch_2958437039`) Final 3:22:31, both Standard
Issue: both "none", both right, at new **S24** (2385, 1926) and **S23** (1579, 1992).
Entries without `[you: …]` are still unconfirmed.

The map is 3504 × 5466 grid units. North (larger y) is Parking; the south half is Argon (west)
and Glamor (east); Fremont Street is the east-west strip in the middle (y ~2570–3000).

## Scale

**14.7 grid units per HUD metre** from the user's answers (`station.py scale`: middle half
13.1–14.8, n = 4 of 6), 10 % below the distanceRefs' 16.2. Use 14.7. [data, 2026-12-09]
After round 2 the script says **13.1** (middle half 11.4–13.9, n = 7 of 13), pulled down by short
readings from roofs with the box below (the HUD counts the height: 15 m read for 11.6 m on the
grid at 2:50:09, 32 m for 28 m at 2:36:23). The one long flat reading gives 14.9 (2:38:47: 44 m
read, 44.6 m at 14.7). So: ~14–15 for readings over ~40 m, expect short readings from above to
come out 10–30 % long. [data: commit 2:36:23, 2:38:47, 2:46:26, 2:50:09]
A fit that only works at 11–13 u/m (the 1:06:21 and 1:14:10 predictions) has the wrong anchor:
it was 127 m and 59 m off. [data: Appoh 1:06:21, 1:14:10]
**Long readings at a drop-in, from spawns and stations the user confirmed** (Attack round r2):
sp5 → S5 107 m read, 107 m at 14.7 (lostboy 0:39:26); sp19 → S2 108 m read, 112 m (lostboy
0:43:35); sp14 → S7 83 m read, 66 m (luiboolin 0:43:26: 26 % long, the landing ~17 m from the
icon); sp19 → S14 116 m and → S9 131 m read, 139 m and 158 m (luiboolin 0:49:58: both 17 %
short, i.e. ~17.6 u/m, and both bearings ~10° off the same way). So a drop-in reading can be off
by ±25 % and the landing 10–20 m from the icon; two markers off by the same ratio and the same
angle still fit that spawn (a heading or scale error, not a wrong spawn). [data: r2 Attacks]
**Round 4 readings** (user's spots): perzzon12 3:22:46, a flat 34 m read for S23 at 490 units
(**14.4 u/m**, Glamor's west roof to Argon's east roof, about level); grad 2:59:47, 13 m read
for S24 at 139 units (10.7 u/m: the box is ~8 m below through a roof hole). The predictor's
print-roof frame (grad 2:59:08, on the user's impieux spot) read S24 31 m for 426 units (13.7).
Keep **14.7** for long level readings. [data: round 4]

## Zones and how to recognise them

Zones are the app's (the user's) zone polygons.

| Zone | Where (grid, from the zone polygon) | What it looks like |
|---|---|---|
| **Parking** | x ~1864–3508, y ~3998–4487 (centre ~2826, 4239) | Red running-track roofs with white lane lines and palms, white hotel towers beyond (seen from Eastwood's NW roofs looking NE). [you: commit 2:38:47 photo (S5)] The red track roof is in Glamor and Eastwood too: not a zone tell. **A multi-storey parking garage** under the red track roof: concrete pillars and ramps, a red floor with white lane lines, the level painted big on the pillars ("1" at ground, "2" one up), white THE FINALS ARENA BOX blocks, "Official Sponsor of THE FINALS" banners. S5's box is on the upper level [you: lostboy 0:41:17 "parking-garage box under a red running-track roof, big '2' on a pillar = S5"]; sp14 lands in it [you: luiboolin 0:43:23 (sp14); the garage's look from the predictor's frames, mine]. A pillar number is the garage level, not a sector. |
| **Zaraby District** | x ~313–1657, y ~3005–4276 (centre ~1011, 3533) | Teal (mint) roofs and floors with white court lines, big ENGIMO lettering on walls and roofs, a wall of Chinese lettering, a "SECTOR" sign; inside, ENGIMO slot-machine rooms with orange-framed panels and casino carpet. [you: Appoh 1:06:44 photo (S4), 1:18:44 photo (S20); 1:30:07 / 1:32:07 (S13)] ENGIMO is printed all over Zaraby, so it says the zone, not the station (and an ENGIMO pillar stands in Argon's south too). The west side also has grey roofs with solar panels (above S9), a teal fountain wall with palms on the S side. [you: commit 2:50:09 photo] **The "teal roof with a hole, a white building with an ELIMINATION banner to the E, the box below" view repeats**: it was S20 at Appoh 1:18:44 and S9, 62 m W, at commit 2:50:25–30. [you: commit 2:50:09 (S9); the 2:50:25 view from the predictor's frames, mine] Inside S4's building, a teal-floor hall with a **"SECTOR 2" wall sign (orange 2)**, an orange-neon-edged booth, an EXIT door and a big blue screen with a silhouette: the user stood there 9 m from S4 with S9 36 m SW [you: luiboolin 0:51:30 photo]. The orange "2" / slot-machine rooms are S4's [you: stewj 0:51:10 note], so passing through them doesn't put the box there. Casinos here have teal floors as well as carpet (S13's at lostboy 0:48:04, mine). |
| **Eastwood District** | x ~2055–3508, y ~3002–3995 (centre ~2824, 3418) | Red / pink roofs. SW corner on Fremont: a white 3-storey building with red window ledges, under the Fremont canopy truss (S21). East block: dark interiors with red neon lines and "SECTOR 3" / slogan walls (S3). [you: Appoh 1:23:41 photo, 1:33:11 photo] Also red running-track roofs (the user stood on one at (2542, 3645)) and tall white buildings with red trim on the NW side, from which you see Parking. [you: commit 2:46:26, 2:38:47 photos] |
| **Stage** | x ~13–2051, y ~3000–4487 (centre ~1064, 3921) | — (the strip between Zaraby and Eastwood on the map image) |
| **Fremont Street** | x ~13–3508, y ~2569–2998 (centre ~1962, 2741) | A steel-mesh lattice canopy over the street (white trusses), red-white striped curved bleacher walls under it. [you: Appoh 1:23:41 photo] The canopy is long (the whole strip), so it gives y, not x. A station sits up on it: S6, on a ledge in the middle of the canopy [you: 2026-12-09 answer]; seen at luiboolin 0:47:35 [you: "box on a platform up on the Fremont canopy = S6"]. **The canopy is an LED screen**: it shows teal, red "Alfa acta" or other screens, so its colour doesn't say which part of it you're under. [mine: stewj 0:46:08, 0:47:23] The west half has hanging POP.POUR.PERFORM / OZE banners and fans (physical, so maybe a west-half tell). [mine: lostboy 0:47:45] |
| **Argon District** | x ~13–1862, y ~1209–2568 (centre ~1047, 2065) | Yellow roofs with black lanes (yellow edge and centre lines; curved ones in the south), dark container blocks; POP POUR PERFORM lettering on a roof. [you: Appoh 1:12:37 photo (S18 seen from the district's SE edge); commit 2:47:40, 2:59:29 photos] **POP POUR PERFORM is repeated all over Argon** (roof prints, wall signs, interior walls): two copies show in one view from the canopy by S10, and one is near S1 in the south. Anchoring on "the" print put the player 26 m and 48 m off. [you: commit 2:36:23 photo; data: 2:36:20, 2:59:31] An "OZE PRESENTED BY" floor print below the canopy by S10. In the south, by S1 / S12, a white ENGIMO pillar with a red Chinese-character banner and a "MINIMIZE RISK MAXIMIZE FIREPOWER" sign: ENGIMO and that slogan aren't Zaraby / Glamor tells. [you: commit 2:47:40, 2:59:29 photos] **Argon's east edge** (S23) is a yellow roof with curved black lanes and lit yellow wall panels, dropping straight onto the **red N-S street between Argon and Glamor** (x ~1660–1860 on `stations.jpg`): POKER / SALOON / STAGE signs on the Glamor side, a jump pad with a THE FINALS ring, a "MOVING FORWARD ... Alla acia" floor print. The jump pad launches you E onto Glamor's grey AC-unit roofs, from which the yellow roof and the box are ~34 m W. [you: perzzon12 3:22:46 photo; the street from the predictor's frames and 3:22:31, mine] |
| **Glamor District** | x ~1864–3508, y ~1209–2566 (centre ~2551, 1742) | Red walls with the "Official Sponsor of THE FINALS" logo, a red running-track floor, palms, white hotel towers beyond; inside, red carpet, marble and wood panels (S19). [you: Appoh 1:12:58 photo; the interior from the 1:14:10 frames, mine] The south roof is a red track with the walkable MINIMIZE RISK / MAXIMIZE FIREPOWER print (S2 is indoors by its east part). [you: commit 2:31:04, 2:43:04, 2:44:54 (S2, right); the roof from the predictor's frames, mine] Red track roofs are in Parking and Eastwood too. **Glamor's north edge (S of Fremont)** has the same red walls: red Alfa Acta buildings with a big white "A" logo, a red court roof with white HVAC units and a tall red "Official Sponsor of THE FINALS" wall, a Gateway pad on a red track roof, and inside a dark hall with a MINIMIZE RISK mural, a "SECTOR 4" sign and an "Official Sponsor of THE FINALS" floor print (S22). [you: stewj 0:52:20 photo; the hall and roofs from the predictor's frames, mine] **Glamor's west** (S24, NW of the print roof): a red running-track roof with a big white **TRADITION MEETS LETHALITY** print, white tiled roof blocks (one with a big red "4"), palms, a hole in the red roof with the box ~8 m below it; seen from a higher red roof to the NW. Inside, a red room with a MINIMIZE RISK MAXIMIZE FIREPOWER wall and an Alfa Acta logo, and a concrete stairwell. [you: grad 2:59:47 photo; the inside from the predictor's frames, mine] Glamor's grey AC-unit roofs at its west edge face Argon across the red N-S street (perzzon12 3:22:46). |

### Repeated decor: not a station tell

Each of these was seen at two or more places the user confirmed; on its own it names neither a
station nor, mostly, a zone. A user photo that shows one decides only with a marker reading from
a placed spot.
- **The MINIMIZE RISK MAXIMIZE FIREPOWER mural / print**: S3's dark hall (2960, 3789), sp3's hall
  (luiboolin 0:52:21), S22's building in Glamor's north (stewj 0:52:12), S14's room (luiboolin
  0:52:36), the sign by S1 / S12 in Argon, the walkable print on Glamor's south roof, and S24's
  red room (grad 2:59:15, mine). [you: commit
  2:54:31, stewj 0:52:20, luiboolin 0:52:19 (S14, sp3), commit 2:47:40, impieux 1:39:04]
- **Dark halls with a red neon floor line and red stairwells with big floor numbers** (3, 4, 5)
  and TRADITION MEETS LETHALITY / MODERNITY prints: S3's, S21's (stewj 0:47:33) and S22's
  (stewj 0:52:52–0:53:05) buildings, and a big outdoor TRADITION MEETS LETHALITY print on the red
  track roof over S24 [you: grad 2:59:47 photo]; the AC-fan white roof with the box 19–21 m below is above
  both S3 and S22. [you: stewj 0:47:37 (S21), 0:52:19 (S22); commit 2:54:35 (S3); the looks mine]
- **The blue LED grid wall**: in the Parking garage at sp14 (luiboolin 0:43:25), along the street
  at sp28 (0:51:20), in Zaraby's alleys on the way to S7, and the glowing blue boundary wall on
  Glamor's south alley. [you: luiboolin 0:43:23 sp14, 0:51:18 sp28; the walls mine]
- **SECTOR signs.** Many buildings have one, so they don't name a station. But the numbers seen
  so far follow the districts: SECTOR 1 by S10 (Argon), SECTOR 2 in S4's hall (Zaraby), SECTOR 3
  in S3's and S21's buildings (Eastwood), SECTOR 4 in S22's building and on the way from sp19 to
  S2 (Glamor). [you: luiboolin 0:51:30 photo (SECTOR 2), stewj 0:52:19 / 0:47:37, Appoh 1:33:11;
  that the number is the district is mine, to check] A big painted number on its own ("3" in a
  Glamor white room, commit 2:32:43; floor numbers in stairwells; garage levels) isn't a sector.
- **Orange "2" + slot machines**: S4's rooms (huge orange "2" on the wall) [you: stewj 0:51:10];
  the predictor took the same rooms on the way to S9 for S20's (luiboolin 0:51:38–51).
- **Yellow outdoor stairs over a black lane with curved yellow lines**: S18 (Argon SW) and S12
  (Argon south, Appoh 1:21:16). [you: Appoh 1:12:37 (S18), 1:20:25 / 1:21:45 (S12)]
- **Red-carpet halls with "Official Sponsor of THE FINALS" / Alfa Acta banners**: S14 (twice),
  S19, S2's approach, S22's building, Glamor's west-edge building. Glamor-wide, so a zone hint
  (S of Fremont), not a station. [you: lostboy 0:46:28, luiboolin 0:52:19 (S14), Appoh 1:14:10
  (S19), stewj 0:52:19 (S22)]
- **The Fremont canopy's colour** (an LED screen, see Fremont Street above).

## Landmarks (coordinates)

| Landmark | x, y | Source |
|---|---|---|
| Zaraby's west teal roof (white court lines, Chinese-lettering wall, SECTOR sign); S4 31 m ENE | 327, 3753 | [you: Appoh 1:06:44, facing E, photo] |
| Teal roof above S20 (looking E at a white building with an ELIMINATION banner; the box below) | 1247, 3327 | [you: Appoh 1:18:44, facing E, photo] |
| Fremont canopy truss by the white red-ledged building (S21 21 m E, S6 8 m SE) | 1883, 3039 | [you: Appoh 1:23:41, facing E, photo] |
| Fremont's east end beside Glamor's red sponsor wall and the running track (S19 48 m S) | 3203, 2639 | [you: Appoh 1:12:58, facing S, photo] |
| Argon's SE edge, looking W over the yellow lane roofs (S18 45 m WNW) | 996, 1312 | [you: Appoh 1:12:37, spectator, facing W, photo] |
| Dark interior in Eastwood's east block (S3 16 m NNE) | 2943, 3607 | [you: Appoh 1:33:11, facing N, photo] |
| Dark hall in S3's building: red neon floor line, dotted ceiling lights, a pink "MINIMIZE RISK MAXIMIZE FIREPOWER" mural wall (S3 7 m E) | 2960, 3789 | [you: commit 2:54:31, facing E, photo] |
| Red running-track roof in Eastwood, looking E over grey roofs (S3 37 m ENE; read 40 m) | 2542, 3645 | [you: commit 2:46:26, facing E, photo] |
| Roof of a tall white building with red trim, Eastwood's NW, looking NE over Parking's red track roof and palms (S5 44.6 m at ~31°; read 44 m) | 2404, 3763 | [you: commit 2:38:47, facing NE, photo] |
| Fremont canopy above Argon's NW, looking down on the "OZE PRESENTED BY" floor and two POP POUR PERFORM prints (S10 28 m SW, below; read 32 m) | 764, 2334 | [you: commit 2:36:23, facing E, "marker behind player", photo] |
| Yellow roof with curved black lanes, Argon's south; ENGIMO pillar ahead-left (S12 16 m E, S1 7 m N) | 882, 1350 | [you: commit 2:47:40, facing E, photo] |
| Yellow roof in Argon's south; the white ENGIMO pillar (red Chinese banner, MINIMIZE RISK sign) on the right, a black curved duct (S1 8.5 m SW, marker pinned bottom-right) | 965, 1532 | [you: commit 2:59:29, facing NE, photo] |
| Glamor's south track roof, on the MINIMIZE RISK MAXIMIZE FIREPOWER print ("OVERWHELMING ODDS" under it), looking WNW along the print, a red parapet with a drop on the left: S2 24 m **behind** (126° on the grid), B clamped to the bottom band with no distance. **A hub**: from here S24 is 29 m at 323° (almost dead ahead facing WNW; read 31 m at grad 2:59:08), S15 20 m E, S2 24 m ESE | 2656, 1575 | [you: impieux 1:39:04, facing 303°, photo; S24 from grad 2:59:15's answer] |
| Higher red roof NW of S24, looking SE down on a red track roof with a TRADITION MEETS LETHALITY print, white tiled blocks (a red "4"), a hole with the box below (S24 9.5 m at 138°, read 13 m below) | 2291, 2029 | [you: grad 2:59:47, facing 128°, photo] |
| Glamor's west-edge grey roof by the red N-S street, a red vertical sign on the left, looking W at Argon's lit yellow roofs, the stadium beyond (S23 33 m at 256°, read 34 m almost dead ahead) | 2055, 2108 | [you: perzzon12 3:22:46, facing 259°, photo] |
| Grey solar-panel roof in Zaraby's west; a teal fountain wall with palms beyond, the Fremont canopy and a POP POUR sign to the S (S9 12 m SW, below; read 15 m) | 600, 3639 | [you: commit 2:50:09, facing SW, photo] |
| Stage-lit red show room in Glamor's south: spotlights, a black curved bar, a red-carpet stage, truss scaffolding; we're on a red ledge above it (S15 15 m at 68°, read 17 m ahead-right; S2 16.5 m at 122°, behind-right) | 2740, 1493 | [you: stewj 0:46:33, facing NE 45°, photo] |
| Red court roof in Glamor's north with white HVAC units, a tall red "Official Sponsor of THE FINALS" wall on the right, a white hotel tower and the big yellow tower to the W (S22 26 m at 292°, read 27 m ahead-right) | 3021, 2157 | [you: stewj 0:52:20, facing W 271°, photo] |
| Teal-floor hall in S4's building: "SECTOR 2" sign with an orange 2, an orange-neon booth, EXIT door, big blue silhouette screen (S4 9 m at 343°; S9 29 m at 223°, read 36 m dead ahead) | 770, 3834 | [you: luiboolin 0:51:30, facing SW 224°, photo] |
| Vault (Glamor District) | 2259, 2063 | [data: the app's icon] |
| Vault (Glamor District) | 3069, 2342 | [data: the app's icon] |
| Vault (Glamor District) | 2668, 2366 | [data: the app's icon] |
| Vault (Parking) | 2093, 4279 | [data: the app's icon] |
| Vault (Glamor District) | 1895, 2558 | [data: the app's icon] |
| Vault (Eastwood District) | 2193, 3629 | [data: the app's icon] |
| Vault (Glamor District) | 2777, 2263 | [data: the app's icon] |
| Vault (Argon District) | 1497, 1619 | [data: the app's icon] |
| Vault (Eastwood District) | 2671, 3040 | [data: the app's icon] |
| Vault (Zaraby District) | 743, 3522 | [data: the app's icon] |
| Vault (Zaraby District) | 543, 3821 | [data: the app's icon] |
| Vault (Glamor District) | 2214, 1773 | [data: the app's icon] |
| Vault (Argon District) | 360, 1293 | [data: the app's icon] |
| Vault (Argon District) | 1232, 1434 | [data: the app's icon] |
| Vault (Argon District) | 408, 1545 | [data: the app's icon] |

## Cashout Stations

`Defends` = linked Defends in all VODs [data].

| Station | x, y | Zone | Defends | What's known |
|---|---|---|---|---|
| S1 | 872, 1449 | Argon District | 1 | Argon's south, **inside the building under a yellow roof** (a blasted hole in it), by a white ENGIMO pillar with a red Chinese-character banner and a "MINIMIZE RISK MAXIMIZE FIREPOWER" sign, a black curved duct and a tall yellow mural wall. From the roof at (965, 1532) facing NE, B 8.5 m behind-right (pinned bottom-right, 16 m with the height). [you: commit 2:59:29 photo; the inside from the predictor's frames, mine] **S1 vs S12** (17 m apart): from (882, 1350) S1 is 7 m N and S12 16 m E; the marker's side and distance from a placed spot decide. |
| S2 | 2945, 1364 | Glamor District | 4 | Glamor's south edge, indoors on a red-neon catwalk room (an Alla acia logo) reached E through a door from the red track roof with the MINIMIZE RISK / MAXIMIZE FIREPOWER print; a tall glass hotel tower with an "Alla acia" sign just beyond the south edge. From the print's W end facing ~126, A 42 m ahead. [you: commit 2:31:04, 2:43:04, 2:44:54 (all right, ✕ 1–7 m); the look from the predictor's frames, mine] Also in **Sandstorm**: from (2656, 1575) on the print facing WNW (303°), S2 is 24 m behind (ESE); the team carried a vault box (Mrsack, the yellow "6" diamond) and plugged in ~45 s of game time later. [you: impieux 1:39:04 photo] So on that roof S2 is behind you when you read the print forwards. S15 is 14 m N: no tell yet beyond the distance. **Attacks** [you: lostboy 0:43:30, 0:44:39 (both right)]: from sp19 E along a street with a MINIMIZE RISK curb print, then the south boundary alley (glowing blue wall on the right going E), D 46 m dead ahead; the box on a **red catwalk with red net railings in a red / black corridor open to the sky** [the look from the predictor's frames, mine]. **S2 vs S15** (14.5 m apart, S2 the south one): S15 sits at the print roof's own latitude (y 1577 vs 1575), **20 m due E** of (2656, 1575); S2 is 24 m ESE (126°) of it. S2's room is the red-neon catwalk open to the sky; S15's is a stage-lit show room (see S15). The south edge with the glass Alla acia tower and the door back in are on the way to both. [you: stewj 0:46:33 photo (S15)] |
| S3 | 3061, 3812 | Eastwood District | 4 | In a dark building in Eastwood's east block: red neon lines, a "SECTOR 3" wall sign, "TRADITION MEETS MODERNITY" and "MINIMIZE RISK MAXIMIZE FIREPOWER" walls (the Final, Sandstorm). From (2943, 3607) facing N the marker is 16 m ahead, a little left: the box had been **"yanked to the west from original position"**, so it sat ~10 m W of the icon. [you: Appoh 1:33:00, 1:33:11 photo] **The icon is right**: "S3 was knocked west in just that match" (destruction moved the box in that match only) [you: 2026-12-09 answer]. Confirmed again: from (2960, 3789) facing E in a dark hall with a red neon floor line and a pink MINIMIZE RISK MAXIMIZE FIREPOWER mural, A 7 m ahead [you: commit 2:54:31 photo]; from a red track roof at (2542, 3645) facing E, D 40 m ahead a little left [you: commit 2:46:26 photo]. A route there: the Stage-street jump pad (~1850, 3851) launches you E onto the east block's grey roofs, then down through a roof opening. From the grey AC-fan roof NE of it, looking SW, the white red-ledged "SECTOR 3" building with a red Alfa Acta banner tower stands far off (that's S21's building, ~70–90 m away, not beside you) and the box is 17–21 m below to the S / SSW: twice, both S3. [you: commit 2:46:26, 2:54:35, 2:56:22 answers; the route and roof view from the predictor's frames, mine] Attack: stewj 0:52:19 was **not** S3 but new S22 in Glamor's north, 106 m SSW, whose building has the same MINIMIZE RISK mural hall, red stairwells and an AC-fan roof with the box ~20 m below. **S3 vs S22**: S3 is N of Fremont (Eastwood's east block, y 3812), S22 S of it (Glamor, y 2300); on the way to S22 you see Glamor's red Alfa Acta walls and the "Official Sponsor of THE FINALS" wall, and a SECTOR 4 sign inside (S3's has SECTOR 3). Decide by which side of the canopy you are, not by the hall. [you: stewj 0:52:20 photo] |
| S4 | 731, 3964 | Zaraby District | 1 | Zaraby's NW, in an ENGIMO building (teal walls and floor mats, a huge orange "2" on the wall, escalators, slot machines). From the west teal roof at (327, 3753) facing E, B 31 m ahead-left. [you: Appoh 1:06:21, 1:06:44 photo; the interior from the predictor's frames, mine] S7 is 37 m E on the same latitude: tell them apart by the distance from a placed spot. **Confirmed by an Attack** [you: stewj 0:51:10: "box by a huge orange '2' with slot machines = S4"]: the box under a concrete overhang by the huge orange "2" on a wall, palms and a boulevard to the NW, seen from the broken teal roof above (reached from Argon over the Fremont canopy, then down a hole) [the look from the predictor's frames, mine]. The building's teal-floor hall with the SECTOR 2 sign is at (770, 3834), 9 m from the icon [you: luiboolin 0:51:30 photo]. From that hall S9 is 29 m SW: **the orange "2" rooms are passed on the way to S9 too**. |
| S5 | 2746, 4322 | Parking | 1 | Parking's south-centre, below a red running-track roof with palms. From the roof of the tall white red-trimmed building at (2404, 3763) facing N / NE, A 44 m at ~29–31° (fits 14.7 u/m within 2 %). [you: commit 2:38:47 photo] S11 is 19 m SSW. **Confirmed by an Attack** [you: lostboy 0:41:17: "parking-garage box under a red running-track roof, big '2' on a pillar = S5"]: in the multi-storey garage, the box on the upper level ("2" on the pillars), 9–11 m above us at the bottom; reached from sp5 N over AC-unit roofs, a doorway with red stairs and onto the red track roof, then down into the garage [route from the predictor's frames, mine]. From sp5 the match-start reading was 107 m, exactly sp5 → S5 at 14.7 [data]. **S5 vs S11** (19 m): the garage box is S5; S11 has no confirmed look yet. |
| S6 | 1949, 2947 | Fremont Street | 0 | **On a ledge in the middle of the canopy** (up on the Fremont canopy structure, not at street level) [you: 2026-12-09 answer]. 19 m SW of S21 and not the station inside the white building (that's S21) [you: Appoh 1:24:04]. **S6 vs S21**: S6 is out on the canopy ledge; S21 is indoors in the white-wall, red-roof building you enter through a window from the truss. Standing on the truss at (1883, 3039), S6 is 8 m SE and S21 ~20 m E. **Confirmed by an Attack** [you: luiboolin 0:47:35: "box on a platform up on the Fremont canopy = S6"]: a platform with red walls and a red / teal floor on the canopy's mesh lattice, white lattice hanging overhead, red striped bleachers and palms below; reached from S21's building by its red roof, then onto the canopy (0:46:22–0:46:34) [the look from the predictor's frames, mine]. |
| S7 | 1266, 3973 | Zaraby District | 0 | — (37 m E of S4) **Confirmed by an Attack** [you: luiboolin 0:43:23]: from sp14 (the Parking garage) WSW across Zaraby's east curved track (red / white curbs), into teal ENGIMO casino halls (an overhead ENGIMO sign with palms under it, an alley with a blue LED grid wall, teal electrical cabinets with DANGER signs, a blue DO NOT PARK dumpster and a jump pad) [mine; the yellow-character wall there is also on the way to S9, not a tell]. From sp14 the drop-in read 83–93 m where S7 is 66 m (and S4 102 m): the spawn reading alone leaned S4; the two-marker fit 30 s later gave S7. |
| S8 | 2588, 3864 | Eastwood District | 0 | — |
| S9 | 479, 3518 | Zaraby District | 1 | Zaraby's west, below a grey solar-panel roof: from (600, 3639) facing SW, A 15 m below (12 m on the grid). After the steal the box is 4–5 m below through a hole in a teal roof, looking E at a white building with an ELIMINATION banner: **the same look as S20's clue photo**, 62 m E. [you: commit 2:50:09 photo; the 2:50:25–30 view from the predictor's frames, mine] S13 is 11 m SE (S13 indoors on casino carpet; S9 under the solar roof). **Attack** [you: luiboolin 0:51:18, photo at 0:51:30]: from sp28 SW into Zaraby, through S4's teal SECTOR 2 hall at (770, 3834) facing 224° with B 36 m dead ahead (29 m on the grid: the box is below), then B 40 → 14 → 11 m in teal ENGIMO slot rooms. **S9 vs S20** (62 m apart): both have the orange-framed slot rooms and the teal-roof-with-a-hole view; S9 is Zaraby's **west** (x 479), reached SW from S4's building; S20 is the SE corner by Fremont (x 1321). This is the second S20-for-S9 miss (commit 2:50:15 was the first). From sp28, S9 is 109 m at 240° and S20 88 m at 205°: with a heading of ~235 the bearing picks S9. |
| S10 | 501, 2013 | Argon District | 1 | Argon's NW, in a yellow hall with huge POP POUR PERFORM lettering on the wall beside the box and a "SECTOR 1" sign ~15 m off; from the Fremont canopy at (764, 2334) facing E, C 28 m SW and below (read 32 m), the "OZE PRESENTED BY" floor print and two POP POUR PERFORM prints in view below. [you: commit 2:36:23 photo; the hall from the predictor's frames, mine] The wall lettering beside the box is not the map image's NW roof print (its south end ~21 m NE of S10). 31 m N of S18. |
| S11 | 2634, 4060 | Parking | 0 | — |
| S12 | 1115, 1367 | Argon District | 2 | Argon's south, indoors: a yellow-walled corridor with an EXIT sign and big black floor letters, under the yellow roof with curved black lanes. From that roof at (882, 1350) facing E, C ~16 m ahead, the white ENGIMO pillar ahead-left. [you: commit 2:47:40 photo, 2:49:19 (same cashout); the corridor from the predictor's frames (the player died 4 m from it), mine] S1 is 17 m W: at the user's spot S1 was 7 m N with the marker E, so S1 was ruled out. **Confirmed by two Attacks** [you: Appoh 1:20:25, 1:21:45]: from sp26 (Argon's west-edge street) S, then E through a door into Argon, D 52 m dead ahead (facing ~117); the box **under a yellow outdoor staircase on a black lane with curved yellow lines** (Appoh 1:21:16, the same look as S18's) and a broken yellow-concrete corridor with big yellow "eat" lettering next to it (1:22:03); the vault (1232, 1434) opened right after, 9 m away [the look from the predictor's frames, mine]. The compass ruled S18 out (D was ESE, S18 is W): the look matched S18, the geometry S12. |
| S13 | 604, 3406 | Zaraby District | 2 | In Zaraby's west building, ~20 m in from the west-edge street: a carpeted casino interior with slot-machine stools (filled with sand in Sandstorm); reached from the west-edge palm street (boundary wall on the left going N) or from Argon's roofs across Fremont. [you: Appoh 1:30:07, 1:32:07 (both right); the look from the predictor's frames, mine] S9 is 11 m NW, under a grey solar-panel roof. **Attack** [you: lostboy 0:48:04: "after our box was stolen we went for another cashout"]: from Glamor's NE (our stolen S14) W along Fremont's west half under the yellow OZE / POP.POUR.PERFORM canopy section, into a teal-floor ENGIMO casino (slot machines, orange Chinese floor lettering, stairs, ENGIMO QUANTUM WALL panels) [mine]: S13's rooms aren't only carpet. S9 and S13 have each been linked separately now (S9: commit 2:50:09, luiboolin 0:51:18; S13: Appoh ×2, lostboy 0:48:04). |
| S14 | 3093, 2320 | Glamor District | 0 | — (25 m N of S19) **Confirmed by three Attacks** [you: lostboy 0:46:28 ("red-carpet hall, 'Official Sponsor of THE FINALS' banners = S14"), luiboolin 0:50:39, 0:52:19]: a red-carpet hall with concrete pillars, a wood-slat ceiling and Official Sponsor / Alfa Acta banners **under a red running-track roof** (lostboy fell through it onto the box); also round marble counters, pink-red walls, a MINIMIZE RISK mural and white THE FINALS blocks (luiboolin 0:52:36–44) [the looks from the predictor's frames, mine]. Routes: from Eastwood's south edge across a street with traffic lights (lostboy); from sp3 S across a street with an "Official Sponsor of THE FINALS" floor print and a jump pad, sp3 → S14 88 m at 180° (read 90 m) [data]. **S14 vs S19** (25 m S): the same red-carpet / marble look; only the distance from a placed spot tells them. **S14 vs S22** (29 m W): S22 is under a red court roof with HVAC units, by the tall Official Sponsor wall. |
| S15 | 2948, 1577 | Glamor District | 0 | — **New look, 2026-12-18** [you: stewj 0:46:13, photo 0:46:33]: a **stage-lit red show room**: spotlights on a truss, a black curved bar / booth, a red-carpet stage platform, scaffolding; from the red ledge at (2740, 1493) facing NE (45°), A 17 m ahead-right (15 m at 68° on the grid). Route: Fremont → a Gateway onto Glamor's south track roof (curved white lanes, a roof hole, the glass Alla acia tower ahead) → down the hole, the box S through a window → out to the south edge and back in from the SW [route from the predictor's frames, mine]. 20 m due E of the print roof (2656, 1575). See S2 for S2 vs S15. |
| S16 | 2743, 2127 | Glamor District | 0 | — (27 m NW of S19) 13 m SSE of S22 (both by the Glamor vault (2668, 2366)); no linked event yet. Runner-up for grad 2:59:15 (was new S24, 28 m WSW). [you: grad 2:59:15] |
| S17 | 1247, 2315 | Argon District | 0 | — Runner-up for perzzon12 3:22:31 (was new S23, 31 m SE at Argon's east edge, rightly failed by distance from every frame). [you: perzzon12 3:22:31] |
| S18 | 379, 1568 | Argon District | 1 | **New 2026-12-09.** Argon's SW corner, at ground level on a black lane with yellow lines, under a yellow outdoor staircase beside a black container block with a louvred fence. Seen from Argon's SE edge (996, 1312) facing W: A 51 m on the yellow lane roofs. Reached by a jump pad launch south. [you: Appoh 1:12:01, 1:12:37 photo (spectator); the look at the start from the predictor's frames, mine] 31 m S of S10, 35 m W of S1. |
| S19 | 3094, 1946 | Glamor District | 1 | **New 2026-12-09.** Glamor's east side, inside a grand interior (red carpet, marble floor, columns, wood panels, an EXIT door, palms outside). From Fremont's east end (3203, 2639) facing S, B 41 m ahead. [you: Appoh 1:14:10, 1:12:58 photo; the interior from the predictor's frames, mine] 25 m S of S14, 27 m from S16 and S15. |
| S20 | 1321, 3158 | Zaraby District | 1 | **New 2026-12-09.** Zaraby's SE, near Fremont: under a teal roof (white court lines) in a room of orange-framed ENGIMO slot-machine panels; the marker below you from the roof at (1247, 3327) facing E. [you: Appoh 1:18:15, 1:18:44 photo] Nearest icons S6 45 m, S13 52 m. **This look repeats at S9** (62 m W): the view alone doesn't make it S20; check the marker's distance from a placed spot. [you: commit 2:50:15 (S9, guessed S20)] **Confirmed by an Attack** [you: Appoh 1:17:44]: from sp22 (Zaraby NW) E across Zaraby's west teal roof (the user's (327, 3753) view), B 63 m at ~122°, then under a grey grated roof and onto a teal floor beside a white "ENGIMO Official Sponsor of THE FINALS" wall under a slab; sp22 → S20 79 m at 135° (read 77 m) [the route from the predictor's frames, mine]. Picked for S9 at luiboolin 0:51:18 (the second S20 / S9 mix-up, see S9). |
| S21 | 2191, 3083 | Eastwood District | 1 | **New 2026-12-09.** **Inside the white-wall, red-roof building** [you: 2026-12-09 answer]: the white 3-storey building with red window ledges at Eastwood's SW corner, right on Fremont; you climb the canopy truss over the red-roof courtyard and go in through a window; inside white walls, red doors, dark floors, a "SECTOR 3" sign. From the truss at (1883, 3039) facing E, B ~20 m ahead. [you: Appoh 1:24:04, 1:23:41 photo; the inside from the predictor's frames, mine] S6 is 19 m SW, on a ledge in the middle of the canopy [you: 2026-12-09 answer]. **Confirmed by two Attacks** [you: Appoh 1:23:10; stewj 0:47:37 (a guess, right)]: from Argon over the Fremont canopy above the striped bleachers, B 23 m on the white building, a red-lit stairwell, the steal indoors (Appoh); or from under the canopy facing ~300 at the building's south face (a big black-red "A" mural), into a red stairwell with a SECTOR 3 sign and a giant red 3, floors with big 3 / 5 numbers and an "Alla acia LETHALITY" floor print, a red hall with stairs and slot machines (stewj) [the looks from the predictor's frames, mine]. The red stairwell repeats at S3 and S22. |
| S22 | 2666.6, 2300.3 | Glamor District | 0 | **New 2026-12-18** (an Attack: stewj 0:52:19). Glamor's north edge, ~18 m S of Fremont Street, 4.5 m from the Glamor vault icon (2668, 2366), 13 m NNW of S16, 29 m W of S14. From a red court roof at (3021, 2157) with white HVAC units and a tall red "Official Sponsor of THE FINALS" wall on the right, facing W (271°), A 27 m ahead-right (26 m at 292°). [you: stewj 0:52:20 photo] Around it: red Alfa Acta buildings with a big white "A" logo on the roofs, a Gateway pad on a red track roof 45 m off (0:52:19); inside a dark hall with a red neon floor line and a MINIMIZE RISK MAXIMIZE FIREPOWER mural with an Alla acia logo (A 17 m above, 0:52:12), a "SECTOR 4" sign and an "Official Sponsor of THE FINALS" floor print on red carpet (0:52:34); a red stairwell (floors 3, 4, 5, TRADITION MEETS LETHALITY prints) up to a white roof with AC fans, A 19–20 m below (0:53:09). [the inside from the predictor's frames, mine] Reached from S4's area in Zaraby heading SE (~134°) over ~50 s: S4 → S22 is 131°, S4 → S3 94°. **Looks like S3's building** (see S3 for the tell). |
| S23 | 1579.1, 1991.8 | Argon District | 1 | **New 2026-12-18** [you: perzzon12 3:22:31 (Final, our steal of their C), photo 3:22:46]. **Argon's east edge**, on / under the yellow roof with curved black lanes that drops onto the red N-S street to Glamor (POKER / SALOON / STAGE signs, a jump pad). From Glamor's west-edge grey roof at (2055, 2108) facing W (259°), C 34 m almost dead ahead (33 m at 256°). At the steal the player was on the street by the jump pad with C 11 m pinned top-right; the pad then threw him E onto the grey roof (C 57 m behind-left in the air at 3:22:38). Approach: Glamor's red roofs (3:21:56–3:22:06), then W across the street; the box 8 m below through a hole in the yellow roof at 3:22:28. [route and looks from the predictor's frames, mine] Nearest: S17 31 m NW, the vault (1497, 1619) 26 m S, sp6 39 m E, S24 55 m E. **S23 vs S17**: S23 is at the east edge by the street (you see Glamor's signs below), S17 31 m into Argon's north. |
| S24 | 2385, 1925.8 | Glamor District | 1 | **New 2026-12-18** [you: grad 2:59:15 (R2, our own cashout), photo 2:59:47]. **Glamor's west**, NW of the print roof, under a red running-track roof with a big TRADITION MEETS LETHALITY print and a hole in it; white tiled roof blocks (a red "4") beside it. From the higher red roof at (2291, 2029) facing SE (128°), A 13 m below (9.5 m at 138°). Approach: onto the MINIMIZE RISK print roof (the user's impieux spot) facing WNW, A 31 m almost dead ahead (2:59:08), 19 m at ~324 (2:59:10); at the start a red room with a MINIMIZE RISK wall and an Alfa Acta logo, a carried vault box ("1") beside the station; a concrete stairwell under it. [route and room from the predictor's frames, mine] Nearest: the vaults (2259, 2063) 13 m and (2214, 1773) 16 m, sp13 24 m S, S16 28 m ENE, sp6 28 m NW, S22 32 m NE, S15 45 m ESE. **From the print roof facing WNW: S24 ahead, S2 behind, S15 to the right (E).** |

## Mistakes made here

- **Appoh 1:06:21: guessed S7, was S4** (37 m apart). The player was placed from a vault
  assumed to be the Eastwood vault (2193, 3629), chosen because it made a three-marker fit work,
  at 11–12 u/m; really the team was on Zaraby's west roof (327, 3753 at 1:06:44). Both are
  ENGIMO / Zaraby; S4 is the west one, S7 the east one by the Stage. [you: Appoh 1:06:44]
- **Appoh 1:12:01: guessed S10, was new S18** (31 m S of S10). Placed mid-launch from the POP POUR
  PERFORM roof lettering taken from the map image; the box was at Argon's SW corner. The zone
  (yellow lane roofs = Argon) was right. [you: Appoh 1:12:37]
- **Appoh 1:14:10: guessed S16 (runner-up S14), was new S19** on Glamor's east side. Placed
  from the other marker A assumed at S10 (itself a wrong, unconfirmed pick: A was S18) and a
  court spot. The user's 1:12:58 frame (Fremont's east end facing S, B 41 m) gives it straight.
  [you: Appoh 1:12:58]
- **Appoh 1:24:04: guessed S6, was new S21**, though the estimated spot was 1 m from where the
  user put S21. The player stood 8 m from S6 with the marker ~20 m ahead to the E, so S6 was
  ruled out; the pick widened the allowance by the anchor's error to keep it. [you: Appoh 1:23:41]
- **Appoh 1:33:00: "none" (runner-up S3), was S3**, the box displaced ~10 m W of the icon. The
  ✕ was 25 m off, placed from a canopy spot assumed 30 s before. [you: Appoh 1:33:11] The
  displacement was destruction in that match only; the icon is right [you: 2026-12-09 answer].
  A box a few metres off its icon is still that station.

- **commit 2:36:20: "none" (runner-up S10), was S10** (✕ 26 m off). The huge "…FORM." wall
  lettering 2 m from the box was taken for the NW roof print's south end; it's a wall copy beside
  S10 (POP POUR PERFORM repeats all over Argon). The 2:36:24 reading from the canopy (28 m below)
  should have failed the "box just S of the canopy" spot: from the user's canopy spot S10 is
  exactly 28 m. [you: commit 2:36:23 photo]
- **commit 2:38:43: "none" (runner-up S8), was S5 in Parking** (✕ 43 m off). The readings were
  right (A 44 m at ~29°; from the user's spot S5 is 44.6 m at 31°), but the player was assumed on
  the Stage strip (1900, 3400), 42 m from where he was: on the tall white building at Eastwood's
  NW (2404, 3763). The red track roof with palms below was Parking's, not Eastwood's or Glamor's.
  [you: commit 2:38:47 photo]
- **commit 2:46:26: "none" (runner-up S21), was S3** (✕ 62 m off). The start frame (D 40 m E, a
  little left, from (2542, 3645)) fits S3 within 8 %; the pick came from a later frame where the
  white red-ledged SECTOR 3 building (S21's) was judged ~30 m away by its size: it was 70–90 m off,
  seen from the roof NE of S3. Same view as the Final's 2:56:22 (S3, right). [you: commit 2:46:26
  photo]
- **commit 2:47:36 and 2:49:19: "none" (runner-up S12), was S12** (✕ 24 m off both). The player
  was back-projected from the box, itself placed from a spot after a redeploy on "Argon's north
  edge by the Fremont canopy lattice" (the lattice may be the stadium's stand facade, seen on every
  side); 45 m from the user's spot. S12 was the nearest icon to the ✕. [you: commit 2:47:40]
- **commit 2:50:15: guessed S20 (likely), was S9** (✕ 62 m off). The teal roof with a hole and
  the white ELIMINATION-banner building to the E looked like the user's S20 photo, and that alone
  made it "likely"; the same look is at S9, 62 m W. The 2:50:05 "Chinese-lettering wall" pointed
  to the west side (the west teal roof at (327, 3753) has one). [you: commit 2:50:09]
- **commit 2:59:31: "none" (runner-up S10), was S1** (✕ 43 m off). Placed from "the" POP POUR
  print on the map image's NW roof; the print seen was another copy in Argon's south: the player
  was at (965, 1532), 48 m away, with S1 8.5 m behind-right. [you: commit 2:59:29 photo]
- **impieux 1:39:04 (Sandstorm R2): "none" (runner-up S16, guess), was S2** (✕ (2450, 1710),
  604 units = ~41 m at 14.7). The player was placed right: (2720, 1650) on the print roof facing
  ~295, 98 units (~7 m) from the user's (2656, 1575) facing 303°. The miss was the bearing: B was
  clamped to the **bottom band** (at the teammates' labels, no distance, their green off-screen
  arrows beside it) and read as "19 m at ~285°, below beyond the left parapet"; it was behind,
  at 126°, 24 m. Every icon was then ruled out "by bearing", S2 included, though S2's own entry
  says it's reached E through a door from this print roof. The anchor was also written down as a
  map-image print (±40 m) although the walkable print is in the Glamor zone entry from the user,
  and "none" was kept from it anyway (against "none needs a confirmed anchor"), with the
  unanswered commit 2:35:46 note as support. Same lesson as commit 2:36:23 ("marker behind
  player") and 2:59:29 (B pinned bottom-right = behind-right): **a bottom-band marker is behind
  you**. [you: impieux 1:39:04 photo]
  The VOD skips ~45 s of game time at 5944: the photo (and the predictor's frames) show round
  clock 2:54, the pop-up is at clock 2:09. The spot is 45 s before the plug-in, not at it. [data]
- **Round 2 overall**: 6 of 7 misses were "none" at an icon that already existed (no new icon
  this round, 21 icons now). Each "none" stood on an unconfirmed anchor 21–55 m off; the HUD
  readings themselves fitted the actual icon from the user's spot within ~10 %. [data: commit
  2:36:20–2:59:31]

- **stewj 0:46:13 (Attack): guessed S2 (likely, runner-up S15), was S15** (✕ at S2's icon area
  (2960, 1390), 187 units = ~13 m from S15). No anchor: the player was "placed back from S2"
  (2970, 1650), and S2's [mine] look (red room, Alla acia, the south-edge glass tower) carried it.
  The user's spot (2740, 1493) facing 45° has A 17 m ahead-right: S15 at 68° fits, S2 at 122°
  (behind-right) doesn't. S15 is the stage-lit show room at the print roof's latitude; S2 the
  catwalk room 14.5 m S. [you: stewj 0:46:33 photo]
- **luiboolin 0:51:18 (Attack): guessed S20 (likely, runner-up S9), was S9** (✕ (1340, 3160),
  63 m off). The second S20-for-S9 (after commit 2:50:15). The spawn was assumed to be sp14
  (from the blue LED grid wall, seen at sp14 at 0:43:23); it was **new sp28** (1862, 4327), 409
  units (~28 m) WNW. From sp14, B 91 m ahead SW fits S20 (90 m @223) and fails S9 (126 m); from sp28
  the heading (~235) points at S9 (240°) and 35° off S20 (205°). The orange "2" / SECTOR 2 slot
  rooms on the way (0:51:38–51) were taken for S20's photo; they're S4's building, and the user's
  0:51:30 spot there has S9 36 m dead ahead. The runner-up was right. [you: luiboolin 0:51:30 photo]
- **stewj 0:52:19 (Attack): guessed S3 (likely, runner-up S8), was new S22** (✕ at S3's icon,
  1563 units = ~106 m off; the predictor's player (3100, 3900) vs the user's (3021, 2157), 119 m).
  The MINIMIZE RISK mural hall with a red neon floor line was matched to the user's S3 photo, and
  the AC-fan roof with the box ~20 m below to S3's roof [mine]; the zone tells on the way (red
  Alfa Acta walls, the "Official Sponsor of THE FINALS" wall = Glamor, from the user's zone
  entry) were explained away ("the Official Sponsor walls aren't Glamor here"). The only
  cross-check was a distance to another predicted station (B = S4 147 m: S4 → S3 159 m PASS),
  which also fits S22 (174 m at 14.7, 15 %); the bearing from S4 (SE, 131°, where we headed at
  ~134°) and the side of Fremont weren't checked. [you: stewj 0:52:20 photo]
- **luiboolin 0:49:58 (Spawn): guessed sp16, was sp19** (578 units = ~39 m apart). Two markers
  trilaterated with A = S14 and **B = S20**; B was S9 (the 0:51:18 answer). With B = S9, sp19 fits
  both markers at one ratio (17 % short) and one heading offset (~10°). One wrong station in a
  two-marker fit moves the spawn; the user also says this spawn wasn't the Attack's (we went to a
  vault first). [you: luiboolin 0:50:39 note]
- **luiboolin 0:51:18 (Spawn): guessed sp14, was new sp28** (409 units = ~28 m WNW). The blue LED
  grid wall on the right was read as sp14's tell after 0:43:23 (sp14, right); it's on both drop-ins
  and in Zaraby's alleys. The fit used S20 for B (wrong, see above), so the spawn and the station
  each leaned on the other. [you: luiboolin 0:51:18 note]
- **Defend round 4 (2026-12-18): no miss.** grad 2:59:15 "none" (likely) was new S24, ✕ (2340,
  1900) 52 units (3.5 m at 14.7) from the icon: the player was placed by **re-finding the user's
  impieux print-roof photo** (same parapet, same WNW facing), and two readings 2 s apart (31 m
  ahead, 19 m at ~324) agreed within ~3 m. perzzon12 3:22:31 "none" (guess) was new S23, ✕ (1690,
  2100) 155 units (10.5 m) NE of it: x from the yellow roof's edge over the street was right, y came
  from map-image prints (±40 m) and short readings (8–22 m) from unplaced spots; the long level
  reading from the landing roof after the jump pad (34 m W at 3:22:46, the user's clue moment) gives
  the box to ~1 m but wasn't used. Every icon was failed by distance (S17 ≥ 31 m) and that held.
  [you: grad 2:59:47, perzzon12 3:22:46 photos]
- **Attack round r2 overall**: all 3 station misses were "likely" with an assumed anchor and no
  independent check: a repeated look matched to a user photo of another station (S22 for S3, the
  orange-2 rooms for S20) or a 14 m neighbour (S15 for S2); 2 of 3 had the right runner-up, 1 was
  a new icon. Both spawn misses came from a wrong station in the fit or a repeated wall. Every
  "zone only" (3) and "guess" (2) was right. [data: r2, 2026-12-18]

## To check [mine]

- ~~A second POP POUR PERFORM print in Argon's south?~~ Answered by round 2: the lettering
  repeats all over Argon (moved into the Argon zone entry). [you: commit 2:36:23, 2:59:29 photos]
- "SECTOR 3" signs were inside both S21's and S3's buildings: likely repeated decor, not a tell.
  A white room with a giant red "3" is in Glamor too (commit 2:32:43). **Update r2**: confirmed
  as no station tell (S21 again, stewj 0:47:37), but the sector numbers may be the districts
  (1 Argon, 2 Zaraby, 3 Eastwood, 4 Glamor; see "Repeated decor"). Is there a SECTOR 5 (Parking,
  Fremont, Stage)? [mine]
- The diamond-lattice structure seen from Eastwood (2:54:45) and from Argon (2:59:40, 2:49:19) may
  be the stadium's stand facade, not the Fremont canopy: don't place yourself "by the canopy"
  from it.
- S9 and S13 are 11 m apart (the Nozomi twins merged at under ~12 m): two stations (S9 under the
  solar roof, S13 indoors on casino carpet), or one? Asked 2026-12-09. Since then the user linked
  Attacks to each separately (S9 luiboolin 0:51:18, S13 lostboy 0:48:04): treat them as two. [data]
- **commit 2:35:46 might be S24** (new 2026-12-18): Rai's D 119 m ESE–SE of a player ~15 m from
  S10 lands in Glamor's west, and S24 (2385, 1926) is 128 m at ~93° from S10; Rai's red-carpet hall
  with white-railed stairs and an Alla acia banner could be S24's stairwell. Bearing is ~20–40° off
  the "ESE–SE" read. Asked 2026-12-18. [mine]
- commit 2:35:46 (unanswered; **not an anchor or support for any pick**, impieux 1:39:04 leaned on it and missed): "I have no idea where the cashout is"): Rai's D, 119 m
  ESE–SE of the player, who was ~15 m from S10 (corrected by the 2:36:20 answer). 119 m × 14 from
  there lands in Glamor's west, ~(2000–2200, 1300–1700), where there is no icon (vaults (2214,
  1773), (2259, 2063); S16 ~45–55 m, S15 ~55 m). Spectating Rai at 2:36:42: D 22 m ahead in a
  red-carpet, pink-walled hall with an EXIT door, white-railed stairs and an Alla acia banner. No
  event of D is linked and nothing chains to it (no Complete in 2:35:46–2:37:56; the 2:38:43 steal
  is A at S5). Not recorded as an answer.
- A second MINIMIZE RISK / MAXIMIZE FIREPOWER floor print reading N-S (impieux 1:33:31 facing
  ~32, and 1:36:16 across N-S track lanes beside the box), besides the E-W one on Glamor's south
  roof (2656, 1575). Where? (Glamor's east track strip is a guess.) [mine: predictor notes x06]
- Sandstorm: sand inside the buildings and orange haze over everything (1:30–1:35), so the
  zones' colours are unreliable there (see `Sandstorm.md`).
- **S22 and S16 are 13 m apart** (S22 4.5 m from the vault icon (2668, 2366)): two stations, or
  S16 the same box at another height? S16 has nothing linked. [mine, 2026-12-18]
- S14 and S19 (25 m apart) share the red-carpet / marble look (luiboolin 0:52:36 at S14 looked like
  S19's entry): one building with two stations? Only the distance from a placed spot tells them
  so far. [mine: luiboolin notes]
- Where is the N-S street's jump pad (perzzon12 3:22:31, S23 11 m pinned top-right from beside it)?
  Within ~11 m of S23, so about (1660–1720, 1950–2050), not the map image's (1845, 2136) the
  predictor used. [mine]
- A white building with red window ledges and an "Alla acia" sign at luiboolin 0:50:09, ~80 m E of
  S21 by the fit: the S21 look may repeat along Fremont's north side. [mine]
- Respawn drift: at luiboolin 0:51:20 (2 s after the sp28 drop-in) B read 91 m, which fits S9 from
  ~(1640, 4190), 18 m from sp28; the user's 0:51:30 spot is 81 m from sp28 ten seconds later (fast:
  a jump pad?). [mine]

## Spawns

Spawn icons (`sp<n>`, the app's "Spawn N"), grid x, y [data: map-data.json]: sp1 (2879, 1609),
sp2 (476, 2416), sp3 (3085, 3614), sp4 (95, 2495), sp5 (3348, 2869), sp6 (2101, 2229), sp7 (3291,
4352), sp8 (3273, 2403), sp9 (3104, 1239), sp10 (2988, 2050), sp11 (2751, 3272), sp12 (2613, 1235),
sp13 (2261, 1591), sp14 (2221, 4132), sp15 (2093, 3109), sp16 (1868, 1275), sp17 (1614, 3125),
sp18 (1606, 3808), sp19 (1294, 1343), sp20 (795, 4004), sp21 (535, 3177), sp22 (498, 3984), sp23
(343, 1351), sp24 (178, 3872), sp25 (163, 3033), sp26 (135, 2094), sp27 (1622, 4131), **sp28 (1862,
4327, new 2026-12-18)**. No Las Vegas spawn photos yet.

| Spawn | x, y | What's known |
|---|---|---|
| sp3 | 3085, 3614 | Eastwood's east block: a dark red hall with a MINIMIZE RISK MAXIMIZE FIREPOWER mural, a big red "3", an ARENA BOX sign and red neon lines (the same look as S3's hall 15 m away, and S22's). S14 88 m S (read 90 m at ~180°). [you: luiboolin 0:52:19; the look from the predictor's frames, mine] |
| sp5 | 3348, 2869 | Fremont's east end. Match start: at street level under the canopy looking W down its whole length, a jump pad in the street ahead, VAULT 82 m ahead-right; respawn: a street with palms, open sky. S5 107 m at 337° (read 107 m). [you: lostboy 0:39:24, 0:41:17; the look mine] |
| sp14 | 2221, 4132 | Parking: inside the parking garage (concrete ramps, red track floor, "1" on the pillars, Official Sponsor banners, a blue LED grid wall on the right). S7 66 m WSW (read 83–93 m). [you: luiboolin 0:43:23; the look mine] **The blue LED grid wall isn't its tell** (also at sp28). |
| sp19 | 1294, 1343 | Argon's south: a dark / yellow OZE hall ("PRESENTED BY OZE", yellow sofas, THE FINALS arena boxes), then a yellow corridor with a green EXIT sign heading E (12 m from S12). S2 112 m E (read 108 m at ~89°). [you: lostboy 0:43:30, 0:44:39, luiboolin 0:49:58; the look mine] |
| sp22 | 498, 3984 | Zaraby's NW: landing facing ~170 beside an ENGIMO "MO" wall, palms and the LAS VEGAS STADIUM stand ahead; the west teal roof (327, 3753) ~20 m SW. S20 79 m at 135° (read 77 m). [you: Appoh 1:17:44; the look mine] |
| sp26 | 135, 2094 | Argon's west-edge street: a tall concrete wall on the left (E) and the boundary hotel towers with yellow OZE banners on the right (W) going S, then a door E into Argon. S12 83 m at 127° (read 81 m). The OZE towers are outside the map. [you: Appoh 1:21:45; the look mine] |
| sp28 | 1862, 4327 | **New 2026-12-18.** On the Stage / Parking zone edge, 28 m WNW of sp14: an outdoor street with a **blue LED grid wall on the right**, palms and an ENGIMO sign to the left, facing SW (~235); B (S9) 91 m dead ahead. S9 109 m at 240°, S20 88 m at 205°. [you: luiboolin 0:51:18; the look from the predictor's frames, mine] **sp28 vs sp14**: both have the blue LED wall; sp14 is inside the garage (concrete, red floor), sp28 out on a street under open sky. |

## Attacks: routes the user confirmed

Spawn (or start) → station, with what's on the way [the stations and spawns are the user's; the
routes from the predictors' frames, mine]:
- sp22 (Zaraby NW) → E over Zaraby's west teal roof → S20, B 77 m at the landing. [Appoh 1:17:44]
- Glamor's west-edge building (red carpet, Alla acia sponsor wall, elevator) → W across the
  Argon / Glamor street → S12; and sp26 (Argon's west-edge street) → S, door E → S12. [Appoh
  1:20:25, 1:21:45]
- Argon (vault) → the Fremont canopy over the striped bleachers → the truss → in through a window
  → S21. [Appoh 1:23:10]
- sp5 (Fremont's east end) → N over AC roofs, red stairs, the red track roof → down into the
  Parking garage → S5 (level 2). [lostboy 0:41:17]
- sp19 (Argon's south OZE hall) → E: the MINIMIZE RISK curb-print street, the south boundary alley
  (blue wall right) → S2's catwalk; or the yellow EXIT corridor, a red SECTOR 4 interior, an Alfa
  Acta hall. [lostboy 0:43:30, 0:44:39]
- Eastwood's south edge (a dark SECTOR 3 hall) → SE across a street with traffic lights → onto
  the red track roof above S14, through it. [lostboy 0:46:28]
- S14 (after our box was stolen) → W along Fremont's west half (yellow OZE canopy section) → a
  teal ENGIMO casino → S13, ~185 m. [lostboy 0:48:04]
- sp14 (the garage) → WSW, Zaraby's east curved track → teal casinos → S7. [luiboolin 0:43:23]
- S21's building → its red roof → the canopy platform S6. [luiboolin 0:46:22–0:47:35]
- sp3 (Eastwood's east mural hall) → S across Fremont (an Official Sponsor floor print, a jump pad)
  → S14's red-carpet hall, 88 m. [luiboolin 0:52:19]
- sp28 → SW into Zaraby → S4's SECTOR 2 hall → S9. [luiboolin 0:51:18]
- Fremont → a Gateway onto Glamor's south track roof → down a roof hole → S15. [stewj 0:46:13]
- Fremont under the canopy → the white red-ledged building's south face → its red stairwell → S21.
  [stewj 0:47:37]
- Argon → over the Fremont canopy (OZE PRO JUICE sign) → a teal ENGIMO roof → down a hole → S4.
  [stewj 0:51:10]
- S4's area → SE (~134°) for ~50 s, over Fremont → Glamor's north red roofs (Alfa Acta walls) →
  the mural hall, the red stairwell → S22. [stewj 0:52:19]
- Not attacks (the user's "✗ Not an attack"): lostboy 0:40:26 (dead / spectating, the team never
  within ~70 m of S5) and stewj 0:49:21 (3 s before our own Defend). [you: 2026-12-18]
