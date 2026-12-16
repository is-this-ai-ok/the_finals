# Las Vegas

`stations.jpg`: the map north-up with stations `S1`–`S21`, spawns and zones (redrawn 2026-12-09
with S18–S21). Variants seen (tagged matches): Standard Issue (6), Sandstorm (3; impieux's R2 too, 2026-12-10). [data] Round 2's three commit matches were Standard Issue. [data]

**Starter file (2026-12-08)**, review round 1 2026-12-09 (Appoh R1 / R2 / Final, 8 Defends),
round 2 2026-12-09 (commit R1 / R2 / Final, 12 Defends answered, 1 unanswered: 2:35:46),
round 3 (predicted 2026-12-10: impieux Sandstorm R2 1:39:04, 1 Defend; no new icon).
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

## Zones and how to recognise them

Zones are the app's (the user's) zone polygons.

| Zone | Where (grid, from the zone polygon) | What it looks like |
|---|---|---|
| **Parking** | x ~1864–3508, y ~3998–4487 (centre ~2826, 4239) | Red running-track roofs with white lane lines and palms, white hotel towers beyond (seen from Eastwood's NW roofs looking NE). [you: commit 2:38:47 photo (S5)] The red track roof is in Glamor and Eastwood too: not a zone tell. |
| **Zaraby District** | x ~313–1657, y ~3005–4276 (centre ~1011, 3533) | Teal (mint) roofs and floors with white court lines, big ENGIMO lettering on walls and roofs, a wall of Chinese lettering, a "SECTOR" sign; inside, ENGIMO slot-machine rooms with orange-framed panels and casino carpet. [you: Appoh 1:06:44 photo (S4), 1:18:44 photo (S20); 1:30:07 / 1:32:07 (S13)] ENGIMO is printed all over Zaraby, so it says the zone, not the station (and an ENGIMO pillar stands in Argon's south too). The west side also has grey roofs with solar panels (above S9), a teal fountain wall with palms on the S side. [you: commit 2:50:09 photo] **The "teal roof with a hole, a white building with an ELIMINATION banner to the E, the box below" view repeats**: it was S20 at Appoh 1:18:44 and S9, 62 m W, at commit 2:50:25–30. [you: commit 2:50:09 (S9); the 2:50:25 view from the predictor's frames, mine] |
| **Eastwood District** | x ~2055–3508, y ~3002–3995 (centre ~2824, 3418) | Red / pink roofs. SW corner on Fremont: a white 3-storey building with red window ledges, under the Fremont canopy truss (S21). East block: dark interiors with red neon lines and "SECTOR 3" / slogan walls (S3). [you: Appoh 1:23:41 photo, 1:33:11 photo] Also red running-track roofs (the user stood on one at (2542, 3645)) and tall white buildings with red trim on the NW side, from which you see Parking. [you: commit 2:46:26, 2:38:47 photos] |
| **Stage** | x ~13–2051, y ~3000–4487 (centre ~1064, 3921) | — (the strip between Zaraby and Eastwood on the map image) |
| **Fremont Street** | x ~13–3508, y ~2569–2998 (centre ~1962, 2741) | A steel-mesh lattice canopy over the street (white trusses), red-white striped curved bleacher walls under it. [you: Appoh 1:23:41 photo] The canopy is long (the whole strip), so it gives y, not x. A station sits up on it: S6, on a ledge in the middle of the canopy [you: 2026-12-09 answer]. |
| **Argon District** | x ~13–1862, y ~1209–2568 (centre ~1047, 2065) | Yellow roofs with black lanes (yellow edge and centre lines; curved ones in the south), dark container blocks; POP POUR PERFORM lettering on a roof. [you: Appoh 1:12:37 photo (S18 seen from the district's SE edge); commit 2:47:40, 2:59:29 photos] **POP POUR PERFORM is repeated all over Argon** (roof prints, wall signs, interior walls): two copies show in one view from the canopy by S10, and one is near S1 in the south. Anchoring on "the" print put the player 26 m and 48 m off. [you: commit 2:36:23 photo; data: 2:36:20, 2:59:31] An "OZE PRESENTED BY" floor print below the canopy by S10. In the south, by S1 / S12, a white ENGIMO pillar with a red Chinese-character banner and a "MINIMIZE RISK MAXIMIZE FIREPOWER" sign: ENGIMO and that slogan aren't Zaraby / Glamor tells. [you: commit 2:47:40, 2:59:29 photos] |
| **Glamor District** | x ~1864–3508, y ~1209–2566 (centre ~2551, 1742) | Red walls with the "Official Sponsor of THE FINALS" logo, a red running-track floor, palms, white hotel towers beyond; inside, red carpet, marble and wood panels (S19). [you: Appoh 1:12:58 photo; the interior from the 1:14:10 frames, mine] The south roof is a red track with the walkable MINIMIZE RISK / MAXIMIZE FIREPOWER print (S2 is indoors by its east part). [you: commit 2:31:04, 2:43:04, 2:44:54 (S2, right); the roof from the predictor's frames, mine] Red track roofs are in Parking and Eastwood too. |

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
| Glamor's south track roof, on the MINIMIZE RISK MAXIMIZE FIREPOWER print ("OVERWHELMING ODDS" under it), looking WNW along the print, a red parapet with a drop on the left: S2 24 m **behind** (126° on the grid), B clamped to the bottom band with no distance | 2656, 1575 | [you: impieux 1:39:04, facing 303°, photo] |
| Grey solar-panel roof in Zaraby's west; a teal fountain wall with palms beyond, the Fremont canopy and a POP POUR sign to the S (S9 12 m SW, below; read 15 m) | 600, 3639 | [you: commit 2:50:09, facing SW, photo] |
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
| S2 | 2945, 1364 | Glamor District | 4 | Glamor's south edge, indoors on a red-neon catwalk room (an Alla acia logo) reached E through a door from the red track roof with the MINIMIZE RISK / MAXIMIZE FIREPOWER print; a tall glass hotel tower with an "Alla acia" sign just beyond the south edge. From the print's W end facing ~126, A 42 m ahead. [you: commit 2:31:04, 2:43:04, 2:44:54 (all right, ✕ 1–7 m); the look from the predictor's frames, mine] Also in **Sandstorm**: from (2656, 1575) on the print facing WNW (303°), S2 is 24 m behind (ESE); the team carried a vault box (Mrsack, the yellow "6" diamond) and plugged in ~45 s of game time later. [you: impieux 1:39:04 photo] So on that roof S2 is behind you when you read the print forwards. S15 is 14 m N: no tell yet beyond the distance. |
| S3 | 3061, 3812 | Eastwood District | 4 | In a dark building in Eastwood's east block: red neon lines, a "SECTOR 3" wall sign, "TRADITION MEETS MODERNITY" and "MINIMIZE RISK MAXIMIZE FIREPOWER" walls (the Final, Sandstorm). From (2943, 3607) facing N the marker is 16 m ahead, a little left: the box had been **"yanked to the west from original position"**, so it sat ~10 m W of the icon. [you: Appoh 1:33:00, 1:33:11 photo] **The icon is right**: "S3 was knocked west in just that match" (destruction moved the box in that match only) [you: 2026-12-09 answer]. Confirmed again: from (2960, 3789) facing E in a dark hall with a red neon floor line and a pink MINIMIZE RISK MAXIMIZE FIREPOWER mural, A 7 m ahead [you: commit 2:54:31 photo]; from a red track roof at (2542, 3645) facing E, D 40 m ahead a little left [you: commit 2:46:26 photo]. A route there: the Stage-street jump pad (~1850, 3851) launches you E onto the east block's grey roofs, then down through a roof opening. From the grey AC-fan roof NE of it, looking SW, the white red-ledged "SECTOR 3" building with a red Alfa Acta banner tower stands far off (that's S21's building, ~70–90 m away, not beside you) and the box is 17–21 m below to the S / SSW: twice, both S3. [you: commit 2:46:26, 2:54:35, 2:56:22 answers; the route and roof view from the predictor's frames, mine] |
| S4 | 731, 3964 | Zaraby District | 1 | Zaraby's NW, in an ENGIMO building (teal walls and floor mats, a huge orange "2" on the wall, escalators, slot machines). From the west teal roof at (327, 3753) facing E, B 31 m ahead-left. [you: Appoh 1:06:21, 1:06:44 photo; the interior from the predictor's frames, mine] S7 is 37 m E on the same latitude: tell them apart by the distance from a placed spot. |
| S5 | 2746, 4322 | Parking | 1 | Parking's south-centre, below a red running-track roof with palms. From the roof of the tall white red-trimmed building at (2404, 3763) facing N / NE, A 44 m at ~29–31° (fits 14.7 u/m within 2 %). [you: commit 2:38:47 photo] S11 is 19 m SSW. |
| S6 | 1949, 2947 | Fremont Street | 0 | **On a ledge in the middle of the canopy** (up on the Fremont canopy structure, not at street level) [you: 2026-12-09 answer]. 19 m SW of S21 and not the station inside the white building (that's S21) [you: Appoh 1:24:04]. **S6 vs S21**: S6 is out on the canopy ledge; S21 is indoors in the white-wall, red-roof building you enter through a window from the truss. Standing on the truss at (1883, 3039), S6 is 8 m SE and S21 ~20 m E. |
| S7 | 1266, 3973 | Zaraby District | 0 | — (37 m E of S4) |
| S8 | 2588, 3864 | Eastwood District | 0 | — |
| S9 | 479, 3518 | Zaraby District | 1 | Zaraby's west, below a grey solar-panel roof: from (600, 3639) facing SW, A 15 m below (12 m on the grid). After the steal the box is 4–5 m below through a hole in a teal roof, looking E at a white building with an ELIMINATION banner: **the same look as S20's clue photo**, 62 m E. [you: commit 2:50:09 photo; the 2:50:25–30 view from the predictor's frames, mine] S13 is 11 m SE (S13 indoors on casino carpet; S9 under the solar roof). |
| S10 | 501, 2013 | Argon District | 1 | Argon's NW, in a yellow hall with huge POP POUR PERFORM lettering on the wall beside the box and a "SECTOR 1" sign ~15 m off; from the Fremont canopy at (764, 2334) facing E, C 28 m SW and below (read 32 m), the "OZE PRESENTED BY" floor print and two POP POUR PERFORM prints in view below. [you: commit 2:36:23 photo; the hall from the predictor's frames, mine] The wall lettering beside the box is not the map image's NW roof print (its south end ~21 m NE of S10). 31 m N of S18. |
| S11 | 2634, 4060 | Parking | 0 | — |
| S12 | 1115, 1367 | Argon District | 2 | Argon's south, indoors: a yellow-walled corridor with an EXIT sign and big black floor letters, under the yellow roof with curved black lanes. From that roof at (882, 1350) facing E, C ~16 m ahead, the white ENGIMO pillar ahead-left. [you: commit 2:47:40 photo, 2:49:19 (same cashout); the corridor from the predictor's frames (the player died 4 m from it), mine] S1 is 17 m W: at the user's spot S1 was 7 m N with the marker E, so S1 was ruled out. |
| S13 | 604, 3406 | Zaraby District | 2 | In Zaraby's west building, ~20 m in from the west-edge street: a carpeted casino interior with slot-machine stools (filled with sand in Sandstorm); reached from the west-edge palm street (boundary wall on the left going N) or from Argon's roofs across Fremont. [you: Appoh 1:30:07, 1:32:07 (both right); the look from the predictor's frames, mine] S9 is 11 m NW, under a grey solar-panel roof. |
| S14 | 3093, 2320 | Glamor District | 0 | — (25 m N of S19) |
| S15 | 2948, 1577 | Glamor District | 0 | — |
| S16 | 2743, 2127 | Glamor District | 0 | — (27 m NW of S19) |
| S17 | 1247, 2315 | Argon District | 0 | — |
| S18 | 379, 1568 | Argon District | 1 | **New 2026-12-09.** Argon's SW corner, at ground level on a black lane with yellow lines, under a yellow outdoor staircase beside a black container block with a louvred fence. Seen from Argon's SE edge (996, 1312) facing W: A 51 m on the yellow lane roofs. Reached by a jump pad launch south. [you: Appoh 1:12:01, 1:12:37 photo (spectator); the look at the start from the predictor's frames, mine] 31 m S of S10, 35 m W of S1. |
| S19 | 3094, 1946 | Glamor District | 1 | **New 2026-12-09.** Glamor's east side, inside a grand interior (red carpet, marble floor, columns, wood panels, an EXIT door, palms outside). From Fremont's east end (3203, 2639) facing S, B 41 m ahead. [you: Appoh 1:14:10, 1:12:58 photo; the interior from the predictor's frames, mine] 25 m S of S14, 27 m from S16 and S15. |
| S20 | 1321, 3158 | Zaraby District | 1 | **New 2026-12-09.** Zaraby's SE, near Fremont: under a teal roof (white court lines) in a room of orange-framed ENGIMO slot-machine panels; the marker below you from the roof at (1247, 3327) facing E. [you: Appoh 1:18:15, 1:18:44 photo] Nearest icons S6 45 m, S13 52 m. **This look repeats at S9** (62 m W): the view alone doesn't make it S20; check the marker's distance from a placed spot. [you: commit 2:50:15 (S9, guessed S20)] |
| S21 | 2191, 3083 | Eastwood District | 1 | **New 2026-12-09.** **Inside the white-wall, red-roof building** [you: 2026-12-09 answer]: the white 3-storey building with red window ledges at Eastwood's SW corner, right on Fremont; you climb the canopy truss over the red-roof courtyard and go in through a window; inside white walls, red doors, dark floors, a "SECTOR 3" sign. From the truss at (1883, 3039) facing E, B ~20 m ahead. [you: Appoh 1:24:04, 1:23:41 photo; the inside from the predictor's frames, mine] S6 is 19 m SW, on a ledge in the middle of the canopy [you: 2026-12-09 answer]. |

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

## To check [mine]

- ~~A second POP POUR PERFORM print in Argon's south?~~ Answered by round 2: the lettering
  repeats all over Argon (moved into the Argon zone entry). [you: commit 2:36:23, 2:59:29 photos]
- "SECTOR 3" signs were inside both S21's and S3's buildings: likely repeated decor, not a tell.
  A white room with a giant red "3" is in Glamor too (commit 2:32:43).
- The diamond-lattice structure seen from Eastwood (2:54:45) and from Argon (2:59:40, 2:49:19) may
  be the stadium's stand facade, not the Fremont canopy: don't place yourself "by the canopy"
  from it.
- S9 and S13 are 11 m apart (the Nozomi twins merged at under ~12 m): two stations (S9 under the
  solar roof, S13 indoors on casino carpet), or one? Asked 2026-12-09.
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
