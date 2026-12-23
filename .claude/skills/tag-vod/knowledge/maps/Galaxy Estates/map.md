# Galaxy Estates

`stations.jpg`: the map north-up with stations `S1`–`S22`, spawns and zones (redrawn 2026-12-08;
**S23 added in the 2026-12-10 round's review, not on it yet**).
Variants seen: Standard Issue only (Appoh, impieux, carnifexGG, commit).

Scale: a HUD distance of 1 m is about **8.8 map units** (`station.py scale`, 2026-12-08: middle
half 7.6–10.3, 12 of 23 answers). Earlier this file said ~10 and the predictions used 10.5,
which makes every distance over 50 m come out 10–20 % too long. The user's positions are
approximate, and readings under ~20 m (marker right behind or below) give anything from 5 to
18 units/m, so don't use them for scale. [data; mine, from Appoh 6:05:46, 6:28:04, impieux
3:38:20, carnifex 1:29:49, 6:04:00 (Gateway 160 m)]
**Long readings fit ~9.8 u/m** (2026-12-21, r5's confirmed spawn → station pairs, first frames
on the ground): sp24 → S1 761 u / 78 m = 9.8 (impieux 3:33:36), sp27 → S6 811 u / 76 m = 10.7
(Appoh 6:13:32), sp18 → S18 631 u / 70 m = 9.0 (Appoh 6:18:22 coin-in). Use ~9.8 for readings
over ~50 m, 8.8 for short ones. [data; you: the links]

## Zones and how to recognise them

| Zone | Where (rough extent [mine], from `stations.jpg`) | What it looks like |
|---|---|---|
| **Eden Dome** | centre (circle about (3000, 1880), radius ~550), ring road around it | A big round white/orange-striped roof with a central mast; a saucer-shaped top seen from outside. Seen from Cosmo Physique's roof facing S, it's right ahead at the top middle of the screen. [you: carnifex 6:02:22; photo] **It has three stations** (S20 N/NW under the roof, S21 S rim, S22 SE rim; added 2026-12-08), so being in the dome is never "no icon" any more. [you: impieux 3:39:45, 3:48:49; carnifex 1:34:21, 5:50:41, 6:12:06 ("location estimate was very accurate")] Inside [mine, frames of those Defends]: a palm-garden rotunda with curved white balconies, orange planters and a mushroom-shaped white column; an orange-floored corridor ring right under the roof with a red maze-pattern floor, "COMETA 02 / 03" signs and hatches up onto the roof (the marker is *below* you on the roof); on the S / SE rim, long curved white corridors with light-panel ceilings and long windows looking down E / SE on Orbit Homes. **The palm rotunda is not unique to the dome**: Astral Port's round core has one too (see Astral Port, S2). |
| **Astral Port** | west (x ~1600–2350, y ~950–2750) | White buildings round a round core with a **tall tower with a saucer-like top and white ball radomes**; a **white "ball dome" on the roof** of the north part (by S9). [you: impieux 3:36:59, carnifex 5:58:10, 6:04:00; photos] The tower is visible from the south end facing N [you: carnifex 6:04:00; photo] and from Eden Dome's west rim facing W [photo Appoh 6:24:07]. **Two white dome structures, one in the north part and one in the south**: at (1813, 1345) facing E with the dome on the left and a building edge on the right, you're at the south one (S16). [you: carnifex 1:25:16; photo] The **round core's centre is a tall cylindrical "portal elevator" column (the gravity beam)** with a glowing teal doorway, palm trees and planters round it (an indoor garden like Eden Dome's); seen from (1618, 1862) facing E. [you: Appoh 6:20:40; photo] Not a signature: COMETA lettering, orange decks, satellite dishes, A1/A3 signs, speed tubes and big "THE FINALS" wall logos are in Cosmo Physique and Nova Villas too (see Mistakes); a white dome or a palm atrium on its own isn't Eden Dome. |
| **Cosmo Physique** | north (x ~2450–3950, y ~2550–3250), between the dome and the north tennis courts | **Orange roof decks with oval holes and horizontal (glass) panels**, white AC-fan blocks [you: carnifex 6:02:22; photo]; **tennis courts close by to the N** in the background [you: carnifex 5:52:21; photo]; Eden Dome to the S. From its west part facing W, the cashout in its SW end is on the left. [you: Appoh 6:05:46; photo] White roofs with AC-fan blocks and satellite dishes are all over its east half, not just one wing: by S18 (an "antenna" on top of the room, [you: Appoh 6:16:27; photo]) and by S14 (the AC roof at (3616, 3051), [you: impieux 3:24:59; photo]). Teal-walled rooms with wood-slat ceilings and oval lights are in its centre (S7) as well as the east (S18) [data: Appoh 4:36:23 was S7], and its south-centre (S23, a teal room with a wood floor and black slat ceiling under the AC-fan roof at (3211, 2853)) [you: commit 1:39:29; the room: mine]: a teal / slat room isn't a station tell here. |
| **Orbit Homes** | east (x ~3650–4320, y ~1000–2650) | Suburban houses: grey pitched roofs, white siding / brick, lawns, fences, trampolines, striped umbrellas; the orange "THE FINALS" lettering on the east road. [photos Appoh 6:01:39, 6:08:21, impieux 3:29:08] **Its north end is the houses next to the white tunnel** (the white walkway running NE from the dome between Cosmo Physique and Orbit Homes). [you: carnifex 1:47:44; photo] |
| **Nova Villas** | south (x ~2250–3700, y ~450–1100) | Modern wood-and-stone villas, glass walls, pools, red/white striped umbrellas, solar-panel roofs; the arena stands right behind to the S; a "Welcome to Galaxy Estates" sign. [photos impieux 3:21:40, carnifex 1:29:49] Two main buildings: the west one (S3 / S11) and the east one with the pool (S10). [data] |

## Landmarks (coordinates)

| Landmark | x, y | Source |
|---|---|---|
| Grey house roof south of S13, facing N: the station is in the next building N | 3926, 1898 | [you: Appoh 6:01:39; photo] |
| Cosmo Physique roof (west part), facing W: SW-end cashout (S15) on the left | 3082, 3007 | [you: Appoh 6:05:46; photo] |
| House roof right at S4, facing N; the orange "THE FINALS" road lettering to the E | 4240, 1450 | [you: Appoh 6:08:21; photo] |
| Eden Dome west rim, facing W: Astral Port's south-east cashout (S19) at the left corner | 2817, 1797 | [you: Appoh 6:24:07; photo] |
| Lawn west of S17, facing E: S17 is in the first building; the white tunnel on the left (N) | 3814, 2428 | [you: Appoh 6:28:04; photo] |
| Striped umbrella on a roof between the two Nova Villas buildings, facing ESE: S10 inside the building ahead | 2881, 815 | [you: impieux 3:21:40; photo] |
| House roof SW of S17, facing NE: the station inside the house ahead (trampoline, striped umbrella in the yard) | 3889, 2338 | [you: impieux 3:29:08; photo] |
| North of Astral Port, facing SW: the ball dome and the tower; S9 below | 1920, 2505 | [you: impieux 3:36:59; photo] |
| Between Astral Port and Cosmo Physique, facing NE: Eden Dome on the right, Cosmo Physique on the left | 2333, 2366 | [you: impieux 3:38:20; photo] |
| Cosmo Physique roof (centre), facing NE: white AC roof with an oval hole, S18 ahead | 3477, 2877 | [you: impieux 3:52:08; photo] |
| Nova Villas west building roof (solar panels), facing SW: **S11 on the left, S3 on the right** | 2596, 810 | [you: carnifex 1:29:49; photo] |
| By the white tunnel, facing SE toward north Orbit Homes (S13) | 3576, 2613 | [you: carnifex 1:47:44; photo] |
| Cosmo Physique, facing N: S14 on the right, tennis courts in the background | 3202, 3028 | [you: carnifex 5:52:21; photo] |
| North of Astral Port, facing S: the ball dome on the roof, S9 ahead | 1860, 2507 | [you: carnifex 5:58:10; photo] |
| Cosmo Physique roof (SW end), facing S: Eden Dome top middle, horizontal panels, oval hole | 2817, 2851 | [you: carnifex 6:02:22; photo] |
| Cosmo Physique south-centre, on a white AC-fan block roof (orange deck with a curved white rail on the left, the arena stands ahead), facing SE (127°): A 12 m ahead, below (S23 6 m SSE on the grid) | 3211, 2853 | [you: commit 1:39:29; photo] |
| Astral Port south end, facing N: the tower top middle | 1966, 1251 | [you: carnifex 6:04:00; photo] |
| Orbit Homes north end, on a house roof facing S: S13's marker right behind (N) | 3866, 2169 | [you: Appoh 4:39:20; photo] |
| Cosmo Physique east roof, facing NW: a satellite dish ("antenna") on top of the room is the tell; S18 just W, a vault on the same roof | 3882, 2985 | [you: Appoh 6:16:27; photo] |
| Astral Port, W of the round core, facing E at the "portal elevator" column; S2's box (dropped from its spot) on the right | 1618, 1862 | [you: Appoh 6:20:40; photo] |
| Cosmo Physique NE, white AC-fan roof facing SE (stands ahead): S14 behind | 3616, 3051 | [you: impieux 3:24:59; photo] |
| Cosmo Physique NE, by the tennis court (court and fence below on the left): the player | 3585, 3273 (facing E) | [you: impieux 3:25:39 ("player location x 3585, y 3273 facing east", completed 2026-12-08); photo] |
| Eden Dome SE rim corridor, long window looking SE down on Orbit Homes: S22 behind | 3388, 1499 | [you: impieux 3:39:45; photo] |
| Eden Dome SE rim corridor, facing SE: the roundabout with an orange jump pad below the window, S22 behind on the left | 3400, 1480 | [you: impieux 3:48:49; photo] |
| Astral Port south dome, facing E: the dome on the left, a building edge on the right; S16 below | 1813, 1345 | [you: carnifex 1:25:16; photo] |
| SE roundabout with an orange jump pad, below the dome's SE rim windows | ~3515, 1386 | [mine, q65; seen in photo impieux 3:48:49] |
| White tunnel (walkway from the dome's NE edge to the NE corner) | ~3450, 2250 → ~4300, 3150 | [mine, from `stations.jpg`] |
| North tennis courts (north edge); more courts NW of Astral Port | y ~3150–3400, x ~2500–3800; ~(1900–2400, 2900–3340) | [mine, from `stations.jpg`] |
| Orange "THE FINALS" lettering arc on the east road | x ~4170–4440, y ~1050–2700 | [mine, from `stations.jpg`] |
| Astral Port's round core with the tower | ~1830, 1850 | [mine, from `stations.jpg`] |

## Cashout Stations

`Defends` = linked Defends in all VODs [data]. Neighbours closer than ~200 units are grouped.

| Station | x, y | Zone | Defends | What's known |
|---|---|---|---|---|
| **S9** | 1791, 2274 | Astral Port (north) | 4 | **Under the white ball dome** on the north part's roof; seen from (1920, 2505) facing SW and (1860, 2507) facing S. [you: impieux 3:36:59, carnifex 5:58:10; photos] Inside: a ruined white building with orange-floored rooms, "C3" signs; an orange deck with white running-track lines / "COMETA" floor lettering close by (Claude took that deck for the east side and S2: wrong). [mine, frames of impieux 3:36:54, carnifex 5:56:41] |
| **S6 / S2** | 1726, 1862 / 2015, 1949 | Astral Port (round core, W / E) | 2 / 1 | **Treat them as one station: "any station right next to the gravity beam in Astral Port's centre"**; the user's links round the beam (the "portal elevator" column) are loose, N / E / S / W of it, and S2 and S6 could be one station. The answer that matters is "by the gravity beam, Astral Port" [you, 2026-12-08]. S6: big white curved roofs round a circular opening with an orange ring, orange-floored room. [mine, impieux 5:17:04 (chain)] S2 is a real station [you, 2026-12-07]; Claude picked it 4 times, all wrong (S9 ×3, S19). [data] **First Defend at S2: Appoh 6:20:59**, and its box had been knocked out of its spot: from (1618, 1862) facing E at the core's "portal elevator" column, the marker on the right; "the cashout was dropped from its original position". [you: Appoh 6:20:40; photo] The way in: the core's indoor garden (tall teal-lit column, palm trees, curved white balconies, a yellow/green maze-pattern wall, a teal corridor with glass doors, a mushroom-shaped lamp), marker below at -40 s then 3 m at +0. Claude took that garden for Eden Dome's (none, ✕ 106 m off). [mine, Appoh 6:20:19–6:21:04] |
| **S8 / S16 / S19** | 1753, 1433 / 1807, 1266 / 2058, 1316 | Astral Port (south) | 3 / 2 / 1 | Three stations within ~300 units. S8: white room with orange/red wall stripes, round white chairs, a big round planter, "THE FINALS" wall lettering, an "A4" sign; a radome and solar panels on the roof above. [mine, impieux 3:45:10, carnifex 1:37:38] **S16** (south end, new): orange/white rooms with potted plants, an "A3" sign, a big orange "THE FINALS" logo, glass doors; a rooftop orange/white sports court with a small goal, the stands to the SE; from (1966, 1251) facing N the tower is top middle. [you: carnifex 6:04:00; photo; room: mine] **Under Astral Port's south white dome**: at (1813, 1345) facing E, the dome on the left, a building edge on the right, marker 17 m. [you: carnifex 1:25:16; photo] That Defend's route: a vault on a rocky grass slope (marker 78 m), a Gateway, a glass corridor into an orange-walled room with a COMETA-framed door, a "STAFF ONLY" sign, plants and a wood ceiling, then up on white curved roofs with orange edges and a cupola, marker 18–28 m below. From there, at night, Eden Dome's tall mast stands out to the E: it's far off, not where you are. [mine, carnifex 1:24:55–1:25:50] **S19** (south-east, new): reached from Eden Dome's west rim heading W/SW (marker at the left corner) [you: Appoh 6:24:07; photo], then the ring road under the "ASTRAL PORT" canopy, an orange lift pole up to an orange deck with "COMETA" floor lettering, a white corridor with big orange "THE FINALS A" lettering, "A1" / "A3" signs. [mine, Appoh 6:24:14] |
| **S7** | 2883, 3104 | Cosmo Physique (west / centre) | 3 | Reached from the dome's N edge across the ring road ("COSMO PHYSIQUE" lettering, jump pad) heading N; teal rooms with COMETA posters, a dark wood-slat room. [mine, carnifex 6:16:17] Appoh 4:36:23 was S7 too (the user picked Claude's runner-up): spawn in an Orbit Homes yard, marker 150 m at ~315°; teal-walled rooms, orange decks, a white AC-fan roof with a sunken teal well (a vault box there), then down through the roof to the box in a room with a **wood-slat ceiling, oval light panels, teal walls and wooden pillars**: the same room as carnifex 6:16:17, so that room is S7's, not an east-wing one. [data; room: mine, Appoh 4:35:58–4:36:30] |
| **S15** | 2744, 2818 | Cosmo Physique (SW end) | 2 | New. On the roof: horizontal panels, an oval hole, Eden Dome to the S [you: carnifex 6:02:22; photo]; from the roof further E facing W it's on the left [you: Appoh 6:05:46; photo]. Approaches seen: speed tube then orange-and-white roofs heading WNW, white "COMETA" roof, a narrow white passage [mine, Appoh 6:05:11]; COMETA walls, a satellite dish, orange decks, a round white planter [mine, carnifex 6:02:27]. |
| **S14** | 3400, 3219 | Cosmo Physique (north-east, by the tennis courts) | 2 | New. From (3202, 3028) facing N it's on the right with the tennis courts behind. [you: carnifex 5:52:21; photo] Room: orange carpet, glass walls, tennis-court fences outside to the N; a glass corridor with teal pillars and a "THE FINALS ARENA BOX" board on the way. [mine, carnifex 5:52:34] From the dome's N edge heading N, S7 is to the NW, S14 to the NE. [mine, coordinates] impieux 3:24:53: at (3616, 3051) on a white AC-fan roof facing SE (stands ahead, a big curved white arch on the left, COMETA lettering on the right) the station was behind; at 3:25:39 the player is at (3585, 3273) by the tennis court, facing E, the marker 19 m below-left [you, 2026-12-08]. [you: impieux 3:24:59, 3:25:39; photos] On the way: a multi-tier rotunda with curved white balconies and teal walls, then the AC-fan roof. [mine, impieux 3:24:58–3:25:08] **The AC-fan roof isn't S18's alone**: tell S14 from S18 by the tennis courts right below / N (S14) vs the dish-topped room by the NE stands (S18). |
| **S18** | 3712, 2983 | Cosmo Physique (east wing) | 2 | New. A white roof full of AC fans with an oval hole, seen from (3477, 2877) facing NE. [you: impieux 3:52:08; photo] On the way: a rounded-square glass-bottomed opening in an orange roof, a white curved rail over orange decks with a tennis court below, a white COMETA box with a satellite dish. [mine, impieux 3:52:25] Appoh 6:16:30: at (3882, 2985) facing NW, **a satellite dish ("antenna") on top of the room** is the tell; the station is just W, a vault and the marker on the same white roof, the NE stands right behind. [you: Appoh 6:16:27; photo] Rooms on the way in from Orbit Homes heading N: an orange living room with a white round table, then a teal gym room with orange floor mats and an orange-framed glass door; an orange balcony with a small white goal, the out-of-bounds wall right beside it to the E. [mine, Appoh 6:16:00–6:16:50] Claude's q10 / q64 "unmapped Cosmo east-wing station" is this one, but q58's (Appoh 4:36:23) was S7. [data] |
| **S23** | 3235, 2806 | Cosmo Physique (south-centre) | 1 | **New** (commit Final 1:39:20, added in review; Claude's "none" ✕ ~(3200, 2800) was 4 m off). Under the white AC-fan block roof at (3211, 2853): facing SE (127°) the marker is 12 m ahead and below (6 m on the grid; the rest is height). [you: commit 1:39:29; photo] The route in [mine, commit 1:39:06–1:39:30]: a vault box carried E along the north ring road (a jump pad on the way), N through Cosmo Physique's south-face entrance with "PHYSIQUE" lettering overhead, teal rooms with oval lights, the box attached in a teal room with a wood floor, black slat ceiling, a green bin and a "COMETA 04" sign; from the roof, the box below through an oval hole. Neighbours ~50 m off on every side: S15 W, S7 NW, S14 N, S18 E. **Tell from S7**: S7's teal room is reached heading N from the dome's N edge and has wooden pillars and oval light panels [mine]; S23 is ~50 m ESE of it, under the AC-fan roof: decide by the marker's distance from a placed spot, not the room. |
| **S13 / S17 / S1** | 3885, 2264 / 4102, 2468 / 4262, 2279 | Orbit Homes (north end) | 3 / 2 / 1 | Three houses within ~300 units by the white tunnel. **S13**: reached from the S over the roofs (at (3926, 1898) facing N it's the next building N) [you: Appoh 6:01:39; photo], or from the white tunnel / dome east rim heading SE [you: carnifex 1:47:44; photo]. Room: orange walls, wooden ceiling, retro TV, bed, lattice windows. [mine, carnifex 1:47:55] Appoh 4:39:14: at (3866, 2169) on a roof facing S, the marker right behind (N). [you: Appoh 4:39:20; photo] The teammate's spectator view there: an upstairs room (grey carpet, beige/orange walls) by an attic with diamond-pane windows and a sloped wooden ceiling. [mine, Appoh 4:39:17] **S17**: from the lawn W of it at (3814, 2428) facing E, in the first building, the white tunnel on the left [you: Appoh 6:28:04; photo]; from a roof at (3889, 2338) facing NE, inside the house ahead [you: impieux 3:29:08; photo]. Brick house, porthole windows / door, grey carpet, beige/orange walls, wooden stairs to a loft. [mine, Appoh 6:28:06, impieux 3:27:37] **S1**: east of them by sp23, near the orange road lettering; reached heading N from sp24 (4050, 1548). [mine, impieux 3:34:47] |
| **S4 / S12** | 4227, 1475 / 3991, 1240 | Orbit Homes (south) | 2 / 1 | **S4**: at (4240, 1450) on a grey house roof facing N, the station right there, the orange "THE FINALS" road lettering just E. [you: Appoh 6:08:21; photo] Orange living room (white round table, sofa, plants), trampoline backyard, brick wall. [mine, Appoh 6:09:12] S12: the SW-most house, reached over pitched grey roofs, a jump pad by the street. [mine, impieux 5:13:51 (chain)] |
| **S3 / S11** | 2402, 739 / 2416, 575 | Nova Villas (west building) | 0 / 4 | **S11 is the building's south tip, S3 its north part**: from the roof at (2596, 810) facing SW, S11 is on the left, S3 on the right. [you: carnifex 1:29:49; photo] S11: under a solar-panel roof, an orange-walled, wood-furnished room [photo carnifex 1:29:49; mine]; a room with a wood-slat ceiling, glass walls, orange carpet, a red rug, bookshelf and a black/red spiral picture; reached from the road W of Nova Villas, a zipline up the rock shaft under it. [mine, carnifex 6:19:36] S3 hasn't been active in any VOD so far (picked 2 times, wrong). [you, 2026-12-07; data] |
| **S10** | 3232, 666 | Nova Villas (east building, with the pool) | 5 | The most used station here. [data] From the striped-umbrella roof at (2881, 815) facing ESE it's inside the building ahead. [you: impieux 3:21:40; photo] Room: orange carpet, wood-slat / rough stone ceiling, a stone wall, glass walls, red/black circle wall art; a pool deck with loungers and striped umbrellas; solar panels and a stone chimney on the roof. [mine, impieux 3:21:48, carnifex 1:22:25, 1:45:11] **Its room looks like S11's**: tell them by the approach (S10 from the umbrella roof / Eden Dome heading S; S11 from the W road or the S10 side heading W). |
| S5 | 2828, 402 | Nova Villas (south, by the stands) | 0 | Real; not active in any VOD so far. [you, 2026-12-07] |
| **S20** | 2862, 2162 | Eden Dome (N / NW, just under the roof) | 2 | New (2026-12-08). The orange-floored ring corridor under the white roof: red maze-pattern floor, "COMETA 02 / 03" signs, a window onto a white roof with orange stripes, a hatch up onto the roof; from the roof's edges, Astral Port's curved COMETA roof below to the W and the "COSMO PHYSIQUE" front across the ring road to the N; the marker stays 30–40 m *below* you while you're on the roof. Reached by a lift / tube from the palm rotunda. Claude's estimates were "very accurate". [you: carnifex 1:34:21, 5:50:41; frames: mine, carnifex 1:34:18–1:36:25, 5:50:16–5:51:11] The red-maze corridor runs right round the dome (S21's Defend died in it too), so the corridor alone isn't S20: the views from the roof (Cosmo Physique close N, Astral Port W) are. [mine] |
| **S21** | 3201, 1457 | Eden Dome (S rim, upper level) | 2 | New (2026-12-08). Reached from Nova Villas heading NE: a wooden deck with orange/white stripes, a blue jump pad, over the saucer's white/orange rim; the station in a long hall with a white floor, a **dark curved wood-slat ceiling**, light-panel strips, white double doors and long windows. From the roof above, the marker is below. The other cashout read 174 m at ~14° (then S7/S14 side). Claude's estimate (3125, 1425) was 9 m off. [you: carnifex 6:12:06, 6:13:35 ("very accurate"); frames: mine, carnifex 6:11:50–6:12:30] |
| **S22** | 3424, 1692 | Eden Dome (SE rim) | 2 | New (2026-12-08); the q61 "SE-rim station" in To check. White marble halls, teal stairs, then a **curved white corridor with an orange floor, light-panel ceiling and long windows looking E / SE down on Orbit Homes** and the roundabout with an orange jump pad; at (3388, 1499) and (3400, 1480) facing SE the marker is behind (NW), 11 m. [you: impieux 3:39:45, 3:48:49; photos] Claude's ✕ (3450, 1400) / (3425, 1425) were 30–33 m S of the icon: it put the station where you stand looking out, the icon is further in. [data] **S21 vs S22** (37 m apart): S22's windows look down E/SE on Orbit Homes houses and the roundabout; S21 is reached from the S (Nova Villas) by the jump pad, with a dark wood-slat ceiling. [mine] |

## Spawns

26 Spawn icons (`spawn.py evidence "Galaxy Estates"`; 12 linked Spawns, photos in
`photos/spawns/`).
- **sp13 (1692, 1472), Astral Port**: the terminal hall: orange carpet with a curving black line,
  departure boards on the left wall, an orange counter, a white-and-orange wall ahead with a
  round door. Facing E: a vault ~165 m dead ahead, S10 ~171 m ahead-right; the HUD distances read
  ~15–20 % shorter than `station.py scale`'s 8.8 u/m gives (~10.4 fits). [you: carnifex 1:44:03
  (Final start, clue moment +2 s); impieux 5:01:05, 5:11:44; photos `mxp9xtojcp7d5.jpg`,
  `mx9vxzw99oe5o.jpg`; readings mine; predicted right, ✕ 3 m off]

- **sp24 (4050, 1548), north Orbit Homes**: backyards with white picket fences, siding houses, a
  brick wall with an orange COMETA logo, a striped umbrella; facing ~10°: S1 78 m ahead-right
  (~17°). [you: impieux 3:33:34, photo `mxxkdd182k79m.jpg`; readings mine; predicted right, ✕ 1 m]
- **sp27 (1878, 1065), south strip of Astral Port** (new icon, 2026-12-21): outside a two-storey
  glass building under a curved white overhang (a room with round lamps and orange stripes), a
  PRONTOLOCK board, trees and a lit road on the right; facing NE: S6 (the gravity beam) 76 m at
  ~352°. Not sp13 (the indoor terminal hall ~45 m N). [you: Appoh 6:13:30, 6:14:37, photo
  `mxxkh7520ff97.jpg`; predicted "none" right twice, ✕ ~7 m]
- **sp18 (3085, 2915), Cosmo Physique west**: a coin-in spawn: a teal hall with a wood floor, a
  slatted wood ceiling, a glass tank on the left and stairs ahead; D (S18) 70 m. [you: Appoh
  6:18:22, photo `mxxkknp97xngw.jpg`]

- **sp17 (2847, 2238), Eden Dome south-west**: a coin-in: a white hall with orange trim, a red line
  on the floor, a grey server cabinet in the middle, a COMETA sign; facing ~N at the drop-in with
  A (S21) 70 m pinned at the bottom (behind). [you: carnifex 6:13:06, photo `mxxtu2eafxb5x.jpg`]
  Predicted sp16 (2941, 1999), ~26 m away (runner-up sp17 right): one marker can't split them;
  the 67 m at ~148° came 2 s later, after a turn; from sp17 S21's icon is 87 m at 9.8 u/m.
- **sp7 (2181, 2986)**: outdoors beside a green-walled court, a white two-storey building with
  orange trim to the E; B (S7) 69 m at ~81°. [you: carnifex 6:16:49 coin-in, photo
  `mxxtvbs9b2qr7.jpg`; predicted right] Not the 6:17:22 Attack's spawn: "player's team still has
  control of the cashout and the player is coming back" [you].

- **sp28 (2128, 2146), Astral Port east, ~10–20 m NE of S2** (new icon, 2026-12-22): a team
  respawn inside a big hall with a green carpet, an X of escalators, orange walls with grey 'C1'
  lettering, a wood-slat ceiling and an orange oval door on the right; facing ~105°: A (S20) 79 m
  at ~89°, then out onto the ring road at a THE FINALS jump pad. [you: carnifex 5:49:59, photo
  `mxzimczn1ocft.jpg`; predicted "none" right, ✕ ~2 m]
- **sp11 (1899, 2570)**: a white indoor hall with orange floor stripes and a grey shutter, then
  out under a white canopy with bike racks; A (S15) 84 m at ~60–64°. [you: carnifex 6:01:26;
  predicted right, ✕ ~16 m; no photo]

Spawn predictions here: 7 right of 8 (b1: sp28 "none", sp11) (carnifex Final 1:44:01; r5 sp27 ×2 "none", sp24; r5b sp7 right, sp17 runner-up) [data].


## Mistakes made here (Claude's predictions, reviewed 2026-12-07)

Score: 13 right of 30 (sure 4/4, likely 6/17, zone only 3/9). 10 of the 17 misses were at stations
that weren't on the map yet (S13–S19). [data]

- **Cosmo Physique taken for Astral Port** (3 times): S9 guessed for S15 (Appoh 6:05:11, carnifex
  6:02:27), S9 for S18 (impieux 3:52:25). COMETA lettering, orange decks, satellite dishes,
  AC fans and tennis courts were read as Astral Port. Cosmo Physique's tells: orange roofs with
  **oval holes and horizontal panels**, Eden Dome to the S, tennis courts right behind to the N.
  Astral Port's: the **ball dome** and the **saucer-topped tower**. [you: carnifex 6:02:22,
  5:58:10, 6:04:00]
- **Astral Port taken for Nova Villas**: S3 guessed for S16 (carnifex 6:03:52). Speed tube,
  A3 sign, "THE FINALS" logo and a rooftop sports court with a small goal are in Astral Port's
  south end too; facing N the Astral Port tower was right ahead. [you: carnifex 6:04:00]
- **S2 guessed for S9** (impieux 3:36:54, 3:37:58, carnifex 5:56:41): the orange COMETA /
  running-track deck was taken for Astral Port's east side. The ball dome over the station = S9.
  [you: impieux 3:36:59, carnifex 5:58:10]
- **S2 guessed for S19** (Appoh 6:24:14): the bearing (~238° from the dome's west side) was
  right, but our position was put on the ring road at y ~2050–2150 instead of the dome rim at
  (2817, 1797), and S19 didn't exist yet. [you: Appoh 6:24:07]
- **S7 guessed for S14** (carnifex 5:52:34): "S7 is the only Cosmo Physique icon". Facing N from
  (3202, 3028) the marker was on the right (NE) = S14. [you: carnifex 5:52:21]
- **S1 guessed for S17** (Appoh 6:28:06, impieux 3:27:37): "S1 is the only north Orbit Homes
  icon"; Claude's runner-up there was an unmapped house, which was right (S17). The marker
  distance (33–34 m) was turned into 374 units; it was ~290. [you: Appoh 6:28:04, impieux 3:29:08]
- **S12 guessed for S13** (Appoh 6:01:37, carnifex 1:47:55): at 6:01:37 the same marker letter
  (B) and the same kind of living room were taken as "the same station as 6:08:09"; at 1:47:55 C
  was triangulated off the other marker assumed to be S9. North Orbit Homes = next to the white
  tunnel. [you: Appoh 6:01:39, carnifex 1:47:44]
- **S12 guessed for S4** (Appoh 6:08:09, 6:09:12): our start was assumed to be the south edge by
  sp1 and 71 m N of it worked out to S12; we were at (4240, 1450), on S4. [you: Appoh 6:08:21]
- **S11 guessed for S10** (impieux 3:21:48): it rested on Claude's unconfirmed q59 note of the
  S11 room; the umbrella roof at (2881, 815) is between the two buildings and the station was
  ESE of it. [you: impieux 3:21:40]
- **S3 guessed for S11** (carnifex 1:30:00): facing SW from the west building's roof the marker
  was on the left (S11), not the right (S3). [you: carnifex 1:29:49]
- Right: S10 (Appoh 4:39:57, carnifex 1:22:25, 1:45:11), S1 (impieux 3:34:47), S8 (impieux
  3:45:10, carnifex 1:37:38), S11 (carnifex 1:40:07, 6:19:36), S7 (carnifex 6:16:17), and the
  four "same cashout" chains (S7, S8, S12, S6).

## Mistakes made here (2026-12-08 review: 12 "none" predictions from 2026-12-06)

Score: 6 right of 12 (sure 1/1, likely 2/3, zone only 2/3, guess 1/5). All six at the new Eden
Dome icons S20–S22 were right ("none" + the ✕ 9–33 m from the icon the user then added). The
zone was right in 10 of 12. [data]

**Four of the six misses were at icons added after the prediction.** The predictions were made
2026-12-06 ~23:00, when only S1–S12 existed; S13, S14, S16 and S18 were added on 2026-12-07.
For two of them "none" was the right answer then and the ✕ was at the station: S13 19 m from
the ✕, S18 32 m. The stricter "none" rule (general.md, 2026-12-08) couldn't have helped: there
was no icon to pick. What would have: **re-checking old "none" predictions against icons added
since** (any new icon within ~35 m of the ✕ becomes the pick). [data: icon ids are creation
times]

- **none for S13** (Appoh 4:39:14, guess): the spot ~(3800, 2125), from S10 + 147 m at 10–15°,
  was the NW Orbit Homes house that became S13 (19 m off). Stale, not wrong. Runner-up S1. [you:
  Appoh 4:39:20 (3866, 2169) facing S, marker right behind]
- **none for S18** (Appoh 6:16:30, guess): ✕ (3825, 2725), 32 m S of S18. Stale, but placed from
  Vault 4 *assumed* to be the Orbit Homes vault ~(4000, 1840); Vault 4 was on S18's own roof.
  [you: Appoh 6:16:27; photo]
- **none for S14** (impieux 3:24:53, zone only): ✕ (3825, 2900), 60 m from S14; even today the
  nearest icon to it is S18 (16 m), so it would still be wrong. The player at −5 s was placed in
  "Orbit Homes-style yards" at ~(3800, 2250) and 74 m N added at 10.5 u/m; with the marker 74 m
  straight N of S14, the player was really ~(3400, 2570), between the dome and Cosmo Physique,
  ~45 m from Claude's spot. The AC-fan roof plus sunken teal well was taken as "the east wing
  only". S14's tell: the tennis court right below. [you: impieux 3:24:59, 3:25:39; photos]
- **none for S16** (carnifex 1:25:10, "zone sure"): ✕ (2950, 1530) on Eden Dome's S rim, **133 m
  from S16**; the zone was wrong. Astral Port's south white dome (night, Eden Dome's mast far off
  to the E) was read as Eden Dome's rim; the position came from Vault 3 named from its HUD number
  as the icon at (3510, 1010), which general.md already forbids; a Gateway was taken between
  that reading and the station. [you: carnifex 1:25:16 ("the dome on the left is a structure on
  astral port, one on the north and south"); photo]
- **none for S7** (Appoh 4:36:23, guess; runner-up S7 right): ✕ ~(3825, 2775), 113 m from S7.
  The spawn reading (150 m at ~315°) fitted S7; Claude dropped it because the marker went 71 →
  14 m around the vault pickup and assumed the box went in next to the vault roof. A cross-check
  that fits is evidence; a jump in a marker's distance in a few seconds is a reading problem,
  not a position. The deposit room (wood-slat ceiling, oval lights, teal walls) is S7's. [data;
  mine, frames]
- **none for S2** (Appoh 6:20:59, guess; runner-up S2 right): ✕ (2950, 2000) in Eden Dome, 106 m
  from S2. Astral Port's round-core garden (palms, curved white balconies, the teal-lit column)
  was read as the dome's palm rotunda. "B 127 m W" came from a marker pinned at the screen's
  left edge, which gives a side, not a bearing. [you: Appoh 6:20:40; photo]
- Right, with the ✕ distance: S20 15 m (carnifex 1:34:21) and 33 m (5:50:41); S21 9 m (6:12:06,
  6:13:35); S22 33 m (impieux 3:39:22) and 30 m (3:48:44, the ✕ where the player stood looking out
  the window, the marker behind). carnifex 6:13:35 inherited 6:12:06's *unconfirmed* station; it
  held only because 6:12:06 was right.

## Review 2026-12-10 round (commit Final 1:39:20)

- **Right: "none" (runner-up S15, guess) = new S23**, ✕ ~(3200, 2800) 4 m from the icon. The
  player spots were rough (the +10 s roof spot (3360, 2866) was 150 units = 17 m E of the user's
  (3211, 2853), and "A ahead (E)" was SE, 127°), but four frames along the route (95, 46, 29 and
  11 m readings, plus the +90 s 18 m one) put the box in one place, and every icon was 50 m+
  off, far outside the ~11 m allowance. Several independent frames agreeing made up for the
  map-image anchor. [you: commit 1:39:29; data]

## Review 2026-12-21: Attack round r5 (Appoh R2 6:12:16, carnifex 6:10:45, impieux 3:32:09)

- **Stations 9 of 9, the not-attack flag 1 of 1, spawns 3 of 3.** 6 of 9 came from the chain
  (steal / after steal from linked Defends); the other 3 from frames: Appoh's two gravity-beam
  attempts (S6, "zone only" / "likely" on an assumed anchor, S6 vs S2 a coin flip, the user
  linked S6) and impieux's S1. [you; data]
- **The two "none" spawns were a new icon, sp27**, ✕ ~7 m from the fit. The predictor rejected
  sp13 because its photos (indoor terminal hall) didn't match the outdoor drop-in: right. [you]
- **Coin-ins**: Appoh 6:18:22 (sp18, before the S18 Attack), carnifex 6:13:05 (the S21 Attack;
  the creator was spectating from 6:12:34, so the Attack now starts at the coin-in) and 6:16:48
  (during the S7 Defend, the S7 Attack's spawn). [you: Appoh 6:18:22; data: `spawn.py coins`]

## Review 2026-12-22: Attack round b1 (carnifex 5:48:39 R1, 6:00:21 R2, the Final's 6:07:28)

- **Stations 4 of 4, spawns 2 of 2.** 5:49:59 (S20) and 6:01:26 (S15) from the chain (ends in our
  steal); 5:54:55 S19 from frames (the D $12,000 marker from W of Eden Dome; runner-up S16, ✕
  ~16 m) and 6:07:28 S4 (the only + on the board, pink's $18,000; ✕ ~4 m). [you; data]
- **sp28 is new**: every icon failed A's 79 m by 28 m+ at either scale (8.8 / 9.8), so "none"
  at the fit, 2 m from where the user put it. One marker on a linked station plus the route
  frames agreeing was enough. [data]

## To check [mine]

Not confirmed: the user's answers decide what stays.
- **Contradicted, removed from use**: q68's "a rounded-square glass-bottomed opening in an
  orange roof is only on Astral Port's south side (~2050, 1590)": at impieux 3:52:25 it was on
  the way to S18 in Cosmo Physique. q59's S11 room (stone wall, orange carpet, circle / spiral
  picture) fits S10 as well (impieux 3:21:48 was S10).
- **Confirmed, moved into the entries**: q61's station on Eden Dome's SE rim (white marble
  halls, teal stairs, windows E/SE onto Orbit Homes) is S22 (3424, 1692), a bit N of q61's
  ~(3400–3500, 1350–1450). [you: impieux 3:39:45, 3:48:49] q57's dome-top station is S20 and the
  S-side one S21. [you: carnifex 1:34:21, 5:50:41, 6:12:06]
- **Contradicted**: the S18 note "Claude's q58 east-wing station is very likely S18": q58's
  Defend (Appoh 4:36:23) was S7. [you: Appoh 4:36:23]
- *Answered 2026-12-08*: impieux 3:25:39 is the player's spot, (3585, 3273) facing E. [you]
- Vault 4 sat on S18's roof in Appoh R2 (6:16:27); Vault 3 in carnifex R1 (1:24:55) was on a
  rocky grass slope ~78 m from S16, not the icon at (3510, 1010). Vault numbers aren't tied to a
  vault (general.md), so neither is a landmark.
- A second "GALAXY ESTATES" sign on the rocks SW of the Nova Villas west building (~2200, 700),
  besides the "Welcome to Galaxy Estates" one by sp1. [q68]
- S23's route and room (south-face entrance with "PHYSIQUE" lettering, teal oval-light rooms,
  the "COMETA 04" room with a green bin) are from the predictor's frames of commit 1:39:06–1:39:30;
  only the roof spot and the marker are the user's.
- The rooftop sports court with a small goal: seen at S16 (carnifex 6:03:52) and near S11
  (carnifex 1:30:00, a goal by a stone wall with orange chevrons); q06 put one at S3. One court
  or several?
