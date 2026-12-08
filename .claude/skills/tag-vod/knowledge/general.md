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
  The rule itself held every time it started from a linked event. [you: 2026-12-07 review]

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
  1:56:56, 2:21:31]

## The station list is incomplete

In the 2026-12-07 review (160 predictions, 58 right), **over half the misses were at stations
that had no icon yet**: the user added them while reviewing (Monaco 18 of 24 misses, Skyway 16 of
18, Galaxy 10 of 17, Fangwai 10 of 29). Claude forced each one onto the nearest known icon, often
"likely". When Claude wrote "maybe a station that isn't in the app", it was right nearly every
time (Monaco 3 of 4; Galaxy S17, S18). [you: 2026-12-07 review]

- **If the frames put the station away from every icon (more than ~150 units), or the scene fits
  none of the station entries, answer `none` and give the estimated x, y in `why`.** Don't pick a
  zone's only icon, or the one icon whose entry happens to describe the zone's look (Fangwai S25
  picked 4 times, 0 right; S16 5 times, 0 right). [you: 2026-12-07 review]

## Placing yourself

How the user does it: a landmark + the compass + which side of the screen the marker is on,
then the marker's distance. ("Facing E, crane on the right"; "marker on the left, so it can't be
S16".) [you: Monaco 8 notes; carnifex 2:10:43, 1:29:49]

- **A big landmark in view isn't where you are**: cranes, LED walls, cathedral fronts, the sea,
  the arena's lettering and sponsor walls are seen from 50–200 m. The Royal Plaza ring sent
  Monaco's S20 to S16 three times; the crane sent S25 and S5 to S12; "SKYWAY STADIUM" lettering
  sent Residential stations to S3. [you: Monaco, Skyway reviews]
- **From high up (a suspended structure, a roof) the sea shows on several sides**: it doesn't
  put you on a coast. [you: Monaco S24, guessed S4 twice]
- **A big zone sign or number seen far off is usually the next zone, not ours.** [you: impieux
  6:11:07 (Fortune)]
- **Anchor bearings and distances on a confirmed landmark**, never on an assumed start point,
  an unlinked spawn, or the other cashout's marker assumed to be at some station. The bearings
  were right; the start points were 300+ units off. [you: Appoh 6:24:07, 6:08:21, carnifex
  1:47:44]
- **HUD metres → grid units differ by map; use the map's own figure** from `station.py scale
  MAP` (the user's distanceRefs, and their answers: note position vs the marker metres in the
  clue photo). 2026-12-07: answers give Galaxy 8.7, Fangwai 10.8 (refs 13.8), Monaco 11.0, Skyway
  11.4 (refs 12.4); Nozomi and Fortune have too few readings. The answers come out ~10–20 % below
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
  through a floor, so the marker isn't at the icon. [you: carnifex 1:58:11]

## Weak or useless clues

- **Decor that repeats across a map**: THE FINALS logo walls, floor prints and banners; COMETA
  lettering and A1/A3 signs (Galaxy); VAIIYA slogans, giant wall numbers and LEVEL / SECTOR signs
  (Nozomi); house interiors (parquet, wainscot, orange carpet, green shutters, red-tile roofs on
  Skyway); glass skylight roofs (Fangwai). They're never a station or zone clue on their own; use
  what's outside (tents, crane, towers, roads) and room-specific signs. [you: 2026-12-07 review]
- **The HUD's marker letters (A / B / C) aren't tied to a station**: "B" was a Temple station in
  one match and a Residential one in the next. [carnifex 3:32, 3:36; you: Appoh 6:01:39]
- **Claude's own notes** (`vod_review/station-predictions/q*.notes.md`) are not knowledge: two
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
- `stations.jpg` in each map folder came from the app on a copy (`/tmp/apptest`, every station
  labelled `S<n>` and spawn `sp<n>`, zones on, Fit, a 2200 × 1800 headless Chrome window).

## To check [mine]

- **A teammate can start the cashout far away** (150–210 m): then our own frames don't show the
  station; after we die, the spectator view of the teammates does. [carnifex 3:29:09, 3:39:52]
- Some VODs change their stream layout midway (a framed game window, then full screen with a
  facecam); the compass is readable cropped from the full-size frame. [carnifex ~1:56:30]
