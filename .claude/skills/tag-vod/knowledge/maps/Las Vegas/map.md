# Las Vegas

`stations.jpg`: the map north-up with stations `S1`–`S21`, spawns and zones (redrawn 2026-12-09
with S18–S21). Variants seen (tagged matches): Standard Issue (6), Sandstorm (3). [data]

**Starter file (2026-12-08)**, first review round 2026-12-09 (Appoh R1 / R2 / Final, 8 Defends).
Entries without `[you: …]` are still unconfirmed.

The map is 3504 × 5466 grid units. North (larger y) is Parking; the south half is Argon (west)
and Glamor (east); Fremont Street is the east-west strip in the middle (y ~2570–3000).

## Scale

**14.7 grid units per HUD metre** from the user's answers (`station.py scale`: middle half
13.1–14.8, n = 4 of 6), 10 % below the distanceRefs' 16.2. Use 14.7. [data, 2026-12-09]
A fit that only works at 11–13 u/m (the 1:06:21 and 1:14:10 predictions) has the wrong anchor:
it was 127 m and 59 m off. [data: Appoh 1:06:21, 1:14:10]

## Zones and how to recognise them

Zones are the app's (the user's) zone polygons.

| Zone | Where (grid, from the zone polygon) | What it looks like |
|---|---|---|
| **Parking** | x ~1864–3508, y ~3998–4487 (centre ~2826, 4239) | — |
| **Zaraby District** | x ~313–1657, y ~3005–4276 (centre ~1011, 3533) | Teal (mint) roofs and floors with white court lines, big ENGIMO lettering on walls and roofs, a wall of Chinese lettering, a "SECTOR" sign; inside, ENGIMO slot-machine rooms with orange-framed panels and casino carpet. [you: Appoh 1:06:44 photo (S4), 1:18:44 photo (S20); 1:30:07 / 1:32:07 (S13)] ENGIMO is printed all over Zaraby, so it says the zone, not the station. |
| **Eastwood District** | x ~2055–3508, y ~3002–3995 (centre ~2824, 3418) | Red / pink roofs. SW corner on Fremont: a white 3-storey building with red window ledges, under the Fremont canopy truss (S21). East block: dark interiors with red neon lines and "SECTOR 3" / slogan walls (S3). [you: Appoh 1:23:41 photo, 1:33:11 photo] |
| **Stage** | x ~13–2051, y ~3000–4487 (centre ~1064, 3921) | — (the strip between Zaraby and Eastwood on the map image) |
| **Fremont Street** | x ~13–3508, y ~2569–2998 (centre ~1962, 2741) | A steel-mesh lattice canopy over the street (white trusses), red-white striped curved bleacher walls under it. [you: Appoh 1:23:41 photo] The canopy is long (the whole strip), so it gives y, not x. A station sits up on it: S6, on a ledge in the middle of the canopy [you: 2026-12-09 answer]. |
| **Argon District** | x ~13–1862, y ~1209–2568 (centre ~1047, 2065) | Yellow roofs with black lanes (yellow edge and centre lines), dark container blocks; POP POUR PERFORM lettering on a roof. [you: Appoh 1:12:37 photo (S18 seen from the district's SE edge)] |
| **Glamor District** | x ~1864–3508, y ~1209–2566 (centre ~2551, 1742) | Red walls with the "Official Sponsor of THE FINALS" logo, a red running-track floor, palms, white hotel towers beyond; inside, red carpet, marble and wood panels (S19). [you: Appoh 1:12:58 photo; the interior from the 1:14:10 frames, mine] |

## Landmarks (coordinates)

| Landmark | x, y | Source |
|---|---|---|
| Zaraby's west teal roof (white court lines, Chinese-lettering wall, SECTOR sign); S4 31 m ENE | 327, 3753 | [you: Appoh 1:06:44, facing E, photo] |
| Teal roof above S20 (looking E at a white building with an ELIMINATION banner; the box below) | 1247, 3327 | [you: Appoh 1:18:44, facing E, photo] |
| Fremont canopy truss by the white red-ledged building (S21 21 m E, S6 8 m SE) | 1883, 3039 | [you: Appoh 1:23:41, facing E, photo] |
| Fremont's east end beside Glamor's red sponsor wall and the running track (S19 48 m S) | 3203, 2639 | [you: Appoh 1:12:58, facing S, photo] |
| Argon's SE edge, looking W over the yellow lane roofs (S18 45 m WNW) | 996, 1312 | [you: Appoh 1:12:37, spectator, facing W, photo] |
| Dark interior in Eastwood's east block (S3 16 m NNE) | 2943, 3607 | [you: Appoh 1:33:11, facing N, photo] |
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
| S1 | 872, 1449 | Argon District | 0 | — |
| S2 | 2945, 1364 | Glamor District | 0 | — |
| S3 | 3061, 3812 | Eastwood District | 1 | In a dark building in Eastwood's east block: red neon lines, a "SECTOR 3" wall sign, "TRADITION MEETS MODERNITY" and "MINIMIZE RISK MAXIMIZE FIREPOWER" walls (the Final, Sandstorm). From (2943, 3607) facing N the marker is 16 m ahead, a little left: the box had been **"yanked to the west from original position"**, so it sat ~10 m W of the icon. [you: Appoh 1:33:00, 1:33:11 photo] **The icon is right**: "S3 was knocked west in just that match" (destruction moved the box in that match only) [you: 2026-12-09 answer]. |
| S4 | 731, 3964 | Zaraby District | 1 | Zaraby's NW, in an ENGIMO building (teal walls and floor mats, a huge orange "2" on the wall, escalators, slot machines). From the west teal roof at (327, 3753) facing E, B 31 m ahead-left. [you: Appoh 1:06:21, 1:06:44 photo; the interior from the predictor's frames, mine] S7 is 37 m E on the same latitude: tell them apart by the distance from a placed spot. |
| S5 | 2746, 4322 | Parking | 0 | — |
| S6 | 1949, 2947 | Fremont Street | 0 | **On a ledge in the middle of the canopy** (up on the Fremont canopy structure, not at street level) [you: 2026-12-09 answer]. 19 m SW of S21 and not the station inside the white building (that's S21) [you: Appoh 1:24:04]. **S6 vs S21**: S6 is out on the canopy ledge; S21 is indoors in the white-wall, red-roof building you enter through a window from the truss. Standing on the truss at (1883, 3039), S6 is 8 m SE and S21 ~20 m E. |
| S7 | 1266, 3973 | Zaraby District | 0 | — (37 m E of S4) |
| S8 | 2588, 3864 | Eastwood District | 0 | — |
| S9 | 479, 3518 | Zaraby District | 0 | — (15 m NW of S13) |
| S10 | 501, 2013 | Argon District | 0 | — (31 m N of S18) |
| S11 | 2634, 4060 | Parking | 0 | — |
| S12 | 1115, 1367 | Argon District | 0 | — |
| S13 | 604, 3406 | Zaraby District | 2 | In Zaraby's west building, ~20 m in from the west-edge street: a carpeted casino interior with slot-machine stools (filled with sand in Sandstorm); reached from the west-edge palm street (boundary wall on the left going N) or from Argon's roofs across Fremont. [you: Appoh 1:30:07, 1:32:07 (both right); the look from the predictor's frames, mine] |
| S14 | 3093, 2320 | Glamor District | 0 | — (25 m N of S19) |
| S15 | 2948, 1577 | Glamor District | 0 | — |
| S16 | 2743, 2127 | Glamor District | 0 | — (27 m NW of S19) |
| S17 | 1247, 2315 | Argon District | 0 | — |
| S18 | 379, 1568 | Argon District | 1 | **New 2026-12-09.** Argon's SW corner, at ground level on a black lane with yellow lines, under a yellow outdoor staircase beside a black container block with a louvred fence. Seen from Argon's SE edge (996, 1312) facing W: A 51 m on the yellow lane roofs. Reached by a jump pad launch south. [you: Appoh 1:12:01, 1:12:37 photo (spectator); the look at the start from the predictor's frames, mine] 31 m S of S10, 35 m W of S1. |
| S19 | 3094, 1946 | Glamor District | 1 | **New 2026-12-09.** Glamor's east side, inside a grand interior (red carpet, marble floor, columns, wood panels, an EXIT door, palms outside). From Fremont's east end (3203, 2639) facing S, B 41 m ahead. [you: Appoh 1:14:10, 1:12:58 photo; the interior from the predictor's frames, mine] 25 m S of S14, 27 m from S16 and S15. |
| S20 | 1321, 3158 | Zaraby District | 1 | **New 2026-12-09.** Zaraby's SE, near Fremont: under a teal roof (white court lines) in a room of orange-framed ENGIMO slot-machine panels; the marker below you from the roof at (1247, 3327) facing E. [you: Appoh 1:18:15, 1:18:44 photo] Nearest icons S6 45 m, S13 52 m. |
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

## To check [mine]

- A second POP POUR PERFORM print in Argon's south? (Asked 2026-12-09: the user doesn't know.) The 1:12:01 launch passed lettering with the
  box 23 m ahead, but S18 is ~50 m S of the print on the map image's NW roof.
- "SECTOR 3" signs were inside both S21's and S3's buildings: likely repeated decor, not a tell.
- Sandstorm: sand inside the buildings and orange haze over everything (1:30–1:35), so the
  zones' colours are unreliable there (see `Sandstorm.md`).
