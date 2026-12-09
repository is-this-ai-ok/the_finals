# Seoul

`stations.jpg`: the map north-up with stations `S1`–`S6`, spawns `sp1`–`sp20` and the zones
(redrawn 2026-12-09 after round 1's review; S6's label sits next to sp2's).
Variants seen (tagged matches): Under Construction (3), Standard Issue (3), Moving Platforms (3). [data]

VOD short names used here: **commit** = lycommit `2026-12-01_yt_bZsmUqUAiNw` (YouTube),
**carnifex** = carnifexGG `2026-12-04_twitch_2948777350`.

**Round 1 reviewed (2026-12-09)**: commit R2 6:04 and R2 11:36, carnifex R1 2:34 (9 Defends, all
Standard Issue). All 9 were predicted `none` (no icons then); the user added S1–S6 and linked
them. The `none`s were right by construction, but the spots were 14–186 m off (median 105 m):
see Mistakes. Everything not tagged `[you: …]` or `[data]` is still Claude's reading.

**"SEOUL 2023"** on the pre-match screen of every Seoul match is the game's name for this arena,
not another map or variant [you: 2026-12-09 (checked on commit 6:04 and 11:36)].

**Season 12 reworked Seoul** (live 2026-10-20): new spaces, sightlines and traversal, and its sponsor colour is now blue. The map image is from before the rework, so buildings and colours can differ from the VODs: trust the layout over the image. [you: memory, 2026-12-07]
What the rework changed, view by view, and where the image is now wrong: **Season 12 rework (what changed)** below the zone table.
**What still matches the image** (from round 1's answers): the five zones are where the image
has them; the Mall's big glass grid roof (S4 is in it); the Apartments' logo roof with the two
dark wells (S5 at its south edge), **yellow on the image, now red / pink with the white "A"**
(Embark's "after" picture 0g40 shows its walls blue: "VOD is more accurate", so trust the VODs'
red / pink [you: 2026-12-09 answer]);
the Data Center's central mint-green building (S6); the Hospital's east block and the bridge to
it from the west wing (S1, S3). Colours changed, shapes didn't: **match the image by shape and
place (glass grid, logo, wells, bridge, helipad), not by colour.** [you: the 9 answers; the
image comparison mine]

The map is 5466 × 3504 grid units; the buildings span x ~800–4700, y ~130–3360.
Grid ↔ stations.jpg (2200 × 1800 screenshot, Fit): px ≈ 40 + x × 0.388, py ≈ 1520 − y × 0.388
[mine, from the icons' labels].

## Scale

**~14 grid units per HUD metre** (`station.py scale Seoul`: answers 14.2, n = 2, middle half
9.5–14.2) [data]. The readings in the user's photos: S5's D marker 11 m from (2255, 901), 172
units (15.6) [you: commit 6:09:12; photo]; S3's A marker 14 m from (4045, 2154), 172 units (12.3)
[you: commit 6:13:09; photo]; S5's D 5 m from (2178, 830), 71 units (14.2) [you: commit 11:44:31;
photo]. **Round 1's predictors used 11 (another map's median): don't.** Short readings from
roofs down to a box come out long (S6's A read 16 m below the user on the Data Center roof,
268 units away [you: commit 11:37:35; photo]).

## Zones and how to recognise them

Zones are the app's (the user's) zone polygons. On the image: Mall W, Under Construction in the
middle, Data Center N, Apartments S, Hospital E (two blocks joined by a bridge, the east block
with the helipad).

| Zone | Where (grid, from the zone polygon) | What it looks like |
|---|---|---|
| **Data Center** | x ~1106–2644, y ~2517–3354 (centre ~2013, 2918) | **Inside: the server hall**, a dark blue-lit hall under ceiling pipes and blue ducts, rows of white server cabinets, red railings, big wall lettering: the box was 11–16 m away there and the user linked S6 [you: commit 6:11:58 (S6); the look mine]. **The roof** of the central building: the user stood on it at (2243, 3067) facing E with S6's marker 16 m below [you: commit 11:37:35; photo `bZsmUqUAiNw_113735`]. In that photo: green-turf roofs and mint / white blocks with red-and-white trim below, and to the E a **red lattice crane** and a **cyan tower with big vertical white lettering** with the Hospital beyond [mine]. Scaffold decks with a mint floor, blue-tarped walls and a red box on stilts by S6 (11:37:19–29) [mine; the predictor took them for Under Construction / Hospital]. **From the south** (the user at (1755, 2314), the Mall's NE corner, facing N): a red-and-white building with a big white "A" graphic, trees to its left (the garden in the zone's W half), a long grey walkway leading N to it [you: commit 6:11:18 (the spot); photo `bZsmUqUAiNw_061118`; the look mine]. One station: S6. |
| **Under Construction** | x ~1814–2572, y ~1427–2268 (centre ~2213, 1940) | No Defend here yet. Has its own crane on the image (a second one is in the Hospital's west block): **two cranes on this map** [mine, from the image]. |
| **Hospital** | x ~2820–4689, y ~939–2890 (centre ~3681, 1823); the south edge was stretched on 2026-12-09 (x ~3580–3840, y ~940–1580) to take in the new 101 tower [you: 2026-12-09 answer; data] | **The east block (x ~4000–4700) is the blue-and-white modern tower**: "the building in view is the east side of the Hospital zone", seen from (3669, 1724) facing E with the A marker on it [you: carnifex 2:35:25; photo `2948777350_023525`]. Its look: cyan / light-blue walls with long dark window bands, white blocks, **green-turf rooftop terraces** with white rails [you: same photo; the look mine]. **Inside**: a grey elevator lobby with **"100" signs over the lift doors** ("station is inside elevator", S3) [you: commit 6:13:06; photo `bZsmUqUAiNw_061306`], a blue lobby with a **"안내 데스크" (information desk)** counter and a blue / white petal logo wall (6:12:52), a white room with a curved blue counter and long windows (carnifex 2:41:35), a ward with beds and curtains (carnifex 2:34:22) [mine]. **The bridge** from the west block to the east block is breakable: "broken bridge and marker behind player" at its east end (4045, 2154) facing SW [you: commit 6:13:09; photo `bZsmUqUAiNw_061309`]. **A white block lettered "새빛 아파트 101" (Saebit Apartments 101) with green-turf roofs is in the Hospital zone, not the Apartments**: from (3419, 1824) facing E it is close on the right [you: carnifex 2:41:57 (the spot); photo `2948777350_024157`; the sign mine]. **The block is at (3708, 1053)**, at the Hospital's south edge [you: 2026-12-09 answer]; it is new in Season 12, and the Hospital zone polygon now runs south over it ("yes" to stretching the zone) [you: 2026-12-09 answer; data]. Two stations, both in the east block's NW corner: S1, S3. |
| **Mall** | x ~810–1809, y ~919–2292 (centre ~1300, 1833) | **The long sloped glass grid roof** (the image's big glass roof, still there): the user stood on it at (1464, 1641) facing N slightly W, "marker is inside mall zone" [you: commit 6:05:23; photo `bZsmUqUAiNw_060523`]. From that roof facing N: pink "A" banner buildings and a "TRISTAN" building beyond the Mall, a garden with trees on a roof (the Data Center's W half) [mine, same photo]. An atrium with a blue floor, the white petal logo and a palm (6:06:16) [mine; the same style as the Hospital's lobby: **not a zone tell**]. One station: S4. |
| **Apartments** | x ~1791–2765, y ~131–1435 (centre ~2407, 966) | **The logo roof** (yellow on the image, with two dark wells / pools): now **red / pink floors and walls with a giant white THE FINALS "A"**, diamond-plate walkways, grey louvred AC blocks, red grating stairs, turbine vents; S5 is a rooftop pen on it [you: commit 6:09:12, 11:44:31 (S5 at (2110, 809)); photos `bZsmUqUAiNw_060912`, `bZsmUqUAiNw_114431`; the look mine]. A "LIVE WIRES" banner in view there [mine]. **East of it**: a grey concrete tower with yellow Korean lettering ("…레지던스", residence) on top and a window with S2 behind it; seen from (2795, 888) facing W, a "SEOUL" banner on the left (the arena edge, S) [you: carnifex 2:38:38 (the spot); photo `2948777350_023838`; the look mine]. Inside the blocks: blue-painted stairwells with big floor numbers, concrete rooms, barred windows, wall AC units; a brick courtyard with trees (the image's south garden) [mine, carnifex 2:38, commit 11:43]. Two stations: S5, S2 (~35 m apart). |

## Season 12 rework (what changed)

Sources: Embark's Season 12 before / after pairs (`maps-rework/maps-rework-for-season-12-9-images-v0-<id>.webp`,
from https://www.youtube.com/watch?v=TPfoKvvuPz8) and frames of that video (`maps-rework/video-frames/`).
The camera spot and facing of each pair are the user's (`maps-rework/coordinates.csv`, the camera's
grid x / y, facing north-up) [you: S12 rework image <id>]; the zone is from the app's zone polygons
[data]; what changed and what it means is Claude's reading of the pictures [mine]. Distances use
14 units / m.

| View | Camera (grid), facing | Zone | Before → after | For predictors |
|---|---|---|---|---|
| `0g40xhanxvsh1` | 1833, 1347, SE [you: S12 rework image 0g40xhanxvsh1] | Apartments, its NW corner (Mall and Under Construction are ~50–80 units away) [data] | The block it faces is the **logo-roof block** (the image's yellow block with the two wells; on the map check its NW corner). Its walls (in Embark's pictures): **red with white diagonal "A" stripes → blue with white stripes**; same shape, same windows, AC units, pipes and the overhead walkway on the left. The sky over the arena: open sky with a red THE FINALS ring → **a white lattice canopy roof**, a giant billboard of a contestant, stands with blue / white flags, a blue "SEOUL" banner. A black railing now on the right-hand ledge. [mine] | Shapes unchanged: match by shape. S5 (2110, 809) is ~43 m SSE (153°), past this building, on the same block's south edge; S2 (2600, 821) ~66 m SE (124°). **Conflict resolved**: round 1's Dec VODs show this block's roof red / pink with the white "A" (S5's pen), while this "after" shows the walls blue. The user: "not sure. VOD is more accurate": **trust the VODs' red / pink with the white "A" for S5's block**, not this picture's blue [you: 2026-12-09 answer]. |
| `5gdmhhanxvsh1` | 1414, 1720, E, "inside the mall building" [you: S12 rework image 5gdmhhanxvsh1] | Mall, centre [data] | A food kiosk on a curved upper deck: **pink "하늘 버블" (Sky Bubble) bubble-tea kiosk → blue "김밥짝 GIMBAP PAL" kiosk** with a pink smiling face. Before, a sloped white-truss glass roof filled the left of the view; after, a **flat ceiling with a blue-framed glass skylight**, an upper gallery ring, a big floor number **"6"** and a **"계단 STAIRS"** sign by a staircase on the right, a brick-tiled café floor with round tables and planters. The after camera seems further back, so the sloped roof may be out of frame rather than gone. [mine] | Under the Mall's glass grid roof, ~90 units (7 m) from the user's round-1 roof spot (1464, 1641). A blue kiosk / "GIMBAP PAL" / "6" = Mall centre, not the Hospital (blue is now everywhere). S4 (1014, 1696) is ~29 m behind (W). [mine] |
| `qxdq9hanxvsh1` | 1000, 1611, N, "inside the mall building" [you: S12 rework image qxdq9hanxvsh1] | Mall, W edge, south of the glass roof's middle [data] | A shop: **dark-blue ceiling with track lights, a giant white 3D lettering wall ("OSP UZE"-like), glass display cases on a rug, a blue-lit hall through the opening on the right (a "4" sign) → warm wood-slat ceiling, beige lit shelving, white marble counters**; the opening on the right is now a door to the outside. Room shape, far window and doorways are the same. [mine] | **S4 (1014, 1696) is ~6 m ahead (N) of this camera**: S4 is in or right by this shop, so in a VOD a **wood-slat boutique with lit shelves** = S4's area. Don't look for the blue showroom or the big lettering any more. [mine] |
| `p9w7hganxvsh1` | 3054, 1822, E [you: S12 rework image p9w7hganxvsh1] | Hospital, the west block's south edge (the grey roof with a square skylight, in the foreground of both pictures and on the image) [data; the skylight match mine] | Looking E over the rooftops. **Unchanged**: the white building on the left with green terraces, a helipad on top and a "…진료소 INFIRMARY" (clinic) sign, the blue-striped tower at far left, the grey roof and skylight in front. **Changed**: right of the dark billboard tower, a **red-walled roof pen with a green helipad and white glass rails → gone; in its place the white "새빛 아파트 101" tower with green-turf roofs** and a flat grey roof with white AC boxes; a thin **light-blue bridge** from the billboard-side building to the top of the 101 tower (new) [mine]. The billboard: "THE BASS WRECKER / seoul" waves → a contestant on a blue / white "A"; the red THE FINALS tower behind → blue; the red zipline from the left roof → blue (same line). [mine] | **The "새빛 아파트 101" block is new in Season 12**: the user put it at (3708, 1053) [you: 2026-12-09 answer], which is empty grid on the image and was outside every zone polygon; the Hospital zone has since been stretched south over it (x ~3580–3840, y ~940–1580), so it is now in the Hospital [you: 2026-12-09 answer; data]. It isn't on the map image at all: from it, don't hunt for a matching roof on the image. S1 (4158, 2051) ~80 m at 78°, S3 (4196, 2237) ~87 m at 70°, both left of this view's centre, in the east block [mine]. |
| `video_020_5s.jpg` | not known | **Mall** [you: 2026-12-09 answer ("0:20 is mall in Seoul")] | (after) A tall **glass atrium under a sloped white-truss glass roof**: teal / blue curved balconies on 3–4 floors, **two escalators**, a glass lift shaft, the white / purple **petal logo** on a blue wall, round white planters with trees, white floor [you: video 0:20 caption; mine]. | The sloped glass roof + the petal logo atrium is the Mall's atrium [you: 2026-12-09 answer], as seen in round 1 (commit 6:06:16) [mine]. The petal logo is also in the Hospital lobby: the escalators and the sloped glass roof are the Mall tell [mine]. |
| `video_027_5s.jpg` | not known | **Data Center** [you: 2026-12-09 answer ("0:27 is data center in Seoul")] | A very tall tower's roof: **red floor, giant white "THE FINALS" lettering and the "A"** on red walls, a solar-panel canopy over AC units, red ziplines, a billboard on a frame above, Korean lettering ("…성…") on the parapet, the city far below [you: video 0:27 caption ("still red, maybe before footage"); mine]. | **The Data Center still has a red THE FINALS roof** in this footage; whether the footage is before or after the rework isn't known [you: 2026-12-09 answer (the zone); mine (the look)]. So a red roof with the giant white "THE FINALS" and solar canopy can be the Data Center, not only the Apartments' logo roof (which has the two wells). Claude had guessed "more like Skyway Stadium": wrong. [mine] |

**Where the map image is now wrong** [mine unless tagged]:
- **Colours everywhere.** Red / white THE FINALS walls, trim, billboards and ziplines → blue / white
  (0g40, p9w7), but S5's logo-roof block is still red / pink with the white "A" in the VODs, and
  the VODs win over Embark's pictures [you: 2026-12-09 answer]; the image's yellow logo roof was
  already not the in-game colour. Match buildings by
  shape and place, never by colour (as round 1 found) [you: the 9 answers; this pass mine].
- **Hospital, south edge: the "새빛 아파트 101" tower (~3708, 1053) is missing from the image**
  (new building, empty grid there) [you: 2026-12-09 answer (the spot); mine (new)]. The Hospital
  zone polygon was stretched south over it on 2026-12-09 [you: 2026-12-09 answer; data]. A new light-blue bridge reaches its top from the W / N.
- **Hospital, E of the west block: the red roof pen with a helipad is gone** (where exactly it was on
  the image isn't certain: it may be the helipad block at the east block's SE, ~4450, 1500).
- **Mall interiors re-dressed** (the shop at S4, the kiosk in the centre, the teal atrium): the roof
  plan on the image is unchanged; possibly the sloped glass roof over the kiosk area changed (5gdmh).
- **The arena** now has a white canopy roof and blue stands / banners (outside the playable map: a
  "this is S12 footage" tell, not a position).
- **Data Center**: no before / after pair; video 0:27 shows a red THE FINALS roof there (before or
  after footage not known) [you: 2026-12-09 answer]. Not covered by any view: Under Construction.

## Landmarks (coordinates)

| Landmark | x, y | Source |
|---|---|---|
| Mall's sloped glass roof, east half, facing N slightly W: S4's B marker ahead-left (S4 at ~277°, 453 units = 32 m) | 1464, 1641 | [you: commit 6:05:23; photo `bZsmUqUAiNw_060523`; bearing data] |
| Apartments' red "A" logo roof, facing W: S5's D marker 11 m ahead-left (238°, 172 units) | 2255, 901 | [you: commit 6:09:12; photo `bZsmUqUAiNw_060912`] |
| Apartments' logo roof by S5, facing NE: CASHOUT STARTED, D 5 m (S5 at 253°, 71 units) | 2178, 830 | [you: commit 11:44:31; photo `bZsmUqUAiNw_114431`] |
| Apartments, east of the logo roof, facing W: the grey residence tower ahead with S2 behind its window (251°, 206 units = 15 m) | 2795, 888 | [you: carnifex 2:38:38; photo `2948777350_023838`] |
| Walkway at the Mall's NE corner, facing N: the Data Center's red-white "A" building ahead, S6 at ~16°, 924 units (65 m) | 1755, 2314 | [you: commit 6:11:18; photo `bZsmUqUAiNw_061118`] |
| Data Center roof, facing E: red crane and cyan lettered tower ahead; S6's marker 16 m below behind-left (300°, 268 units) | 2243, 3067 | [you: commit 11:37:35; photo `bZsmUqUAiNw_113735`] |
| Hospital, green-turf roof W of the east block, facing E: the blue-white east block ahead, S1's A marker on it (56°, 588 units = 41 m) | 3669, 1724 | [you: carnifex 2:35:25; photo `2948777350_023525`] |
| Hospital, green terrace by the "새빛 아파트 101" block, facing E: S3's marker on the left (62°, 880 units = 62 m; S1 is at 73°, 54 m) | 3419, 1824 | [you: carnifex 2:41:57; photo `2948777350_024157`] |
| East end of the broken bridge between the Hospital blocks, facing SW: S3's A marker 14 m behind (61°, 172 units) | 4045, 2154 | [you: commit 6:13:09; photo `bZsmUqUAiNw_061309`] |
| S3's elevator lobby ("100" signs), facing ESE, the box 2 m ahead | 4212, 2289 | [you: commit 6:13:06; photo `bZsmUqUAiNw_061306`] |
| The "새빛 아파트 101" (Saebit Apartments 101) block, Hospital's south edge: a sign, not the Apartments zone; new in Season 12, inside the Hospital zone since the 2026-12-09 stretch | 3708, 1053 | [you: 2026-12-09 answer; data] |

**Repeated features: don't anchor on them** [you: the answers; Mistakes]:
- **Cranes**: one in Under Construction, one over the Hospital's west block (image). A crane
  "ahead N" from the Apartments roof is Under Construction's; the one seen E from the Data
  Center roof is the Hospital's [mine].
- **Red / pink walls with a big white "A"**: the Apartments' logo roof (S5), the Data Center's
  red-white building (seen from the S at 6:11:18), pink "A" banners on towers beyond the Mall
  (6:05:23) [mine, photos].
- **Blue floors and walls with the white petal logo**: the Mall's atrium and the Hospital's
  lobby [mine].
- **Green-turf roofs**: Hospital terraces, Data Center roofs, Apartments [mine].
- **Korean words on signs aren't zone names**: "아파트" (apartment) is on a Hospital-zone block;
  "SEOUL" banners are on the arena's edges [you: carnifex 2:35:33, 2:41:35 answers].

## Cashout Stations

`Defends` = linked Defends in all VODs [data]. All six were added by the user in round 1's
review (2026-12-09).

| Station | x, y | Zone | Defends | What's known |
|---|---|---|---|---|
| S1 | 4158, 2051 | Hospital | 1 | East block's NW part: the box on a **green rooftop terrace against a blue wall with an AC unit** (9 m ahead at 2:36:03) [mine, carnifex 2:36:03; S1 linked]. Seen from (3669, 1724) facing E, the A marker on the blue-white block ahead [you: carnifex 2:35:25; photo]. **S1 vs S3**: 190 units (13 m) apart, S3 inside on the lift lobby, S1 outdoors on the terrace; from the W (the 101 block, x ~3400–3700) they are within ~10–15° of each other: only the distance from a placed spot and indoors / outdoors tell them apart. |
| S2 | 2600, 821 | Apartments | 1 | Inside the grey residence tower E of the logo roof, behind a window, beside spawn sp18 (2618, 790): from (2795, 888) facing W it is ahead (15 m) [you: carnifex 2:38:38; photo]. Reached carrying the box from a vault on a green terrace, up a blue stairwell with a big "1"; the D marker 8 m straight below through a hole in the floor at 2:38:34 [mine]. |
| S3 | 4196, 2237 | Hospital | 2 | **Inside an elevator** in the east block's NW corner: a grey lift lobby with "100" signs over the doors [you: commit 6:13:06 ("station is inside elevator"); photo]. The broken bridge's east end is 12 m to its SW [you: commit 6:13:09]. Reached through the blue lobby with the "안내 데스크" counter (6:12:52) [mine]; carnifex 2:41:35: a white room with a curved blue counter and long windows, the box 6 m away [mine; S3 linked]. Same HUD letter (A) as S1 in the same round: not the same station. |
| S4 | 1014, 1696 | Mall | 1 | Under / in the Mall's glass grid roof, W half. From (1464, 1641) on the glass roof it's ~32 m W [you: commit 6:05:23; photo]. Our teammate plugged in there after we came through a Gateway onto a green roof (6:05:19–20) [mine]. |
| S5 | 2110, 809 | Apartments | 2 | **A rooftop pen on the Apartments' red "A" logo roof**, at its south edge below the two wells: pink / red walls with the giant white "A", diamond-plate floor, red gratings, louvred AC blocks [you: commit 6:09:12, 11:44:31; photos]. Reached by climbing a red pole / wall from the W side (11:44:18–29) [mine]. Spawn sp19 (2264, 775) is 11 m E. |
| S6 | 2012, 3202 | Data Center | 2 | In the central (mint-roofed) building, by spawn sp2 (2129, 3246). One Defend's box was in the **server hall** (6:11:58), the other's on / under the **roof** with scaffold decks (11:37:29) [mine; both linked S6]. The user: "station could be at similar x, y but could be on the ground floor or on the roof" [you: commit 11:37:35]. **Both levels are S6**: the server hall and the roof are one icon, as their x, y are nearly the same [you: 2026-12-09 answer]. |

## Mistakes made here

Round 1 (all predicted `none`, all right as `none`; the spots were off):

- **commit 6:05:26**: spot (3600, 2200) in the Hospital, was **S4 in the Mall, ✕ 186 m off**.
  The sloped glass roof was taken for the Hospital's glass bridge; it's the Mall's glass grid
  roof, the biggest feature on the image. The blue petal-logo atrium "like the Hospital lobby"
  confirmed the wrong zone: that decor repeats. Placed after a Gateway with no fresh anchor.
  [you: commit 6:05:23]
- **commit 6:09:15**: spot (3150, 2300) on the Hospital's west block, was **S5 on the Apartments'
  logo roof, ✕ 128 m off**. The red roof with the giant white "A" is the image's yellow logo roof
  (colour changed in the rework); the crane seen N was Under Construction's, taken for the
  Hospital's. [you: commit 6:09:12]
- **commit 6:11:58**: spot (2200, 2950), was **S6, ✕ 22 m off**. Zone right (server hall); the
  spot inside the Data Center was assumed (its NE block); S6 is the central building, W of that.
  [you: commit 6:11:18]
- **commit 6:13:07**: spot (3250, 1700) in the Hospital's west block, was **S3 in the east block,
  ✕ 77 m off**. Zone right (info desk, lifts); the blue lettered tower was assumed to be the
  west / main block. The lift lobby with "100" signs and the broken bridge are the east block's.
  [you: commit 6:13:06, 6:13:09]
- **commit 11:37:29**: spot (3250, 2380) in the Hospital, was **S6 in the Data Center, ✕ 105 m
  off**. The mint floor and scaffolds were read as Hospital ("teal roofs only in the Hospital");
  the Data Center's central building is mint on the image too. The red crane and the cyan tower
  were seen to the E, far away: they're the Hospital, not where we were. [you: commit 11:37:35]
- **commit 11:44:29**: spot (2580, 1000), was **S5, ✕ 36 m off**. Zone right, at the box at the
  start; the café / atria anchor put the player 20 m E of the truth and the ✕ 20 m further E,
  while the box was W of the wells (the user at (2178, 830)). [you: commit 11:44:31]
- **carnifex 2:35:33**: spot (2750, 1500) at the Hospital / Under Construction edge, was **S1 in
  the Hospital's east block, ✕ 106 m off**. "새빛 아파트 101" was read as the Apartments' NE
  block; it's in the Hospital. "Building in view is the east side of the Hospital zone."
  [you: carnifex 2:35:25]
- **carnifex 2:38:39**: spot (2450, 950), was **S2, ✕ 14 m off**. Zone right (Apartments);
  good enough. [you: carnifex 2:38:38]
- **carnifex 2:41:35**: spot copied from 2:35:33's (2750, 1500), was **S3, ✕ 114 m off**: the
  same HUD letter and view made it "the same station", but S3 is 13 m from S1, inside, and the
  earlier spot was wrong anyway. Never copy an unlinked Defend's spot. [you: carnifex 2:41:57]

## To check [mine]

- The cyan / light-blue tower with big vertical white lettering seen E from the Data Center
  roof (11:37:35) and the "tall blue building" the A marker was inside at 6:12:42–47: is it the
  Hospital's east block (S3's)? The answers put S3 inside the east block, and the user called
  the blue-white block "the east side of the Hospital" (carnifex 2:35:25); not yet confirmed
  that the lettered tower is the same building.
- Under Construction: no Defend yet; its look after the rework is unknown.
- Season 12 rework, p9w7: where on the map image was the red-walled roof pen with the green
  helipad that the rework removed (maybe the helipad block at the east block's SE, ~4450, 1500)?
  Still open.
- Video 0:27 (the Data Center's red THE FINALS roof): before or after footage? Not known
  [you: 2026-12-09 answer]. If after, the Data Center kept red branding.

Removed from this list (answered 2026-12-09) [you]:
- *S5's logo-roof block, red / pink (VODs) or blue (Embark's 0g40)?*: "not sure. VOD is more
  accurate": trust the VODs' red / pink with the white "A".
- *Should the Hospital zone reach the 101 tower at (3708, 1053)?*: "yes"; the zone was stretched
  over it (x 3580–3840, y 940–1580).
- *Where are video 0:20, 0:21, 0:27?*: 0:20 is the Mall, 0:27 the Data Center, 0:21 is not Seoul
  (Skyway Stadium's Open Office: see that map).
