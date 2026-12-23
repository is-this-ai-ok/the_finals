# General knowledge (every map)

## Cashout timings

- **A cashout takes 130 s in Round 1 and Round 2, and 120 s in the Final**, in both Cashout and
  Ranked Cashout: the round, not the mode, changes it. [data: Team Started Cashout → Cashout
  Complete with no steal between: 130 ± 2 s in 166 of 173 R1/R2 (the 7 others 104–135 s, most
  likely a pop-up read late or early), 120 ± 1 s in 45 of 45 Finals] [you: Mato 1:23:40, 1:37:04, 2:09:34 said "2 min 10 s in ranked round 1/2, the Final
  differs"]
- **The clock keeps running through steals**: a cashout started at T completes at T+130 (or
  T+120) even if it was stolen and stolen back in between. [you: Mato 1:23:40 (1:21:47 →
  1:23:57), 1:37:04 (1:35:42 → 1:37:53), 2:09:34 (2:08:27 → 2:10:37)]

## Same cashout = same station

The surest way to the station. Check these before looking at any frame:

- **A Defend inside an earlier cashout's window** (from its Team Started Cashout to that + 130 /
  120 s) is at that cashout's station: we got the box back (Team Stole a Cashout) at the same
  station. [you: Mato 1:23:40, 1:37:04, 2:09:34; all three right]
- **The chain** (`vod.py chains`): a Defend starting with our Team Started Cashout / Team Stole a
  Cashout pop-up, the Cashout Complete at its end, and the "after steal" Attack when it's stolen
  are all at one station. If any of them is linked, that's the station. (`station.py predict`
  already does this.)
- **A Team Stole a Cashout right after our Cashout Attack**: we stole the cashout we were
  attacking, so the Defend is at the Attack's station, if the Attack is linked. [mine; from the
  chains in the evidence, e.g. Appoh 0:47:58 (Attack 0:47:37 at S13, then the steal at S13)]
- **The timer has to fit**: a steal inside an earlier cashout's window is another cashout if its
  Complete isn't that start + 130 / 120 ± 2 s. [you: Perzzon 4:31:51 (S15, not S9)]
- **Only inherit a station the user linked.** Matching a Defend to an earlier *prediction* copies
  its error: Fangwai's two "sure" misses and Perzzon 4:24:57 / 4:27:44 inherited a wrong pick.
  The rule itself held every time it started from a linked event. [you: 2026-12-07 review] The
  same for the spot: never copy another Defend's `at` unless the user linked it, even with the
  same HUD letter and view. [you: carnifex 2:41:35 (Seoul S3, not 2:35's S1)]
- **Marker letters are reused within a round** once a cashout ends: a letter doesn't carry a
  station from one cashout to the next. [you: impieux 2:38:20 B = Kyoto S5, 2:46:01 B = S4]
- **At the station when the Defend starts = that station.** If the box is within ~5 m at the
  start pop-up, that's the answer, whatever later or far readings say. [you: Perzzon 3:42:54
  (Fortune S12; the predictor's own frames had the box 2 m away and it still picked S7)]
- **A Team Started Cashout can be a teammate plugging in at another station**: we can hold two
  cashouts at once. The Defend is at the box the player is at; the pop-up doesn't make the
  Defend a new station. [you: Perzzon 3:42:54 (the pop-up was a teammate at another station; our
  Defend, from the 3:42:57 steal, was at S12)]

## What the frames show

- **The approach** (the 30–40 s before the Defend starts) shows the most: the zone we cross,
  the building we enter, the zipline / jump pad we take. The user's clue moments: 46 s before to
  28 s after the start; most within 10 s. [data]
- **The cashout marker**: the HUD shows each active station as a circle with a letter / number,
  "CASHOUT $N" and its distance. At a Defend start ours is a few metres away; "very close"
  (≤ ~15 m) means we're at it. [you: Mato 0:37:47 (15 m), 1:18:52]
- **The compass** (top centre) gives the heading: the user uses it with a landmark ("facing
  south, the ocean = the map's edge"). [you: Mato 0:31:16, 1:44:23]
- **Indoors / rooftop / underground / on a floating structure** narrows it a lot: several stations
  sit close together, one inside, one on the roof, one in the next room. [you: Mato 1:29:59,
  1:35:38]
- **Map updates**: the Ape Squad map image can be older than the VOD (Monaco, Skyway Stadium):
  colours and some buildings differ. Trust the layout and landmarks over colours. [you: Mato
  1:56:56, 2:21:31] Match the image by shape and place, not colour: Seoul's yellow logo roof is
  now red, but the glass grid, wells and logo are where the image has them. [you: commit 6:05:26,
  6:09:15, 11:37:29 (Seoul ✕ 186 / 128 / 105 m)]
- **Season 12 reworked Monaco, Seoul and Skyway Stadium** (live 2026-10-20): each of their
  `map.md` has a "Season 12 rework (what changed)" section from Embark's before / after images
  (`maps-rework/`, camera spots from the user): read it before placing anything on those maps. A
  building there can be new (Seoul's 101 tower at (3708, 1053) is empty ground on the image) or
  reshaped (Skyway's mansion, S4; the Estate's new west wing, S9; Monaco's S20 villa), and a
  look can now repeat elsewhere (Monaco: a yellow vertical zipline, an orange round gazebo).
  [you: coordinates.csv; mine: the images]
  **When Embark's images and the VODs disagree, the VODs win** (colours especially: Skyway's
  mansion is yellow in the VODs, cream in Embark's image; Seoul's S5 block red / pink, not blue).
  [you: 2026-12-09 answers]
- **A word on a sign isn't the zone, and a zone's name isn't its look**: Seoul's "새빛 아파트 101"
  (apartment) block is in the Hospital; bamboo grows in four of Kyoto's zones, not only Bamboo
  Forest. [you: carnifex 2:35:33, 2:41:35 (✕ 106 / 114 m); Appoh 4:06:47, impieux 2:41:32
  (Kyoto: Hillside, Admin)]

## The station list is incomplete

In the 2026-12-07 review (160 predictions, 58 right), **over half the misses were at stations
that had no icon yet**: the user added them while reviewing (Monaco 18 of 24 misses, Skyway 16 of
18, Galaxy 10 of 17, Fangwai 10 of 29). Claude forced each one onto the nearest known icon, often
"likely". When Claude wrote "maybe a station that isn't in the app", it was right nearly every
time (Monaco 3 of 4; Galaxy S17, S18). [you: 2026-12-07 review]

- **If the frames put the station away from every icon (more than ~15 m × the map's scale from
  `station.py scale`: ~150 units on Monaco, ~250 on Fortune), or the scene fits none of the
  station entries, answer `none` and give the estimated spot (`at`, always).** But only when the
  nearest icon is farther than your placing error, which grows with the projection: **about
  5 m + 20 % of the HUD distance you projected** (a 14 m reading: ~8 m; a 150 m one from an
  assumed spot: 30–70 m). Inside that, the icon is the pick or the runner-up. [you: Perzzon
  0:46:39 (Fortune: 14 m reading, the new S14 21 m from S5, "none" was right); Fortune round 1
  (✕ 48 / 71 m off after long back-projections)]
- **Don't widen the allowance by the anchor's own error to keep an icon**: when the nearest icon
  is outside 5 m + 20 % of a short reading (under ~25 m), answer `none` with the spot. **An icon
  nearer the player than the marker reads, in another direction, is ruled out.** [you: Appoh
  1:24:04, 1:23:41 (Las Vegas: ✕ 1 m from the new S21; S6 kept 19 m off, 8 m from the player
  with the marker 20 m ahead)]
- **On a map with fewer than ~10 Defends checked, the icon list is far from complete**: lean to
  `none` when the spot is clear. [data: Las Vegas round 1, 4 of 8 answers were new icons]
  **The lean expires**: once a round's answers add no new icons, stop leaning (Las Vegas round 2:
  0 of 12 new, 6 of 7 misses were `none` at existing icons, ✕ 24–62 m). [data, 2026-12-09] Kyoto's
  lean is over too: its structures and platforms now have icons (S12–S16). [data, 2026-12-15]
- **Only answer `none` from a confirmed position**: with an assumed or map-image anchor, pick
  the nearest icon that fits the zone and the readings, with `none` as runner-up. The HUD
  readings were right (within ~10 % from the user's spots); the assumed spots were 21–55 m off.
  [you: commit 2:36:20–2:59:31 (Las Vegas)] **This rule was broken in all 6 misses of
  2026-12-15** (Fangwai S12, S14; Seoul S7; Bernal S11, S12; Las Vegas S2: all `none` at an
  existing icon, ✕ 16–70 m). Three excuses that don't count:
  - **"Every icon fails by bearing"**: check the reading first (see "Bad marker readings"), then
    pick by distance and entry. [you: impieux 1:39:04 (Las Vegas S2)]
  - **The box's decor doesn't match the icon's entry**: a variant's structures change their
    sponsor dressing between matches. From an assumed anchor, `none` needs a *structural*
    mismatch (height, open vs enclosed, indoors vs roof, hanging vs ground). [you: commit
    11:01:03 (Bernal S11: blue "iseul-t" box, white in the entry)]
  - **An unanswered note or an unconfirmed "To check" spot** never supports a pick or `none`.
    [data: impieux 1:39:04 leaned on commit 2:35:46]
  **Before `none`, name every icon within the anchor's error**, including ones with an empty
  entry, and rule each out with a reading. [you: Perzzon 3:02:35 (Bernal S12, 32 m, never
  named)]
  **Exception: checks that don't lean on the anchor.** `none` from an assumed anchor is right
  when two readings from different frames agree and the nearest icon fails both the bearing
  (> 30°) and the distance (> 2× the allowance), or when a feature fixed on the map right by the
  box (the boundary wall, a sector sign beside us, a platform box with no platform icon within
  ~100 m) puts it away from every icon. List them in `player.independent_checks`
  (`station.py apply` accepts the `none` then). All 4 misses of 2026-12-16 were a right `none`
  (the runner-up, ✕ 2–9 m from the new icon) forced onto an icon 28–155 m off. [you: lostboy
  3:50:46 (Fortune S20), luiboolin 4:07:48 (Fortune S19), digcron 3:48:39 (Kyoto S18), luiboolin
  3:43:48 (Kyoto S19)]
- **Work out the ✕ from the player and the marker before picking**: an `at` copied from the icon
  hides a new station. [data: Nozomi round 2, all 3 misses (new S14–S16) ✕ within 5 m of the
  wrong icon]
- **A station the user knows of but that has no icon yet** is a "(no icon)" row in the map's
  station table: a spot landing there is `none`, not the nearest icon. [you: Bernal, the middle
  of the Theater (2026-12-09)] Add the row as soon as the user says it exists, not to To check,
  or the rule can't fire. [you: Fortune's Sector 2 north end (2026-12-08) → S20]
- **A zone with no icon is still the answer's zone**: if its look and a sign beside you say
  zone Z, answer `none` in Z rather than the nearest icon in the next zone. [you: Appoh 3:01:04,
  Perzzon 1:05:28 (Fortune Sector 1: the new S15, S16)]
- **Old "none" predictions go stale**: an icon the user adds later (from another Defend) can be
  the one a "none" meant. Before the user reviews old predictions, run `station.py stale` and
  re-predict what it lists. [data, 2026-12-08: Galaxy S13 / S18 19 / 32 m from the ✕, Fangwai
  S31 ~32 m, all added the day after the prediction]
- **A right "none" still needs a good spot**: the user places the new icon from it. Skyway's 7
  right "none"s were 2–66 m off; the close ones came from a structure the user had described.
  [you: Skyway, Galaxy, Monaco 2026-12-08] Don't pick a
  zone's only icon, or the one icon whose entry happens to describe the zone's look (Fangwai S25
  picked 4 times, 0 right; S16 5 times, 0 right). [you: 2026-12-07 review]

## Placing yourself

How the user does it: a landmark + the compass + which side of the screen the marker is on,
then the marker's distance. ("Facing E, crane on the right"; "marker on the left, so it can't be
S16".) [you: Monaco 8 notes; carnifex 2:10:43, 1:29:49]

- **A big landmark in view isn't where you are**: cranes, LED walls, cathedral fronts, the sea,
  the arena's lettering and sponsor walls are seen from 50–200 m. The Royal Plaza ring sent
  Monaco's S20 to S16 three times; the crane sent S25 and S5 to S12; "SKYWAY STADIUM" lettering
  sent Residential stations to S3. Skyway's crane jib looks overhead from Residential's east roofs
  and close from the Business Office towers: it pulled three ✕s 37–120 m toward Construction.
  Check a landmark that looks right above or below you against the marker's distance. [you:
  Monaco, Skyway reviews; impieux 2:26:06, 2:02:11, Perzzon 5:29:40 (Skyway)]
- **A tall landmark seen from everywhere gives a bearing, not a distance**: never judge its
  distance from how big it looks. [you: Perzzon 7:30:23, 7:33:12, 7:35:58 (Kyoto's pagoda: 12–26 m
  judged, 90–140 m real); carnifex 0:51:51 (50–60 judged, 89 m)] **Things in line with it aren't
  at its foot**: depth along a bearing comes only from a marker distance, your spot or two
  bearings; "looks close" isn't a source. [you: lamp 0:25:22 (Kyoto S9, ✕ 57 m: the third
  round running for the pagoda)]
- **A station's tell, or a view in the user's clue photo, can repeat at another station**: a
  sign or landmark near the box gives the zone; the marker's distance and bearing from a placed
  spot give the station. Before "likely" from a matched view, name every building that could
  give the same view and the reading that rules each out. [you: commit 1:59:03, 2:12:07, 2:16:56
  (Nozomi S14, S15, S16: the grey photo billboard, LABORATORY 102, the Arcade's neon on the
  Apartments roof; ✕ 38 / 38 / 56 m); commit 10:17:43, 10:24:17, 10:25:35 (SYS-HORIZON: S2's teal
  corridor repeats in the Library's west block at S9, 60 m); commit 2:50:15 (Las Vegas S9, not
  S20's teal-roof view)] **The view from a station isn't its tell**: only what's within ~10 m of
  the box tells neighbours apart. [data: Kyoto S8 (its entry lists the pond, red bridge and FINALS
  wall seen from its gallery) was the runner-up for all 6 S14 answers]
- **A user's spot is an anchor only from the same side**: the same big building seen from
  another roof isn't that spot; check the facing and the foreground. [you: Perzzon 0:18:01
  (Bernal S5: the FINALS wall on the right facing W, not ahead facing N; ✕ 23 m)]
- **A landmark's coordinate is one point**: "right beside its wall" is at its visible face; for
  a big block, allow its size. [you: carnifex 2:57:11 (Seoul's 101 tower, 37 m off)]
- **The user's notes are approximate**: their facings are rough (don't hold a bearing to them
  within ~20°) and a ~20 m gap between a reading and their spot isn't worth chasing. For a
  station on a suspended structure or a moving platform, the user goes by the structure's area
  or the platform's circuit, not the exact spot: one icon per area / circuit. [you: 2026-12-15
  answers (Kyoto S9, S14, S16, S17; Fangwai S14; Seoul S7)]
- **One icon per building**: a station's box can be anywhere in its building, on any floor or on
  the roof ("there could be slight variation of the exact station location"), so a box in the
  same building as an icon is that icon, even 20–30 m from it; `none` only for a building or
  structure with no icon. A height difference alone isn't a second station unless a variant
  structure (a hanging box, a moving platform) is there. [you, 2026-12-16: Skyway S2 (atrium, the
  INFO DESK room, the blue SKYWAY roof); Seoul S6 (server hall to the scaffold deck over the roof)]
- **Calibrate the field of view per stream** before taking a bearing from a marker's place on
  screen: carnifexGG's offsets were ~0.6 of the real angle with 100° assumed (FOV ~125–130°).
  [data: carnifex 0:45:50, 0:47:27, 1:00:47 (Kyoto)] Measured: carnifexGG ~125° (checked against
  the user's facings), lamp ~120°. [you: 2026-12-15 Kyoto answers]
- **A teammate's plug-in is placed from the frames just before the start**, where the carrier
  (yellow numbered diamond with the $ amount) is closest. [you: carnifex 1:11:52 (Kyoto S11,
  ✕ 93 m from a +30 s frame)]
- **The frame with the box ≤ 10 m decides between an icon and `none`**: if its surroundings
  contradict the pick's user-linked entry, answer `none`. [you: Perzzon 0:30:19 (Bernal S18, a
  concrete roof under a metal canopy, 20 m from S14)] Only a look the user gave (`[you]`) counts
  against an icon, and only at the frame where the box is planted (≤ 5 m): a box 7 m ahead seen
  from a corridor can be outdoors. [you: commit 6:17:32 (Seoul S7, ✕ ~29 m)] **When the box is
  within 10 m at the start, take `at` from your position in that frame**, not a later or longer
  reading. [you: digcron 2:57:23 (SYS-HORIZON S10, ✕ 30 m); commit 11:12:41 (Bernal S20, 16 m)]
- **When the look or your spot matches a station's user-given entry, a bearing or a long
  projection that rules it out is the wrong reading**: keep that station, at least as the
  runner-up. [you: impieux 1:39:04 (Las Vegas S2, reached from the print roof you stood on);
  commit 4:55:19, 5:02:34 (Fangwai S12 "under the construction zone", S14)]
- **A station placed from another unlinked station's estimated spot carries both errors**
  (±25 m more), and one wrong reading shared by several Defends makes several misses. [data:
  Seoul 5:58:40; SYS-HORIZON 10:25:35 on 10:24:17]
- **On a map with fewer than ~5 answers, check the app's north first**: if the sea or map edge
  you see is where the app shows land, or the readings only fit with bearings +180°, flag the
  rotation and reason in compass terms. [you: SYS-HORIZON 2026-12-09 (rotation 90 → 270; the R1 /
  R2 ✕s 49–155 m off, the Final's 25 / 60 m)]
- **From high up (a suspended structure, a roof) the sea shows on several sides**: it doesn't
  put you on a coast. [you: Monaco S24, guessed S4 twice]
- **A big zone sign or number seen far off is usually the next zone, not ours; a sector sign on
  the wall right beside you is yours.** [you: impieux 6:11:07 (far: the next sector), 6:30:07
  (beside: Sector 6) (Fortune)]
- **Read the zone from its look first** (the map's zone table) and write it down before any
  geometry. When the geometry lands in a zone that doesn't look like what's on screen, the
  geometry is wrong, even for a guess. [you: Appoh 0:11:47 (Fortune: orange = Sector 1 or 3; the
  ✕ went on Sector 4's edge); impieux 0:05:20 (Monaco: Forest dirt and poppies, a Park spot
  180 m off)] "Zone sure" needs a tell the user confirmed in the zone table; "a dome" isn't one
  (Galaxy has several). [you: carnifex 1:25:10 (Galaxy)]
- **Anchor bearings and distances on a confirmed landmark**, never on an assumed start point,
  an unlinked spawn, or the other cashout's marker assumed to be at some station. The bearings
  were right; the start points were 300+ units off. [you: Appoh 6:24:07, 6:08:21, carnifex
  1:47:44]
  The same on Fortune (2026-12-08): a vault named from its HUD number, "we came in from the
  west", and the other cashout assumed at S4 put the player 35–63 m off in 3 of 4 placings.
- **Repeated prints and decor are no station's tell** (Fortune's "BICU 163248 41G9" counters, at
  four stations). [you, 2026-12-16]
- **If the pick's own landmark (its dome, its tower) is in view standing apart from you, you're
  not at the pick**: answer the building you're in, or `none` there. [you: aztract 0:11:05 (Bernal:
  the bell tower, new S22, not S4's dome)]
- **A repeated landmark: name which one before anchoring on it** (jump pads, "SECTOR N" signs,
  vaults): find every copy on the map, test the readings from each, keep the one where all
  fit. A triangle on `stations.jpg` taken for the jump pad, and the indoor "SECTOR 6" sign taken
  for the outdoor one, put the player 33 and 19 m off. [you: Appoh 3:01:04, Perzzon 1:07:50
  (Fortune S16, S2)]
- **Never name a vault from its HUD number** or from one distance that happens to fit: vault
  numbers (like the A / B / C on stations) aren't tied to a vault, and the app's vault icons can
  be incomplete. A vault icon is an anchor only if the user placed or confirmed it [you: commit
  4:55:19 (Fangwai S12: the vault by S31 assumed, ✕ 61 m)]. [you: Appoh 0:11:47 (Fortune S12); Galaxy S16, S18 (2026-12-08)]
- **A previous cashout's or a teammate's station is an anchor only if the user linked it**:
  Appoh 5:13:54 started from a predicted S3 (really S19) and landed 105 m off. [you: Skyway
  2026-12-08]
- **After a Gateway (or any teleport / launch), place the player again**: readings from before it
  don't carry over. [you: carnifex 1:25:10 (Galaxy)] Scan T−40 to T for a Gateway prompt ("E USE"
  glass cube); more than ~6 m/s between two frames means you were moved. [you: Perzzon 0:26:35
  (Bernal S9, ✕ 103 m)] **The same after a death, a redeploy or
  while spectating a teammate**: the last Defend's zone and route don't place you; read the zone
  from the frames after landing, never mid-air. [you: commit 9:35:13 (Nozomi S11, ✕ 85 m off);
  Appoh 1:12:37 (Las Vegas S18, placed mid-launch, ✕ 37 m off)]
- **A feature found on the map image is an anchor only after you've checked it has no other
  copy** in the zone and its neighbours (solar-panel roofs, skylight roofs, fountains, logo walls,
  roof lettering); until then it's `[mine]`, ±40 m. [you: commit 7:19:50, 7:25:19, 7:27:36
  (Bernal: ✕ 44 / 44 / 31 m)]
- **Match a station's landmark by its kind and place, not its face**: a billboard shows a
  different picture from each side (Nozomi S11: the VAIIYA logo from the NW, a grey photo from the
  S). Before writing "no tell", check every big landmark in view against the station entries.
  [you: Appoh 3:46:52, commit 9:35:13]
- **A fit that needs a scale more than ~15 % off the map's "answers" figure has the wrong
  anchor**, and an anchor picked because it makes the readings fit is backwards reasoning.
  [data: Appoh 1:06:21, 1:14:10 (Las Vegas: fits at 11–13 u/m, really 14.7)]
- **Never rule out a candidate by travel time or distance from an assumed spot.** [you: commit
  7:27:36 (Bernal S8 dropped as "55 m in 5 s"; it was the answer)]
- **Two candidates closer together than your placing error are decided only by a close-marker
  frame (≤ 25 m) where you've placed yourself**, never by a long back-projection; place from the
  frame nearest the Defend's start with the box that close, and use later frames only as
  cross-checks. [you: commit 7:37:17, 7:25:19 (Bernal S14, S2)]
- **Icons within ~12 m of each other are one station to the user** (Nozomi S7 / S12, S9 / S13, merged 2026-12-09 into S7 and S9; Nozomi S6 / S10 merged 2026-12-09 into S6, at the midpoint):
  don't spend the runner-up on the pick's twin; take it from the other zone that fits the look.
  [you: commit 9:32:35, 9:50:24]
- **Take the position and the marker's direction from the same frame**, the one with a
  landmark you can place, and name it. Mixing a −10 s bearing with a +7 s position put the
  marker on the wrong side. [you: impieux 6:33:23 (Fortune S5)]
- **A cross-check that misses by more than ~20 % means the anchor is wrong**: drop it instead of
  explaining the gap away (the other marker read 130 m where the pick gave ~95 m). [data:
  impieux 6:25:59 (Fortune S10, not S3)] **Don't confirm a candidate with positions worked out backwards
  from it**: they fit by construction. [data: Perzzon 3:42:54 (S7)] **A bearing more than ~15° off the pick fails the
  check too**, and one reading that fits an icon from an assumed anchor isn't a confirmation.
  [you: Appoh 3:01:04 (24° off; S16, not S10)]
- **Two candidates within ~15° of each other from where you stand** (one behind the other) are
  told apart only by distance from a placed spot, never by the marker's side in a frame where
  the player isn't placed: give the other as the runner-up. [you: Perzzon 1:07:50 (Fortune S2,
  not S13: 5 % vs 33 % long from the user's spot)] Check each candidate icon separately; when the
  screen-side bearing and the HUD distance point to different icons, trust the distance. [you:
  Perzzon 0:43:23 (Fortune S3: the distance fitted it, 19 % long, not S11, 38 %)]
- **Bad marker readings**: a marker pinned at the screen edge gives only a side, not a bearing
  or a distance check [Appoh 6:20:59 (Galaxy)]; a big "VAULT N" headline marker with an arrow
  beside it is pinned to the screen centre: a distance, not a bearing [Perzzon 7:17:29
  (SYS-HORIZON)]; a distance that jumps (71 → 14 m in 2 s) is a
  misread, keep the steady reading [Appoh 4:36:23 (Galaxy)]; from the free camera after a team
  wipe the distance includes the camera's height (26 m on the HUD, 12 m on the grid) [Perzzon
  (Fortune)]; **no compass digits in the frame** (a STOLE CASHOUT banner over it) **means no
  bearing**, and readings that agree only after such reads aren't a cross-check [you: perzzon12
  7:33:12 (Seoul S12, ✕ 74 m: a guessed facing and two edge-pinned markers)]. A pinned marker's
  distance can still test icons from a *confirmed* spot (Kyoto S4: 121 m pinned left from the
  temple hall lands 6 m from the icon) [you: EkaZo 1:05:48]. Our marker is the yellow one in every round. [you: 2026-12-08 reviews]
- **A circle on a teammate's name label is his distance**, not a station's. Take a station's
  distance only from a "CASHOUT $N" marker. [data: Perzzon 3:42:54 (Fortune: 175 m off
  EvasiveWager's label matched S7 by chance); you: Perzzon 0:30:19 (Bernal S18: 48 m was
  FamousReward's label); perzzon12 4:08:51 (Bernal S23: EdgyClash's 23 m read as B, ✕ 33 m), and
  grad 0:24:38 (Monaco S23: shteeeb's 14 m at the start, B was 54 m)] A marker with no digits
  gives a direction only: write "no distance". **A marker drawn over a nearby object isn't on
  it**: the HUD draws the circle over whatever is in front (a doorway, a terrace corner 10 m
  away while the box is 54 m off). [you: perzzon12 4:09:06, 4:09:31; grad 0:25:48]
- **A marker held at the bottom band** (the teammates' name-label height, often with no
  distance, next to their green off-screen arrows) **is behind you**, not ahead and below: its
  left or right only says which side behind (facing + 180° ± 60°). Write the marker's screen
  side for every reading. [you: impieux 1:39:04 (Las Vegas S2 at 126° facing 303°, read as 285°,
  ✕ 41 m); commit 2:36:23, 2:59:29; 3 of 7 Bernal clue photos (2026-12-15)]
- **A re-found view on a wide court or plaza is good to ~10 m, and a low on-screen marker with
  its distance shown to ~30°**: don't reject an icon for being 20–30 % off from such a spot; prefer the frame
  with the box closest. [you: Perzzon 3:42:03 (Fortune S2: the box was 4 m ahead at 3:41:40,
  unused; S2 dropped as 27 % short from a court spot 12 s later)]
- **A marker behind or beside you**: put the ✕ that far from you in its direction, not where you
  stand. [you: Galaxy S22 (✕ 30–33 m off)]
- **Moving between the anchor frame and the reading frame**: a marker distance falling faster
  than ~6 m/s means you moved (zipline, jump pad, fall), as after a Gateway: place yourself again
  before projecting the later reading. [you: EkaZo 1:05:48 (Kyoto S4: A 121 → 33 m in 11 s, the
  player left at the hall, ✕ 81 m)]
- **`confirmed` means at it**: a user spot re-found from the same side, or a landmark with a
  user-given coordinate within ~5 m in the frame. A landmark 15+ m across a plaza, an icon's point,
  or a rework picture's decor (Seoul's GIMBAP PAL kiosk repeats) is assumed, ±25–40 m. Re-finding a
  user's clue-photo view (same facing, same parapet) is confirmed. [you: grad 0:24:38 (Monaco S23,
  ✕ 24 m); perzzon12 7:30:19 (Seoul S4, ✕ 34 m); grad 2:59:15 (Las Vegas S24, ✕ 3.5 m from the
  impieux photo spot)]
- **A scale misfit rules out the anchor, not the icon**: when the icon in the marker's direction
  fits only at a scale more than ~15 % off the map's, move the player along that line and keep the
  icon (with `none` as runner-up). [you: grad 0:24:38 (Monaco S23 needed 15–19 u/m from an assumed
  spot; 11 holds)]
- **A check is independent only if it holds from anywhere inside the anchor's error**: a bearing
  or distance to an icon measured from the assumed spot, or a teammate label's distance, isn't
  one. [you: perzzon12 7:30:19 (Seoul S4), 4:08:51 (Bernal S23); the 2:03:35 boundary-wall check
  held (Seoul S11, ✕ 1 m)]
- **`at` from the best placed frame**: if the box comes within ~10 m of a placed spot later in the
  Defend (T to T+120 s), take `at` from there; otherwise from the longest level reading (over
  ~25 m) from a spot you can place, even after T+10 s. Short readings near the box from unplaced
  spots give its direction, not its spot. [you: perzzon12 7:33:12 (Seoul S12: box 4 m at 7:35:11,
  unused, ✕ 74 m); perzzon12 3:22:46 (Las Vegas S23: a 34 m reading from the landing roof fits to
  ~1 m; `at` from short readings was 10.5 m off)]
- **A landmark in a station's clue photo isn't that station's spot**: place the station from the
  photo's marker. The court in the user's S5 photo is where S14 is. [you: Perzzon 0:46:39 vs
  impieux 6:33:23 (Fortune)]
- **HUD metres → grid units differ by map; use the map's own figure** from `station.py scale
  MAP` (the user's distanceRefs, and their answers: note position vs the marker metres in the
  clue photo). 2026-12-07: answers give Galaxy 8.7, Fangwai 10.8 (refs 13.8), Monaco 11.0, Skyway
  11.4 (refs 12.4); 2026-12-08: Fortune 16.4 (refs 14.6), Galaxy 8.8 (10.5 was used before:
  wrong); Nozomi has too few readings; 2026-12-09: Nozomi 14.2, Las Vegas 14.7 (fits at 11–13
  were wrong anchors), Bernal 14.2 from one answer (refs 11.6), SYS-HORIZON 18.9 (11–12 was
  assumed), Seoul 14.2 (11 assumed), Kyoto **2.7** from the user's spots in `map.md` (the script's
  answers come from 3 readings; 4.5–5 was assumed). Units per metre follow the image's
  resolution, not the map's size. With no scale yet, test 9–20 (lower on a small image) and never
  rule out a zone by a fit at one assumed scale; this match's station-to-station marker distances
  must fit inside the playable area. **Always run `station.py scale`; never use a fixed number**,
  but when `map.md` gives a scale from long readings, use it: after 2026-12-09's round 2 the
  script's answers are pulled by short readings from roofs and spectating (Seoul 10.0 vs 12–14
  long, Nozomi 10.7 vs 14, Bernal 15.5 vs 12.7, Las Vegas 13.1 vs 14.9; SYS-HORIZON now 15.3, not
  18.9; Kyoto 2.9). Dropping readings under 25 m in the script left too few (tried). The answers come out ~10–20 % below
  the refs, likely the height in the HUD distance; for placing a station from the HUD, use the
  answers' figure. The HUD distance
  includes height, so short distances and readings from high up come out long. Measure on
  distances over ~50 m. [data: the user's positions against the marker readings]
- **The box can be carried across a zone** to whichever station is active: the side we come
  from isn't the nearest station (Fangwai: from the Transfer Station all the way W to S8, three
  times). [you: carnifex 2:10:43, 3:40:10, 3:51:55]
- **Standing on a station isn't being at it; the marker decides**: Mato stood on top of Fangwai's
  S28 with the marker to his right, and the Defend was at S26. [you: Mato 2:51:16]
- **A station with no Defends yet is still a station**: in a VOD only some stations are active
  (Galaxy's S2, S3, S5 haven't come up yet), and some were reviewed before Defends were tagged
  (Skyway S1). No Defends is no evidence against it. [you, 2026-12-07]
- **A station can be knocked out of place**: destruction drops the box into the street or
  through a floor, so the marker isn't at the icon. [you: carnifex 1:58:11] The icon is still
  right: with destruction in the frames, a box ~10 m off its icon is that station, not `none`.
  [you: Appoh 1:33:00 (Las Vegas S3, knocked west in that match only)]
- **Two stations can share nearly the same x, y at different heights or indoors / outdoors**
  (Bernal S3 in a ground-level hut, S11 on the suspended structure, 9 m apart; Las Vegas S6 on a
  canopy ledge, S21 inside the building next to it): tell them apart by height and inside /
  outside, not position alone. [you: 2026-12-09 answers] (Both pairs are a variant structure or
  a separate building: see "One icon per building".) **One look can hold two stations 25–30 m
  apart** (SYS-HORIZON's gold Museum hall: S1, S4; its Library: S2, S5): "the same hall" isn't the
  same station unless the box is within ~5 m of the same placed spot. [you: Perzzon 7:17:31 (S1,
  not S4)]

## Attacks

Predicting which station a Cashout Attack was on and which spawn each attempt started from
(`README.md` → "Attacks"). What the user wants from them: how top players go and attack a
station; the station first, then the spawn. [you: 2026-12-17]
- **The chain answers most of them** (`attack.py chain`): an "after steal" Attack is at our
  stolen Defend's station; an Attack that ends in our Team Stole a Cashout is at the station of
  the Defend that starts there. Both together were 20 of 20 on the user's linked Attacks; the
  steal rule alone 11 of 11. [data: `attack.py backtest`, 2026-12-17] After the user's review of
  48 chain predictions: 60 of 68 (after steal 27/35, ends in our steal 42/46). [data: 2026-12-17]
- **Our team wipe breaks the chain**: wiped during the Attack (ends-in-steal rule) or as our box
  was stolen (after-steal rule), and after the respawn we often went for a different cashout,
  150–280 m away. Chain predictions with such a wipe: 19 of 25 right ("Likely"); without: 41 of 43
  ("Sure"). [data: `attack.py backtest`, 2026-12-17]
- **One Attack per attempt**: our team wipe ends an Attack, and the respawn (the Spawn timestamp)
  starts a new one, so each attempt has its own station and spawn (`attack.py split`). Before
  the split, the user linked a whole Attack from its first attempt (MatoTM 1:55:07 Monaco: S28,
  then our steal at S16 after the wipe). After it, ends-in-steal is 33 of 33. [you: 2026-12-17]
- **After our box is stolen we don't always chase the thief**: Appoh 1:51:16 Skyway (S3 stolen, went
  to S1), CarnifexGG 3:20:06 SYS$HORIZON (S9 → S14), 4:16:41 Monaco (S16 → S9), MatoTM 2:24:57
  Skyway (S7 → S21). [you: 2026-12-17]
- **When they disagree, the steal wins**: our box was stolen at one station and we then stole
  another team's at another. [you: Appoh 6:41:54 (Fortune: Defend at S10, the Attack linked to S2)]
- **Only from a Defend the user linked**, as for stations ("Same cashout"). An Attack behind a
  predicted Defend waits for that Defend's review, then `attack.py chain` picks it up.
- **A coin-in starts an attempt too**: the creator dies with a teammate alive, `RESPAWN AVAILABLE
  IN n` runs to 0, the "PRESS START / CREDITS" screen (a coin and "Space Respawn" on the bottom
  bar), and they spawn alone at a Spawn icon. Like a team respawn it ends the attempt before (at
  the death) and starts a new one from that Spawn (`spawn.py coins`, then `attack.py split`). A
  countdown cut short is a teammate's revive: no spawn, the attempt goes on. So is **GETTING
  REVIVED** under the credits prompt (the creator waited and was picked up: Kyoto carnifex 0:19:18,
  0:45:46; the wireframe rebuild looks like a spawn-in, but it's at the statue). [you: Appoh 6:18:22
  Galaxy, "this coin in spawn at spawn 18 should be linked with this cashout attack"; the user
  chose a new attempt, 2026-12-21]
- **A spawn while our own Defend is still running is that Defend's, not the next Attack's**: we
  came back to defend a box we still held (carnifex 6:16:49 Galaxy, 33 s before the steal). Only a
  spawn within ~5 s of the steal counts for the Attack (Appoh 6:18:22, 1 s before). `attack.py
  attempts` and the app follow this. [you: 2026-12-21]
- **The scoreboard (Tab) can hide the death screen for 2–3 s**: it read as "back in the world"
  twice (carnifex 2:43:17 Seoul, 6:06:09 Galaxy: still dead, PRESS START / CREDITS under it), so
  `spawn.py coins` needs 3 clear seconds and counts the spectator bar (PREV / NEXT) as dead.
  [mine: an agent's check, 2026-12-21]
- **A stream overlay can hide the countdown's digits** (aztract's controller overlay: OCR reads
  only "…IN AVAILABLE IN"): `spawn.py coins` then counts it a coin-in when the "Respawn" button /
  PRESS START follows it. [mine: an agent's catch at aztract 0:38:10 Seoul, 2026-12-21]
- **The coin-in's countdown can go unread** under other text (lamp 0:18:15 Kyoto read only to 6):
  the PRESS START / CREDITS prompt after it is what says the creator coined in. [you: lamp 0:18:17]
- **The respawn is a known point** to place an Attack from (since the split, an Attack that
  follows our wipe starts at it), even when we're wiped again before seeing the box. [mine]
- **Not every tagged Attack is one**: 2 of 20 in the first predictor round (the creator spectating
  with the team far off; a 3 s phase just before our Defend). Check before predicting; the user
  marks them "✗ Not an attack". [you: 2026-12-18, Las Vegas r2]
- **A spawn before the Attack's start isn't always its spawn**: after the drop-in we may go for a
  vault first. [you: 2026-12-18, 2955123035 0:49:58]
- **The match's drop-in is never an Attack's spawn**: "start of match spawn should never be linked
  with a cashout attack. first thing is to go to the vault then cashout attack". `attempts` (and
  the app's Attack form) leave it out. [you: 2026-12-22, luiboolin 3:43:15 / 3:44:37 Kyoto]
- **Looks repeat; geometry decides**: the misses of r2 were a mural hall matched to a user photo of
  another station (it was a new icon), a tie broken by an assumed spawn (the spawn was a new
  icon), and two stations 14 m apart. Low-confidence calls from the zone's look were 5 of 5.
  [data: Las Vegas r2, 2026-12-18]
- **Dead-reckon between fights**: an Attack that starts where the last fight ended lies along
  heading × time (~5–7 m/s); test both candidates' bearings from there. [data: Las Vegas r2,
  2954092041 0:52:19: from S4 we headed ~134° for 50 s; S22 is 131° from S4, the pick S3 94°]
- **The route's zone tells outweigh one hall's look**: Glamor's Official Sponsor walls on the way
  were explained away for an S3 mural match; it was S22, in Glamor. [data: same Attack]
- **A two-marker spawn fit is only as good as both stations**: rerun it with each marker's
  runner-up. [data: Las Vegas r2, 2955123035 0:49:58: sp16 from B = S20; sp19 with B = S9]
- **An Attack can start at the team spawn** when we drop in and go straight for the cashout: the
  tagger's start (the scoreboard bar) is often later. [you: 2026-12-18, 2948777350 3:13:28 "time
  start can start from the 3:13:10 team spawn"]
- **Missing icons**: in two rounds, 2 stations and 2 spawns were new icons the user made while
  reviewing (Las Vegas S22, sp28; SYS-HORIZON S15, sp33); the predictor's own fit was closer than
  the icon it picked. [data: r2, r3, 2026-12-18]
- **The steal rule holds; a wrong Defend link doesn't**: an Attack ending in our steal was at a
  new icon (S15) while the next Defend was linked to S9, 27 m away; the user moved the Defend to
  S15. The chain copies a link's mistakes. [you: 2948184012 1:01:41 / 1:02:40, 2026-12-18]
- **After steal, check which marker closes** before following the chain: 2 of the r3 "after
  steal" Attacks went for another cashout. [you: 2948777350 3:20:06 S14 not S9; 2940202040 2:39:38]
- **One marker can't split spawns under ~40 m apart**; the drop-in look decides. [you: 2948777350
  3:15:30, sp8 vs sp10]
- **Check the map's scale on long readings before using it**: on Fangwai the "answers" scale
  (10.9 u/m, from short readings at the user's spots) was ~25 % low for readings over ~80 m (13–15
  from every confirmed pair); it made the right station or spawn FAIL in 3 station and ~7 spawn
  misses. When `station.py scale` gives refs and answers that disagree, calibrate on the match's
  own confirmed pair (a linked Spawn and a linked station of the same cashout, the first reading
  on the ground) and say which scale you used. [data: Fangwai r4, 2026-12-19]
- **Going back for our own box that an enemy is stealing is an Attack** (on our own station), not
  a Defend and not "not an attack". [you: carnifex 3:50:27 Fangwai, 2026-12-19]
- **A Defend's link can disagree with the Attack that ends in its steal**: carnifex 6:51:14
  Fangwai, Attack linked S2, the steal's Defend S29. Ask instead of copying either. [you, 2026-12-19]
- **A confirmed spawn and the station it ran to calibrate the scale**: Galaxy r5's three pairs
  (sp24→S1 78 m, sp27→S6 76 m, sp18→S18 70 m) gave 9.0–10.7 u/m, against the "answers" 8.8 from
  short readings; all 9 stations right, spawns 3 of 3. [data: Galaxy r5, 2026-12-21]
- **The target is the row's amount:** the attacked cashout's marker reads `CASHOUT $N` with the
  `+ $N` of the row we're attacking, and keeps its letter until that cashout ends. [mine]

## Spawns

Predicting which Spawn icon a `Spawn` timestamp is (`README.md` → "Spawns"). First review
(2026-12-15, Perzzon Fortune R1): 2 right of 2 with the method below, ✕ 3–5 m off.
- **The first frame on the ground is the user's clue moment** too: their clue moment was +1 s
  at the start and their photo the first frame of the respawn. [you: Perzzon 0:42:14, 0:43:41
  (Fortune)]
- **Where the frames are**: the match start's Spawn is at the Start; by +0 s the player is
  already on the ground (the deploy cinematic ends just before). A team-wipe respawn's Spawn is
  when `TEAM RESPAWNING IN n` hits zero: +0 s is a white flash, by +2.5 s we're on the ground
  with the team. [mine, Perzzon 0:42:14, 0:43:41 (Fortune)]
- **A coin-in's Spawn** (`why: coin-in`) is the first second back in the world after the
  credits screen (~1–2 s after `RESPAWN AVAILABLE IN 1`); the creator lands alone, with blue
  spawn-in shards and full health. Fit it like a respawn: the markers in the first frames on the
  ground. It's a Spawn icon like the others (Galaxy sp18 at Appoh 6:18:22, D 70 m to S18).
  [you: Appoh 6:18:22; mine]
- **A zone sign or painted number on the wall right beside us at +0–3 s gives the zone** (the
  same rule as for stations): an orange "3" (Fortune Sector 3), "SECTOR 5" (Sector 5). [mine]
- **The markers on the ground give the spawn** (worked 2 of 2; [you: Perzzon 0:42:14, 0:43:41]): at the spawn the HUD shows the active cashouts
  (A / B, with distances) and the vaults (numbered diamonds). Read each marker's distance and
  screen side at full resolution in the first frame, with the compass heading, then test every
  Spawn icon on the map: a spawn fits when the stations the user linked in that match lie at
  those distances and bearings. One marker fits several spawns (with another station for it);
  two markers that both fit, or the same letter fitting the same station from the match start
  and from a respawn, single one out. [mine, Perzzon 0:42:14, 0:43:41 (Fortune: sp1 and sp21)]
- **Vaults**: the same "never name a vault from its HUD number" as for stations; a vault
  reading is a weak cross-check only. [mine]
- **The first frame on the ground often shows a pinned headline marker** ("VAULT" / "CASHOUT
  STATION" with an arrow beside it): a distance only. Take the bearing from a frame 2–5 s later
  with the compass readable, and walk the distance back to the landing. [mine, Perzzon 1:04:37
  (Fortune), 4:24:22, 4:31:12 (Nozomi)]
- **No station linked yet** (a match start whose first Defend comes after a respawn): fit the
  markers against every station and vault, and follow the route to the first station the user
  linked, even after a vault (Nozomi 4:24:22: vault at +11 s, S7 at +35 s). [mine]
- **A Spawn tagged while the team is still dead is a tagging error**: check for `TEAM
  RESPAWNING IN n` / FREE CAMERA around it (Perzzon 4:30:54, 6 s after our wipe; the real
  respawn was 4:31:12). Report it to the user; don't predict it. [mine]
- **Look at the user's photos of the map's linked Spawns first** (`spawn.py evidence <Map>`,
  `maps/<Map>/photos/spawns/`): the same room or street, with the same vault number at the same
  distance at a match start, names the icon. It got Galaxy sp13 right (departure-board hall) and
  would have got Monaco sp5 (VAULT 1 at 78–79 m in both photos), which the fit alone missed.
  [you: carnifex 1:44:03 (Galaxy), Perzzon 6:19:41 (Monaco)]
- **Distances aren't exact: a 10–20 m difference between a reading and the map is normal**
  (the user, 2026-12-15). Icon and vault positions on the map, the scale, the height of a
  suspended station and the moment of the reading all add up. So an icon whose predicted
  distances are within 10–20 m of the readings still fits; don't rule it out, and don't take a
  spot where the distances meet exactly over an icon 10–20 m off. Rank the icons by fit and pick
  the nearest one that fits within that margin; answer `none` only when no icon is within ~35 m
  of the spot and no photo matches. [you: Perzzon 6:19:42 (Monaco: `none` ✕ 22 m from sp5, the
  runner-up; sp5 put the vault at 97 m against a 78 m reading)]
- **The user's clue moment can be before the first frame on the ground**: the materialising
  (wireframe) view at -1 s already shows the vault marker and its distance. [you: Perzzon 6:19:41]
- **A marker pinned to the screen's edge with a small arrow beside it is off screen** (behind,
  or beyond the side it's pinned to): its screen x is not a bearing, only its distance is. With
  three distances (A, B, a vault) the spot can be trilaterated without any bearing; use the
  on-screen one only to choose between vaults. [mine, Perzzon 6:19:43 (Monaco)]
- **Teammates' labels (a green / blue bar and a name) carry their own distance**: at a spawn
  they're 2–30 m away and easily taken for a vault or station distance. [mine, Perzzon 0:42:21]

## Weak or useless clues

- **Decor that repeats across a map**: THE FINALS logo walls, floor prints and banners; COMETA
  lettering and A1/A3 signs (Galaxy); VAIIYA slogans, giant wall numbers and LEVEL / SECTOR signs
  (Nozomi); house interiors (parquet, wainscot, orange carpet, green shutters, red-tile roofs on
  Skyway); glass skylight roofs (Fangwai). They're never a station or zone clue on their own; use
  what's outside (tents, crane, towers, roads) and room-specific signs. [you: 2026-12-07 review]
- **Live stat boards**: huge wall lettering with a player's name and a stat (ELIMINATION STREAKS)
  changes with the lobby: never a sign or a landmark. [mine: perzzon12 2:42:02 (SYS-HORIZON)]
- **The HUD's marker letters (A / B / C) aren't tied to a station**: "B" was a Temple station in
  one match and a Residential one in the next. [carnifex 3:32, 3:36; you: Appoh 6:01:39]
- **Claude's own notes** (`vod_review/station-predictions/*.notes.md`) are not knowledge: two
  Galaxy misses came from relying on them. Only `[you: …]` and `[data]` entries count. [data]

- **The spawn we came from**: the Defend's station was the nearest station to that spawn in only
  2 of 29 Defends (within 90 s of a linked spawn); usually 3rd–13th nearest. Teams go to
  whichever station is active, not the closest. Don't use it except to rule out what's
  impossible to reach in the time. [data]
- **Guess by look** (`station.py predict`, Vision feature prints of the first 18 s): 3 right in
  37; it favours stations with many linked frames. Keep it only as a tie-breaker. [data]
- **OCR of signs**: it reads HUD words, not the scenery. [data, 2026-12-05]

## Arena variants

- The Start's `match.variant` says which (`vod.py variants`). A variant adds structures (e.g.
  Suspended Structures: platforms high above the arena) and stations on them; a station the user
  marked as on a variant's structure has `variant` on its icon (the app's toggle) and a badge.
- **A station on a variant's structure is always its own station** (its own icon), never a
  version of a ground station below it. [you, 2026-12-05]
- **A ground station can sit right under a variant's icon**: Monaco's S31 is 53 units from S24
  (Suspended Structures only). Consider icons of other variants within ~15 m of the spot: in a
  variant without that structure the answer is the ground icon, or none. [you: Perzzon 5:03:34,
  5:05:02 (Monaco)]
- **A moving-platform station**: pick the variant's platform icon in that zone even 40–50 m from
  the spot (the platform moves); a yellow structure can be a platform, not a roof. [you: Appoh
  2:01:58 (Skyway S12)] One icon per circuit, at a nominal spot: a box anywhere on the circuit is
  that icon, even 50–80 m off (Kyoto S15 Entrance–Villa, S16 Admin–Temples), but no further: a
  platform box more than ~100 m from every platform icon is another circuit (`none`), and one zone
  can hold two (Kyoto Villa Compound: S15, S19). [you: luiboolin 3:43:48] A platform has a dark
  glossy deck with red rim walls; a suspended structure has a white red-striped floor and hangs
  still. Take the platform icon only when the frames show the box moving. [you: lamp 0:06:09,
  0:13:58 (Kyoto); data: Seoul 6:17:32]
- **A box on a suspended structure can be ~25 m from its icon**: list the variant's icons in the
  zone first, and don't reject one by a bearing taken from the icon's point. [you: lamp 0:25:25
  (Kyoto S9, box 26 m from the icon)] "The exact location can move around: as long as it's on a
  suspended structure and in this area", it's that icon, so the 5 m + 20 % allowance doesn't apply
  to a structure icon in its area. [you: notbubbaa_ 1:03:49 (Kyoto S10, 26 m)] **A fallen
  suspended structure is still its station.**
  [you: Appoh 4:24:20 (Kyoto S14)]
- Ground stations are still used in a variant: on Monaco's Suspended Structures, 6 of 10 Defends
  were at ordinary stations in buildings or under cover. [data; you: see
  `maps/Monaco/Suspended Structures.md`]
- **Up Down Left Right = Suspended Structures + Moving Platforms** ("In this variant Moving
  Platforms meets Suspended Structures"): a station there can be on a suspended structure or on
  a moving platform. It's not a third kind of structure; mark such a station with whichever of
  the two it's on. [you, 2026-12-05]
- Variant names on the pre-match screen can have a sponsor word in them (Bernal: "SUSPENDED
  SPONSOR STRUCTURES"). [data]

## Tools

- `station.py todo KEY`, `frames KEY T`, `set KEY T STATION --why`: the reasoning stage
  (`README.md`).
- `station.py evidence [MAP] --photos`: everything the user has answered, per map.
- `station.py stale [MAP]`: old predictions a newer icon may answer (re-predict them before a review).
- `spawn.py todo / context / frames / set / apply / report / evidence`: the same for Spawn timestamps
  (`README.md` → "Spawns").
- `stations.jpg` in each map folder came from the app on a copy (`/tmp/apptest`, every station
  labelled `S<n>` and spawn `sp<n>`, zones on, Fit, a 2200 × 1800 headless Chrome window).
  Redo it whenever stations are added or moved: copy `app/public`, `server.js` and
  `app/data/*.json` to `/tmp/apptest/app`, symlink `maps`; set the labels in the copy's
  map-data.json (numbered in the pois' order, as `station.py` numbers them); put
  `localStorage.setItem("lastMap", "<Map>.webp")` (and `view` = maps, `sidebarHidden` = 1) in a
  script before app.js in the copy's index.html; set the copy's `settings` to
  `{iconSize: 32, hiddenTypes: [], showZones: true}` (without iconSize no icon shows; the user may hide spawns / zones in the real app); run it on `PORT=5199`; then `Google Chrome
  --headless=new --hide-scrollbars --window-size=2200,1800 --virtual-time-budget=15000
  --screenshot=… http://localhost:5199/` and save it as JPEG. [2026-12-08]

## To check [mine]

- **A teammate can start the cashout far away** (150–210 m): then our own frames don't show the
  station; after we die, the spectator view of the teammates does. [carnifex 3:29:09, 3:39:52]
- Some VODs change their stream layout midway (a framed game window, then full screen with a
  facecam); the compass is readable cropped from the full-size frame. [carnifex ~1:56:30]
