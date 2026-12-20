# Fangwai City

`stations.jpg`: the map north-up with stations `S1`–`S31`, spawns and zones (redone 2026-12-07,
with S27–S31 from the impieux / carnifexGG review).
Variants: Standard Issue only in the VODs so far (the wiki lists only Standard Issue).
VOD short name added 2026-12-15: **commit** = lycommit `2026-12-01_yt_bZsmUqUAiNw`. Its R1 4:47 –
Final 5:09 (5 Defends, predicted 2026-12-10) were reviewed 2026-12-15: 3 / 5 right (see Mistakes).

`[mine; your link: …]` below = Claude's reading of the frames of a Defend the user then linked to
that station (the station is confirmed, the description is Claude's).

## Zones and how to recognise them

| Zone | Where (rough extent [mine], from `stations.jpg`) | What it looks like |
|---|---|---|
| **Garden** | north-west (x ~1600–3000, y ~3400–4500) | Lush trees and palms, a pond, traditional Chinese buildings: grey brick walls with green-glazed tile caps, potted plants, narrow lanes. [you: Mato 1:18:52, 1:35:38, 1:37:10; photos] Banyan-root stone stairs lead up into it from the south (about (2123, 3739)) [you: carnifex 2:10:43; photo]; white houses with grey tile roofs and arched doors, a moon gate, a bonsai courtyard, stone lions [mine; your links: carnifex 2:10:43, 3:39:52, 3:51:58 → S8]. Grey brick lanes and a pond seen from near the Transfer Station side are still the Garden [you: carnifex 6:41:13]. |
| **Residential Area** | west / south-west (x ~1500–2500, y ~2100–3200) | Concrete flat roofs, ziplines from roof to roof, laundry hanging on lines, the city skyline beyond. [you: Mato 1:32:45, 1:44:23; photos] Red / black planks laid between roofs [you: carnifex 2:22:58; photo]; an elevated walkway runs through it diagonally (bottom-left to top-right when facing south-west) [you: carnifex 1:58:11, 6:28:14, 3:42:52]. Old tenements inside: checkered tile floors, green / yellow painted walls, stairwells [mine; your links: impieux 5:41:58 → S3, 6:51:12 → S19]. |
| **Construction** | south-centre (x ~2200–3100, y ~1500–2300), under the big octagonal tower | Bare concrete rooms with concrete ceilings, red-and-white walls and pillars. [you: Mato 1:29:59; photo] Scaffolding and a crane; seen from the Temple's west side it's "on the right" facing south / "in the background" facing south-west. [you: impieux 5:54:05, 7:09:55; photos] **Below the big structure: "underneath construction zone"** (S12) [you: commit 4:55:19; also carnifex 6:54:47]: a red room with a giant white FINALS logo, concrete walls, cement-block pallets, red beams, a red-floored balcony looking E over a neon street, a huge hollow red scaffold structure with metal walkways above [mine; your link: commit 4:55:19 → S12]. **The east side is a street with tram rails and a crosswalk** facing the Temple: from (3439, 1445) facing W slight N (300°) a red-lit building with a tree on its roof edge is ahead, A 25 m [you: commit 5:02:45; photo `bZsmUqUAiNw_050245`] (S14's cashout). **The octagonal tower** (x ~2680–3230, y ~2240–2870 on `stations.jpg`, inside the Construction polygon) has no icon; its red scaffold look is the same as at S6 / S12 / S14, 60–70 m S of it: red scaffolds and concrete don't put you in the tower [mine; from commit 4:55:19, 5:02:34 (both ✕ in the tower, both at S12 / S14)]. |
| **Transfer Station** | north-east / east (x ~3000–4600, y ~3000–4000) | Escalators, elevated walkways with glass railings, tall modern buildings, big LED signs and red walls, a large white-and-red interior with stairs. [you: Mato 1:40:29, 1:42:16, 2:54:11, 3:06:29, 3:07:58; photos] Glass skylight roofs on several buildings (S21's, S31's, the south-east block): not a single building's sign. [you: carnifex 2:20:59, 6:27:06; impieux 5:49:49; photos] Its south edge (S31, the south-east block) looks straight across a street at the temple, so a temple view doesn't mean you're in the Temple. [you: impieux 5:49:49, carnifex 2:12:08] |
| **Temple** | south-east (x ~3300–4600, y ~1300–2800) | A traditional temple: red pillars, ornate green / blue painted eaves, grey tiled roofs, courtyards with trees. [you: Mato 2:51:16; photo] Six stations (S2, S9, S26, S27, S28, S29): it's the zone with the most. White stone balustrades and lions, a central courtyard with stairs and an urn on the north–south axis [you: carnifex 2:13:39; photo]. The sea and a palm beach to the south / east. [you: carnifex 6:51:27; photo] |

## Distances: HUD metres vs grid units [data]

From the user's positions and the cashout marker's HUD distance in their photos: about **10–13
grid units per HUD metre** (carnifex 2:20:59: 144 u / 14 m; 6:27:06: 169 u / 15 m; 6:28:14:
384 u / 30 m; 6:47:01: 520 u / 45 m; impieux 7:03:37: 434 u / 35 m; 5:47:05: 113 u / 12 m).
The HUD distance includes height: right above a station it reads ~10 m at ~70 units (impieux
5:42:05). Distance from a spawn that isn't linked is a guess on a guess (see Mistakes).

**Long readings (≥ ~80 m) need ~13–15 u/m, not 10.9** [data: r4 Attack review, 2026-12-19]. The
10–13 above come from short readings at the user's spots, where a 50-unit position error swings
the ratio a lot. Every long reading between two points the user confirmed in r4 gives more:
sp6 → S28 A 101 m = 14.1; sp14 → S12 B 79 m = 14.8; sp20 → S8 D 198 m = 14.5; (3825, 1851) →
S16 B 194 m = 13.0; sp25 → S16 B 93 m = 13.9, → S21 C 45 m = 14.8; sp26 → S9 D 85 m = 14.7;
sp24 → S2 B 84 m = 13.5 (one outlier: sp20 → S28 94 m = 11.3). The refs' 13.8 (`station.py
scale`) fits them. At 10.9 the predictors rejected the right answer in 3 station misses (10969:
S8 "263 m FAIL", it was S8; 25930: the spawn fit off the map's real spawn, so S13 not S16) and
most spawn misses (sp6 "130 m FAIL" for A 101 m; sp25 / sp26 / sp24 never tested). **Use 13.8
for anything over ~80 m on Fangwai, and allow 12–15.**

## Landmarks (coordinates)

| Landmark | x, y | Source |
|---|---|---|
| Walkway in the Residential Area (seen on the left when facing east toward S25) | 2300, 3000 | [you: Mato 1:44:23] |
| Spot west of the temple, facing it (approach to S26) | 3699, 1942 | [you: Mato 2:51:16] |
| Escalator near S21 (player there at the Defend start) | 3262, 3690 | [you: Mato 2:54:11] |
| Walkway facing S21's building | 3456, 3543 | [you: Mato 3:06:29] |
| Walkway and stairs with a red wall on the right (approach to S21) | 3313, 3952 | [you: Mato 3:07:58] |
| Walkway with a jump pad on its left, the tallest (most southern) Transfer Station building ahead | near S11 / S17 / S20 / S24 | [you: Mato 1:40:29] |
| S21's building: distinctive glass skylight roof (from its roof, ~14–15 m from S21) | 3129, 3616 / 3344, 3616 | [you: carnifex 2:20:59, 6:27:06; photos] |
| Banyan-root stone stairs up into the Garden from the south | 2123, 3739 | [you: carnifex 2:10:43; photo] |
| Red jump pad in the Garden (east of S8) | 2312, 4248 | [you: carnifex 3:51:55] |
| Urn / pot in front of the stairs in the temple's central courtyard | 3998, 2238 | [you: carnifex 2:13:39; photo] |
| Temple courtyard north of the urn, looking south down the stairs toward S26 | 4016, 2444 | [you: carnifex 2:13:39] |
| Zipline from the Transfer side into the temple's north-east (toward S27); the temple's east side is the map edge | 4291, 2607 | [you: carnifex 1:56:30, 3:32:20; photos] |
| Bridge into the temple from Construction, facing east: the first temple building ahead is S28 | 3337, 1912 | [you: impieux 7:03:37; photo] |
| Rooftop terrace with plants on a Residential roof (by S19) | 2041, 2740 | [you: carnifex 3:42:52; photo] |
| Street with tram rails and a crosswalk between Construction and the Temple, facing W slight N (300°): a red-lit building with a tree on its roof edge ahead, the cashout A 25 m (S14's cashout) | 3439, 1445 | [you: commit 5:02:45; photo `bZsmUqUAiNw_050245`] |
| The octagonal tower (extent; no icon) | ~2680–3230, 2240–2870 | [mine, from `stations.jpg`] **The user has never seen a station inside it** [you: 2026-12-15 answer]: a spot landing there is the Construction group below (S6 / S12 / S14) |
| Elevated walkway with a zipline to the nearest Residential building (toward S1) | 1869, 3324 | [you: carnifex 6:28:14; photo] |

## Cashout Stations

`Defends` = linked Defends in all VODs [data, 2026-12-07]. Neighbours closer than ~150 units are
easy to confuse: they're grouped.

| Station | x, y | Zone | Defends | What's known |
|---|---|---|---|---|
| S1 | 1666, 2998 | Residential (west) | 4 | Reached from the elevated walkway by zipline onto the nearest building [you: carnifex 6:28:14; photo]; a roof with a red / black plank to the next roof, another plank on the left, potted plants [you: carnifex 2:22:58 (from (1809, 2884)); photo]; a rooftop terrace with a red-painted floor and a red brick wall, and a red room with a white "THE FINALS" floor print [mine; your links: carnifex 6:28:17, 6:29:13]. **It can end up in the street**: at carnifex 1:58:11 it had been knocked out of its building into a neon shop street (laundry, a "Bloom Room" sign), seen from (2087, 3261) facing south-west with the walkway running bottom-left to top-right. [you: carnifex 1:58:11; photo] |
| S2 | 4345, 1631 | Temple (south-east, by the beach) | 2 | South of the central courtyard: a hall with a carved dragon ramp between two stairs and stone lanterns, the sea with a palm beach right ahead from the hall roofs. [mine; your link: impieux 5:28:04] |
| S3 | 2344, 2303 | Residential (south-east) | 1 | Top floor of an old tenement (checkered tiles, green walls), concrete roof with brick parapets above; standing on the roof at (2282, 2328) facing north, the marker is right below you. [you: impieux 5:42:05; photo] A huge red-and-white vertical "THE FINALS" banner next to the roof [mine; your link: impieux 5:41:58] (also near S25, not a tell). |
| S4 | 2315, 3159 | Residential (north, at the Garden border) | 3 | Concrete flat roof with satellite dishes and AC units, reached coming south from the Garden roofs [mine; your links: carnifex 2:07:38, 3:36:46]. From (2290, 2929) facing north it's ahead [you: impieux 7:01:06; photo]. The roof can break open and drop the box a floor (crater) [mine; your link: impieux 7:01:57]. |
| S5 | 2928, 4396 | Garden (north-east edge, next to sp7) | 1 | — |
| **S6 / S12 / S14** | 2798, 1744 / 2846, 1745 / 2935, 1616 | Construction | 2 / 4 / 4 | Three stations within ~150 units. **S14 is inside a concrete room with a concrete ceiling above it**; S6 is in a similar place but has no concrete roof over it. [you: Mato 1:29:59; photo `2948315636_012959`] **S12 is at the bottom of the Construction zone**, below: "not inside the concrete wall nor the open roof space" [you: carnifex 3:48:56; photo], "under the construction zone" [you: carnifex 6:54:47; photo]: a dim low concrete space with a red floor. S14 also fits: an upper floor facing east toward the temple roofs, the marker ahead and below [mine; your link: carnifex 1:59:09]. **S12 again "underneath construction zone"** [you: commit 4:55:19]: the box carried SW from a vault and plugged in, A 3 m, in a red room with a giant white FINALS logo; cement-block pallets, red beams, a red-floored balcony facing E over a neon street [mine; your link]. **S14 from the east street**: at (3439, 1445) facing 300° the cashout is ahead by the red-lit building with a tree on its roof edge [you: commit 5:02:45; photo]; inside, a red interior with scaffold walkways [mine; your link: commit 5:02:34]. That reading (A 25 m) is short for S14, 532 units (44 m) away: see To check. |
| S7 | 1684, 2174 | Residential (south) | 1 | Concrete flat roofs with brick parapets, potted plants, reached through red-walled concrete alleys [mine; your link: Perzzon 1:23:36]. |
| **S8 / S10** | 1998, 4369 / 2011, 4494 | Garden (north-west) | 7 / 2 | S8 is **inside a traditional building** in the Garden: grey brick lane, green-glazed wall caps, potted plants on the way in [you: Mato 1:35:38; photo]; from its roof you see the Garden's pond and greenery [you: Mato 1:37:10; photo]. A white house with a grey tile roof and arched doors [mine; your link: carnifex 3:39:52, photo `2948777350_034010`]. Teams carry the vault box to it **from far east** (the Transfer Station, the east Garden): at (2328, 4304) by the red jump pad, "the cashout station is inside the building" [you: carnifex 3:51:55]; at (2460, 4438) [you: carnifex 3:40:10]; up the banyan stairs at (2123, 3739) with the marker on the left: "it can't be S16, likely S8 or S10" [you: carnifex 2:10:43]; at (2134, 4120) just out of the building [you: carnifex 6:41:13]. S10 is ~125 units north of it. [data] The most used Garden station (7). |
| S9 | 4009, 2514 | Temple (north, central axis) | 4 | A red-walled hall with green carpet; from its roof, facing south, more courtyards and pagodas between you and the sea, LED towers to the west. [mine; your link: carnifex 3:26:11] |
| S11 | 4222, 3559 | Transfer Station (south-east block) | 4 | One of the candidates when you see the tall southern building from the jump-pad walkway. [you: Mato 1:40:29] A wood-panelled office upstairs, reached from the temple heading north through a glass lobby; a glass-lattice atrium with a red "S" wall. [mine; your links: carnifex 6:38:26, Perzzon 1:38:56] **The room is the tell, twice confirmed**: wood panels, a red carpet runner, black lounge chairs, a round planter table by tall windows, a sloped ceiling (S24's office has white walls and a grey floor). **It's under the block's big glass-grid roof**: from the roof B was 12 m straight below through the glass. Route from the Temple: N up a street past a THE FINALS jump pad, white stairs NNE, onto the glass-grid roof, down [mine; your links: commit 5:07:26, 5:09:01 (✕ 5 m)]. |
| S13 | 1919, 3415 | Garden (south edge; looks Residential) | 2 | **On the map it's Garden, but it looks Residential**: a room with a big red "FIGHT. FALL. RISE." wall and a skylight, concrete roofs and ziplines around [mine; your link: carnifex 6:47:07]. From a Residential roof at (2002, 2902) it's on the left side of the zipline, ~45 m. [you: carnifex 6:47:01; photo] |
| S15 / S23 | 1592, 2636 / 1682, 2637 | Residential (west) | 1 / 1 | **S23 is on a rooftop**: the skyline visible, white laundry on a hanger right by it. [you: Mato 1:32:45; photo] S15 is ~90 units west; which is the roof one and which the other isn't known yet. |
| S16 | 2567, 4029 | Garden (east) | 1 | Not where Claude thinks: picked 5 times on the "east Garden, next to the Transfer Station" idea, never right (S8 / S30). See Mistakes. |
| S17 | 4355, 3678 | Transfer Station (south-east block) | 3 | Candidate from the jump-pad walkway view. [you: Mato 1:40:29] |
| S18 | 2080, 3920 | Garden | 1 | — |
| S19 | 1941, 2849 | Residential | 3 | A roof with a terrace of plants at (2041, 2740), the walkway on the left (from (1945, 2866)), the marker below [you: carnifex 3:42:52; photo]. From the Garden's south edge at (1888, 3311) facing south-east it's "on the second building from the right" [you: impieux 6:50:39; photo]. Inside: a tenement with a checkered floor, yellow lower walls, a ceiling fan, a red-ringed jump pad by outdoor stairs below [mine; your link: impieux 6:51:12]. |
| S20 | 4464, 3408 | Transfer Station (south-east block) | 1 | Candidate from the jump-pad walkway view. [you: Mato 1:40:29] |
| **S21** | 3218, 3729 | Transfer Station (north-west part, by the Garden) | 11 | The most used Fangwai station [data]. Approaches the user named: the escalator at (3262, 3690) [you: Mato 2:54:11; photo], the walkway at (3456, 3543) facing its building [you: Mato 3:06:29; photo], the walkway and stairs with a red wall on the right at (3313, 3952) [you: Mato 3:07:58; photo]. **Its building has a distinctive glass skylight roof** (a long glass trench over a red-and-white "THE FINALS" interior, AC units) [you: carnifex 2:20:59, 6:27:06; photos]. The Skyline Tea House rooftop terrace (red umbrellas, "天際茶樓"), a white roof with a louvred wall and an AC unit, Garden trees beyond the roof edge, a white room with a red "FINALS" floor print [mine; your links: impieux 5:24:12, 5:30:52, 5:35:36]. |
| S22 | 1818, 3570 | Garden (south end) | 1 | **In the more westerly of the two buildings at the south end of the Garden**; the approach is up through the trees from the Garden into that building, with its wall on the right of the screen. [you: Mato 1:18:52; photo] |
| S24 | 4552, 3587 | Transfer Station (south-east block) | 4 | **In a room above the stairs, to the east**, inside the large white interior with a red "CASH…" wall sign [you: Mato 1:42:16; photo]. Reached from the jump-pad walkway toward the tallest southern building [you: Mato 1:40:29; photo]. Up wooden stairs inside an office building, the marker very close on the right [you: carnifex 2:12:08; photo]; that's the building with the red stairwell "03樓 A301-309" (3rd-floor offices), a wood-panelled office upstairs, a glass atrium with a red-and-white sculpture [mine; your links: carnifex 2:12:10, impieux 5:38:45]. The temple is right below it to the south-west. After a Gateway onto the block: a glass skylight roof facing NE with the marker ahead, a dark red wall by a zipline with the marker 14 m below, then the large white-and-red interior with a giant LED screen and a curved glass lift, the marker 17–20 m [mine; your link: commit 4:48:22]. |
| S25 | 2384, 2573 | Residential (east) | 1 | Concrete roofs and roof-to-roof ziplines around it; facing east, the walkway at (2300, 3000) is on the left. [you: Mato 1:44:23; photo] Picked 4 times since, never right (S3, S19, S4, S1): concrete roofs + ziplines are the whole zone, not S25. |
| S26 | 4005, 1810 | Temple (south end of the central axis) | 3 | Approached from the west of the temple, from about (3699, 1942), facing it. [you: Mato 2:51:16; photo] From the north: down the central courtyard past the urn at (3998, 2238); it's "inside the Chinese building at the end of the stairs" [you: carnifex 2:13:39; photo]. A hall with red pillars, a green floor and lanterns, reached heading east across a street through the temple's red outer wall with an arch [mine; your link: carnifex 6:31:08]. Mato 2:51:16 is S26 even though he stands on top of S28 in the clue frame: the marker is to his right. [you, 2026-12-07] |
| S27 | 4267, 2379 | Temple (north-east, by the map edge) | 2 | **Reached by zipline from the Transfer side** into the temple's north-east: at (4291, 2607) on the zipline, the temple's east side is the map edge [you: carnifex 1:56:30; photo]; "right before this, the player takes the zipline into the temple zone" [you: carnifex 3:32:20; photo]. A gate with a white stone balustrade, a red hall corridor with a lion statue; a bell tower and a stair to a red pavilion nearby [mine; your links: carnifex 1:55:59, 3:32:22]. Not S9: S9 is ~290 units west, on the central axis. |
| S28 | 3647, 1608 | Temple (south-west, the side facing Construction) | 4 | **The first temple building coming east from Construction**: from the bridge at (3337, 1912) facing east, "the marker shows it's the first building inside the temple zone" [you: impieux 7:03:37; photo]. On its roofs at (3700, 1603) facing south, Construction is on the right [you: impieux 5:54:05; photo]; from (3825, 1851) facing south-west, Construction is in the background [you: impieux 7:09:55; photo]; from (3791, 1542) facing west, a courtyard with white balustrades and lions and the marker in the red hall ahead [you: carnifex 6:35:43; photo]. A red hall with a red floor and red-railed stairs, the street and Construction just west [mine; your links: impieux 5:54:01, 7:04:03, 7:10:00]. Respawns in Construction come here often (impieux 3×). |
| S29 | 3924, 1359 | Temple (south, by the sea) | 1 | From the roofs at (4089, 1717) facing south: the sea, the beach and the city skyline across the water ahead, the marker below on the roofs [you: carnifex 6:51:27; photo]. A damaged hall with red walls and a sand / rubble floor [mine; your link: carnifex 6:51:33]. |
| S30 | 1768, 4024 | Garden (west) | 2 | From (1757, 4137) facing north-east, "the building in front is distinctive in the Garden zone"; the marker is to the right [you: impieux 5:47:05; photo]: a white courtyard with planters in front of grey tile-roofed houses. The approach in that match came up banyan-root stone stairs with a white railing; a bonsai courtyard and a moon gate nearby [mine; your link: impieux 5:47:02]. |
| S31 | 4074, 3062 | Transfer Station (south edge, facing the temple) | 2 | On a glass skylight roof looking across the street straight at the temple's north wall and main hall: at (4094, 2960) facing south-west, the marker is behind you and close [you: impieux 5:49:49; photo]. Reached along elevated walkways with glass railings and red walls, past a red-and-white painted roof [mine; your link: impieux 5:49:47]. **From the temple** (impieux 6:46:21, vault opened in the temple): north across the street past a glass building with red walls, over the round paved plaza with the "城市轉乘站 City Transfer Station" sign (marker 43 m, up), up white stairs with glass / steel railings, to the box on an open white-walled rooftop next to a red roof with a giant red-and-white FINALS logo floor print; facing S from it you look down over a glass canopy at the temple, a huge THE FINALS facade and a "方外 FANGWAI" sign on the right [mine; your link: impieux 6:46:21]. Claude's spot for it, ~32 m WNW: "location estimate was very good" [you: impieux 6:46:21]. Two Defends in two impieux matches (Final, R1). [data] |

## Spawns added in review (2026-12-19, r4 Attacks)

| Spawn | Grid x, y | What the drop-in shows |
|---|---|---|
| sp24 | 3221, 1872 | Construction's south-east street by the tram line: a tram stop with red ad panels, the temple wall to the east, a Gateway ~2 m away that drops you on the temple roofs (monkey statues). [mine; your links: carnifex 6:50:19, 6:51:14, 6:52:06 → sp24] Not sp1 (27 m+ away, the same tram-stop look). |
| sp25 | 3859, 3917 | Transfer Station: a plaza with glass-railed stairs, a walkway bridge, a red building, a banyan tree and a bus shelter with posters. [mine; your links: impieux 7:12:10, 7:13:29 → sp25] |
| sp26 | 2953, 3185 | A plaza with a red-ringed FINALS jump pad under a curved walkway; the jump takes you over a crosswalk. [mine; your links: impieux 7:16:03, 7:17:10 → sp26] |
| sp6 | 4447, 2788 | A street beside the temple's outer wall (temple on the right, a red wall on the left, the sea and palms ahead), then over the wall into a courtyard. [mine; your link: impieux 7:08:21 → sp6, not sp3] |

## Mistakes made here

### r4 Attacks (Claude's reasoning 2026-12-18; reviewed 2026-12-19)

Stations 12 of 19 real Attacks (13 with the runner-up), spawns 1 of 10 (2 with the runner-up).
- **The scale** (above): 10.9 u/m turned three right answers into FAILs.
- **impieux 7:12:10 / 7:13:29 (S16, picked S13 guess)**: Garden courtyard look was right; the
  station rested on a spawn fitted from an assumed C = S21 at the wrong scale. The user: 7:12:46 at
  (2180, 4456) facing 139°, 7:13:47 at (2745, 4053) facing 241°. [you]
- **commit 3:02:12 (S8, picked S22 likely)**: "S22's look" (trees, red FINALS wall on the right)
  won over a distance that, at 13.8, only S8 passes. The user: 3:02:59 at (2116, 3884) facing 309°.
  [you]
- **carnifex 3:50:27 (S26, flagged "not an attack")**: our own B was being stolen and we went back
  to the temple for it; the user counts that as an Attack, at S26 (3:50:34 at (4226, 2387) facing
  207°). The next 13 s interval (3:50:59) wasn't one. [you]
- **carnifex 6:50:19 / 6:51:14 (S2, picked S29 "sure")**: the predictor followed the steal
  Defend's link (S29); the user linked both Attacks to S2 (6:50:35 at (4084, 1800) facing 108°).
  See To check.

### Mato (guess by look)

- **S6 guessed for 7 Defends that were elsewhere** (S17, S14, S25, S26, S21 ×3): S6 has the
  most linked frames, so the look-alike score favoured it. Don't pick S6 without seeing the
  Construction zone, and check the concrete roof (S14) vs open (S6). [data; you: Mato 1:29:59]
- **S10 guessed for S22 and S24**; **S16 / S18 for S8**: the right zone (Garden) sometimes, but
  inside vs outside a building decides it. [you: Mato 1:35:38]
- **S21 guessed for S23**: rooftop laundry = Residential, not Transfer Station. [you: Mato 1:32:45]
- Right: S17 (Mato 1:21:47) and S21 (Mato 2:49:46) by look.

### impieux and carnifexGG (Claude's reasoning, 2026-12-05; reviewed 2026-12-07)

43 Defends predicted on this map (with Perzzon's 2): 14 right. By confidence: sure 2 / 4,
likely 6 / 14, zone only 5 / 15, guess 1 / 10. **The zone was right in 38 of 43**; the station
inside it is what went wrong. [data]

Patterns:
- **Stations that weren't on the map**: 10 of the 29 misses were at stations the user had to add
  (S27 ×2, S28 ×4, S29, S30 ×2, S31). The Temple had 3 mapped stations and has 6. When nothing
  in the frames matches a station's entry, say "possibly unmapped" instead of forcing one.
  [data]
- **Anchoring on the station that has an entry**: S25 picked 4× (0 right), S16 5× (0), S26 5×
  (1), S9 6× (1). A zone-wide look (concrete roofs, "east Garden", "west of the temple", "north
  temple") was matched to the one station whose entry mentions it. [data]
- **Box carried far**: the direction we came from was read as "the nearest station on this side"
  (Transfer → east Garden = S16), but the box went all the way to S8 in the west Garden (3×).
  [you: carnifex 2:10:43, 3:40:10, 3:51:55]
- **Building features read as one building's**: the glass skylight roof was taken as the
  south-east block (S24) but S21's and S31's buildings have one too; the red room with a
  "THE FINALS" floor print was taken as S21 but was also S1 (Residential). [you: carnifex
  2:20:59, 6:27:06, 6:28:14; impieux 5:49:49]
- **Distance geometry from an assumed spawn** (spawn not linked, 13.8 units/m assumed) picked S25
  over S19 / S4 and S26 over S28. [impieux 6:51:12, 7:01:57, 7:10:00]

Each miss (guessed → was: what tells them apart):
- impieux 5:41:58: **S25 → S3**: S3 is the south-east tenement, ~270 units south of S25; standing
  on its roof at (2282, 2328) the marker is right below. [you]
- impieux 5:47:02 and 5:48:59 (same cashout): **S16 → S30**: S30 is in the west Garden
  (1768, 4024); the banyan stairs / bonsai courtyard route goes there, not east. [you]
- impieux 5:49:47: **S20 → S31**: S31 is on the Transfer Station's south edge facing the temple
  (4074, 3062), not the south-east block. Facing the temple across a street = S31's roof. [you]
- impieux 5:54:01, 7:04:03, 7:10:00: **S26 → S28**: "approached from the west" is S28, the first
  temple building east of Construction; S26 is ~410 units north-east of it, at the south end of the central axis.
  [you]
- impieux 6:51:12: **S25 → S19**; impieux 7:01:57: **S25 → S4**: distance from an unlinked spawn.
  [you]
- carnifex 1:55:59, 3:32:22: **S9 → S27**: the zipline from the Transfer side lands in the
  temple's north-east by the map edge (S27); S9 is on the central axis. [you]
- carnifex 1:58:23: **S3 → S1**: the box had been knocked into the street; the walkway's
  direction placed it. [you]
- carnifex 2:10:43, 3:39:52, 3:51:58, 6:41:09: **S16 / S21 → S8**: carried west to S8; at 6:41:09
  the grey brick lanes and pond were the Garden, not a Garden-looking part of the Transfer
  Station. [you]
- carnifex 2:12:10: **S9 → S24**: the "03樓" office building with the temple below it is the
  Transfer Station's south-east block, not a temple building. [you]
- carnifex 2:14:03: **S9 → S26**: the first hall reached from the north isn't the station; the
  marker was in the building at the end of the courtyard stairs past the urn. [you]
- carnifex 2:21:03, 6:27:05: **S20 / S24 → S21**: the glass skylight roof is S21's building. [you]
- carnifex 2:23:00: **S25 → S1**; 6:28:17 and 6:29:13: **S21 → S1**: red / black planks between
  roofs and the walkway zipline = S1. [you]
- carnifex 3:42:48: **S4 → S19**: the plant terrace at (2041, 2740). [you]
- carnifex 3:49:17, 6:54:58: **S14 / S6 → S12**: S12 is at the bottom of Construction, not in
  the roofed room (S14) or the open space (S6). [you]
- carnifex 6:35:45: **S9 → S28**: we were at the temple's south-west (3791, 1542), not north. [you]
- carnifex 6:47:07: **S19 → S13**: the "FIGHT. FALL. RISE." room looks Residential but is S13 at
  the Garden's south edge. [you]
- carnifex 6:51:33: **S26 → S29**: facing south with the sea ahead from (4089, 1717). [you]

### impieux R1 6:46:21 (Claude's reasoning 2026-12-06; reviewed 2026-12-08)

- **none → S31**: not a misreading. The prediction was made on 2026-12-06 22:33; S31's icon was
  added on 2026-12-07 14:15 from another Defend (impieux 5:49:47). The why already said
  "probably the same rooftop station as 5:49:47" (the white-walled roof, skylight, temple across
  the street): once 5:49:47 was linked to S31 this one should have been re-pointed to it before
  the review. Runner-up S11 (wrong). The ✕ (3770, 3220) was **343 units, ~32 m** WNW of S31: it
  was put on the FINALS-logo roof as printed on the Ape Squad map, not from the marker; the user
  still called it "very good". [you: impieux 6:46:21; data]

### commit R1 4:48 – Final 5:09 (Claude's reasoning 2026-12-10; reviewed 2026-12-15)

5 Defends, 3 right: zone only 1 / 1 (S24, 4:48:22), likely 2 / 2 (S11 5:07:26, 5:09:01), guess
0 / 2. Both misses were `none` at existing Construction icons, from assumed anchors, and one
wrong spot shared by both. [data]

- commit 4:55:19: **none (in the octagonal tower) → S12, ✕ (3070, 2440) 730 units (~61 m) N of
  S12**; runner-up S13 (Garden), wrong. The look was read right (Construction: concrete, red and
  white, scaffolds) and fits S12's [you] entry ("under the construction zone", the dim red-floored
  low space), but the geometry overrode it: A 82 m at ~220° from a vault put at the map's vault
  icon by S31 (3659, 2992), never confirmed. To fit S12, that vault would be ~55 m SW, around
  (3415, 2424). The runner-up was taken from another zone (Garden) instead of the look's own
  zone's icons (S12, S14, S6). "underneath construction zone" [you].
- commit 5:02:34: **none (the same tower spot) → S14, ✕ (3055, 2453) 845 units (~70 m) N of
  S14**; runner-up S14 right. The spot was "placed independently" from two assumed anchors (a
  street at (3300, 1900), a death spot at (3351, 2321)) and agreed with 4:55:19's, which was itself
  wrong: the user was at (3439, 1445) at 5:02:45, 37–75 m S of those anchors, facing the red-lit
  building with the tree [you: commit 5:02:45; photo]. The red scaffold building was matched to
  4:55:19's unlinked station ("the same structure"), carrying its error. **Two Construction
  `none`s 60–70 m off: the red scaffolds are Construction's south block, not the tower.**
- Right: 4:48:22 S24 ✕ 3 m (but the `at` was worked back from the icon, so the ✕ says nothing
  about the placing); 5:07:26, 5:09:01 S11 ✕ 5 m: the wood-panel / red-carpet room matched the
  user-linked S11 frame and the jump-pad reading fit within 7 %. [data]

## To check

- carnifex 6:50:19 / 6:51:14: both Attacks linked to S2, but the 6:51:33 Defend that starts at
  our steal (the Attack's end) is linked to S29 (6:51:27 at (4089, 1717) facing south). The steal
  rule says they're the same box: which is it? Asked in the Questions tab. [mine]

- *Partly answered 2026-12-15*: the south-east block's big glass-grid roof has **S11** under it
  (B 12 m straight below through the glass, commit 5:07:22–25, linked S11); impieux 5:39:00 (S24)
  stood on a skylight roof there too. Are S17 / S20 / S24 under the same roof? [mine; your link]
- commit 5:02:45: from the user's spot (3439, 1445) facing 300°, A reads **25 m**, but S14 is 532
  units away (44 m at 10.9 u/m; 25 m fits ~21 u/m). At 10.9 the box would be ~(3170, 1540), 23 m E
  of S14, at Construction's east edge by the street. The user: a ~20 m difference isn't a
  problem; don't chase it. [you: 2026-12-15 answer]
- Temple: a bell tower and a raised stair with stone balustrades to a red pavilion (the R2
  vault) near S27 [carnifex 1:56:35–40; your link → S27]; the red-walled hall with green carpet
  is S9's [carnifex 3:26:11; your link]. Other halls with green floors exist (S26 at 6:31:08),
  so green floor alone isn't S9. [mine]
- Transfer Station: a plaza with a round fountain under big LED screens and red walkways
  [carnifex 3:39:47; the Defend was at S8, so no station confirmed there]. [mine]
- A glass skybridge going ESE out of the Garden toward the south-east block. [carnifex 2:11:12]
  [mine]
- "FIGHT. FALL. RISE." red-text wall: S13 at 6:47:07 [your link]; also seen at carnifex 3:28:54,
  3:37:01 (not linked to it): one room, or the same wall in several? [mine]
- *Answered 2026-12-08*: the red FINALS-logo roof the user saw is ~30 m **east** of S31's
  roof, not right beside it [you]. (Claude had put it ~32 m WNW, from the Ape Squad map image.)
- The round paved plaza with the "城市轉乘站 City Transfer Station" sign, ~43 m from S31 (the
  marker read there); its coordinates aren't known. [impieux 6:46:11] [mine]
- Night rounds (carnifex R1 and the Final at night, R2 by day): neon makes the Garden and the
  Residential Area look alike; the compass and the green-glazed wall caps still tell them apart.
  [mine]
- Removed (contradicted by the review): "an office block at the temple's north-east edge, maybe
  an unmapped station" (it's S24's building, carnifex 2:12:08); "the SE block's skylight roof with
  a station under it" at carnifex 6:27:25–30 (it was S21, 6:27:06); "a red room with a giant THE
  FINALS floor print and a red-painted rooftop, probably S21's building" at carnifex 6:28:17 (it
  was S1, 6:28:14); "grey brick lanes and a pond near the Transfer Station look like the Garden
  too" at carnifex 6:40:54–6:41:19 (it was the Garden, S8, 6:41:13).
