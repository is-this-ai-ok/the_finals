# Skyway Stadium

`stations.jpg`: the map north-up with stations `S1`–`S20`, spawns and zones (redone 2026-12-07,
with S11–S20 from that day's review). The zones are separate blocks joined by
ziplines / bridges over the stadium floor. Variants seen: Standard Issue, Up Down Left Right
(`Up Down Left Right.md`), High Rise (`High Rise.md`).

**The map was updated recently** (Season 12 rework): the Estate's main building is yellow in the
VODs but red on the Ape Squad map. [you: Mato 2:21:31] Several stations aren't on the image's
buildings any more (S9 is a separate white house, S11 a new area east of the mansion). [you:
carnifex 0:11:54]

## Read this first: why predictions went wrong here (2026-12-07 review)

34 predictions checked, 16 right. The patterns behind the 18 misses: [data; you: see Mistakes]

1. **The station wasn't in the table.** 16 of the 18 misses were at stations the user created
   while reviewing (S11–S20). The map had 10 icons for 20 stations. Claude often named "an
   unmapped station" as runner-up and still picked the only mapped icon in the zone and called
   it "likely". Now the table has 20; if nothing fits, say so ("none / new station").
2. **Houses look the same in Estate, Market and Residential**: cream or red walls, green
   shutters, red-tile roofs, parquet floors, moulded / wainscot walls, orange carpet, palms,
   garden stone steps. Interior decor never told the zone right. Use what's outside: the
   striped tents (Market), the crane (Construction, east), white office towers (Business Office,
   north), the blue Open Office block (west), the dark THE FINALS road. 7 misses had the zone
   wrong.
3. **"SKYWAY STADIUM wall / banner right behind" is not an edge clue.** The lettering runs round
   all the stands and big sponsor walls ("presented by OZE") are visible from the Residential
   District too. Taking it as "by the south wall" sent Residential stations (S5, S19) to S3.
   [you: Appoh 5:11:08, impieux 2:22:10; photos]
4. **A flat yellow roof with a white balustrade isn't only the Estate mansion**: there's one in
   the Market at about (3111, 461), next to S3 / S12 (S3's building is yellow on the map image
   too). [you: carnifex 0:17:07; photo]
5. **A blue / teal structure on cables isn't always S8**: in Up Down Left Right there are at
   least three structure stations on cables (S8 Open Office, S18 and S14 Business Office) and a
   moving platform (S12, Market). See the variant file.
6. **Distance scale is fine, use it more**: the user's positions give **~10–12 grid units per HUD
   metre** (Appoh 1:49:01 360 u / 30 m; 4:49:09 540 / 49; 5:11:08 204 / 21; impieux 2:00:29
   189 / 16; 2:22:10 574 / 57; 2:28:35 630 / 55). Up high (High Rise blocks, hanging
   structures) the HUD includes the height, so it reads long (impieux 2:15:48: 292 / 35). [data]
   A marker distance that doesn't fit the only mapped icon = probably another station.

## Zones and how to recognise them

Rough extents from `stations.jpg` [mine].

| Zone | Where | What it looks like |
|---|---|---|
| **Estate** | south-west (x ~1300–2850, y ~150–1550) | The mansion among big trees: now yellow, with red-tiled roofs with chimneys around it; inside: wooden floors, plain walls. [you: Mato 0:52:11, 2:21:31; photos] White houses with green shutters and red-tile roofs (S9 west, S11 east of the mansion). [you: carnifex 0:11:54] In Up Down Left Right, yellow blocks hang on cables over it. [impieux 2:15:48 photo; mine] |
| **Open Office** | west (x ~1100–1900, y ~1700–2700) | Office floors: desks, chairs, monitors, teal / blue walls, big windows. [you: Mato 0:59:34, 1:08:13; photos] Its blue roof and blue offices are seen below from the Business Office's SW corner. [you: Appoh 4:54:27; photo] |
| **Business Office** | north (x ~2200–3700, y ~2500–3400) | White office towers with glass-grid facades, Korean signs, rooftop terraces with trees, green-turf roofs with blue THE FINALS jump pads, two air vents on a roof at (2967, 3114). [you: Appoh 4:49:09, impieux 2:28:35, carnifex 0:23:19; photos] Seen as "in front" facing north from the Residential District's north row. [you: impieux 2:29:47] |
| **Residential District** | centre (x ~2050–3550, y ~1100–2250) | Red-walled and cream houses with white / green shutters, red-tile roofs, palms, a pool; the dark road with THE FINALS lettering along its south side; the Construction crane on the right (east) when facing north. [you: Appoh 5:11:08, Perzzon 5:35:09, 5:38:15; photos] |
| **Construction** | east (x ~3800–4300, y ~1550–2600) | A crane and blue scaffold / container structures; blue-painted bare-concrete rooms with exposed beams. [you: Mato 2:23:35, 2:28:35; photos] |
| **Market District** | south-east (x ~2950–4400, y ~200–1450) | Yellow-and-white striped market tents over fruit stalls, ziplines over them. [you: Mato 0:54:57, Appoh 1:49:01; photos] Cream / green houses with green shutters, tiled roofs and wooden attics (S13). [you: carnifex 0:22:08; photo] A street with green awnings and bunting right south of Construction (S15). [you: carnifex 0:28:01, 0:28:04; photos] |

## Landmarks (coordinates)

| Landmark | x, y | Source |
|---|---|---|
| Yellow-and-white striped tents (zipline over them) | 3383, 479 | [you: Mato 0:54:57] |
| Ziplining over the striped tents, S7's building ahead | 3356, 463 | [you: Mato 2:24:19] |
| Fruit stalls under the striped tents, facing west: S3 is the first building (~30 m) | 3502, 502 | [you: Appoh 1:49:01; photo] |
| Market roof with a white balustrade, facing NE: S13 is the building to the north | 3100, 489 | [you: impieux 2:00:29; photo] |
| Yellow floor with white balustrade (Market roof), S12's moving platform above | 3111, 461 | [you: carnifex 0:17:07; photo] |
| Tiled roof just west of the striped tents (jumping out of S13's building) | 3303, 680 | [you: carnifex 0:22:08; photo] |
| Estate garden's east edge facing east: S13 is the middle building across the road | 2684, 631 | [you: Perzzon 5:23:41; photo] |
| First Market building coming from Construction (S15 behind it) | 4178, 1216 | [you: carnifex 0:28:01] |
| Jump into the Open Office (facing in) | 1751, 1815 | [you: Mato 0:59:34] |
| Office floor in the Open Office | 1498, 2191 | [you: Mato 1:08:13] |
| High Rise Gateway off the Open Office, facing east: S5 in the building on the right | 1914, 2075 | [you: impieux 2:22:10; photo] |
| Jumping toward the Estate (facing south) | 1513, 1579 | [you: Mato 2:21:31] |
| Over the Estate's hanging yellow blocks (UDLR), facing south: S11 below | 2350, 809 | [you: impieux 2:15:48; photo] |
| View into the Construction zone | 3982, 1681 | [you: Mato 2:23:35] |
| Facing north in Construction, the crane pointing left | 4173, 1870 | [you: Mato 2:28:35] |
| Lane by a red-walled house, facing east: S19 ~21 m | 2687, 1237 | [you: Appoh 5:11:08; photo] |
| By the red building, facing NE: S19 next to it | 2726, 1187 | [you: Perzzon 5:35:09; photo] |
| Residential, facing north, crane on the right: S20 ahead | 3349, 1687 | [you: Perzzon 5:38:15; photo] |
| Red-tile roof facing north, the Business Office ahead: S16 very close | 2848, 1989 | [you: impieux 2:29:47; photo] |
| Business Office green-turf roof with a THE FINALS jump pad, facing south: S16 in the first building | 2758, 2595 | [you: impieux 2:28:35; photo] |
| Business Office white tower with a Korean sign, seen facing east: S17 | 2031, 2622 | [you: Appoh 4:49:09; photo] |
| On S18's suspended structure facing SW, the Open Office below | 2340, 3176 | [you: Appoh 4:54:27; photo] |
| Two air vents on a Business Office roof (S14 is left of them) | 2967, 3114 | [you: carnifex 0:23:19; photo] |

## Cashout Stations

Defends = linked in the 5 reviewed VODs (2026-12-07). [data]

| Station | x, y | Zone | Variant | Defends | What's known |
|---|---|---|---|---|---|
| S1 | 2586, 3297 | Business Office | | 0 | A real station: the user reviewed its clips before Defend tagging existed, so it has no Defend timestamps. Not a sign it's gone. [you, 2026-12-07] |
| S2 | 1307, 2090 | Open Office | | 3 | Inside the Open Office: jump in from about (1751, 1815) facing in. [you: Mato 0:59:34; photo] Indoors on a floor of an atrium with mezzanines, teal carpet, an 'A06' room sign; reached from the Estate's roof through a gateway or from the blue Open Office roof. [mine, station confirmed: impieux 2:13:11, carnifex 0:08:48] Used in UDLR too; not on the hanging structure (that's S8). |
| S3 | 3156, 401 | Market District (south-west) | | 4 | The first building west of the fruit stalls under the striped tents: from (3502, 502) facing west it's ~30 m ahead. [you: Appoh 1:49:01; photo] Inside: parquet, white moulded / wainscot walls, yellow THE FINALS doors, orange carpet, a stair and a wrought-iron balcony over the dark THE FINALS road. [mine, station confirmed: Appoh 4:59:49, Perzzon 5:41:34, 5:42:59] **vs S13**: S13 is the next building north (~275 u, ~25 m); from (3100, 489) S13 is to the north. [you: impieux 2:00:29] |
| S4 | 2008, 815 | Estate | | 1 | On / by the Estate's roof: red tiles, a chimney; to the north a blue building (the Open Office). [you: Mato 0:52:11; photo] |
| S5 | 2364, 1718 | Residential District (south-west) | | 2 | From the High Rise Gateway at (1914, 2075) facing east, in the building on the right. [you: impieux 2:22:10; photo] A yellow-walled house with a wooden staircase; red-tile roof looking over the Estate's trees. [mine, station confirmed: carnifex 0:32:44] Both Defends in High Rise Finals. |
| S6 | 4185, 1753 | Construction (south) | | 4 | Seen from about (3982, 1681) looking into Construction. [you: Mato 2:23:35; photo] Blue-painted bare-concrete rooms with exposed beams; the Market District right below to the south; reached from the Market arcades. [mine, station confirmed: Appoh 1:52:39, 5:05:33, impieux 2:05:19] |
| S7 | 3633, 675 | Market District | | 2 | The zipline over the striped tents (3383, 479) runs into the building east of the tents. [you: Mato 0:54:57; photo] Ziplining at (3356, 463), the station is inside the building next to the tents. [you: Mato 2:24:19; photo] |
| S8 | 1385, 2513 | Open Office (north) | suspended | 3 | Only in Up Down Left Right: on a blue suspended structure by the Open Office (see the variant file). [you: Mato 1:08:15; photo] A blue box on cables right beside the Open Office's blue rooftop (AC fans, a SKYWAY STADIUM banner). [mine, station confirmed: Appoh 2:14:55, Perzzon 5:46:28] **vs S18**: S18 is ~110 m NE, reached from the white Business Office towers. |
| S9 | 1771, 939 | Estate (west) | | 4 | Approached facing south from about (1513, 1579): "the big trees and mansion is the clue", the station "seems to be inside the building"; B is on a small white house with a red roof, the SKYWAY wall on the right; inside: herringbone parquet, moulded walls. [you: Mato 2:21:31, 2:21:37; photos] That house: a white two-storey house with green shutters and a red-tile roof by the west wall, the mansion right across a garden with a colonnade; the station in its upper floor / attic. [mine, station confirmed: Perzzon 5:26:34, impieux 2:12:19, carnifex 0:06:05] (Earlier this entry said "inside the mansion": that was Claude's reading of Mato's note, not his words; his photo shows the small white house.) |
| S10 | 4214, 2267 | Construction (north) | | 2 | Facing north in Construction, the crane pointing left, from about (4173, 1870). [you: Mato 2:28:35; photo] Teal scaffold blocks. [mine, station confirmed: carnifex 0:20:18] |
| S11 | 2266, 529 | Estate (east of the mansion) | | 2 | **New** (not on the image): a new area on the east side of the Estate mansion; from the Estate roof facing east. [you: carnifex 0:11:54; photo] From (2350, 809) facing south (UDLR, over the yellow hanging blocks), the marker is inside the building. [you: impieux 2:15:48; photo] Top-floor room with grey walls, wood floor, a sloped wooden-beam ceiling, under a small red-tile roof. [mine] |
| S12 | 3324, 423 | Market District | moving platform | 1 | **New**, Up Down Left Right only: on the moving platform; seen from the yellow floor at about (3111, 461). [you: carnifex 0:17:07; photo] |
| S13 | 3128, 676 | Market District (west, middle) | | 3 | **New**: "inside the middle building" seen from the Estate edge (2684, 631) facing east [you: Perzzon 5:23:41]; north of (3100, 489) [you: impieux 2:00:29]; a building with a tiled roof, the striped tents below to the east; jumping out lands about (3303, 680) [you: carnifex 0:22:08]. Photos. A cream / olive house with green shutters, the station in a wooden attic with a skylight. [mine, confirmed by the links] |
| S14 | 3341, 3257 | Business Office (north-east) | suspended | 1 | **New**, Up Down Left Right only: on a teal suspended structure, to the left of the two air vents (2967, 3114). [you: carnifex 0:23:19; photo] A white building with a green-turf roof below. [mine] |
| S15 | 4052, 1075 | Market District (north-east) | | 1 | **New**: coming from Construction into the Market, behind the first building (4178, 1216). [you: carnifex 0:28:01, 0:28:04; photos] A street with green awnings and bunting, a dark room with wooden floor. [mine] |
| S16 | 2769, 1965 | Residential District (north) | | 2 | **New**: from the Business Office's green-turf roof (2758, 2595) facing south, the first building [you: impieux 2:28:35]; from (2848, 1989) facing north, the Business Office in front, marker very close [you: impieux 2:29:47]. Photos. Yellow walls, parquet, a white-banister staircase, an attic with a skylight under a red-tile roof. [mine] |
| S17 | 2318, 3080 | Business Office (south-west corner) | | 1 | **New**: at the corner of the Business Office zone; seen from (2031, 2622) facing east, in a white office tower. [you: Appoh 4:49:09; photo] A garden terrace with a wood deck and planters; the box can drop through into the office floor below. [mine] |
| S18 | 2373, 3198 | Business Office (south-west) | suspended | 1 | **New**, Up Down Left Right only: on a suspended structure at about (2340, 3176) facing SW, the Open Office below where the cursor is. [you: Appoh 4:54:27; photo] Blue frame on cables, reached up the white towers' glass facades. [mine] |
| S19 | 2882, 1297 | Residential District (south) | | 3 | **New**: from (2687, 1237) facing east, ~21 m [you: Appoh 5:11:08]; from (2726, 1187) facing NE, inside the building next to the red building [you: Perzzon 5:35:09]. Photos. A red-walled house with white shutters beside it; the box on a raised brick pavement with a tree and a hedge; the dark THE FINALS road below. [mine] All 3 Defends in High Rise. |
| S20 | 3349, 1985 | Residential District (north-east) | | 1 | **New**: from (3349, 1687) facing north, the blue crane on the right (Construction). [you: Perzzon 5:38:15; photo] A red-tile-roof house next to a yellow High Rise block. [mine] |

## Mistakes made here

- No guess by look was possible (only S1 was linked anywhere before Mato's VOD). [data]
- Review of 2026-12-07 (34 predictions, 16 right): [you: each line's VOD time]
  - Appoh 1:49:16: guessed S9 (Estate mansion: yellow roof, orange carpet, parquet), was **S3**.
    The player was at the Market's fruit stalls (3502, 502) 15 s before. The carry indoors /
    parquet / carpet fit S3's house just as well; the yellow roof wasn't proof of the Estate.
  - Appoh 4:50:08: guessed S1, was **S17** (new). Zone right (Business Office, a tower by the
    Open Office); S1 was the only icon there.
  - Appoh 4:54:10: guessed S8, was **S18** (new). Blue structure on cables, but reached from
    the white Business Office towers; the Open Office is seen *below* to the SW. Claude's
    runner-up (S14, Business Office structure) was nearer the truth.
  - Appoh 5:11:21 and 5:13:17 (same cashout): guessed S3, was **S19** (new, Residential).
    "SKYWAY STADIUM wall right ahead" and green-shutter houses read as the Market by the south
    wall.
  - Perzzon 5:23:27: guessed S3, was **S13** (new). The x from distance (~3150) was right; S13
    is the building north of S3.
  - Perzzon 5:35:06: guessed S5, was **S19** (new). Zone right; S5 the only Residential icon.
    The runner-up "unmapped Residential house further E" was right.
  - Perzzon 5:38:07: guessed S5, was **S20** (new). Same; the crane to the east put it in the
    north-east of Residential.
  - impieux 2:01:16: guessed S3, was **S13** (new). The striped tents seen to the NNE from the
    balcony; S13 is north of S3.
  - impieux 2:15:52: guessed S9, was **S11** (new). The mansion was on the right heading SE, so
    the station was *east* of it; S9 is west.
  - impieux 2:22:16: guessed S3, was **S5**. Garden, palms, SKYWAY banner, green-shutter houses
    read as the Market; the Gateway flight from the Open Office side heading SE (~57 m) lands in
    Residential's south-west.
  - impieux 2:28:53 and 2:29:30 (same cashout): guessed S5, was **S16** (new). Claude saw it was
    ~55 m south of the Business Office, not at S5, and said "maybe unmapped".
  - carnifex 0:11:26: guessed S4 (the mansion), was **S11** (new, east of the mansion).
  - carnifex 0:17:01: guessed S4 (flat yellow roof with white balustrade = mansion), was **S12**
    (Market moving platform, UDLR). The yellow roof was in the Market at (3111, 461).
  - carnifex 0:22:06: guessed S3, was **S13** (new). Wooden attic + striped tents below = S13.
  - carnifex 0:23:13: guessed S8, was **S14** (new). Teal structure over a green-turf roof =
    Business Office, not the Open Office.
  - carnifex 0:28:10: guessed S7, was **S15** (new). Going south from Construction into the
    Market lands at S15 (NE Market), not S7.
- The three same-cashout chains were all right (both Defends at one station); only the station
  itself was wrong when it was. [data]

## To check [mine]

- **The reworked yellow mansion does have a station** [you, 2026-12-07], but no VOD has shown
  it yet, so which icon (S4 sits on it on the old image; Mato 0:52:11 showed a red-tile roof with
  a chimney) and what it looks like are still open. S9 and S11 are separate houses west / east
  of it.
- A yellow wall with a "MANSION" sign at the Open Office's south edge: the jump into the
  Estate's garden. Fits the S9 approaches (carnifex 0:05:55, Perzzon 5:46:37). [carnifex
  0:05:55; also Mato 0:59:34, 2:21:31]
- The mansion now: yellow walls, a flat yellow roof with white letters and stripes, white
  balustrades, orange carpet inside; red-tile roofs with dishes and chimneys around it.
  [carnifex 0:11:26–36, 0:16:56] Caution: the 0:17:01 "mansion roof" was the Market roof at
  (3111, 461), so this description is uncertain.
- In Up Down Left Right, structure colour may follow the zone (blue Open Office / Business
  Office SW, teal Business Office NE, yellow Estate / Market). [photos of S8, S18, S14, S12;
  impieux 2:15:48]
