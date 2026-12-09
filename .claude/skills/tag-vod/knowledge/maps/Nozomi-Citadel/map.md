# Nozomi-Citadel

`stations.jpg`: the map north-up with stations `S1`–`S14`, spawns and zones (redone 2026-12-09,
after the twin merge and renumbering). Variants seen: Standard Issue only. VOD short name here: lycommit
= `2026-12-01_yt_bZsmUqUAiNw`.

**Twin icons merged (2026-12-09)**: the user counted the old S7 + S12 and S9 + S13 as one
station each ("s7 and s12 should be merged into 1"; "s9 and s13 should be merged into one. both
are very close to one another") [you: lycommit 9:32:35, 9:50:24]. They were 101 and 144 units
(7 and 10 m) apart; the kept icons sit at the pair midpoints, **S7 (703, 1271)** and **S9 (711,
2783)**, and the numbers after them shifted (see the note under the station table). Old notes
below use the new numbers; "old S12" etc. means the deleted icon's spot.

The map is 3504 × 5466 grid units. A **white / grey corporate north** (Research Facility,
Connection Center, Administration, Operations Center: VAIIYA logos, numbered floors, glass and
concrete) and a **pink / blue neon south** (Bathhouse, Mall, Cybercafe, Arcade, Cafe, Supermart,
Laundromat, Apartments: Japanese signs, orange-leaved trees) are split by an east–west **border
street** at about y 2450–2500. [data: zone polygons; mine: the looks]

## Scale: ~14 grid units per HUD metre

Measured on stations the user confirmed: S9 → S10 2865 units = 196–198 m (Perzzon 4:17:03;
2812 from the old S13 icon before the merge), S2 → S14 1652 units = 116 m (Perzzon 4:35:08),
the Cybercafe vault (3090, 2044) → S1 1038 units = 74 m (Appoh 3:35:42): **14.0–14.5 units/m**. The 12 units/m used before (from q16,
unconfirmed) was wrong and caused four of the misses below. Short distances (under ~30 m) from
the user's positions give 13–19: their positions are rough and height counts in the HUD
distance, so don't measure the scale on those. [data; you: the stations]

2026-12-08: `station.py scale` now gives answers 14.2 (n = 5). The lycommit predictor worked with
the older "answers" 18.1 (n = 4) beside map.md's 14; at 18.1 two of its long cross-checks landed
off the map (86 m from the CRT room toward S1, 217 m from S2 toward the Cybercafe), at 14 they
landed on linked stations. **Use 14.** From the user's 9:46:02 spot S2 is 211 units at a 12 m
reading (17.6): short and from above, so it says nothing about the scale. [data: lycommit
9:20:52, 9:45:32; you: lycommit 9:46:02]

## Zones and how to recognise them

| Zone | Where (grid, from the zone map) | What it looks like |
|---|---|---|
| **Research Facility** | north-west (x ~730–1960, y ~3150–4450) | White VAIIYA corporate buildings between tall dark towers: numbered floors and sectors ("SECTOR 03", "LEVEL 02", giant wall numbers), labs, white rooftops with AC units. Two stations, S2 (north) and S11 (south-west), ~480 units (~34 m) apart: see their entries. [you: Appoh 3:46:52, Perzzon 4:27:33, 4:34:56; photos] The rooftops around both: white roofs with big round AC fans and roof hatches, tall dark towers with white grille facades, THE FINALS "ELIMINATION STREAK" billboards, a "SUITER" ad (man in a red hat) on a white tower, a giant pink hologram face on a tower to the S / SW [data: lycommit 9:28:58 (S2), 9:35:26 (S11), both linked; photos `bZsmUqUAiNw_093513`, `_094602`]. Narrow canyons run between its blocks too (9:35:48), so a canyon isn't a Connection Center tell on its own [data: lycommit 9:35:26]. |
| **Connection Center** | west, north of the border street (x ~520–1340, y ~2540–2920) | White buildings with narrow canyons between them, a VAIIYA logo on the walls. [you: Perzzon 4:30:52; photo] Reached on foot straight north from the Bathhouse's blue-lit pool room: within ~10 s you're in a white VAIIYA hall (big black VAIIYA chevron, THE FINALS banner, "LEVEL 03" / "LEVEL 04"), with a glass-fronted room over a curving street with crosswalks [data: lycommit 9:48:24–9:48:41, 9:50:20 (S9, linked); photo `bZsmUqUAiNw_094839`]. The user's spot on the ledge there: (562, 2608) facing NE, S9's marker 21 m ahead through the glass [you: lycommit 9:48:39; photo]. |
| **Administration** | centre, north of the border street (main block x ~1550–2400, y ~2500–2920; its polygon also runs along the border street) | White office floors with big windows looking north over white rooftops; a "LEVEL 04" stairwell and "ALWAYS PROTECTING" wall text near S14 [mine, Perzzon 4:38:27]. [you: Perzzon 4:38:21; photo] |
| **Operations Center** | north-east (x ~2800–3410, y ~2690–3200) | White blocks with broken walls; a tall black vertical "THE FINALS" banner on its west side [mine; photo `2940202040_043151`]. Seen from the north edge of the Cybercafe facing north. [you: Perzzon 4:31:51] Inside, by S1: a dark server room with a red laser-grid floor, red-cabled server racks and a red "01" sign [data: lycommit 9:20:52, 9:23:01 (S1, linked); mine: the look]. Its south side, facing S: broken blue-white voxel blocks with a purple jump pad, the sea / map edge on the left, the Cybercafe's roofs ahead [data: lycommit 9:38:20, 9:39:20 (on the way to S6, linked)]. |
| **Cybercafe** | east, south of the border street (x ~2780–3420, y ~1550–2150) | Pink / purple neon buildings with Japanese lettering, orange-leaved trees; reached by a jump pad from the west [you: Mato 2:36:12; photo]. **Its north-east part is a long blue room with walls of glowing CRT monitors and a tall pillar of TV screens** (around the vault at (3090, 2044) [mine]); S10 is south-east of it [you: Appoh 3:38:30, Perzzon 4:17:43; photos], S6 north-east of the pillar line (see S6 / S10). S12 is in its west part, up the jump pad. Teal-lit rooms with shop shelves, plants and seating near its north-west corner (spawn sp15) [mine, Perzzon 4:19:15: taken for the Mall, which was wrong]. |
| **Bathhouse** | west, south of the border street (x ~570–1360, y ~2000–2430) | A pool-like structure; blue night lighting inside; blue-tiled rooms with stairs. [you: Mato 2:41:17; photo] |
| **Arcade** | south-west (x ~600–1140, y ~1140–1740) | Neon rooftops with roof rooms, blue / pink grid-lit walls. [you: Perzzon 4:13:53, 4:24:54; photos] The "回路の迷路" / "遊戯場" / "ゲームセンター" signs are on its rooftops [photo `2940202040_042454`], **but the same signs are passed on the way from the Cybercafe to the Apartments** (Perzzon 4:19:15): they don't identify the Arcade alone. [mine] |
| **Mall** | centre, south of the border street (x ~1510–2300, y ~2050–2400) | — |
| **Apartments** | south-centre (x ~1300–2140, y ~1030–1530) | — |
| Cafe, Supermart, Laundromat | small zones between the Arcade and the Apartments (see the zone map) | — |

## Landmarks (coordinates)

Positions and facings are the user's, at the clue moment of a Defend.

| Landmark | x, y | Source |
|---|---|---|
| Jump pad up into the Cybercafe (facing it) | 2400, 2104 | [you: Mato 2:36:12] |
| Inside the Cybercafe's CRT-monitor room, north-east corner of the zone; facing south, S10's marker ahead (29 m) | 3102, 2128 | [you: Appoh 3:38:30; photo] |
| Balcony with plants in the same room, facing south-east: S10's marker right behind the TV pillar | 2988, 2092 | [you: Perzzon 4:17:43; photo] |
| North-west edge of the Cybercafe, facing south: S3 (Apartments) 81 m to the SSW, down a stairway | 2758, 2119 | [you: Perzzon 4:19:45; photo] |
| North edge of the Cybercafe, facing north: S13 on the west side of the Operations Center | 2925, 2398 | [you: Perzzon 4:31:51; photo] |
| North-west of the Research Facility, facing south-east: S11's marker below a big VAIIYA billboard | 844, 4307 | [you: Appoh 3:46:52; photo] |
| White rooftops south of S2, facing north: S2 inside the building ahead | 1418, 3817 / 1423, 3861 | [you: Perzzon 4:27:33, 4:34:56; photos] |
| Above the white canyon east of S9, facing west: S9's marker below (32 m, free camera; the old S9 icon (680, 2849) was 233 units away, the merged one 240) | 881, 2953 | [you: Perzzon 4:30:52; photo] |
| Ledge outside the white VAIIYA hall, above a curving street with crosswalks, facing north-east: S9's marker 21 m ahead through the glass (230 units at bearing ~40 to the merged S9) | 562, 2608 | [you: lycommit 9:48:39; photo `bZsmUqUAiNw_094839`] |
| White office floor north of S14, facing north: S14 close by, behind | 2018, 2872 | [you: Perzzon 4:38:21; photo] |
| Arcade rooftop (blue grid walls), facing south: S7 10 m ahead (it was the old S12 icon at (703, 1321); the merged S7 is 231 units) | 712, 1502 | [you: Perzzon 4:13:53; photo] |
| Pink rooftop with the "回路の迷路" sign, facing south: S7 (old S12 icon) in a roof room 23 m to the WSW | 964, 1494 | [you: Perzzon 4:24:54; photo] |
| Lavender Arcade rooftop with roof huts and AC units, facing north-west: the "回路の迷路" sign on the building ahead, S7's marker 20 m away **below the floor** (the old S7 icon (702, 1220); the merged one 194 units) | 887, 1210 | [you: lycommit 9:33:33; photo] |
| White rooftop south of S11, facing north: **C is inside the big billboard ahead** (its south face is a grey photo panel, not the VAIIYA logo); a "SUITER" ad (man in a red hat) on the white tower to the right. S11 is ~360 units (~25 m) north | 1038, 3557 | [you: lycommit 9:35:13; photo] |
| White rooftop with a big round AC fan and a hole in the roof, dark towers behind, facing north: S2 12 m ahead and below | 1489, 4010 | [you: lycommit 9:46:02; photo] |

## Cashout Stations

`Defends` = linked Defends in all VODs [data]. Neighbours closer than ~500 units are easy to
confuse: they're grouped.

| Station | x, y | Zone | Defends | What's known |
|---|---|---|---|---|
| S1 | 3330, 3054 | Operations Center | 4 | 74 m (bearing ~13) from the Cybercafe's TV-pillar vault room, carried north through white VAIIYA corridors with mesh ceilings [mine, Appoh 3:35:42: predicted, right]. The guess by look was right here (Mato 2:34:48). **The box is in a dark server room with a red laser-grid floor, red-cabled server racks and a red "01" sign**; from the CRT-monitor room (~3040, 2110) its marker read 86 m at bearing ~20 [data: lycommit 9:20:52, 9:23:01, linked; mine: the look and the spot]. |
| **S2 / S11** | 1438, 4215 / 1058, 3914 | Research Facility | 5 / 3 | **S2** (north): a **"LABORATORY 102 / PREPARATION" sign** at or ~23 m from it (Appoh 3:44:08, Perzzon 4:35:08: both S2); office floors with "SECTOR 03", a big floor number "3", "WORKPLACE 103", a glass "01" lab room, VAIIYA desks [mine, Perzzon 4:27:44, 4:35:08]. Reached from the white rooftops south of it, facing north, at about (1420, 3840): the station is inside the building ahead [you: Perzzon 4:27:33, 4:34:56; photos]; from the roof with the big round AC fan at (1489, 4010) facing north it's 12 m ahead and below, in a smashed white upper floor [you: lycommit 9:46:02; photo]. The "LABORATORY 102" sign was ~15–20 m down the corridor from the box again [data: lycommit 9:45:32, linked]; the approach came up a stairwell with a giant "3" from a street to the south [mine, 9:44:38]. **S11** (south-west): **below a big VAIIYA billboard**, seen from (844, 4307) facing south-east [you: Appoh 3:46:52; photo]; **from the south, at (1038, 3557) facing north, the marker is inside that billboard** [you: lycommit 9:35:13; photo]. **The billboard's faces differ**: the VAIIYA logo from the north-west, a grey photo panel from the south. Any big billboard over white roofs with the marker on or under it is S11's tell, whatever its face shows [mine, from the two photos]. The box sits on a high white roof by it, ~10 m from the roofs to its south [mine, lycommit 9:35:33–42]; a "LEVEL 02" floor, an atrium with giant wall numbers "1" / "2" and balconies [mine, Appoh 3:46:19]. Appoh 3:48:15 (stolen back, completed at start + 130) is the same cashout, so S11 too [you, 2026-12-07]. From S11 a second station 154 m at bearing ~122 fits S13 (2117 units, bearing 119) [mine]. The bearings to far stations can't separate S2 and S11 (~34 m apart); the signs and the approach do. |
| S3 | 2031, 1171 | Apartments | 1 | 81 m SSW of the Cybercafe's north-west corner (2758, 2119); the route there passes the "回路の迷路" / "ゲームセンター" / "遊戯場" signs over neon rooftops by zipline [you: Perzzon 4:19:45; photo; mine: the route]. |
| S4 | 634, 2143 | Bathhouse | 1 | By the pool-like structure. [you: Mato 2:41:17; photo] |
| S5 | 1554, 1018 | (south, no zone) | 0 | — |
| **S6 / S10** | 3312, 1779 / 3329, 1619 | Cybercafe (east) | 3 / 2 | **S10 is south-east of the CRT-monitor room with the pillar of TV screens**: from (3102, 2128) facing south it's 29 m ahead [you: Appoh 3:38:30; photo]; from (2988, 2092) facing south-east its marker is right behind the pillar [you: Perzzon 4:17:43; photo]. The station room is long and blue with stacked glowing CRT monitors, pink buildings out of the east window, a west balcony over a street with orange-leaved trees [mine, Appoh 3:38:36]. **S6** is ~160 units north of S10 (~11 m): from about (2960, 2110) facing SE with the pillar ~15 m ahead, S6's marker read 25 m about 11° **left** (north-east) of the pillar line, where S10's is right behind the pillar [data: lycommit 9:25:17 (S6, linked); you: Perzzon 4:17:43]. Approach from the north: from the Operations Center's broken blue-white blocks facing S (sea on the left), through a broken wall into a blue-lit office room (ceiling light panels, glass door), box there; stairs down to a teal ground floor with a glass storefront; walls of stacked monitors around it [data: lycommit 9:38:26, 9:39:58 (S6, linked); mine: the looks]. |
| **S7** (old S7 + S12, merged) | 703, 1271 | Arcade | 3 | **In a roof room on the Arcade's neon rooftops**: 10 m ahead facing south from (712, 1502) [you: Perzzon 4:13:53; photo]; 23 m to the WSW from the pink "回路の迷路" rooftop at (964, 1494) [you: Perzzon 4:24:54; photo]. Approach from the north: blue-tiled Bathhouse rooms with stairs, then out onto the neon rooftops heading south [mine, Perzzon 4:14:01, 4:24:57]. Those two were measured to the old S12 icon (703, 1321). From the lavender rooftop at (887, 1210) facing NW its marker is 20 m away, below the floor (measured to the old S7 icon (702, 1220), ~100 units south of old S12) [you: lycommit 9:33:33; photo]. **The user: "s7 and s12 should be merged into 1"** [you: lycommit 9:32:35]; merged 2026-12-09. The "回路の迷路" sign is seen from both (887, 1210) and (964, 1494): it doesn't place you on either roof [you: the two positions]. |
| S8 | 932, 1665 | Arcade (north-east, by the Cafe) | 0 | Guessed three times, never the answer (see Mistakes). |
| **S9** (old S9 + S13, merged) | 711, 2783 | Connection Center | 4 | In the narrow white canyon between tall white buildings (VAIIYA logo), on a lower level, seen from (881, 2953) facing west [you: Perzzon 4:30:52; photo]; started on a white rooftop next to a blue pixel-cube wall and a small hut with a tiled roof [mine, Perzzon 4:30:38]. ~100 m west of a white "LEVEL 03" tower in Administration, 196–198 m from S10 [mine, Perzzon 4:17:03: predicted as the old S13, right]. Carried in from the Bathhouse's pool room straight north (58 m at ~333 from it); the box is in a glass-fronted room of a white VAIIYA hall (black chevron logo, "LEVEL 03" / "LEVEL 04"), above a curving street with crosswalks; from the user's ledge at (562, 2608) facing NE the marker shows 21 m ahead through the glass [data: lycommit 9:48:36, 9:50:24 (S9, linked); you: lycommit 9:48:39; photo `bZsmUqUAiNw_094839`]. **The user: "s9 and s13 should be merged into one. both are very close to one another"** [you: lycommit 9:50:24]; merged 2026-12-09. |
| S12 (old S14) | 2829, 1658 | Cybercafe (west) | 1 | Up the jump pad from about (2400, 2104), into the Cybercafe building. [you: Mato 2:36:12; photo] |
| **S13** (old S15; added by the user) | 2903, 2875 | Operations Center (west side) | 1 | **On the west side of the Operations Center**, seen from the Cybercafe's north edge (2925, 2398) facing north [you: Perzzon 4:31:51; photo]: a white building with broken walls and a tall black "THE FINALS" banner [mine; photo]. Possibly the dark room with a giant "02" wall number and "Defending your digital frontier" floor text seen when the team stole it [mine, Perzzon ~4:31:44]. |
| **S14** (old S16; added by the user) | 2033, 2674 | Administration | 1 | In the white Administration offices just north of the border street (above the Mall): from (2018, 2872) facing north it's close by, behind [you: Perzzon 4:38:21; photo]. The approach: a blue-lit atrium with shopfronts and an escalator, a broken wall into a white building, a stairwell to "LEVEL 04", a window looking north over white rooftops, "ALWAYS PROTECTING" wall text [mine, Perzzon 4:38:27]. 116 m from S2. [data] |

2026-12-09: S12 merged into S7 and S13 into S9 (the user: one station each); old S14–S16 renumbered S12–S14.

## Mistakes made here

Appoh and Perzzon, by reasoning (2026-12-05 predictions, answered 2026-12-07): 4 right of 15
(likely 1 of 5, zone only 3 of 8, sure 0 of 1); Perzzon alone 1 of 10. [data]

**Patterns** (most of the misses come from these):
- **Wrong scale**: 12 units/m instead of ~14 turned the HUD distances into the wrong station
  four times (S8 for S7 ×2, S12 for S10, S11 for S2 in the Final). Use ~14 units/m here.
- **One wrong answer reused**: a later Defend was matched to an earlier prediction ("same signs
  as 15241", "B looks like S2, so C = S11") and inherited its error (S8 for S7 at 4:24:57, S11
  for S2 at 4:27:44). Only reuse a station the user confirmed.
- **Texts that aren't unique**: VAIIYA wall slogans ("Defending your digital frontier"), giant
  wall numbers, "SECTOR" / "LEVEL" signs are in every white VAIIYA building (Research Facility,
  Connection Center, Operations Center); the "回路の迷路" signs are over much of the neon south.
  Specific signs ("LABORATORY 102") and the user's approach positions are what identify a station.
- **Same cashout assumed when the times didn't fit**: Perzzon 4:31:51 was taken as 4:30:38's
  cashout because both read "$18000", but its Complete came 140 s after 4:30:38's start, not
  130: another cashout (S13, ~2200 units from S9).
- **Stations without an icon**: S13 and S14 (then S15 / S16) were added by the user; 4:38:27's runner-up
  ("an unmarked station in Administration above the Mall") was the answer.
- **The zone carried over a death** (lycommit 9:35:26): after a redeploy or while spectating a
  teammate, where the last Defend was says nothing about where we land. Read the zone from the
  frames after the landing.
- **A station's tell seen and not matched**: S11's billboard was in view with the box by it, but
  from its other side it shows a different picture, so the why said "no tell". Match a station's
  landmark by its kind and place (a big billboard over white roofs), not by its face.
- **Twin icons** (old S7 / S12, S9 / S13): 3 of the lycommit round's 4 misses; the user counted
  each pair as one station, and they're merged now (2026-12-09). Two icons closer than ~10 m are
  one station: don't split a pick or a runner-up between them.

Each miss:
- **S12 for S10** (Appoh 3:38:36): the CRT-monitor room with the TV pillar was taken for S12's
  building (Cybercafe west); it's the north-east part, and S10 is south-east of it. [you: Appoh
  3:38:30]
- **S2 for S11** (Appoh 3:46:19): the giant "1" / "2" wall numbers were taken for S2; S11 is the
  one below the VAIIYA billboard. [you: Appoh 3:46:52]
- **S8 for S7** (Perzzon 4:14:01, 4:24:57; S7 was then the old S12 icon): the right zone (Arcade
  rooftops), wrong station: at ~14 units/m the 92 m from the vault fits S7; S7 is in a roof room south / west of the pink
  "回路の迷路" rooftop. [you: Perzzon 4:13:53, 4:24:54]
- **S12 for S10** (Perzzon 4:18:13): same as Appoh 3:38:36; the 123 m from the white tower fits
  S10 at ~14 units/m. [you: Perzzon 4:17:43]
- **S8 for S3** (Perzzon 4:19:15): the respawn's teal shop interior was taken for the Mall, so
  the bearing (221°, 90 m) was drawn from the wrong place; from the Cybercafe's north-west
  corner it lands on S3 in the Apartments. [you: Perzzon 4:19:45]
- **S2 for S11** (Appoh 3:48:15): first linked to S2; the user then confirmed it's the 3:46:19
  cashout, so S11. The same-cashout timing (start + 130 s exactly) was the right clue. [you,
  2026-12-07]
- **S11 for S2** (Perzzon 4:27:44, 4:35:08): S2 is the "LABORATORY 102" one, reached from the
  rooftops to its south facing north. [you: Perzzon 4:27:33, 4:34:56]
- **S2 for S9** (Perzzon 4:30:38): VAIIYA slogans and wall numbers taken for the Research
  Facility; S9 is in the Connection Center's white canyon. [you: Perzzon 4:30:52]
- **S2 for S13** (Perzzon 4:31:51): see "Same cashout assumed" above. [you: Perzzon 4:31:51]
- **S9 (then S13) for S14** (Perzzon 4:38:27): Administration's white offices, not the Connection
  Center; S14 had no icon then. [you: Perzzon 4:38:21]
- Earlier (Mato, guess by look): S1 guessed for S12 and S6 for S4: S1 had most of the few linked
  frames. [data]
- Right: S1 (Appoh 3:35:42, likely), S2 (Appoh 3:44:08, zone only), S9 (Perzzon
  4:17:03, zone only, then the old S13 icon); S1 by look (Mato 2:34:48).

lycommit (2026-12-01 VOD; predicted 2026-12-08, answered 2026-12-09): 7 right of 11 as first
scored (likely 4 of 4, zone only 2 of 4, guess 1 of 3); 3 of the 4 misses were the twin of the
pick. After the merge it rescored **10 of 11** (likely 4/4, zone only 4/4, guess 2/3): only
9:35:26 missed. [data]

- **S9 for S11** (lycommit 9:35:26, guess, picked as the old S13; ✕ ~85 m off; player placed
  ~63 m from the user's spot): the creator was dead and spectating Grimkhan, then redeployed from the sky; the zone was
  taken from the route of the previous Defend ("crossed the border street northward from the
  Arcade", so the Connection Center), not from the frames. The frames showed S11's own tell, a
  big billboard over white roofs with the box "on a high white roof by the big billboard", plus
  the Research Facility roofs (AC fans, dark grille towers, ELIMINATION STREAK, SUITER), and the
  why still says "no zone-specific tell": the billboard showed a grey photo, not the VAIIYA logo
  the entry mentions. The marker reading (24 m N, above) fits S11 from the user's spot (25 m).
  The runner-up was the old S9, the pick's twin (now the same station), though the why named the
  Research Facility as possible.
  What tells them apart: the billboard with the marker on or under it = S11; the Connection
  Center is reached from the Bathhouse on foot, not by a redeploy. [you: lycommit 9:35:13; photo]
- **S7** (lycommit 9:32:35, guess; scored a miss as old S12 for old S7, ✕ 6 m; right after the
  merge). The player was placed on Perzzon's "回路の迷路" roof (1000, 1520) by the sign; the user's spot
  was (887, 1210), 23 m south. The sign is seen from both. [you: lycommit 9:33:33; photo]
- **S9** (lycommit 9:48:36, 9:50:24, zone only; scored a miss as old S9 for old S13, ✕ 10 m;
  right after the merge, ✕ ~1 m from the merged icon). The zone (Connection Center, from the
  Bathhouse on foot) was right; the user's spot 3 s after the start, (562, 2608) facing NE with the
  marker 21 m ahead, is 230 units (~16 m) from S9 at bearing ~40, which fits the NE facing (rough spot and height
  account for 16 vs 21 m). [you: lycommit 9:48:39, 9:50:24]
- Right: S1 ×2 (9:20:52, 9:23:01, likely; ✕ 12 m), S6 (9:25:17, likely; ✕ 4 m), S2 (9:28:58,
  guess: the anchor was worked back from the pick, the look was right), S6 ×2 (9:38:26, 9:39:58,
  zone only; ✕ 14 m, the "maybe a new station" flag was wrong), S2 (9:45:32, likely: the
  LABORATORY 102 sign again).

## To check [mine]

- Is the Perzzon 4:30:38 cashout (user: S9) the one we started, or did it start ~10 s later
  (16248, when our team was wiped)? Its marker read "A $18000" in the user's 4:30:52 photo, but
  "B $18000" in Claude's frames at 16238. [data; photo `2940202040_043052`]
- S6 vs S10: both linked now (S6 3, S10 2); the side of the TV pillar the marker is on is the
  only tell so far (S6 left / north-east of it facing SE, S10 right behind it). One reading each.
- Is the billboard over S11 the same one seen from (844, 4307) (VAIIYA logo) and from
  (1038, 3557) (grey photo panel)? The two photos fit one billboard seen from opposite sides.
