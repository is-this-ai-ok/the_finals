# Nozomi-Citadel

`stations.jpg`: the map north-up with stations, spawns and zones, redrawn 2026-12-10 after
the S6 + S10 merge: S1–S16 in the new numbering (S6's label is hidden under sp10's). Variants seen: Standard
Issue only. VOD short name here: lycommit = `2026-12-01_yt_bZsmUqUAiNw`.

**Icons merged (2026-12-09), twice.** The user counts icons ~10 m apart as one station:
1. Old S7 + S12 and S9 + S13 ("s7 and s12 should be merged into 1"; "s9 and s13 should be merged
   into one. both are very close to one another") [you: lycommit 9:32:35, 9:50:24]. They were 101
   and 144 units (7 and 10 m) apart; the kept icons sit at the midpoints, **S7 (703, 1271)** (from
   (702, 1220) and (703, 1321)) and **S9 (711, 2783)** (from (680, 2849) and (742, 2717)).
2. Old S6 + S10: "s6 and s10 can be merged to be one. place the location of the icon in the
   middle of two icons" [you: lycommit 2:26:06]. They were 160 units (11 m) apart, (3312, 1779)
   and (3329, 1619); the kept icon is **S6 (3321, 1699)** (id `mwo4fuvzzwcz5`).

Numbers now: S1–S9 as before; old S11 → **S10**, S12 → **S11**, S13 → **S12**, S14 → **S13**; the
user added **S14–S16** in the lycommit round-2 review. The prediction files and notes of
2026-12-08 / 12-09 (`n2_bZsmUqUAiNw_*`) use the old numbers. Below, every number is the new one;
a deleted icon is named by its coordinates.

The map is 3504 × 5466 grid units. A **white / grey corporate north** (Research Facility,
Connection Center, Administration, Operations Center: VAIIYA logos, numbered floors, glass and
concrete) and a **pink / blue neon south** (Bathhouse, Mall, Cybercafe, Arcade, Cafe, Supermart,
Laundromat, Apartments: Japanese signs, orange-leaved trees) are split by an east–west **border
street** at about y 2450–2500. [data: zone polygons; mine: the looks]

## Scale: ~14 grid units per HUD metre

Measured on stations the user confirmed: S9 → the old S10 icon (3329, 1619) 2865 units = 196–198 m
(Perzzon 4:17:03), S2 → S13 1652 units = 116 m (Perzzon 4:35:08), the Cybercafe vault
(3090, 2044) → S1 1038 units = 74 m (Appoh 3:35:42): **14.0–14.5 units/m**. The 12 units/m used
before (from q16, unconfirmed) was wrong and caused four of the misses below. Short distances
(under ~30 m) from the user's positions give 11–19: their positions are rough and height counts
in the HUD distance, so don't measure the scale on those. [data; you: the stations]

2026-12-08: `station.py scale` gave answers 14.2 (n = 5). The lycommit predictor worked with the
older "answers" 18.1 (n = 4) beside map.md's 14; at 18.1 two of its long cross-checks landed off
the map (86 m from the CRT room toward S1, 217 m from S2 toward the Cybercafe), at 14 they landed
on linked stations. **Use 14.** From the user's 9:46:02 spot S2 is 211 units at a 12 m reading
(17.6): short and from above, so it says nothing about the scale. [data: lycommit 9:20:52,
9:45:32; you: lycommit 9:46:02]

2026-12-09 (round 2): the user's 2:13:57 spot is 452 units from S6 at a 32 m reading (14.1), the
2:10:44 spot 406 units from S7 at 26 m (15.6); from beside S15's box (2:12:12) the S7 marker read
184 m, and S15 → S7 is 2738 units (14.9). **Still ~14.** `station.py scale` now prints answers
**10.7** (n = 9 of 22): dragged down by short readings (13–32 m, from roofs or spectating).
Don't use it here. [data; you: lycommit 2:10:44, 2:13:57]

## Zones and how to recognise them

| Zone | Where (grid, from the zone map) | What it looks like |
|---|---|---|
| **Research Facility** | north-west (x ~730–1960, y ~3150–4450) | White VAIIYA corporate buildings between tall dark towers: numbered floors and sectors ("SECTOR 03", "LEVEL 02", giant wall numbers), labs, white rooftops with AC units. **Three stations: S2 (north), S10 (south-west), S15 (south-east); S14 is just off its west edge**: see their entries. [you: Appoh 3:46:52, Perzzon 4:27:33, 4:34:56, lycommit 1:59:03, 2:12:07; photos] The rooftops around them: white roofs with big round AC fans and roof hatches, tall dark towers with white grille facades, THE FINALS "ELIMINATION STREAK" billboards, a "SUITER" ad (man in a red hat) on a white tower, a giant pink hologram face on a tower to the S / SW [data: lycommit 9:28:58 (S2), 9:35:26 (S10), both linked; photos `bZsmUqUAiNw_093513`, `_094602`]. **White container-like boxes stand on the roofs: S14's marker is next to "two conjoined containers", S15's "under the roof of a container like structure"** [you: lycommit 1:59:03, 2:12:07; photos `bZsmUqUAiNw_015903`, `_021207`]. Narrow canyons run between its blocks too (9:35:48), so a canyon isn't a Connection Center tell on its own [data: lycommit 9:35:26]. |
| **Connection Center** | west, north of the border street (x ~520–1340, y ~2540–2920) | White buildings with narrow canyons between them, a VAIIYA logo on the walls. [you: Perzzon 4:30:52; photo] Reached on foot straight north from the Bathhouse's blue-lit pool room: within ~10 s you're in a white VAIIYA hall (big black VAIIYA chevron, THE FINALS banner, "LEVEL 03" / "LEVEL 04"), with a glass-fronted room over a curving street with crosswalks [data: lycommit 9:48:24–9:48:41, 9:50:20 (S9, linked); photo `bZsmUqUAiNw_094839`]. The user's spot on the ledge there: (562, 2608) facing NE, S9's marker 21 m ahead through the glass [you: lycommit 9:48:39; photo]. |
| **Administration** | centre, north of the border street (main block x ~1550–2400, y ~2500–2920; its polygon also runs along the border street) | White office floors with big windows looking north over white rooftops; a "LEVEL 04" stairwell and "ALWAYS PROTECTING" wall text near S13 [mine, Perzzon 4:38:27]. [you: Perzzon 4:38:21; photo] |
| **Operations Center** | north-east (x ~2800–3410, y ~2690–3200) | White blocks with broken walls; a tall black vertical "THE FINALS" banner on its west side [mine; photo `2940202040_043151`]. Seen from the north edge of the Cybercafe facing north. [you: Perzzon 4:31:51] Inside, by S1: a dark server room with a red laser-grid floor, red-cabled server racks and a red "01" sign [data: lycommit 9:20:52, 9:23:01 (S1, linked); mine: the look]. By S12: a white VAIIYA hall just inside the broken south face, a big black "SECTOR 03" / "03" pillar sign, "FREEDOM FROM ACCIDENT" wall text, black-and-white hazard stripes [data: lycommit 2:22:17 (S12, linked); mine: the look]. Its south side, facing S: broken blue-white voxel blocks with a purple jump pad, the sea / map edge on the left, the Cybercafe's roofs ahead [data: lycommit 9:38:20, 9:39:20, 2:22:39 (on the way to S6 and S12, linked)]. |
| **Cybercafe** | east, south of the border street (x ~2780–3420, y ~1550–2150) | Pink / purple neon buildings with Japanese lettering, orange-leaved trees; reached by a jump pad from the west [you: Mato 2:36:12; photo]. **Its north-east part is a long blue room with walls of glowing CRT monitors and a tall pillar of TV screens** (around the vault at (3090, 2044) [mine]); S6 is south-east of it [you: Appoh 3:38:30, Perzzon 4:17:43; photos]. Blue-lit upper floors with ceiling light panels run east to S6: a top-floor corridor at (2870, 1674) facing E with S6 32 m ahead, a balcony room with stacked CRT monitors at (3121, 1647) facing E with S6 19 m ahead [you: lycommit 2:13:57, 2:26:06; photos]. S11 is in its west part, up the jump pad. Teal-lit rooms with shop shelves, plants and seating near its north-west corner (spawn sp15) [mine, Perzzon 4:19:15: taken for the Mall, which was wrong]. |
| **Bathhouse** | west, south of the border street (x ~570–1360, y ~2000–2430) | A pool-like structure; blue night lighting inside; blue-tiled rooms with stairs. [you: Mato 2:41:17; photo] |
| **Arcade** | south-west (x ~600–1140, y ~1140–1740) | Neon rooftops with roof rooms, blue / pink grid-lit walls [you: Perzzon 4:13:53, 4:24:54; photos]; a purple-lit game-centre room with arcade cabinets inside its east part, (1107, 1308) facing W [you: lycommit 2:10:44; photo]. The "回路の迷路" / "遊戯場" / "ゲームセンター" signs are on its rooftops [photo `2940202040_042454`], **but they're seen from other zones' roofs too**: on the way from the Cybercafe to the Apartments (Perzzon 4:19:15), and the round "回路の迷路" + "発見", "意識の接続に失敗" and "シー・エヌ・エス" signs from the Apartments roof at (1591, 1340) as well as from the Arcade's (lycommit 2:16:56 vs 2:10:44, 35 m apart) [you: the two spots; data: both linked, S16 and S7]. **Lavender roofs with AC fans and these signs aren't the Arcade alone.** |
| **Mall** | centre, south of the border street (x ~1510–2300, y ~2050–2400) | — |
| **Apartments** | south-centre (x ~1300–2140, y ~1030–1530) | **Lavender / purple rooftops with AC units, planter boxes and the same neon signs as the Arcade in view**: S16 is "on top of apartments roof" [you: lycommit 2:16:56; photo `bZsmUqUAiNw_021656`]. Stations: S16 (west), S3 (east, 39 m apart), S5 13 m south-east of S16. |
| Cafe, Supermart, Laundromat | small zones between the Arcade and the Apartments (see the zone map) | — |

## Landmarks (coordinates)

Positions and facings are the user's, at the clue moment of a Defend.

| Landmark | x, y | Source |
|---|---|---|
| Jump pad up into the Cybercafe (facing it) | 2400, 2104 | [you: Mato 2:36:12] |
| Inside the Cybercafe's CRT-monitor room, north-east corner of the zone; facing south, S6's marker ahead (29 m; measured to the old icon (3329, 1619)) | 3102, 2128 | [you: Appoh 3:38:30; photo] |
| Balcony with plants in the same room, facing south-east: S6's marker right behind the TV pillar (then the old S10 icon) | 2988, 2092 | [you: Perzzon 4:17:43; photo] |
| Cybercafe top floor, a blue corridor with ceiling light panels and a CRT monitor on the right, facing east: S6 32 m ahead (452 units) | 2870, 1674 | [you: lycommit 2:13:57; photo `bZsmUqUAiNw_021357`] |
| Blue-lit Cybercafe room with a balcony rail, facing east: S6's marker 19 m ahead by a stack of glowing CRT monitors (207 units) | 3121, 1647 | [you: lycommit 2:26:06; photo `bZsmUqUAiNw_022606`] |
| North-west edge of the Cybercafe, facing south: S3 (Apartments) 81 m to the SSW, down a stairway | 2758, 2119 | [you: Perzzon 4:19:45; photo] |
| North edge of the Cybercafe, facing north: S12 on the west side of the Operations Center | 2925, 2398 | [you: Perzzon 4:31:51; photo] |
| North-west of the Research Facility, facing south-east: S10's marker below a big VAIIYA billboard | 844, 4307 | [you: Appoh 3:46:52; photo] |
| White rooftops south of S2, facing north: S2 inside the building ahead | 1418, 3817 / 1423, 3861 | [you: Perzzon 4:27:33, 4:34:56; photos] |
| White rooftops (spectating Jeff), facing south: S14's marker 32 m, low on the screen to the right, next to two conjoined containers (S14 is 344 units WSW) | 997, 3631 | [you: lycommit 1:59:03; photo `bZsmUqUAiNw_015903`] |
| Blue-lit white roof, facing north: S15's marker under the roof of a white container-like structure ahead (167 units N) | 1838, 3599 | [you: lycommit 2:12:07; photo `bZsmUqUAiNw_021207`] |
| Above the white canyon east of S9, facing west: S9's marker below (32 m, free camera; the icon then at (680, 2849) was 233 units away, the merged one 240) | 881, 2953 | [you: Perzzon 4:30:52; photo] |
| Ledge outside the white VAIIYA hall, above a curving street with crosswalks, facing north-east: S9's marker 21 m ahead through the glass (230 units at bearing ~40 to the merged S9) | 562, 2608 | [you: lycommit 9:48:39; photo `bZsmUqUAiNw_094839`] |
| White office floor north of S13, facing north: S13 close by, behind | 2018, 2872 | [you: Perzzon 4:38:21; photo] |
| Arcade rooftop (blue grid walls), facing south: S7 10 m ahead (measured to the icon then at (703, 1321); the merged S7 is 231 units) | 712, 1502 | [you: Perzzon 4:13:53; photo] |
| Pink rooftop with the "回路の迷路" sign, facing south: S7 (icon then at (703, 1321)) in a roof room 23 m to the WSW | 964, 1494 | [you: Perzzon 4:24:54; photo] |
| Lavender Arcade rooftop with roof huts and AC units, facing north-west: the "回路の迷路" sign on the building ahead, S7's marker 20 m away **below the floor** (the icon then at (702, 1220); the merged one 194 units) | 887, 1210 | [you: lycommit 9:33:33; photo] |
| Inside an Arcade building, a purple-lit room with pink arcade cabinets, facing west: S7's marker 26 m ahead (406 units) | 1107, 1308 | [you: lycommit 2:10:44; photo `bZsmUqUAiNw_021044`] |
| Apartments roof (lavender, planter boxes, the "意識の接続に失敗" sign ahead), facing east: S16's marker 16 m behind-right (S16 is 186 units SW, bearing ~217) | 1591, 1340 | [you: lycommit 2:16:56; photo `bZsmUqUAiNw_021656`] |
| White rooftop south of S10, facing north: **C is inside the big billboard ahead** (its south face is a grey photo panel, not the VAIIYA logo); a "SUITER" ad (man in a red hat) on the white tower to the right. S10 is ~360 units (~25 m) north | 1038, 3557 | [you: lycommit 9:35:13; photo] |
| White rooftop with a big round AC fan and a hole in the roof, dark towers behind, facing north: S2 12 m ahead and below | 1489, 4010 | [you: lycommit 9:46:02; photo] |

## Cashout Stations

`Defends` = linked Defends in all VODs [data, 2026-12-09]. Neighbours closer than ~500 units are
easy to confuse: they're grouped.

| Station | x, y | Zone | Defends | What's known |
|---|---|---|---|---|
| S1 | 3330, 3054 | Operations Center | 4 | 74 m (bearing ~13) from the Cybercafe's TV-pillar vault room, carried north through white VAIIYA corridors with mesh ceilings [mine, Appoh 3:35:42: predicted, right]. The guess by look was right here (Mato 2:34:48). **The box is in a dark server room with a red laser-grid floor, red-cabled server racks and a red "01" sign**; from the CRT-monitor room (~3040, 2110) its marker read 86 m at bearing ~20 [data: lycommit 9:20:52, 9:23:01, linked; mine: the look and the spot]. From the same room S12's marker read 85 m at ~338: the same distance, ~40° apart, so the bearing (and the white hall vs the dark server room) tells them apart [data: lycommit 2:22:12 (S12, linked)]. |
| **S2 / S10 / S15** | 1438, 4215 / 1058, 3914 / 1828, 3766 | Research Facility | 6 / 3 / 1 | **S2** (north): a **"LABORATORY 102 / PREPARATION" sign** at or ~23 m from it (Appoh 3:44:08, Perzzon 4:35:08: both S2); office floors with "SECTOR 03", a big floor number "3", "WORKPLACE 103", a glass "01" lab room, VAIIYA desks [mine, Perzzon 4:27:44, 4:35:08]. Reached from the white rooftops south of it, facing north, at about (1420, 3840): the station is inside the building ahead [you: Perzzon 4:27:33, 4:34:56; photos]; from the roof with the big round AC fan at (1489, 4010) facing north it's 12 m ahead and below, in a smashed white upper floor [you: lycommit 9:46:02; photo]. The "LABORATORY 102" sign was ~15–20 m down the corridor from the box again [data: lycommit 9:45:32, linked]; the approach came up a stairwell with a giant "3" from a street to the south [mine, 9:44:38]; up a wide "SECTOR 03" stairwell onto a white roof with a recessed hole and a row of AC fans, the D marker 19–25 m behind (NE) facing SW [data: lycommit 2:03:39, linked; mine: the look]. **But the lab sign may not be S2's alone**: at 2:12:12 the predictor read "LABORATORY 102" on the wall 6 m from a box that was S15, 42 m SE [mine; data: lycommit 2:12:14 linked S15]. **S10** (south-west): **below a big VAIIYA billboard**, seen from (844, 4307) facing south-east [you: Appoh 3:46:52; photo]; **from the south, at (1038, 3557) facing north, the marker is inside that billboard** [you: lycommit 9:35:13; photo]. **The billboard's faces differ**: the VAIIYA logo from the north-west, a grey photo panel from the south. A big billboard over white roofs with the marker on or under it fits S10 [mine, from the two photos], **but at 1:59:35 a grey photo billboard was read "right above" a box 7 m away that was S14, 38 m WSW** [mine; data: lycommit 1:58:49 linked S14]: check the marker's distance and direction to S10 before taking the billboard as its tell. The box sits on a high white roof by it, ~10 m from the roofs to its south [mine, lycommit 9:35:33–42]; a "LEVEL 02" floor, an atrium with giant wall numbers "1" / "2" and balconies [mine, Appoh 3:46:19]. Appoh 3:48:15 (stolen back, completed at start + 130) is the same cashout, so S10 too [you, 2026-12-07]. From S10 a second station 154 m at bearing ~122 fits S12 (2117 units, bearing 119) [mine]. **S15** (south-east, added by the user 2026-12-09): from a blue-lit white roof at (1838, 3599) facing north, **the marker is under the roof of a white container-like structure** ~12 m ahead [you: lycommit 2:12:07; photo]. The enemy carried the box across the white rooftops before plugging it in [mine, 2:11:48]; from beside it (2:12:12) the S7 marker read 184 m (S15 → S7 193 m at 14.2; S2 → S7 214 m) [data]. Distances: S2 ↔ S10 34 m, S2 ↔ S15 42 m, S10 ↔ S15 55 m. Bearings to far stations can't separate S2 and S10; the signs, the approach and a close marker from a placed spot do. |
| **S14** (added by the user) | 664, 3546 | none (just off the Research Facility's west edge) | 1 | **On the white rooftops at the Research Facility's west edge, next to two conjoined containers**: from (997, 3631) facing south (spectating Jeff), its marker read 32 m, low on the screen to the right [you: lycommit 1:59:03; photo `bZsmUqUAiNw_015903`]. A teammate (Jeff) plugged it in while lycommit Gatewayed to the Operations Center's south side; he died and redeployed onto these roofs (big round AC fans, dark grille towers, a FIRST ELIMINATION banner, a grey photo billboard) [mine, 1:58:49–1:59:47]. 38 m WSW of S10, 54 m north of S9, 72 m SW of S2. |
| S3 | 2031, 1171 | Apartments (east) | 1 | 81 m SSW of the Cybercafe's north-west corner (2758, 2119); the route there passes the "回路の迷路" / "ゲームセンター" / "遊戯場" signs over neon rooftops by zipline [you: Perzzon 4:19:45; photo; mine: the route]. S16 is 39 m west. |
| S4 | 634, 2143 | Bathhouse | 1 | By the pool-like structure. [you: Mato 2:41:17; photo] |
| S5 | 1554, 1018 | (south, no zone) | 0 | No Defends. **13 m south-east of S16**, which the user added rather than link S5 (see "To check"). |
| **S6** (icons (3312, 1779) + (3329, 1619), merged) | 3321, 1699 | Cybercafe (east) | 7 | **South-east of the CRT-monitor room with the pillar of TV screens**: from (3102, 2128) facing south it's 29 m ahead [you: Appoh 3:38:30; photo]; from (2988, 2092) facing south-east its marker is right behind the pillar [you: Perzzon 4:17:43; photo]; from about (2960, 2110) facing SE with the pillar ~15 m ahead, the marker read 25 m about 11° left of the pillar line [data: lycommit 9:25:17]. (Those readings were to the two old icons, (3329, 1619) and (3312, 1779).) From the west along the blue top floor: (2870, 1674) facing E, 32 m ahead [you: lycommit 2:13:57; photo]; from (3121, 1647) facing E, 19 m ahead in a blue room with a balcony rail and a stack of glowing CRT monitors by the box [you: lycommit 2:26:06; photo]. The station room is long and blue with stacked glowing CRT monitors, pink buildings out of the east window, a west balcony over a street with orange-leaved trees [mine, Appoh 3:38:36]. Approaches: from the north, the Operations Center's broken blue-white blocks facing S (sea on the left), through a broken wall into a blue-lit office room (ceiling light panels, glass door), box there; or up a teal-lit stairwell with ceiling panels into the same blue offices [data: lycommit 9:38:26, 9:39:58, 2:26:03 (S6, linked); mine: the looks]. **The user: "s6 and s10 can be merged to be one"** [you: lycommit 2:26:06]; merged 2026-12-09, so the side of the TV pillar no longer matters. |
| **S7** (icons (702, 1220) + (703, 1321), merged) | 703, 1271 | Arcade | 4 | **In a roof room on the Arcade's neon rooftops**: 10 m ahead facing south from (712, 1502) [you: Perzzon 4:13:53; photo]; 23 m to the WSW from the pink "回路の迷路" rooftop at (964, 1494) [you: Perzzon 4:24:54; photo]. Approach from the north: blue-tiled Bathhouse rooms with stairs, then out onto the neon rooftops heading south [mine, Perzzon 4:14:01, 4:24:57]. Those two were measured to the icon then at (703, 1321). From the lavender rooftop at (887, 1210) facing NW its marker is 20 m away, below the floor (measured to the icon then at (702, 1220)) [you: lycommit 9:33:33; photo]. From the east, inside a purple-lit game-centre room with pink arcade cabinets at (1107, 1308) facing W, 26 m ahead [you: lycommit 2:10:44; photo]. **The user: "s7 and s12 should be merged into 1"** [you: lycommit 9:32:35]; merged 2026-12-09. The "回路の迷路" sign is seen from both (887, 1210) and (964, 1494), and the neighbouring signs from the Apartments too: they don't place you on any roof [you: the positions]. |
| S8 | 932, 1665 | Arcade (north-east, by the Cafe) | 0 | Guessed three times and runner-up twice (lycommit 2:10:49, 2:16:58), never the answer (see Mistakes). |
| **S9** (icons (680, 2849) + (742, 2717), merged) | 711, 2783 | Connection Center | 4 | In the narrow white canyon between tall white buildings (VAIIYA logo), on a lower level, seen from (881, 2953) facing west [you: Perzzon 4:30:52; photo]; started on a white rooftop next to a blue pixel-cube wall and a small hut with a tiled roof [mine, Perzzon 4:30:38]. ~100 m west of a white "LEVEL 03" tower in Administration, 196–198 m from the old S10 icon (3329, 1619) [mine, Perzzon 4:17:03: predicted as the icon then at (742, 2717), right]. Carried in from the Bathhouse's pool room straight north (58 m at ~333 from it); the box is in a glass-fronted room of a white VAIIYA hall (black chevron logo, "LEVEL 03" / "LEVEL 04"), above a curving street with crosswalks; from the user's ledge at (562, 2608) facing NE the marker shows 21 m ahead through the glass [data: lycommit 9:48:36, 9:50:24 (S9, linked); you: lycommit 9:48:39; photo `bZsmUqUAiNw_094839`]. **The user: "s9 and s13 should be merged into one. both are very close to one another"** [you: lycommit 9:50:24]; merged 2026-12-09. S14 is 54 m north. |
| S11 (first S14, then S12) | 2829, 1658 | Cybercafe (west) | 1 | Up the jump pad from about (2400, 2104), into the Cybercafe building. [you: Mato 2:36:12; photo] |
| **S12** (first S15, then S13; added by the user) | 2903, 2875 | Operations Center (west side) | 2 | **On the west side of the Operations Center**, seen from the Cybercafe's north edge (2925, 2398) facing north [you: Perzzon 4:31:51; photo]: a white building with broken walls and a tall black "THE FINALS" banner [mine; photo]. Possibly the dark room with a giant "02" wall number and "Defending your digital frontier" floor text seen when the team stole it [mine, Perzzon ~4:31:44]. Reached north from the Cybercafe's CRT room through the broken blue-white voxel blocks: a white VAIIYA hall with a big black "SECTOR 03" / "03" pillar sign, "FREEDOM FROM ACCIDENT" wall text, hazard stripes, windows on the city, the box inside; from the CRT room facing N its marker read 85 m at ~338 [data: lycommit 2:22:17 (S12, linked); mine: the look]. |
| **S13** (first S16, then S14; added by the user) | 2033, 2674 | Administration | 1 | In the white Administration offices just north of the border street (above the Mall): from (2018, 2872) facing north it's close by, behind [you: Perzzon 4:38:21; photo]. The approach: a blue-lit atrium with shopfronts and an escalator, a broken wall into a white building, a stairwell to "LEVEL 04", a window looking north over white rooftops, "ALWAYS PROTECTING" wall text [mine, Perzzon 4:38:27]. 116 m from S2. [data] |
| **S16** (added by the user) | 1478, 1192 | Apartments (west) | 1 | **"Station on top of apartments roof"**: from (1591, 1340) facing east, on a lavender roof with planter boxes, its marker read 16 m behind-right (13 m SW) [you: lycommit 2:16:56; photo `bZsmUqUAiNw_021656`]. The roof has the Arcade's look: AC fans, the round "回路の迷路" + "発見", "意識の接続に失敗" and "シー・エヌ・エス" signs in view [mine, 2:16:56–2:17:06]. 55 m east of S7, 51 m SE of S8, 39 m west of S3, 13 m from S5. |

## Attack round b1 (2026-12-22: commit R1 1:57:51 (2:01–2:07) and R1 9:20:04 (9:22–9:29); MatoTM 2:34–2:41)

- **Stations 15 of 15, spawns 2 of 2.** 9 from the chain (all Sure, all right), 6 from frames:
  commit 2:01:04 S1 (✕ ~1 m), 2:06:28 and 2:07:43 S4 (✕ ~6 m, "likely-low" from the look + one
  marker from an assumed spawn), MatoTM 2:37:01 and 2:38:05 S2 (✕ ~10–18 m). [you; data]
- **sp5 (1635, 1440)**: a team respawn on a pink neon street with a stair on the left and an
  orange-leaved tree ahead, facing N; then a corner with big '意識の…' / '発見' signs; B (S4) 81 m
  to the WNW. [you: commit 2:07:43; predicted right, ✕ ~1 m]
- **sp16 (2316, 3605)**: a coin-in on a street between white blocks, a blue grid-lit wall on the
  left; B (S1) 88 m. [you: commit 9:22:37, photo `photos/spawns/mxzknqcxegt76.jpg`; predicted
  right, ✕ ~2 m]
- **2:07:43 (12 s, ending 5 s before the match's Finish)**: "this is not an attack. not much time
  is left to do anything" [you]: the station (S4) was right, but no attempt that short and that
  late is an attack.

## Mistakes made here

Appoh and Perzzon, by reasoning (2026-12-05 predictions, answered 2026-12-07): 4 right of 15
(likely 1 of 5, zone only 3 of 8, sure 0 of 1); Perzzon alone 1 of 10. [data]

**Patterns** (most of the misses come from these):
- **Wrong scale**: 12 units/m instead of ~14 turned the HUD distances into the wrong station
  four times (S8 for S7 ×2, S11 for S6, S10 for S2 in the Final). Use ~14 units/m here.
- **One wrong answer reused**: a later Defend was matched to an earlier prediction ("same signs
  as 15241", "B looks like S2, so C = S10") and inherited its error (S8 for S7 at 4:24:57, S10
  for S2 at 4:27:44). Only reuse a station the user confirmed.
- **Texts that aren't unique**: VAIIYA wall slogans ("Defending your digital frontier"), giant
  wall numbers, "SECTOR" / "LEVEL" signs are in every white VAIIYA building (Research Facility,
  Connection Center, Operations Center); the "回路の迷路" signs are over much of the neon south.
  Specific signs ("LABORATORY 102") and the user's approach positions are what identify a
  station; even those failed once in round 2 (below).
- **Same cashout assumed when the times didn't fit**: Perzzon 4:31:51 was taken as 4:30:38's
  cashout because both read "$18000", but its Complete came 140 s after 4:30:38's start, not
  130: another cashout (S12, ~2200 units from S9).
- **Stations without an icon**: S12 and S13 (first numbered S15 / S16) were added by the user;
  4:38:27's runner-up ("an unmarked station in Administration above the Mall") was the answer.
  Again in lycommit round 2: all three misses were at icons the user added (S14, S15, S16).
- **The zone carried over a death** (lycommit 9:35:26): after a redeploy or while spectating a
  teammate, where the last Defend was says nothing about where we land. Read the zone from the
  frames after the landing.
- **A station's tell seen and not matched**: S10's billboard was in view with the box by it, but
  from its other side it shows a different picture, so the why said "no tell". Match a station's
  landmark by its kind and place (a big billboard over white roofs), not by its face.
- **Twin icons** (the icons at (702, 1220) / (703, 1321), (680, 2849) / (742, 2717), and S6 at
  (3312, 1779) / (3329, 1619)): 3 of lycommit round 1's 4 misses and 2 of round 2's (scored
  before the second merge); the user counted each pair as one station, and they're merged now.
  Two icons closer than ~12 m are one station: don't split a pick or a runner-up between them.
- **A station's tell found at another station** (lycommit round 2, all three misses): the
  billboard (S10's) by S14's box, the "LABORATORY 102" sign (S2's) 6 m from S15's box, the
  Arcade's lavender roofs and signs on the Apartments roof by S16. Each was taken as "the
  station's own tell", so each pick was "likely" or "zone only" with the ✕ put on the icon, and
  none had "none" as the runner-up. On this map every tell so far has a copy: a tell makes the
  zone, the marker's distance and direction from a placed spot make the station.

Each miss:
- **S11 for S6** (Appoh 3:38:36; S6 was then the icon at (3329, 1619)): the CRT-monitor room with
  the TV pillar was taken for S11's building (Cybercafe west); it's the north-east part, and S6
  is south-east of it. [you: Appoh 3:38:30]
- **S2 for S10** (Appoh 3:46:19): the giant "1" / "2" wall numbers were taken for S2; S10 is the
  one below the VAIIYA billboard. [you: Appoh 3:46:52]
- **S8 for S7** (Perzzon 4:14:01, 4:24:57; S7 was then the icon at (703, 1321)): the right zone
  (Arcade rooftops), wrong station: at ~14 units/m the 92 m from the vault fits S7; S7 is in a
  roof room south / west of the pink "回路の迷路" rooftop. [you: Perzzon 4:13:53, 4:24:54]
- **S11 for S6** (Perzzon 4:18:13; then the icon at (3329, 1619)): same as Appoh 3:38:36; the
  123 m from the white tower fits S6 at ~14 units/m. [you: Perzzon 4:17:43]
- **S8 for S3** (Perzzon 4:19:15): the respawn's teal shop interior was taken for the Mall, so
  the bearing (221°, 90 m) was drawn from the wrong place; from the Cybercafe's north-west
  corner it lands on S3 in the Apartments. [you: Perzzon 4:19:45]
- **S2 for S10** (Appoh 3:48:15): first linked to S2; the user then confirmed it's the 3:46:19
  cashout, so S10. The same-cashout timing (start + 130 s exactly) was the right clue. [you,
  2026-12-07]
- **S10 for S2** (Perzzon 4:27:44, 4:35:08): S2 is the "LABORATORY 102" one, reached from the
  rooftops to its south facing north. [you: Perzzon 4:27:33, 4:34:56]
- **S2 for S9** (Perzzon 4:30:38): VAIIYA slogans and wall numbers taken for the Research
  Facility; S9 is in the Connection Center's white canyon. [you: Perzzon 4:30:52]
- **S2 for S12** (Perzzon 4:31:51): see "Same cashout assumed" above. [you: Perzzon 4:31:51]
- **S9 for S13** (Perzzon 4:38:27; predicted as the icon then at (742, 2717)): Administration's
  white offices, not the Connection Center; S13 had no icon then. [you: Perzzon 4:38:21]
- Earlier (Mato, guess by look): S1 guessed for S11 and S6 for S4: S1 had most of the few linked
  frames. [data]
- Right: S1 (Appoh 3:35:42, likely), S2 (Appoh 3:44:08, zone only), S9 (Perzzon 4:17:03, zone
  only, then the icon at (742, 2717)); S1 by look (Mato 2:34:48).

lycommit round 1 (9:20–9:50; predicted 2026-12-08, answered 2026-12-09): 7 right of 11 as first
scored (likely 4 of 4, zone only 2 of 4, guess 1 of 3); 3 of the 4 misses were the twin of the
pick. After the first merge it rescored **10 of 11** (likely 4/4, zone only 4/4, guess 2/3): only
9:35:26 missed. The second merge changes nothing there. [data]

- **S9 for S10** (lycommit 9:35:26, guess, picked as the icon then at (742, 2717); ✕ ~85 m off;
  player placed ~63 m from the user's spot): the creator was dead and spectating Grimkhan, then
  redeployed from the sky; the zone was taken from the route of the previous Defend ("crossed the
  border street northward from the Arcade", so the Connection Center), not from the frames. The
  frames showed S10's own tell, a big billboard over white roofs with the box "on a high white
  roof by the big billboard", plus the Research Facility roofs (AC fans, dark grille towers,
  ELIMINATION STREAK, SUITER), and the why still says "no zone-specific tell": the billboard
  showed a grey photo, not the VAIIYA logo the entry mentions. The marker reading (24 m N, above)
  fits S10 from the user's spot (25 m). The runner-up was the pick's twin (now the same
  station), though the why named the Research Facility as possible.
  What tells them apart: the billboard with the marker on or under it fits S10 (but see S14);
  the Connection Center is reached from the Bathhouse on foot, not by a redeploy. [you: lycommit
  9:35:13; photo]
- **S7** (lycommit 9:32:35, guess; scored a miss as the icon at (703, 1321) for the one at
  (702, 1220), ✕ 6 m; right after the merge). The player was placed on Perzzon's "回路の迷路" roof
  (1000, 1520) by the sign; the user's spot was (887, 1210), 23 m south. The sign is seen from
  both. [you: lycommit 9:33:33; photo]
- **S9** (lycommit 9:48:36, 9:50:24, zone only; scored a miss as (680, 2849) for (742, 2717),
  ✕ 10 m; right after the merge, ✕ ~1 m from the merged icon). The zone (Connection Center, from
  the Bathhouse on foot) was right; the user's spot 3 s after the start, (562, 2608) facing NE
  with the marker 21 m ahead, is 230 units (~16 m) from S9 at bearing ~40, which fits the NE
  facing. [you: lycommit 9:48:39, 9:50:24]
- Right: S1 ×2 (9:20:52, 9:23:01, likely; ✕ 12 m), S6 (9:25:17, likely; ✕ 4 m), S2 (9:28:58,
  guess: the anchor was worked back from the pick, the look was right), S6 ×2 (9:38:26, 9:39:58,
  zone only; ✕ 14 m, the "maybe a new station" flag was wrong), S2 (9:45:32, likely: the
  LABORATORY 102 sign again).

lycommit round 2 (1:58–2:28, three matches from 7071, 7796, 8483 s; predicted 2026-12-09,
answered 2026-12-09): **3 of 8 as first scored, 5 of 8 after the second merge** (2:13:49 and
2:26:03 were picked S6 and linked to the old S10 icon, the runner-up). Likely 1 of 3, zone only
3 of 4, guess 1 of 1; zone right 7 of 8 (S14 is off every polygon, on the Research Facility's
edge). All three misses were at icons the user added in this review; no runner-up was right.
Distances below at 14.2 units/m. [data]

- **S10 for S14** (lycommit 1:58:49, zone only, runner-up S2; ✕ 38 m off, on the S10 icon).
  Jeff plugged the box in while lycommit Gatewayed away, died, spectated Jeff and redeployed. The
  zone (Research Facility roofs, read from the frames after the landing) was right. The player
  was placed at (1150, 3890) from "a grey photo billboard right above, the box 7 m below",
  matched to S10's billboard with "copy not proven" in its own anchor note; the user's spot
  (spectating Jeff, 1:59:03) was (997, 3631) facing S with the marker 32 m low on the right, next
  to two conjoined containers, and S14 is 24 m WSW of it. What tells them apart: S14's
  containers, and S14 sits WSW of the spot with the marker low and to the right facing S, where
  S10 would be 20 m behind (NNE). [you: lycommit 1:59:03; photo]
- **S2 for S15** (lycommit 2:12:14, likely, runner-up S10; ✕ 38 m off, on the S2 icon; player
  placed 46 m from the user's 2:12:07 spot). The pick rested on a "LABORATORY 102" sign read 6 m
  from the box at 2:12:12 and a stairwell with a giant "3". The cross-check failed and was
  explained away: the S7 marker read 184 m, which needs 16.5 units/m from S2 but fits S15 at
  14.9. The user: from (1838, 3599) facing N, the marker under the roof of a container-like
  structure, S15 12 m ahead. What tells them apart: S15 is the container on the blue-lit roof
  42 m SE of S2; S2 is reached from the roofs at (1420, 3840) facing N into a building. [you:
  lycommit 2:12:07; photo]
- **S7 for S16** (lycommit 2:16:58, likely, runner-up S8; ✕ 56 m off, on the S7 icon; player
  placed at (585, 1400), 71 m from the user's spot). The zone was read as the Arcade from
  lavender roofs, AC fans and the round "回路の迷路" + "発見", "意識の接続に失敗" and
  "シー・エヌ・エス" signs, the same view as 2:10:49 (S7, right), although the zone table already
  warned the signs are seen on the way to the Apartments; the player was placed W of the pink
  lettering, itself placed by crossing two bearings [mine]. The marker readings were right for
  S16 from the user's spot: ~217° and 11–16 m behind-right. What tells them apart: S16 is on an
  Apartments roof with planter boxes; from a roof with those signs, place yourself by the marker,
  not the signs. [you: lycommit 2:16:56; photo]
- Right: S2 (2:03:39, likely; ✕ 6 m; the player's spot within 2 m of the user's 9:46:02 S2
  roof), S7 (2:10:49, guess; ✕ 2 m, though the player was placed 34 m from the user's spot 4 s
  earlier: the ✕ came from the user's S7 look, not the geometry), S6 (2:13:49, zone only; ✕ 11 m
  from the merged icon), S12 (2:22:17, zone only; ✕ 9 m: the 338° bearing from the CRT room
  separated it from S1), S6 (2:26:03, zone only; ✕ 4 m).

## To check [mine]

- Is the Perzzon 4:30:38 cashout (user: S9) the one we started, or did it start ~10 s later
  (16248, when our team was wiped)? Its marker read "A $18000" in the user's 4:30:52 photo, but
  "B $18000" in Claude's frames at 16238. [data; photo `2940202040_043052`]
- Is the billboard over S10 the same one seen from (844, 4307) (VAIIYA logo) and from
  (1038, 3557) (grey photo panel)? The two photos fit one billboard seen from opposite sides. And
  is there a second grey photo billboard by S14 (read "right above" S14's box at 1:59:35)?
- Is there a "LABORATORY 102" sign by S15 (read 6 m from its box at 2:12:12), or was that frame
  misread or from earlier? If there is, the sign is a Research Facility tell, not S2's.
- S5 (1554, 1018) has no Defends and is 13 m from the new S16: is it a separate station (ground
  level, S16 on the roof), or should it go (or be merged)?
- Where are the round "回路の迷路" / "意識の接続に失敗" / "シー・エヌ・エス" signs? Seen from the Arcade
  (around (1107, 1308)) and from the Apartments roof (1591, 1340); the pink lettering was put at
  ~(735, 1362) by crossing two bearings, which may be a different sign.
- The CRT pillar, placed by crossing its bearings from the user's Appoh 3:38:30 and Perzzon
  4:17:43 spots, lands ~(3054, 2024), only 7–8 m from both: one of the spots or bearings is rough.
- The round-2 predictor saw Arcade rooftops at t = 33917 (9:25:17, linked S6 here). A frame-time
  mix-up, or another timeline? [mine]
