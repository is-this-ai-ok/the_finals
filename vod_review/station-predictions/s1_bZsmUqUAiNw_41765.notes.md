## lycommit (2026-12-01_yt_bZsmUqUAiNw), Seoul, Standard Issue, Round 2 (Tournament 18, Knockout Round 2), 11:36:05

All [mine], unconfirmed.

### This match isn't the Season 12 Seoul
- The pre-match screen says **"SEOUL 2023"** (top right, 11:35:50). The Start note says "Seoul 2023, sunny".
  So this is the old (2023) Seoul layout, not the reworked one. The app's map image (pre-rework) may
  match it better than it matches the S12 VODs. Worth asking the user whether "Seoul 2023" is a tournament
  map option, and whether it should count as Seoul or as a separate map/variant.
- The sponsor colours in this match are red/white (ENGIMO OPEN, LIVE WIRES, POWERHOUSES, TRISTAN banners),
  not blue. The cranes are red lattice, not yellow as on the map image.
- The Ape Squad image `maps/ape_squad_map/Seoul.webp` is stored rotated 180° from the app: app grid x =
  5466 - raw px x, app grid y = raw px y. (hflip+vflip gives the app view, with grid y = 3504 - px y.)

### What each zone looks like in the map image (app orientation), for the zone table
- **Hospital** (east, both wings + connector): almost all **mint/teal roofs**. West wing: a 6×3 grid of
  skylight slats at ~(2940-3110, 1944-2124), two white AC blocks with dots ~(3220-3300, 2000-2140), planters
  and a grey section in the north part, and the crane's NW end ~(3120-3260, 2534-2340). The jib runs SE to
  ~(3780, 1754). Blue bridge along the connector's north edge, y ~2120-2160, x 3430-4010. East wing:
  a 6×3 skylight grid as well, and the helipad (H) at the SE corner.
- **Under Construction**: grey/white concrete slabs with dark pits, yellow/black edges, a yellow crane cab
  ~(1900-2200, 1750-1790) whose jib runs east to ~(2850, 1600). No teal.
- **Apartments**: a yellow roof with two dark wells/atria and "VAIIYA" lettering between them ~(2000-2350,
  950-1200), a grey raised roof east of it ~(2400-2660, 770-1250), and a garden courtyard with trees in the
  south part.
- **Mall**: a big white glass-grid roof, a darker grid in the south, mint area at the south (around sp15).
- **Data Center**: a yellow roof part, solar panels, a big dirt/tree garden in the west part.

### What the footage showed
- **11:36:10 spawn**: inside a hospital (pink-white walls, medical cabinets, a waiting area with blue
  chairs, a Korean sign "기다려 주세요"). Then **teal-floored roofs** with blue-glass buildings, a red
  lattice crane tower close by (11:36:22-11:36:30), and a **green roof with a skylight slat grid** that the
  player drops through (11:36:46-11:36:50). Fits the Hospital west wing.
- **Defend 1 (A, 11:37:29)**: a construction-style rooftop: teal floor, green steel scaffold decks
  overhead, white concrete blocks, walls of blue/white tarped panels, a red box on stilts on top, a wide
  concrete beam (with grooves) the team stood on to defend, high above the map. Just before it: a terrace
  with giant red **"THE"** letters on a white/red wall, then a **red/white diagonal-striped wall** with stairs
  (11:37:19). Vault "1" was 12-20 m away at 11:37:19-24. A teammate plugged in. The player was a few metres away.
- **Defend 2 (D, 11:44:29)**: the box came from vault 5 ($22,000) inside a building with **blue walls,
  blue stairwells with big floor numbers ("2", "4")**, and **two-storey atria with curved white
  balconies, blue railings and turquoise pools** (11:43:43-11:43:55). Before that, a red-brick building
  by a **paved courtyard with trees** (11:43:06-11:43:09). Exit by a **café terrace** (wooden floor,
  bistro tables, glass front, palms), then east about 20 m to a red structure with sandbags, climb a red
  pole to a **rooftop pen with salmon-pink walls, diamond-plate floor and red gratings**. My guess:
  Apartments (atria = the two wells on the yellow roof).
- The compass is unreadable against bright sky in most frames. It reads well over dark walls. 15° ≈ 33 px
  at 1080p.

### Scale
- `station.py scale Seoul`: no refs, no answers. map.md: unknown. I used ~11 u/m (assumed) for the one
  short offset in Defend 2. Neither `at` comes from a long projection.
