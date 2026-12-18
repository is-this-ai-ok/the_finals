# Bernal

`stations.jpg`: the map north-up with stations `S1`–`S17`, spawns and zones (redrawn 2026-12-09;
S16 and S17, added in round 1's review, are on it; S11 has the Suspended Structures badge).
Redrawn 2026-12-10 after round 2: S1–S18 (S18 new; S10 now has the Suspended Structures flag).
Redrawn 2026-12-16: S1–S22 (S19–S21 from round 3, S22 from round 4 are on it). S4's label is
hidden under spawn sp23's (1818, 3897), 1 m away: S4 is the dome icon there.
Redrawn 2026-12-18: S1–S23 (S23 (1268, 2621) from round 5 is on it, labelled next to spawn sp31).
Variants seen (tagged matches): Standard Issue (13), Suspended Structures (7), ? (1). [data]
What only holds in Suspended Structures: `Suspended Structures.md`.
**Lighting changes by match**: commit's R2 at ~11:00 (Suspended Structures) and digcron's R1
(1:50–1:59) were at night (dark red sky, lamps lit, wet-looking cobbles with a green sheen);
the other matches so far in daylight. Shapes and lettering carry over, colours don't. [you:
photos `bZsmUqUAiNw_110103`, `2953549055_015653`, `_015803` (positions); the lighting mine]

VOD short names used here: **commit** = lycommit `2026-12-01_yt_bZsmUqUAiNw` (YouTube);
**Perzzon** = `2026-11-25_twitch_2940202040` (HUD name perzzonTTV); **Appoh** =
`2026-11-22_twitch_2937768620`; **digcron** = `2026-12-09_twitch_2953549055` (HUD name
Digcron.TTV); **aztract** = AztractTV `2026-12-14_twitch_2958156610` (HUD name Az);
**perzzon12** = Perzzon's later VOD `2026-12-14_twitch_2958437039` (HUD name perzzonTTV; the
same short name as in `maps/Seoul/map.md`).

**Round 1 reviewed (2026-12-09)**: commit R1, R2, Final (8 Defends). Everything else here is
still from the app's icons and zones or Claude's reading of frames. Follow-up answers 2026-12-09: S3 vs S11,
the Theater middle station (no icon), the corrected 7:30:27 position.
**Round 2 reviewed (2026-12-09)**: Perzzon R1 (0:00:10), R2 (Suspended Structures, 0:11:24),
Final (Standard Issue, 0:22:24); 8 Defends, 5 right. The user added S18 and flagged S10 as
Suspended Structures.
**Round 3 reviewed (2026-12-15)**: six old "none"s (predicted 2026-12-10): commit R2 11:01:03,
Final 11:12:41; Perzzon R1 3:02:35; Appoh R2 2:36:27; digcron R1 1:57:06, 1:58:03. 4 right,
all at icons the user added in the review: **S19** (the Theater middle station, the old
no-icon row), **S20** (Backyards SE corner, used twice), **S21** (hanging over the Theater's
south, Suspended Structures). Both misses were "none" at existing icons (S11, S12).
**Round 4 reviewed (2026-12-16)**: aztract R1 0:11:05 (Suspended Structures), 1 Defend,
predicted S4, was the new **S22** (1712, 3509): the church's bell tower at its SW corner, a
separate station from S4's dome ~34 m NNE [you: app answer 2026-12-16, "I've reviewed this
prediction and created a new station"; aztract 0:11:22 (the spot); photo `2958156610_001122`].
**Round 5 reviewed (2026-12-18, batch 3)**: perzzon12 R1 4:08:51 (Standard Issue, a teammate's
plug-in, stolen at 4:09:22), 1 Defend, predicted "none" (guess), right: the user created
**S23** (1268, 2621) in the Shopping District, the zone's first icon. ✕ (830, 2590) 33 m W of
it [you: perzzon12 4:09:50 (the spot); photo `2958437039_040950`].

The map is 3504 × 5466 grid units. Grid ↔ map image: `maps/ape_squad_map/Bernal.webp` turned
north-up (ffmpeg `transpose=2`) lines up 1:1 (grid x = px, grid y = 5466 − py) [mine; the
predictors' working, not checked by the user].

## Scale

The distanceRefs (the app's Measure tool) give **11.6** grid units per HUD metre [data]. One
answer so far gives **14.2**: from the user's spot (1623, 1481) facing E, S2's marker read 38 m;
S2 is 540 units away [you: commit 7:25:01; photo `bZsmUqUAiNw_072501`] (`station.py scale`:
n = 1). A second gives **12.3**: from the user's corrected 7:30:27 spot (1960, 3549) facing E,
S17 is 565 units at ~86° and its marker read 46 m at 7:30:29 [you: 2026-12-09 answer (the
position); the reading mine]. A third, round 2: from the user's
spot (2428, 1970) facing S, S9's marker read ~35 m; S9 is 444 units away: **12.7** [you: Perzzon
0:26:35 (the position); photo `2940202040_002635`; the reading mine]. `station.py scale` now
gives 15.5 (n = 3, middle half 14.2–22.1), pulled up by short roof readings. **Until there are
more answers, treat anything in 11.6–14.2 as fitting** and test a candidate against both ends.
From the roof at (1061, 3325) S5's marker read 10 m for 155 units (15.5): short, from a roof,
don't measure on it [you: Perzzon 0:18:01; photo]. Short readings from a
roof down to a box come out long: 19 m on the HUD, 158 units (8.3) at 7:37:13 [you: commit
7:37:13; photo]; ~20 m, 149 units at 7:27:31 [you: commit 7:27:31 (the position); the reading
mine]. Don't measure the scale on them.

Round 3 (2026-12-15), from the user's spots to the linked icons [you: positions; photos; the
readings mine]: **38 m → 405 units to S20 (10.7)** from the fountain plaza, the box up on a roof
[digcron 1:58:03]; 13 m → 167 to S19 (12.8) [digcron 1:56:53]; 16 m → 170 to S12 (10.6), the
marker behind [Perzzon 3:02:54]; ~25 m (blurred) → 221 to S20 (8.8), the box on a roof above
[commit 11:12:35]; **51 m → 472 to S11 (9.3)**, the marker near the top of the screen: the
hanging box is high, so most of the reading is height [commit 11:01:03]; 13 m → 100 to S21
(7.7) from on top of the hanging structure [Appoh 2:37:28]. `station.py scale` now gives
**13.1** (n = 6, middle half 9.3–14.2). **For ground-to-ground readings over ~25 m use ~12**
(14.2, 12.3, 12.7, 10.7: the 1:58:03 prediction used 12.7 and overshot by 7 m); a box on a
roof or a hanging structure reads long: cut the HUD figure before projecting (11:01:03: 51 m
read, ~36 m flat at 13).
Round 5: from the user's roof spot (919, 2694) facing E (101°), B read 35 m ahead, slightly
left and a little above the horizon; S23 is 357 units at ~102°: **10.2** [you: perzzon12
4:09:50 (the position); photo `2958437039_040950`; the reading mine]. Roof to roof, so it may
read long; at ~12 the same reading lands ~5 m from S23, at 13.1 ~8 m beyond it.

## Zones and how to recognise them

Zones are the app's (the user's) zone polygons.

| Zone | Where (grid, from the zone polygon) | What it looks like |
|---|---|---|
| **Chapel** | x ~1055–2314, y ~2994–4035 (centre ~1716, 3582) | A church with a dome and a separate bell tower, seen from Apartments and Hotels [mine, commit 7:27:36, 7:30–7:31]. **The pink / terracotta courtyard building on Chapel's east side, by Hotels**: a flat roof with orange arches, a tiled floor with a star pattern and a small red cube; the user stood on it at (1969, 3543) facing E, with Hotels' blue buildings and a big "iseul-t" sign ahead [you: commit 7:19:43; photo `bZsmUqUAiNw_071943`]. The same roof at 7:30:27, at (1960, 3549) facing E [you: 2026-12-09 answer (the corrected position; the first note had the 7:27:31 spot copied by mistake); photo `bZsmUqUAiNw_073027`], the standard way into Hotels from the west. An orange tower room with arched windows holding a vault, then a red ladder down to these roofs [mine, commit 7:30:24]. **The church**: a long terracotta barrel-vault nave roof running N–S to an octagonal dome with a yellow drum and lantern at its N end (S4 is on / in the dome); inside, chandeliers, arches, balconies; **the bell tower is at the church's SW corner (the nave's S end, W side), ~34 m SSW of the
dome, and holds its own station, S22** [you: S22 added 2026-12-16; aztract 0:11:22]: a yellow /
orange octagonal belfry with orange pilasters, bells in arched openings, **its own red / terracotta
dome cap**, a wooden staircase inside, a green ladder pole up the outside from the nave's S-end
roof [mine, aztract 0:10:55–0:11:20]. **Two domes, then**: the church's (S4, N end) and the bell
tower's cap (S22, S end) [mine]. **The palm plaza W of the church** with a round red-roofed bandstand / gazebo (white balustrade, orange base; S15 is in it), a green ELIMINATION kiosk, yellow / orange arcaded buildings [mine, Perzzon 0:01:21–0:02:16, 0:15:01–0:15:53; S15 and S4 linked by the user]. **Three stations: S15 (the gazebo), S22 (the bell tower, ~19 m ESE of S15), S4 (the
dome, ~34 m NNE of S22)** [you: S22 added 2026-12-16; data]. |
| **Hotels [ISEUL-T]** | x ~2159–3174, y ~3088–3784 (centre ~2655, 3396) | **Blue buildings**: "Hotels [ISEUL-T] zone shown on player's screen in blue buildings"; "blue building is Hotels [ISEUL-T] zone" [you: commit 7:19:43, 7:30:27; photos]. A big blue "iseul-t" sign board on its west side, facing Chapel [you: photos; the sign mine]. Inside: blue / cyan tiled rooms with the "iseul-t" logo, white perforated ceilings, stairs [mine, commit 7:30:36, 7:41:10]. Outside: **several blue roofs with solar panels** (at least the SW block's and the one at S16), a rooftop pool, a curved light-blue walkway running N–S between the blocks, a white striped skylight / pergola roof on the west side (S17), an umbrella-and-palm courtyard, a "THE FINALS FIRST ELIMINATION" billboard on a blue wall [mine, commit 7:13–7:41; the zone right in all 4 Hotels Defends]. **Four stations: S13, S6, S16, S17.** **Teal "iseul-t" rooms aren't only Hotels**: in Suspended Structures the hanging boxes over Industrial (S11) and the Theater (S21) have them inside [you: commit 11:01:03, Appoh 2:36:27 linked; the interiors mine]. **Blue alone isn't Hotels**: a blue fence runs by the Theater's W side at (2428, 1970) [you: Perzzon 0:26:35 (the spot); photo; the fence mine]. **A Gateway** (a player's gadget: a glass cube, "E USE") on Hotels' SW side, by a blue wall on a cobbled path, took Perzzon's team to the Theater / Residential edge ~85 m S in under 8 s (0:26:27 → 0:26:35) [mine from the frames; the user's 0:26:35 spot (2428, 1970) is where it came out, or near]. |
| **Apartments** | x ~427–1255, y ~2811–3717 (centre ~837, 3389) | Red roofs with a yellow parapet stripe and solar panels: S8 is on one, with the chapel dome and bell tower ahead-left facing ENE [mine, commit 7:27:36; S8 linked by the user]. From the user's spot (744, 3427) facing N: a yellow building with big white "FINALS" lettering ahead, a glass grid roof below [you: commit 7:27:31 (the spot); photo `bZsmUqUAiNw_072731`; the description mine]. Skylight (glass-strip) roofs and narrow cobbled lanes with lamps [mine]. **The yellow "THE FINALS" building is seen from several roofs and from the plaza below it**: ahead facing N from (744, 3427), on the right facing W from (1061, 3325) [you: commit 7:27:31, Perzzon 0:18:01; photos]; a long yellow wall with the white lettering along a cobbled plaza with a jump pad [mine, Perzzon 0:18:00]. Seeing it doesn't place you (Mistakes, 0:18:00). **A yellow building lettered "BAR"** (arched door, white tanks on its roof) with S5 on / by it: from (1061, 3325) facing W, S5's marker 10 m ahead over its roof [you: Perzzon 0:18:01; photo `2940202040_001801`]. Two stations: S5, S8 (~31 m apart). |
| **Small Park [DISSUN]** | x ~226–734, y ~2458–3256 (centre ~444, 2747) | DISSUN is its sponsor [mine, the official overview]. Red buildings with white arch patterns and red DISSUN billboards near it [mine, commit 7:27:11–21]. A DISSUN sign seen 50–70 m off was the next zone, not ours (the station was S14, Backyards) [you: commit 7:37:17 linked S14; the sign mine]. **Green and white buildings with big white "THE FINALS" lettering and arches** on its S side: from (518, 2545) facing N (359°) they're ahead-right, with S12's marker 16 m behind-left (bottom band) [you: Perzzon 3:02:54; photo `2940202040_030254`; the description mine]. Also seen there: green corrugated roofs, grey flat roofs with white parapets and green blocks, a green-walled room with a "trentila" logo and a black floor [mine, Perzzon 3:02:35–3:04:23 (Standard Issue); S12 linked]. **Not S10's green hanging box**: that one is over the same zone in Suspended Structures only; these are ground buildings. |
| **Industrial** | x ~2262–3178, y ~2168–3198 (centre ~2846, 2796) | A striped-roof building in its middle under the Suspended Structures glass box (S11) [mine, commit 7:41; S11 linked]. Two stations 9 m apart at different heights: **S3 inside a hut-like structure** on the ground, **S11 on the suspended structure** [you: 2026-12-09 answer]. Reached from Hotels by a zipline south [mine, commit 7:41:07–13]. **A blue-ring jump pad at (2518, 3043)** on its W edge, by a cobbled path, blue walls and a red "THE FINALS" barrier: facing E from it, S11's marker 51 m high up near the top of the screen; in Suspended Structures the pad launches you up into S11's hanging box [you: commit 11:01:03 (the spot, "marker is inside suspended structure"); photo `bZsmUqUAiNw_110103`; the launch mine]. Blue walls here aren't Hotels. |
| **Town Center** | x ~1359–2478, y ~1985–3195 (centre ~1897, 2784) | Terracotta / orange flat roofs with low parapets, white gas tanks on roofs, a red "THE FINALS" lettering wall, orange bell-tower buildings with arches [mine, commit 7:12:40–7:13:05]. |
| **Shopping District** | x ~664–1903, y ~1315–3091 (centre ~1445, 2269) | **Its NW part, E of Small Park and S of Apartments** (round 5): a white flat roof at (919, 2694) beside a **green corrugated roof** (red on the old map image), trees ahead to the E; facing E (101°), S23's B 35 m ahead [you: perzzon12 4:09:50; photo `2958437039_040950`]. Around it: white buildings with green doors and frames, **green buildings with big white "THE FINALS" lettering and white flower beds**, cobbled lanes, a sandy lane with palms and the arena's stands beyond [mine, perzzon12 4:08:51–4:09:31]. **Green "THE FINALS" buildings are here too, not only in Small Park**: the predictor took them for Small Park's (the user's (518, 2545) view), 32 m W of the user's spot (Mistakes). **One station: S23** (1268, 2621), E of the tree-lined lane [you: S23 added 2026-12-18]. |
| **Backyards** | x ~273–1747, y ~1312–2657 (centre ~952, 1878) | Old-town lanes: plaster walls, wooden double doors, terracotta floor tiles, red corrugated roofs, cypress trees, a white building lettered **HOTEL** (not a Hotels-zone tell: it's beside S14's path) [you: commit 7:37:13 (the spot (955, 1918) is Backyards); photo `bZsmUqUAiNw_073713`; the description mine]. Its SE corner by the south edge: a street with **white curved (circular) road markings, "distinctive for this area"**; from (1623, 1481) facing E, S2 (Residential) is 38 m ahead [you: commit 7:25:01; photo `bZsmUqUAiNw_072501`]. **Four stations: S7, S14, S18, S12** (S14 and S18 20 m apart, S18 to the E, on a roof; S7 28 m N of S14) [you: Perzzon 0:30:35 (S18 added)]. **A fifth, S20 (1476, 1520), in the SE corner** by the south edge, on a big concrete roof 11 m WNW of the white-curved-markings street spot [you: S20 added 2026-12-15; commit 11:12:35, digcron 1:58:03]. **S12 (464, 2384) at the W edge, just S of Small Park's green "THE FINALS" buildings** [you: Perzzon 3:02:54]. Red / rusty corrugated roofs are everywhere here (both the S14 and S18 spots): not a station tell. A gravel lane along the blue boundary wall on the SW edge leads to S14 [mine, Perzzon 0:04:20–32; S14 linked]. On the Backyards / Residential edge, a plaza with a **bright green floor**, a round stepped well and a yellow wall with an arcade (0:30:19), then a green-floored lane with a white wall and a lamp (0:30:24, S18's marker 27 m) [mine, Perzzon; maybe the round well at (1580, 1835) on the image, unconfirmed]. |
| **Theater** | x ~2432–3159, y ~1417–2337 (centre ~2917, 2068) | A round amphitheater with a red-banded, yellow-topped ring wall, stone seats on its E half, a stage with the vault in the middle, red-tile covered seating on the W; a cobbled walkway with low yellow walls on top of the outer ring; red-tile gazebos on sandy plazas around it [mine, commit 7:17:30–44; S1 right]. **Big "BERNAL" lettering on the walls above the stone seats**, a curved path with a blue rim around the stage, a blue block building on the W side, the arena's "THE FINALS" ring overhead: from (2701, 1787) facing E (~100°), S19's marker 13 m ahead-left on the stage [you: digcron 1:56:53; photo `2953549055_015653`; the description mine]. A round blue jump pad inside the amphitheater launches you up to the hanging structure over its south part (Suspended Structures) [mine, Appoh 2:36:12]. **Three stations**: S1 on the SE ring-top walkway, **S19 in the middle by the stage** (the station the user meant: "I think there is one in the middle of the theatre"), **S21 on the structure hanging over the south part** (Suspended Structures) [you: 2026-12-09 answer; S19, S21 added 2026-12-15]. |
| **Residential [VAIIYA]** | x ~1696–2442, y ~1414–2170 (centre ~2097, 1864) | White interiors with **lime-green floor tape** and orange chevron ladders ("Real Fruit, Anytime"): the box was 8–10 m away in such a room at the steal, and the user linked S2 [mine, commit 7:25:17–22; S2 linked]. Arcades with string lights, a cobbled plaza with a round stepped fountain, a "BANOS" sign [mine, commit 7:26:45; where that plaza is, isn't known: see Mistakes]. **A plaza with a round stepped fountain on the Residential / Backyards edge**: from (1734, 1832) facing SW, under an arcade, the fountain on the right (W), a building lettered **HOTEL** on the right, lamp posts; S20's marker 38 m slightly left [you: digcron 1:58:03; photo `2953549055_015803`; the description mine]. The round well on the map image at (1580, 1835) is ~12 m W of that spot and fits [mine]. Its **east edge by the Theater**: from (2428, 1970) facing S, a gravel path along a blue fence on the left (E), a red-tile covered pergola beyond it (the Theater's W side), palms, a white building with green ladders and frames ahead-right; S9's marker ~35 m slightly right [you: Perzzon 0:26:35 (the spot); photo `2940202040_002635`; the description mine]. White plaster walls with green doors and shutters, white water tanks on a steel frame by S9 [mine, Perzzon 0:26:49–0:28:15; S9 linked]. Two stations 9 m apart: S2, S9. |

## Landmarks (coordinates)

| Landmark | x, y | Source |
|---|---|---|
| Chapel's pink courtyard roof by Hotels (orange arches, star-pattern tiles, a red cube), facing E: Hotels' blue buildings and "iseul-t" sign ahead. From here **S17 is just left of the crosshair (~85°, 48 m), S16 to the right (~109°, 89 m)**, S13 (98°) and S6 (87°) in between | 1969, 3543 | [you: commit 7:19:43 (1969, 3543); 7:30:27 at (1960, 3549), facing E, 2026-12-09 answer (same view); photos; bearings data] |
| Street with white curved road markings at Backyards' SE corner, facing E: S2's marker 38 m ahead, slightly left (S9 is 2° further right, 647 units: distance tells them apart) | 1623, 1481 | [you: commit 7:25:01; photo `bZsmUqUAiNw_072501`] |
| Apartments roof above a glass grid roof, facing N, a yellow building with big "FINALS" lettering ahead: S8 ~12 m NNE (149 units at 14°), S5 behind-right | 744, 3427 | [you: commit 7:27:31; photo `bZsmUqUAiNw_072731`] |
| Red corrugated roof in Backyards at night, facing S: S14's marker 19 m ahead, slightly right (158 units at 216°); S7 is behind (210 units N) | 955, 1918 | [you: commit 7:37:13; photo `bZsmUqUAiNw_073713`] |
| Apartments roof E of the "BAR" building, facing W: the yellow "BAR" building (arched door, white roof tanks) ahead with S5's marker 10 m over it, the yellow "THE FINALS" wall on the right, red roofs with yellow parapets. S5 is 155 units at ~238°; S8 would be 373 units (~26 m) at ~311°, well right of the crosshair | 1061, 3325 | [you: Perzzon 0:18:01; photo `2940202040_001801`; the description and bearings mine / data] |
| Gravel path W of the Theater (Residential's E edge), facing S: a blue fence and the Theater's red-tile pergola on the left, palms and a white building with green ladders ahead-right; S9's marker ~35 m slightly right (S9 444 units at ~201°, S2 484 units at ~214°: only 9 % and 13° apart from here, so this spot alone doesn't tell them apart) | 2428, 1970 | [you: Perzzon 0:26:35; photo `2940202040_002635`; bearings data] |
| Backyards rooftop (parapet, wooden planks, green-floored plaza below to the NE), facing N: the chapel bell tower far ahead; S18's marker right / behind (88 units at ~146°) | 1096, 1884 | [you: Perzzon 0:30:35 ("marker right/behind player"); photo `2940202040_003035`] |
| Backyards W edge, a roof by Small Park, facing N (359°): green / white buildings with big "THE FINALS" lettering ahead-right, a "VAULT 4" headline marker; S12's marker 16 m in the bottom band, left (behind-left: 170 units at ~198°) | 518, 2545 | [you: Perzzon 3:02:54; photo `2940202040_030254`; bearings data] |
| Blue-ring jump pad on Industrial's W edge (cobbled path, blue walls, red "THE FINALS" barrier), night, facing E: S11's marker 51 m high up, top-right of the crosshair (472 units at ~130°) | 2518, 3043 | [you: commit 11:01:03; photo `bZsmUqUAiNw_110103`; bearings data] |
| Sandy lane in Backyards' SE corner, facing NE: a yellow two-storey arcaded building with balconies ahead, red crates on the right, the vault box at our feet; S20's marker ~25 m (blurred) up-right, on the roof (221 units at ~63°) | 1255, 1409 | [you: commit 11:12:35; photo `bZsmUqUAiNw_111235`; bearings data] |
| Round-fountain plaza on the Residential / Backyards edge, under an arcade, night, facing SW: the fountain and a HOTEL-lettered building on the right; S20's marker 38 m slightly left (405 units at ~220°) | 1734, 1832 | [you: digcron 1:58:03; photo `2953549055_015803`; bearings data] |
| Theater, W of the stage on the blue-rimmed path, night, facing E (~100°): "BERNAL" lettering walls ahead, a blue block building right; S19's marker 13 m ahead-left (167 units at ~65°) | 2701, 1787 | [you: digcron 1:56:53; photo `2953549055_015653`; bearings data] |
| On top of the structure hanging over the Theater's south (Suspended Structures), a cracked concrete roof with cables up, facing 340°: the Theater and its ring below ahead; S21's marker 13 m in the bottom band, left (behind-left: 100 units at ~233°, below) | 2933, 1687 | [you: Appoh 2:37:28; photo `2937768620_023728`; bearings data] |
| Chapel, the nave's S-end roof (pink / terracotta parapet with a small orange dome finial), facing 158°: Hotels' blue buildings and "iseul-t" sign on the left (E), a pink arcaded building with a clock face ahead-right; S22's D marker 9 m at the right edge (behind-right: 92 units at ~277°, the bell tower just W). S4's dome is behind you (400 units at ~3°), S15's gazebo ~26 m at ~294° | 1804, 3498 | [you: aztract 0:11:22 ("facing south slight east (158°)"); photo `2958156610_001122`; bearings data; the description mine] |
| The church's bell tower, SW corner of the nave (S22 in it): an octagonal yellow belfry with bells and a red dome cap; S15's gazebo right below out of its W windows | 1712, 3509 | [you: S22 added 2026-12-16; the look mine, aztract 0:11:00–0:11:55] |
| White flat roof in the Shopping District's NW part beside a green corrugated roof (red on the map image), trees ahead, facing E (101°): S23's B 35 m ahead, slightly left (357 units at ~102°) | 919, 2694 | [you: perzzon12 4:09:50; photo `2958437039_040950`; bearings data] |
| Round red-roofed bandstand / gazebo in the palm plaza W of the church (S15 in it) | 1516, 3628 | [mine: the map image and Perzzon 0:01:33; S15 linked] |
| The church's dome, N end of the nave (S4 on / in it) | ~1830, 3906 | [mine: the map image and Perzzon 0:15:53; S4 linked] |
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
7:25:19, 7:27:36 (the answers); Mistakes] Round 2 adds: **one big building seen from different
roofs** (Apartments' "THE FINALS" wall: from (744, 3427) and from (1061, 3325), 24 m apart),
**red / rusty corrugated roofs** (Backyards: S14's and S18's), **blue walls / fences** (Hotels and
the Theater's W side), and the round well in a green-floored plaza (0:30:19) [you: Perzzon
0:18:01, 0:26:35, 0:30:35; Mistakes]. Round 3 adds: **"HOTEL" lettering** on at least two
buildings (beside S14's path, and W of the fountain plaza at ~(1650, 1830)), neither in the
Hotels zone [you: digcron 1:58:03 (spot); mine: the second copy]; **green buildings with "THE
FINALS" lettering** (Small Park's ground buildings, and S10's hanging box in Suspended
Structures) [you: Perzzon 3:02:54]; **blue-ring jump pads** (Industrial's W edge, inside the
Theater) [you: commit 11:01:03; mine: Appoh 2:36:12]; **sponsor dressing inside the hanging
structures** (teal / blue "iseul-t" rooms at S11 and at S21, white / lime at S11 in another
match): not a station or zone tell [you: commit 11:01:03 linked S11; Appoh 2:36:27 linked S21;
see `Suspended Structures.md`]. Round 4 adds: **red / terracotta domes in the Chapel**: the
church's octagonal dome at the nave's N end (S4) and the bell tower's dome cap at its S end
(S22), ~34 m apart, both with yellow / orange drums and pilasters in the same style [you: S22
added 2026-12-16; mine: the look]. Also small orange dome finials on the parapets. Round 5
adds: **green buildings with "THE FINALS" lettering** a third time, in the Shopping District's
NW part by (919, 2694), ~32 m E of Small Park's [you: perzzon12 4:09:50 (the spot); mine: the
buildings]; and **green corrugated roofs** that are red on the old map image (colours differ:
match by shape).

## Cashout Stations

`Defends` = linked Defends in all VODs [data].

| Station | x, y | Zone | Defends | What's known |
|---|---|---|---|---|
| S1 | 2985, 1715 | Theater | 1 | On the ring-top walkway at the amphitheater's SE, between low yellow walls; reached from the sandy plaza outside its SE wall; the box 9 m dead ahead facing NW (heading ~318) from ~(3030, 1650) [mine, commit 7:17:30–44; prediction right, `at` 2 m off]. Another team's cashout ($12000, purple) was ~20 m beyond it to the NW at the same time [mine, commit 7:17:30]: the user thinks there is a station in the middle of the theater (now S19, below) [you: 2026-12-09 answer]. **S1 vs the middle one**: S1 is on top of the outer ring wall (SE); the middle one is down by the stage, ~20 m NW. **That one is now S19** (2852, 1858), 15 m NW of S1 [you: added 2026-12-15]. **S1 vs S21**: S21 (2853, 1626) is 11 m WSW of S1 but up on the structure hanging over the Theater's south (Suspended Structures); S1 is on the ground-level ring wall. Close enough to look like twins on the map: tell them by height [you: Appoh 2:37:28 (the spot on top of the structure, 4 m from S1's x, y)]. |
| S2 | 2156, 1569 | Residential [VAIIYA] (SW, near the south edge) | 1 | From (1623, 1481) facing E (white curved road markings), the marker 38 m ahead, slightly left [you: commit 7:25:01; photo]. The box in a white room with lime-green floor tape ("Real Fruit, Anytime"), 8–10 m away at the steal from a street with a crosswalk and a terracotta wall, heading ~70 [mine, commit 7:25:17–22]. **S2 vs S9**: 9 m apart, S9 to the E; from the west they're within 2°: tell them by distance. |
| S3 | 2932, 2637 | Industrial | 0 | **Inside a hut-like structure** [you: 2026-12-09 answer]. A separate station from S11 (which is on the suspended structure), 9 m (115 units) NNW of S3 [you: 2026-12-09 answer; the distance data]. **S3 vs S11**: same x/y area, different height: S3 is indoors at ground level in the hut, S11 up on the glass box (reached by Gateway / zipline). Which variants use S3 isn't known yet. |
| S4 | 1826, 3898 | Chapel (the church's N end) | 1 | **On / in the church's dome** at the N end of the nave: from the nave roof facing N, "CASHOUT $12000" 27 m dead ahead on the dome; reached over the nave roof [mine, Perzzon 0:14:53–0:15:53; S4 linked; prediction right, `at` 0 m]. (This entry used to say "by the bell tower's green ladder (W / SW of the dome)": the bell tower is at the church's **S** end, ~34 m away, and is S22's [you: S22 added 2026-12-16].) Used in Suspended Structures (a ground station) [data]. **S4 vs S15**: S15 is the gazebo in the plaza W of the church, ~29 m SW; from the nave roof facing N, S4 is ahead, S15 behind-left. **S4 vs S22**: S22 is in the bell tower ~34 m SSW (405 units at ~196°), at the nave's S end. In S4 the box is on / in the big dome over the nave (from the nave roof facing N, 27 m dead ahead); in S22 you're inside a belfry with bells overhead and a wooden stair, Hotels' "iseul-t" sign close to the E, S15's gazebo right below to the W (~19 m). **If you can see a red dome standing apart from the tower you're in, you're at S22, not S4** (aztract 0:11:01). |
| S5 | 930, 3242 | Apartments (south-east) | 2 | **On / by the yellow "BAR" building** (arched door, white tanks on its roof): from the roof at (1061, 3325) facing W, the marker 10 m ahead over the BAR roof, the "THE FINALS" wall on the right [you: Perzzon 0:18:01; photo]. Also from a flat roof (red roofs with yellow parapets, grey-tiled roof walkway) the box 9 m below, the yellow-umbrella court below to the SE, a glass grid roof close SW, the chapel dome and bell tower ENE [mine, Perzzon 0:24:49–57; S5 linked, prediction right]. A team started it at the plaza under the "THE FINALS" wall (jump pad there) [mine, Perzzon 0:18:00]. ~31 m SSE of S8, ~9 m W of the Apartments vault (1058, 3237) [data]. Predicted for S8 (Mistakes), and S8 for it (Mistakes). **S5 vs S8**: the BAR building and the umbrella court to the SE are S5's; S8 is the red solar-panel roof 12 m NNE of (744, 3427). |
| S6 | 2880, 3588 | Hotels [ISEUL-T] | 0 | ~15 m N of S13 [data]. Runner-up for S17 (36 m off) [data]. |
| S7 | 892, 2118 | Backyards | 0 | ~28 m N of S14 [data]. Predicted for S14 (Mistakes). |
| S8 | 781, 3571 | Apartments (north) | 1 | From (744, 3427) facing N the marker is ~12 m ahead-right (NNE) [you: commit 7:27:31; photo]. On a red roof with a yellow parapet stripe and solar panels: at the start the box underfoot, the chapel dome and bell tower and palms ahead-left facing ENE, a crenellated tower to the right [mine, commit 7:27:36; frame `08_072736`]. Approach: from the DISSUN buildings over skylight roofs, a cobbled lane by a Gateway [mine, commit 7:27:21–31]. **S8 vs S5**: S5 is 31 m SSE; facing N from the "FINALS" roof, S5 is behind you. |
| S9 | 2266, 1557 | Residential [VAIIYA] (south) | 1 | From (2428, 1970) facing S (gravel path W of the Theater), the marker ~35 m slightly right [you: Perzzon 0:26:35; photo]. The box beside two white water tanks on a steel frame, a white plaster building with green doors and shutters; a roof with a billboard's back frame above it (11 m), a white stairwell under a glass roof nearby; facing N from there, pink and red buildings below and the chapel tower far N [mine, Perzzon 0:26:49–0:28:15]. Came by a Gateway from Hotels' SW (0:26:27) [mine]. 9 m E of S2 [data]. **S9 vs S2**: within 13° and 9 % from the Theater side and within 2° from the W: tell them by the box's room (S2: white room with lime-green floor tape; S9: white tanks on a steel frame, green doors), not the marker [mine; both linked once]. |
| S10 | 461, 2746 | Small Park [DISSUN] (on a suspended structure) | 1 | **Suspended Structures only** (the icon's variant flag, set in round 2's review) [you: the app; Perzzon 0:12:09 linked]. The user's note on it in the app: "use enemy gateway to reach top of suspended structure" [you: the app's enemy marker]. A hanging green container-like box lettered THE FINALS; see `Suspended Structures.md`. ~25 m N of S12 (ground) [data]. |
| S11 | 2880, 2740 | Industrial (on the Suspended Structures glass box) | 2 | **Suspended Structures only** (the icon's variant flag) [you: the app]. See `Suspended Structures.md`. **On the suspended structure** [you: 2026-12-09 answer]. S3, 9 m SSE, is a separate station inside a hut-like structure on the ground [you: 2026-12-09 answer]. Second Defend: commit R2 11:01:03, from the jump pad at (2518, 3043) facing E, "marker is inside suspended structure" [you: photo `bZsmUqUAiNw_110103`]; that match's box room had blue / teal "iseul-t" walls, not 7:41's white / lime-green (Mistakes). |
| S12 | 464, 2384 | Backyards (west edge, by Small Park) | 1 | **Standard Issue, a ground station.** From (518, 2545) facing N, the marker 16 m behind-left, with Small Park's green "THE FINALS" buildings ahead-right [you: Perzzon 3:02:54; photo]. A teammate (PeppyLeader) plugged in; then the box on a grey flat roof with white parapets and green blocks, one floor below a higher roof, trees at its level; facing ~55 from near it the chapel bell tower far ahead and the green FINALS building below-left [mine, Perzzon 3:02:35–3:04:46]. ~28 m S of S10 (the hanging box, Suspended Structures only), ~39 m WSW of S7 [data]. **S12 vs S10**: S10 is up on the hanging green box N of here and only in Suspended Structures; a Standard Issue box near there is S12. |
| S13 | 2843, 3422 | Hotels [ISEUL-T] (east-centre) | 1 | Up the curved blue walkway heading ~65, marker 18 m right of centre; the box on a blue roof beside a tall blue block, then 5 m below [mine, commit 7:13:09–17; prediction right, `at` 4 m off]. ~15 m S of S6, ~21 m NNW of S16 [data]. |
| S14 | 863, 1790 | Backyards (south, at the SW boundary) | 2 | Perzzon R1 (variant ?): along a gravel lane by the blue boundary wall (on the right heading ~140), onto a red corrugated roof, then under a brown awning on a terrace, the box 2 m ahead-left, a white building lettered HOTEL in view [mine, Perzzon 0:04:20–0:05:16; S14 linked; prediction right]. The Backyards vault (872, 1812) is ~2 m from it [data]. From (955, 1918) on a red corrugated roof facing S, the marker 19 m ahead, slightly right [you: commit 7:37:13; photo]. At the start: the box 5 m away facing NW at a wooden double door, plaster walls, terracotta floor tiles, a white stair with black railing up to a roof terrace; a white building lettered HOTEL beside the path [mine, commit 7:37:10–18]. **S14 vs S7**: S7 is 28 m N; facing S from that roof, S7 is behind you. In the Final (Suspended Structures) too, so a ground station there. **S14 vs S18**: S18 is 20 m E, up on a concrete roof under a small metal canopy; S14 is at terrace / door level against the boundary. Corrugated roofs are around both. |
| S15 | 1516, 3628 | Chapel (palm plaza W of the church) | 1 | **Inside the round red-roofed bandstand / gazebo** (white balustrade, orange base) in the palm plaza: CASHOUT $8000 inside it 9 m ahead; a green ELIMINATION kiosk and yellow / orange arcaded buildings around; from inside the church nave heading ~9 the marker is pinned left (W), from the nave roof facing N it's behind-left, below [mine, Perzzon 0:01:21–0:02:16; S15 linked; prediction right, `at` 0 m]. **S15 vs S22**: S22 is up in the bell tower ~19 m ESE; from S22's windows the gazebo is right below [you: S22 added 2026-12-16; mine, aztract 0:11:20–55]. |
| S16 | 2945, 3201 | Hotels [ISEUL-T] (south-east, by Industrial) | 1 | **Added 2026-12-09 (round 1).** From Chapel's pink courtyard roof (1969, 3543) facing E, the marker is on the right [you: commit 7:19:43; photo]. A teammate started it while we were ~45 m away; then from a blue roof the box ~10–14 m ahead on a blue roof with solar panels, by a small white cube, a glass skylight roof on the left and a tall grey billboard [mine, commit 7:19:54–7:20:10; the predictor put this roof on the SW block, 44 m W: Mistakes]. ~21 m SSE of S13, ~40 m N of S11. |
| S17 | 2524, 3588 | Hotels [ISEUL-T] (west, by the pool) | 1 | **Added 2026-12-09 (round 1)**, placed at the predictor's ✕ [data]. Indoors under the white striped skylight / pergola roof with blue frames just W of the cyan hotel blocks, by the pool; blue tiles and an "iseul-t" logo on the wall beside the box [mine, commit 7:30:36; the user's placing confirms the spot]. Approach from the Chapel side: vault in an orange tower room, red ladder, red / orange roofs, an umbrella terrace, then into the blue building heading E (23 m at ~62, 9 m at ~78, 1 m) [mine, commit 7:30:24–36]. From the 7:30:27 roof at (1960, 3549) facing E the marker is left of the crosshair [you: commit 7:30:27; 2026-12-09 answer (the corrected position); photo]: S17 is 565 units at ~86° from there, the marker 46 m at 7:30:29 [data; the reading mine]. Probably below R1's spawn roof [mine]. ~30 m W of S6 / S13. |
| S18 | 1146, 1811 | Backyards (south-east, on a roof) | 1 | **Added 2026-12-09 (round 2)** [you: Perzzon 0:30:19 linked]. From the rooftop at (1096, 1884) facing N (chapel tower far ahead), the marker right / behind [you: Perzzon 0:30:35; photo `2940202040_003035`]. The box under a small slanted metal canopy against a cinder-block wall on a concrete roof, cypress tops and haze beyond to the W; rusty corrugated roofs just N of it [mine, Perzzon 0:30:28–44]. Approach from the E: the green-floored plaza with a round well and a yellow arcaded wall (0:30:19), a green-floored lane (0:30:24, marker 27 m), a jump pad, the roofs [mine]. 20 m E of S14, 28 m SE of S7 [data]. Runner-up twice for S20 (S18 is ~33 m NW of it), wrong both times. |
| S19 | 2852, 1858 | Theater (middle, on the stage) | 1 | **Added 2026-12-15 (round 3)**: the "middle of the theatre" station the user mentioned (the old no-icon row) [you: 2026-12-09 answer; digcron 1:57:06 linked]. From (2701, 1787) facing E (~100°) on the blue-rimmed path W of the stage, "CASHOUT $18000" 13 m ahead-left, "BERNAL" lettering walls behind it [you: digcron 1:56:53; photo]. At the steal the box 2 m away on the stage's dark round floor with a blue disc and pole, inside a Dome Shield; approach from the W through a green arch gate by the blue fence, then up a raised round drum with a blue rim [mine, digcron 1:56:58–1:57:06; prediction right, `at` 2 m off]. ~5 m from the Theater vault (2784, 1872), 15 m NW of S1, 17 m N of S21 [data]. **S19 vs S1**: S19 is down on the stage in the middle; S1 up on the SE ring wall. Standard Issue. |
| S20 | 1476, 1520 | Backyards (SE corner, by the south edge) | 2 | **Added 2026-12-15 (round 3)** [you: commit 11:12:41, digcron 1:58:03 linked]. On a big concrete roof with an orange parapet and a metal stair railing, the box against the back wall of an enclosed board-formed concrete shed with a corrugated roof; Residential's white / lime VAIIYA blocks beyond the parapet to the E [mine, commit 11:12:41; prediction right]. From the sandy lane at (1255, 1409) facing NE, the marker ~25 m up-right above a yellow two-storey arcaded building [you: commit 11:12:35; photo]. From the fountain plaza (1734, 1832) facing SW, 38 m slightly left [you: digcron 1:58:03; photo]. **11 m WNW of the white-curved-markings street spot (1623, 1481)**: facing E from there S2 is 38 m ahead, S20 behind you [you: commit 7:25:01; data]. Reached from the lane by a zipline up to the roof [mine, commit 11:12:33–41]. Standard Issue (R1 and a Final). ~33 m SE of S18, ~52 m W of S2 [data]. **S20 vs S18**: S18 is an open slanted canopy on posts over a low cinder-block wall; S20 an enclosed concrete shed on a big roof with an orange parapet. |
| S21 | 2853, 1626 | Theater (south part; on a hanging structure) | 1 | **Added 2026-12-15 (round 3)** [you: Appoh 2:36:27 linked]. **On the structure hanging over the Theater's south part** (Suspended Structures, Appoh R2): from on top of it at (2933, 1687) facing 340°, the marker 13 m behind-left and below [you: Appoh 2:37:28; photo `2937768620_023728`]. A round blue jump pad inside the amphitheater (2:36:12) launches you into a teal "iseul-t" structure, then a white glass room, stairs up; at the start the box was ~7–10 m below the glass roof we stood on [mine, Appoh 2:36:12–27; prediction right, `at` 1 m off]. **The icon has no variant flag yet** (see To check). 11 m WSW of S1 (ground, ring wall), 17 m S of S19 [data]. See `Suspended Structures.md`. |
| S22 | 1712, 3509 | Chapel (the church's bell tower, SW corner) | 1 | **Added 2026-12-16 (round 4)** [you: aztract 0:11:05 linked; "I've reviewed this prediction and created a new station"]. From the nave's S-end roof at (1804, 3498) facing 158°, Hotels' "iseul-t" sign on the left, the D marker 9 m at the right edge: the tower is just W (92 units at ~277°) [you: aztract 0:11:22; photo `2958156610_001122`]. **Inside the bell tower**: approach facing ~S on that roof with Hotels' sign close on the left (0:10:55), a green ladder pole up the tower ("ATTACH"), the tower's red dome cap right beside you with D 8–11 m up (0:11:00), then up into an octagonal yellow / orange bell chamber, bells in the arched openings, D 7 m above (0:11:05, the start), the box 3 m away by a wooden staircase inside, S15's red-roofed gazebo out of the W window (0:11:20); from the top, S15's gazebo right below and Apartments' yellow "THE FINALS" building beyond to the W (0:11:55) [mine, aztract 0:10:55–0:11:55]. A teammate plugged it in. Used in Suspended Structures (aztract R1) as a ground station; the icon has no variant flag [data]. ~34 m SSW of S4 (the dome), ~19 m ESE of S15, ~21 m W of the pink courtyard roof (1969, 3543) [data]. **S22 vs S4**: both a yellow drum with orange pilasters under a red dome: tell them by where you are (S end vs N end of the nave), bells (S22), and what's below (S15's gazebo right below = S22). |
| S23 | 1268, 2621 | Shopping District (north-west, E of a tree-lined lane) | 1 | **Added 2026-12-18 (round 5)** [you: perzzon12 4:08:51 linked; Standard Issue]. From the white roof at (919, 2694) beside a green corrugated roof facing E (101°), B 35 m ahead slightly left, beyond the trees [you: perzzon12 4:09:50; photo `2958437039_040950`]. On the old map image: a grey corrugated-roof building E of a lane with trees, a pink flat-roofed block just S, the yellow-umbrella court ~25 m N [mine]. A teammate (EdgyClash) plugged it in while we fought on roofs by green "THE FINALS" buildings to its W; after the steal, a sandy lane with palms and the arena's stands beyond, B drawn over a green-framed doorway with no distance (the box isn't in that doorway: it's ~27 m E of the user's spot) [mine, perzzon12 4:08:51–4:09:31]. The zone's first icon. Nearest: the Town Center vault (1526, 3003) ~35 m NNE, the Shopping District vault (1453, 2268) ~30 m SSE; stations S7 ~48 m SSW, S5 ~54 m NNW, S12 ~64 m WSW, S10 (Suspended Structures) ~62 m W [data, at 13.1]. |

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
- **Perzzon 0:18:00 (R2, Suspended Structures), guessed S8 (likely), was S5 (runner-up), ✕ 23 m
  off.** The "THE FINALS" wall seen at 0:18:00–05 was taken as a re-found view of the user's
  commit spot (744, 3427), so the player went there and S8 (12 m from it) came with it. The user
  was at (1061, 3325), 24 m E, facing W: the same building from another roof, on the right
  instead of ahead. **Tell:** the "BAR" building with the marker 10 m over it (0:18:01) is S5's;
  facing N with the lettering ahead is S8's. [you: Perzzon 0:18:01; photo]
- **Perzzon 0:26:42 (Final), guessed "none" at (2000, 2990) in Town Center (guess), was S9
  (Residential), ✕ 103 m off; runner-up S17 wrong too.** The approach was read as "just left
  Hotels' SW corner", but a Gateway (the glass cube, "E USE", 0:26:27) took the team ~85 m S:
  the player was at (2428, 1970), 88 m from the assumed spot (an "[assumed]" anchor, the
  prediction said so). The two other cashout markers (~140 / 175 m at 0:26:22) weren't used to
  check the jump, and green doors / white tanks were read as Town Center's though Residential
  has them by S9. (The chapel tower's bearing doesn't help here: ~334° from the assumed spot,
  ~345° from S9.) [you: Perzzon 0:26:35; photo]
- **Perzzon 0:30:19 (Final), guessed S14 (guess), was the new S18 (runner-up S7 wrong), ✕ 20 m
  off.** The 48 m "cashout" reading at 0:30:19 was FamousReward's name label (the marker had no
  number of its own); the anchor was a round well assumed to be the one at (1580, 1835); the
  corrugated roofs were matched to S14's user spot (955, 1918). The box at 0:30:28 (2–3 m, on a
  concrete roof under a metal canopy) fitted nothing in S14's entry (terrace by a wooden door at
  the boundary): that mismatch was the answer ("none", ~20 m E of S14). [you: Perzzon 0:30:35;
  photo]

Round 3 (2026-12-15; all six were old "none"s; ✕ at 14.2 u/m):

- **commit 11:01:03 (R2, Suspended Structures), guessed "none" at (2930, 2960) (guess), was S11
  (runner-up), ✕ 16 m.** Two things: (1) the jump pad was assumed at (2600, 3350) in Hotels; the
  user's spot is (2518, 3043), 22 m N, on Industrial's W edge; (2) "none" from that assumed
  anchor rested on the box room's look: blue / teal "iseul-t" walls, where S11's entry (from
  7:41, `[mine]`) had white walls and lime-green floors. The user linked S11: **a hanging box's
  interior dressing differs between matches (or sides) and isn't a station tell**. The 51 m
  reading was mostly height (marker near the top of the screen): from the user's spot S11 is
  ~36 m flat at ~130°. **Tell:** from the jump pad on Industrial's W edge facing E, the marker
  high up ahead-right is S11. [you: commit 11:01:03 ("marker is inside suspended structure");
  photo]
- **Perzzon 3:02:35 (R1, Standard Issue), guessed "none" at (530, 2830) (guess; runner-up S10,
  wrong), was S12, ✕ 32 m.** Small Park's green "THE FINALS" buildings were placed from a far
  view in another photo (0:18:01, seen from Apartments) and the box put N of them, by S10; S12,
  28 m S of S10 and inside the assumed anchor's ±40 m, was never named (its entry was empty).
  The predictor wrote that "none" from an assumed anchor broke the rule and took it because "the
  only icon in reach" was S10 (Suspended Structures only). The user's 3:02:54 photo has the
  marker in the bottom band on the left facing N with the green buildings ahead-right: **the box
  is S of the green buildings, behind you**. [you: Perzzon 3:02:54; photo]

Round 4 (2026-12-16):

- **aztract 0:11:05 (R1, Suspended Structures), guessed S4 (likely; runner-up "none" at
  ~(1822, 3655)), was the new S22 (1712, 3509), ✕ 32 m (at (1830, 3880)).** The zone was right.
  The belfry's look (yellow drum, orange pilasters, arches) was matched to S4's `[mine]` entry
  ("the same style"), and that entry also gave S4 "the bell tower's green ladder", so the
  bell tower came with S4. Three things in the frames said otherwise and were explained away:
  (1) at 0:11:01 a red dome stood apart ahead-right while we were beside the belfry: the
  pick's own landmark seen away from you rules it out; (2) Hotels' "iseul-t" sign close on the
  left facing S at 0:10:58 puts us at the nave's S end, not 32 m N by the dome; (3) S15's gazebo
  right below the window (S15 is 19 m from S22, 34 m from S4). `at` came from the map-image
  octagon, not from a placed player. The doubt was written down and the runner-up "none" was
  right in kind, 15 m from S22. **Tell:** bells overhead and S15 right below = S22; on / in the
  big dome over the nave, 27 m N of the nave roof = S4. [you: aztract 0:11:22; photo; S22]

Right, but `at` far from the icon:

- **Round 5: perzzon12 4:08:51 (R1, Standard Issue), "none" right (the new S23), but ✕ (830, 2590) 33 m
  W of S23 (1268, 2621); runner-up S7 (48 m off).** The bearing was right (B ahead E at ~90–100°
  in every frame) and the distance wrong, three ways: (1) the player was put on the user's
  Perzzon 3:02:54 spot (518, 2545) from green "THE FINALS" buildings and a green-floored plaza,
  a "re-found view" from another facing; the user was at (919, 2694) at +59 s, and the green
  buildings repeat E of Small Park, so the start spot was likely ~30 m E of the assumed one;
  (2) "B ~25 m E" was **EdgyClash's name-label distance** (23 m at 4:08:51; B showed no number);
  (3) "B on a white building with a green door 15–25 m ahead" (4:09:06, the first digit
  blurred) and "the box 2–3 m away in the green doorway" (4:09:31) came from where the marker
  was drawn on screen: a marker is drawn over whatever is in front of it, and at 4:09:31 it had
  no distance. From the user's spot the 35 m reading at ~12 u/m lands ~5 m from S23. The
  `independent_checks` (S12 and S7 fail by bearing) leaned on the assumed anchor and the label
  distance, so they weren't independent; they ruled out the right icons only by luck. **Tell:**
  from (919, 2694) facing E with the green corrugated roof on the right, the box is ~27–35 m
  ahead beyond the trees: S23. [you: perzzon12 4:09:50; photo `2958437039_040950`]
- **commit 11:12:41 (Final), "none" right (new S20), ✕ 16 m.** The box was 4 m away at the start
  and the street was matched right (the user's white-curved-markings street; S20 is 11 m WNW of
  it), but the station was projected 25–35 m beyond it at ~255, landing on the sandy lane where
  the vault box was picked up (the user's 11:12:35 spot); the box is up the zipline on the roof
  ENE of that lane. The 7–11 m readings at 11:12:30–31 would have placed it. [you: commit
  11:12:35; photo]
- **digcron 1:58:03, "none" right (new S20), ✕ 7 m**: the player was placed 2 m from the user's
  spot (arcade by the fountain); the 40 m reading at 12.7 u/m overshot (the reading fits ~10.7:
  the box is up on a roof). [you: digcron 1:58:03; photo]
- Hits with the box at hand at the start, ✕ 1–2 m: Appoh 2:36:27 (S21: the glass roof of a
  hanging box, not S1's ring-top walkway), digcron 1:57:06 (S19: the stage, 2 m at the steal;
  the player placed 3 m from the user's spot). The close-box scene differed from the nearest icon
  in **structure** (height, on a hanging box; an enclosed shed vs an open canopy at S20), not
  in décor. [you: Appoh 2:37:28, digcron 1:56:53]

## To check [mine]

- S23's box: where in its building (the user's spot puts it ~27 m E at 12–13 u/m; the 35 m
  reading may include height). Whether the green "THE FINALS" building and green-floored plaza
  of 4:08:51–4:09:06 are by (919, 2694) or Small Park's, i.e. where the player stood at the start.
  [perzzon12 4:08:51–4:09:31]

- S22 (the bell tower): used in Standard Issue too, or only seen in Suspended Structures so far?
  The icon has no variant flag; the tower is a ground building, so likely every variant.

- Which variants use S3 (the hut station by S11): Standard Issue only, or Suspended Structures
  too?
- (The user isn't sure either, 2026-12-15.) Whether commit 11:01:03's blue "iseul-t" hanging box is S11's own structure (dressed
  differently that match) or a second box N of it that the user put on S11: at +80 s the
  predictor saw a white / lime-green structure close to the S of the one it stood on.
- Lime-green floor tape as Residential [VAIIYA]'s colour (only seen at S2 so far).
- The round stepped fountain plaza with arcades and a "BANOS" sign (commit 7:26:45): where it is.
  Perzzon 0:30:19 had a round well in a green-floored plaza with a yellow arcaded wall, ~27 m
  (at 0:30:24, 5 s later) E of S18: maybe the one at (1580, 1835), maybe another; the same plaza
  or not, unknown. **digcron 1:58:03 puts a round stepped fountain plaza with an arcade and a
  HOTEL-lettered building ~12 m E of (1580, 1835)** (the user's spot (1734, 1832); see the
  Residential row): likely the same plaza as Perzzon 0:30:19 (from there S18 is ~45 m W, the
  0:30:19 reading was 45–48 m, but that was a name label).
- The green floor at Perzzon 0:30:19–24 (Backyards / Residential edge): VAIIYA's lime green
  (Residential's colour?) or paint / goo from the match.
- Where Hotels' SW Gateway (0:26:27) leads: Perzzon's next readable frame (0:26:32, street with a
  green arch, B 34 m) and the user's spot (2428, 1970) at 0:26:35 suggest the Theater's W side.
  Gateways are placed by players, so it may not be there every match.
- The compass on this VOD is hard to read against bright sky; it reads well cropped from the
  1920-px frame (x 760–1160, y 0–60, ×4) [mine, commit round 1 notes].
