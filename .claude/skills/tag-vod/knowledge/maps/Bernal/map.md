# Bernal

`stations.jpg`: the map north-up with stations `S1`–`S17`, spawns and zones (redrawn 2026-12-09;
S16 and S17, added in round 1's review, are on it; S11 has the Suspended Structures badge).
Variants seen (tagged matches): Standard Issue (13), Suspended Structures (6), ? (1). [data]
What only holds in Suspended Structures: `Suspended Structures.md`.

VOD short name used here: **commit** = lycommit `2026-12-01_yt_bZsmUqUAiNw` (YouTube).

**Round 1 reviewed (2026-12-09)**: commit R1, R2, Final (8 Defends). Everything else here is
still from the app's icons and zones or Claude's reading of frames. Follow-up answers 2026-12-09: S3 vs S11,
the Theater middle station (no icon), the corrected 7:30:27 position.

The map is 3504 × 5466 grid units. Grid ↔ map image: `maps/ape_squad_map/Bernal.webp` turned
north-up (ffmpeg `transpose=2`) lines up 1:1 (grid x = px, grid y = 5466 − py) [mine; the
predictors' working, not checked by the user].

## Scale

The distanceRefs (the app's Measure tool) give **11.6** grid units per HUD metre [data]. One
answer so far gives **14.2**: from the user's spot (1623, 1481) facing E, S2's marker read 38 m;
S2 is 540 units away [you: commit 7:25:01; photo `bZsmUqUAiNw_072501`] (`station.py scale`:
n = 1). A second gives **12.3**: from the user's corrected 7:30:27 spot (1960, 3549) facing E,
S17 is 565 units at ~86° and its marker read 46 m at 7:30:29 [you: 2026-12-09 answer (the
position); the reading mine]. **Until there are more answers, treat anything in 11.6–14.2 as
fitting** and test a candidate against both ends. Short readings from a
roof down to a box come out long: 19 m on the HUD, 158 units (8.3) at 7:37:13 [you: commit
7:37:13; photo]; ~20 m, 149 units at 7:27:31 [you: commit 7:27:31 (the position); the reading
mine]. Don't measure the scale on them.

## Zones and how to recognise them

Zones are the app's (the user's) zone polygons.

| Zone | Where (grid, from the zone polygon) | What it looks like |
|---|---|---|
| **Chapel** | x ~1055–2314, y ~2994–4035 (centre ~1716, 3582) | A church with a dome and a separate bell tower, seen from Apartments and Hotels [mine, commit 7:27:36, 7:30–7:31]. **The pink / terracotta courtyard building on Chapel's east side, by Hotels**: a flat roof with orange arches, a tiled floor with a star pattern and a small red cube; the user stood on it at (1969, 3543) facing E, with Hotels' blue buildings and a big "iseul-t" sign ahead [you: commit 7:19:43; photo `bZsmUqUAiNw_071943`]. The same roof at 7:30:27, at (1960, 3549) facing E [you: 2026-12-09 answer (the corrected position; the first note had the 7:27:31 spot copied by mistake); photo `bZsmUqUAiNw_073027`], the standard way into Hotels from the west. An orange tower room with arched windows holding a vault, then a red ladder down to these roofs [mine, commit 7:30:24]. |
| **Hotels [ISEUL-T]** | x ~2159–3174, y ~3088–3784 (centre ~2655, 3396) | **Blue buildings**: "Hotels [ISEUL-T] zone shown on player's screen in blue buildings"; "blue building is Hotels [ISEUL-T] zone" [you: commit 7:19:43, 7:30:27; photos]. A big blue "iseul-t" sign board on its west side, facing Chapel [you: photos; the sign mine]. Inside: blue / cyan tiled rooms with the "iseul-t" logo, white perforated ceilings, stairs [mine, commit 7:30:36, 7:41:10]. Outside: **several blue roofs with solar panels** (at least the SW block's and the one at S16), a rooftop pool, a curved light-blue walkway running N–S between the blocks, a white striped skylight / pergola roof on the west side (S17), an umbrella-and-palm courtyard, a "THE FINALS FIRST ELIMINATION" billboard on a blue wall [mine, commit 7:13–7:41; the zone right in all 4 Hotels Defends]. **Four stations: S13, S6, S16, S17.** |
| **Apartments** | x ~427–1255, y ~2811–3717 (centre ~837, 3389) | Red roofs with a yellow parapet stripe and solar panels: S8 is on one, with the chapel dome and bell tower ahead-left facing ENE [mine, commit 7:27:36; S8 linked by the user]. From the user's spot (744, 3427) facing N: a yellow building with big white "FINALS" lettering ahead, a glass grid roof below [you: commit 7:27:31 (the spot); photo `bZsmUqUAiNw_072731`; the description mine]. Skylight (glass-strip) roofs and narrow cobbled lanes with lamps [mine]. Two stations: S5, S8 (~31 m apart). |
| **Small Park [DISSUN]** | x ~226–734, y ~2458–3256 (centre ~444, 2747) | DISSUN is its sponsor [mine, the official overview]. Red buildings with white arch patterns and red DISSUN billboards near it [mine, commit 7:27:11–21]. A DISSUN sign seen 50–70 m off was the next zone, not ours (the station was S14, Backyards) [you: commit 7:37:17 linked S14; the sign mine]. |
| **Industrial** | x ~2262–3178, y ~2168–3198 (centre ~2846, 2796) | A striped-roof building in its middle under the Suspended Structures glass box (S11) [mine, commit 7:41; S11 linked]. Two stations 9 m apart at different heights: **S3 inside a hut-like structure** on the ground, **S11 on the suspended structure** [you: 2026-12-09 answer]. Reached from Hotels by a zipline south [mine, commit 7:41:07–13]. |
| **Town Center** | x ~1359–2478, y ~1985–3195 (centre ~1897, 2784) | Terracotta / orange flat roofs with low parapets, white gas tanks on roofs, a red "THE FINALS" lettering wall, orange bell-tower buildings with arches [mine, commit 7:12:40–7:13:05]. |
| **Shopping District** | x ~664–1903, y ~1315–3091 (centre ~1445, 2269) | — |
| **Backyards** | x ~273–1747, y ~1312–2657 (centre ~952, 1878) | Old-town lanes: plaster walls, wooden double doors, terracotta floor tiles, red corrugated roofs, cypress trees, a white building lettered **HOTEL** (not a Hotels-zone tell: it's beside S14's path) [you: commit 7:37:13 (the spot (955, 1918) is Backyards); photo `bZsmUqUAiNw_073713`; the description mine]. Its SE corner by the south edge: a street with **white curved (circular) road markings, "distinctive for this area"**; from (1623, 1481) facing E, S2 (Residential) is 38 m ahead [you: commit 7:25:01; photo `bZsmUqUAiNw_072501`]. Three stations: S7, S14 (~28 m apart, S7 to the N), S12. |
| **Theater** | x ~2432–3159, y ~1417–2337 (centre ~2917, 2068) | A round amphitheater with a red-banded, yellow-topped ring wall, stone seats on its E half, a stage with the vault in the middle, red-tile covered seating on the W; a cobbled walkway with low yellow walls on top of the outer ring; red-tile gazebos on sandy plazas around it [mine, commit 7:17:30–44; S1 right]. **Two stations**: S1 on the SE ring-top walkway, and one **in the middle of the theater with no icon yet** (~2810, 1910, by the stage) [you: 2026-12-09 answer ("I think there is one in the middle of the theatre"); the spot mine]. |
| **Residential [VAIIYA]** | x ~1696–2442, y ~1414–2170 (centre ~2097, 1864) | White interiors with **lime-green floor tape** and orange chevron ladders ("Real Fruit, Anytime"): the box was 8–10 m away in such a room at the steal, and the user linked S2 [mine, commit 7:25:17–22; S2 linked]. Arcades with string lights, a cobbled plaza with a round stepped fountain, a "BANOS" sign [mine, commit 7:26:45; where that plaza is, isn't known: see Mistakes]. Two stations 9 m apart: S2, S9. |

## Landmarks (coordinates)

| Landmark | x, y | Source |
|---|---|---|
| Chapel's pink courtyard roof by Hotels (orange arches, star-pattern tiles, a red cube), facing E: Hotels' blue buildings and "iseul-t" sign ahead. From here **S17 is just left of the crosshair (~85°, 48 m), S16 to the right (~109°, 89 m)**, S13 (98°) and S6 (87°) in between | 1969, 3543 | [you: commit 7:19:43 (1969, 3543); 7:30:27 at (1960, 3549), facing E, 2026-12-09 answer (same view); photos; bearings data] |
| Street with white curved road markings at Backyards' SE corner, facing E: S2's marker 38 m ahead, slightly left (S9 is 2° further right, 647 units: distance tells them apart) | 1623, 1481 | [you: commit 7:25:01; photo `bZsmUqUAiNw_072501`] |
| Apartments roof above a glass grid roof, facing N, a yellow building with big "FINALS" lettering ahead: S8 ~12 m NNE (149 units at 14°), S5 behind-right | 744, 3427 | [you: commit 7:27:31; photo `bZsmUqUAiNw_072731`] |
| Red corrugated roof in Backyards at night, facing S: S14's marker 19 m ahead, slightly right (158 units at 216°); S7 is behind (210 units N) | 955, 1918 | [you: commit 7:37:13; photo `bZsmUqUAiNw_073713`] |
| Vault (Apartments) | 831, 3447 | [data: the app's icon] |
| Vault (Residential [VAIIYA]) | 2367, 1654 | [data: the app's icon] |
| Vault (Backyards) | 678, 2280 | [data: the app's icon] |
| Vault (Backyards) | 872, 1812 | [data: the app's icon] |
| Vault (Town Center) | 1526, 3003 | [data: the app's icon] |
| Vault (Hotels [ISEUL-T]) | 2681, 3485 | [data: the app's icon] |
| Vault (Shopping District) | 1453, 2268 | [data: the app's icon] |
| Vault (Apartments) | 1058, 3237 | [data: the app's icon] |
| Vault (Industrial) | 3004, 2416 | [data: the app's icon] |
| Vault (Theater) | 2784, 1872 | [data: the app's icon] |
| Vault (Town Center) | 1830, 2561 | [data: the app's icon] |

**Repeated features: don't anchor on them from the map image** (round 1 picked the wrong copy
three times): blue roofs with solar panels (Hotels has several; Apartments' red roofs have them
too), glass skylight / grid roofs (Apartments in two places at least, Hotels), round fountains /
wells in plazas, "THE FINALS" lettering walls (Town Center, Apartments). [you: commit 7:19:50,
7:25:19, 7:27:36 (the answers); Mistakes]

## Cashout Stations

`Defends` = linked Defends in all VODs [data].

| Station | x, y | Zone | Defends | What's known |
|---|---|---|---|---|
| S1 | 2985, 1715 | Theater | 1 | On the ring-top walkway at the amphitheater's SE, between low yellow walls; reached from the sandy plaza outside its SE wall; the box 9 m dead ahead facing NW (heading ~318) from ~(3030, 1650) [mine, commit 7:17:30–44; prediction right, `at` 2 m off]. Another team's cashout ($12000, purple) was ~20 m beyond it to the NW at the same time [mine, commit 7:17:30]: the user thinks there is a station in the middle of the theater (see the no-icon row below) [you: 2026-12-09 answer]. **S1 vs the middle one**: S1 is on top of the outer ring wall (SE); the middle one is down by the stage, ~20 m NW. |
| S2 | 2156, 1569 | Residential [VAIIYA] (SW, near the south edge) | 1 | From (1623, 1481) facing E (white curved road markings), the marker 38 m ahead, slightly left [you: commit 7:25:01; photo]. The box in a white room with lime-green floor tape ("Real Fruit, Anytime"), 8–10 m away at the steal from a street with a crosswalk and a terracotta wall, heading ~70 [mine, commit 7:25:17–22]. **S2 vs S9**: 9 m apart, S9 to the E; from the west they're within 2°: tell them by distance. |
| S3 | 2932, 2637 | Industrial | 0 | **Inside a hut-like structure** [you: 2026-12-09 answer]. A separate station from S11 (which is on the suspended structure), 9 m (115 units) NNW of S3 [you: 2026-12-09 answer; the distance data]. **S3 vs S11**: same x/y area, different height: S3 is indoors at ground level in the hut, S11 up on the glass box (reached by Gateway / zipline). Which variants use S3 isn't known yet. |
| S4 | 1826, 3898 | Chapel | 0 | — |
| S5 | 930, 3242 | Apartments | 0 | ~31 m SSE of S8 [data]. Predicted for S8 (Mistakes). |
| S6 | 2880, 3588 | Hotels [ISEUL-T] | 0 | ~15 m N of S13 [data]. Runner-up for S17 (36 m off) [data]. |
| S7 | 892, 2118 | Backyards | 0 | ~28 m N of S14 [data]. Predicted for S14 (Mistakes). |
| S8 | 781, 3571 | Apartments (north) | 1 | From (744, 3427) facing N the marker is ~12 m ahead-right (NNE) [you: commit 7:27:31; photo]. On a red roof with a yellow parapet stripe and solar panels: at the start the box underfoot, the chapel dome and bell tower and palms ahead-left facing ENE, a crenellated tower to the right [mine, commit 7:27:36; frame `08_072736`]. Approach: from the DISSUN buildings over skylight roofs, a cobbled lane by a Gateway [mine, commit 7:27:21–31]. **S8 vs S5**: S5 is 31 m SSE; facing N from the "FINALS" roof, S5 is behind you. |
| S9 | 2266, 1557 | Residential [VAIIYA] | 0 | 9 m E of S2 [data]. |
| S10 | 461, 2746 | Small Park [DISSUN] | 0 | The user's note on it in the app: "use enemy gateway to reach top of suspended structure" [you: the app's enemy marker]. |
| S11 | 2880, 2740 | Industrial (on the Suspended Structures glass box) | 1 | **Suspended Structures only** (the icon's variant flag) [you: the app]. See `Suspended Structures.md`. **On the suspended structure** [you: 2026-12-09 answer]. S3, 9 m SSE, is a separate station inside a hut-like structure on the ground [you: 2026-12-09 answer]. |
| S12 | 464, 2384 | Backyards (west) | 0 | — |
| S13 | 2843, 3422 | Hotels [ISEUL-T] (east-centre) | 1 | Up the curved blue walkway heading ~65, marker 18 m right of centre; the box on a blue roof beside a tall blue block, then 5 m below [mine, commit 7:13:09–17; prediction right, `at` 4 m off]. ~15 m S of S6, ~21 m NNW of S16 [data]. |
| S14 | 863, 1790 | Backyards (south) | 1 | From (955, 1918) on a red corrugated roof facing S, the marker 19 m ahead, slightly right [you: commit 7:37:13; photo]. At the start: the box 5 m away facing NW at a wooden double door, plaster walls, terracotta floor tiles, a white stair with black railing up to a roof terrace; a white building lettered HOTEL beside the path [mine, commit 7:37:10–18]. **S14 vs S7**: S7 is 28 m N; facing S from that roof, S7 is behind you. In the Final (Suspended Structures) too, so a ground station there. |
| S15 | 1516, 3628 | Chapel | 0 | — |
| S16 | 2945, 3201 | Hotels [ISEUL-T] (south-east, by Industrial) | 1 | **Added 2026-12-09 (round 1).** From Chapel's pink courtyard roof (1969, 3543) facing E, the marker is on the right [you: commit 7:19:43; photo]. A teammate started it while we were ~45 m away; then from a blue roof the box ~10–14 m ahead on a blue roof with solar panels, by a small white cube, a glass skylight roof on the left and a tall grey billboard [mine, commit 7:19:54–7:20:10; the predictor put this roof on the SW block, 44 m W: Mistakes]. ~21 m SSE of S13, ~40 m N of S11. |
| S17 | 2524, 3588 | Hotels [ISEUL-T] (west, by the pool) | 1 | **Added 2026-12-09 (round 1)**, placed at the predictor's ✕ [data]. Indoors under the white striped skylight / pergola roof with blue frames just W of the cyan hotel blocks, by the pool; blue tiles and an "iseul-t" logo on the wall beside the box [mine, commit 7:30:36; the user's placing confirms the spot]. Approach from the Chapel side: vault in an orange tower room, red ladder, red / orange roofs, an umbrella terrace, then into the blue building heading E (23 m at ~62, 9 m at ~78, 1 m) [mine, commit 7:30:24–36]. From the 7:30:27 roof at (1960, 3549) facing E the marker is left of the crosshair [you: commit 7:30:27; 2026-12-09 answer (the corrected position); photo]: S17 is 565 units at ~86° from there, the marker 46 m at 7:30:29 [data; the reading mine]. Probably below R1's spawn roof [mine]. ~30 m W of S6 / S13. |
| (no icon) Theater middle | ~2810, 1910 (approx.) | Theater (middle, by the stage) | 0 | **A known station without an icon yet: predict "none" here, not S1.** "I think there is one in the middle of the theatre" [you: 2026-12-09 answer]. The spot is mine: another team's cashout ($12000, purple marker) seen ~20 m beyond S1 along heading ~318 at commit 7:17:30 (the distance digit was blurred), which lands by the stage and its vault (2784, 1872); ±15 m. ~20 m NW of S1. |

## Mistakes made here

- **7:19:50, "none" spot (2430, 3210), was the new S16 (2945, 3201), ✕ 44 m W.** "None" was
  right, the spot wrong: the solar-panel roof seen at 7:20:08 was matched to "the only blue roof
  with panels on the map image" (the SW block); Hotels has several. The user's 7:19:43 view
  (facing E, marker on the right) fits S16 at ~109°. [you: commit 7:19:43]
- **7:25:19, guessed "none" at (1900, 2010), was S2 (runner-up), ✕ 44 m N.** The player was
  placed at 7:26:45 (86 s after the start, away from the box) from a round fountain assumed to be
  the one at (1580, 1831) on the map image. The box was 8–10 m away at the steal (7:25:17–22):
  that frame, not a later plaza, places the station. The user's 7:25:01 spot puts S2 38 m ahead
  facing E. [you: commit 7:25:01]
- **7:27:36, guessed S5, was S8 (runner-up), ✕ 31 m off.** The skylight roofs crossed at 7:27:21
  were placed on the copy S of S5 from the map image, and S8 was then rejected as "a 55 m move in
  5 s" from that assumed spot. The user's 7:27:31 spot (744, 3427) is 12 m S of S8. **Tell:**
  facing N from the "FINALS" roof the marker is ahead; S5 would be behind-right. [you: commit
  7:27:31]
- **7:37:17 (Final), guessed S7, was S14 (runner-up), ✕ 16 m off.** Placed by a 198 m
  back-projection from the other cashout (A, assumed S11: it was S11, but unlinked then); S7 and
  S14 are 28 m apart, both inside that error. The 7:37:13 frame (facing S, marker 19 m ahead)
  decides it: S7 is behind. [you: commit 7:37:13]

## To check [mine]

- Which variants use S3 (the hut station by S11): Standard Issue only, or Suspended Structures
  too?
- The Theater middle station's exact spot (no icon yet; ~2810, 1910 is from one blurred marker).
- Lime-green floor tape as Residential [VAIIYA]'s colour (only seen at S2 so far).
- The round stepped fountain plaza with arcades and a "BANOS" sign (commit 7:26:45): where it is.
- The compass on this VOD is hard to read against bright sky; it reads well cropped from the
  1920-px frame (x 760–1160, y 0–60, ×4) [mine, commit round 1 notes].
