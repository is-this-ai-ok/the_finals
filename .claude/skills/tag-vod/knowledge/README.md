# Knowledge: which Cashout Station a Cashout Defend is at

The scripts can't tell where we are on the map: `station.py predict`'s guess by look was right
3 times in 37 on MatoTM's VOD. So a Defend's station is predicted by **Claude reasoning** from
what's written here plus frames of the Defend. The user checks every prediction in VOD Review
(the station panel) and their answers are recorded back here. This folder is how what they teach
is kept.

## Layers

For a Defend on map M in arena variant V, read all three, in this order:

1. **`general.md`**: true on every map: cashout timings, the event chains, the HUD, how to read
   frames, what doesn't work.
2. **`maps/<M>/map.md`**: that map: zones and how to recognise each, landmarks with coordinates,
   every Cashout Station (what's known about it, how to tell it from its neighbours), and the
   mistakes made there.
3. **`maps/<M>/<V>.md`**: what the variant changes (e.g. `maps/Monaco/Suspended Structures.md`).
   No file = nothing known yet for that variant; the map's Standard Issue knowledge still holds
   for the ground.

Also in each map folder: `stations.jpg` (the map north-up with every station numbered `S<n>`,
spawns `sp<n>` and the zones, as in the app) and `photos/` (the user's clue-moment frames).

## Writing conventions

- **Coordinates** are the app's grid x / y (the bottom-left readout; SW corner = 0, 0; C over the
  map copies them). North is up.
- **A station** is written `S14 (2935, 1616)`: the number the app shows on that map, then its
  coordinates. Numbers shift if an icon is deleted, so the coordinates (and the id in
  `station.py evidence`) are what identify it.
- **Where each fact comes from**, at the end of the line:
  - `[you: Mato 1:29:59]`: the user said it (their note on that VOD's Defend); `photo` when
    there's one in `photos/`. VOD short names: Mato = MatoTM `2026-12-03_twitch_2948315636`,
    Appoh `2026-11-22_twitch_2937768620`, Perzzon `2026-11-25_twitch_2940202040`, impieux
    `2026-12-03_twitch_2948184012`, carnifexGG `2026-12-04_twitch_2948777350`, lamp `2026-11-18_twitch_2932592999`, commit
    (lycommit) `2026-12-01_yt_bZsmUqUAiNw`, lostboy (LostBoyKaleido) `2026-12-07_twitch_2952256378`,
    digcron `2026-12-09_twitch_2953549055`, luiboolin `2026-12-10_twitch_2955123035`, aztract
    (aztracttv) `2026-12-14_twitch_2958156610`, notbubbaa_ `2026-12-14_twitch_2958849301`, uni_ `2026-12-12_twitch_2956764963`, balise
    `2026-12-12_twitch_2956818736`, grad `2026-12-13_twitch_2957393786`, perzzon12 (Perzzon's later VOD)
    `2026-12-14_twitch_2958437039`, EkaZo `2026-12-17_yt_MAeoUOidm14`.
  - `[data]`: counted from the linked timestamps (`station.py evidence`).
  - `[mine]`: Claude's reading of a frame or an inference: **not confirmed**; the user's
    answers confirm or correct it.
- Nothing the user said is deleted. If a later answer contradicts it, keep both, say which is
  newer, and ask the user.

## Recall: predicting a Defend's station

Run for each unlinked Defend (`station.py todo KEY` lists them with map, variant, round and the
guess by look):

1. **Same cashout first** (`general.md` → "Same cashout"): if the Defend belongs to a cashout
   whose station is already known (another of its events is linked, or an earlier Defend in the
   same cashout window), it's that station. Sure.
2. **Read the three layers** for the map and the Defend's variant (the match's Start has
   `match.variant`).
3. **Look at the frames**: `station.py frames KEY T` saves T-40 to T+30 s every 5 s, then
   T+40 to T+90 s every 10 s, plus `sheet.jpg`. The approach (T-30 to T) and the first seconds usually show the most: the user's
   clue moments were 46 s before to 28 s after the start. Look for each zone's signature, the
   landmarks listed in `map.md`, indoors / rooftop / underground, the variant's structures, the
   HUD (cashout marker distance, compass), and what's out of the windows. Open single frames
   (`NN_HHMMSS.jpg`) when the sheet is too small.
4. **Position first** (how the user does it): place the player at a clue frame (grid x, y and
   facing, from a landmark and the compass), then the station from the marker's distance and its
   side of the screen, with the map's scale (`station.py scale MAP`: grid units per HUD metre,
   from the user's answers and distanceRefs). Then zone → the icons near that spot (`map.md`
   table, `stations.jpg`) → the one whose description fits. **No icon within ~15 m, or none
   fits: "none"** (a new station is a real answer). The spawn we came from is a weak hint at best.
5. **Write it**: `station.py set KEY T <station number | none> --runner-up N --at X,Y --why "..."`
   (agents: the same fields in their JSON, `station.py apply`). `--at` is the station's estimated
   spot: the app draws it, and `set` flags a pick that's far from it. The `why` says what was seen
   (with frame times), which knowledge entry it matches, and how sure:
   - **sure**: same cashout, or a station-specific landmark from the user;
   - **likely**: the zone is clear and one station fits best;
   - **zone only**: the zone is clear, the station a pick among its stations;
   - **guess**: nothing clear; say so.
6. If nothing fits, leave `station.py predict`'s guess and say in the report that the frames
   didn't show enough.

**Small rounds** (the user's rule): predict **3 matches, all on the same map**, and nothing else
until the user has reviewed them; then record what they
taught (below), then predict the next ones. The 85-match batch of 2026-12-06 ran on the knowledge
of one VOD and repeated the same mistakes across maps.

## Record: after the user has answered

1. `station.py report KEY` (hits, misses, clues) and `station.py evidence [MAP ...] --photos`
   (`/tmp/tag-vod/evidence/<Map>.md`: every linked Defend with the user's note, clue moments and
   the events around it; the clue frames saved to `maps/<Map>/photos/`).
2. For every Defend the user answered, **look at its photos**, then add to the right layer:
   - about one station → that station's entry in `map.md` (or the variant file if it only holds
     in that variant): what's around it, how you get there, how to tell it from the stations
     near it;
   - a landmark → the map's landmark table, with coordinates;
   - how to recognise a zone → the zone's entry;
   - a rule for every map (timings, chains, HUD) → `general.md`;
   - a wrong prediction → the map's "Mistakes" list: what was guessed, what it was, and what
     tells them apart.
3. Go through the map's **"To check"** list (things noticed while predicting, `[mine]`): an
   answer that confirms one moves it into the zone / landmark / station entries as `[you: …]`;
   one that contradicts it removes it.
4. Add new stations (the user links Defends to new icons) to the map's station table, and make
   a fresh `stations.jpg` **whenever a station was added or moved** (see `general.md` →
   "Tools"): the predictors number stations from it, and a missing icon can't be picked.
5. **What could the predictors do better?** For every miss, and every right answer with a
   badly placed spot (`at` far from the actual icon), find what in the frames or the process
   led to it (an assumed anchor, a zone read wrong, mixed frames, the scale, a cross-check
   explained away, a far sign taken for ours). Turn the patterns into concrete, testable changes
   to the predictor's steps (`.claude/agents/station-predictor.md`) and to `general.md`, and
   make them.
6. Add a line to the score log below.
7. Tell the user what was learned, what changed in the predictor's steps, briefly, and what's
   still unclear (questions for them).

## Spawns: predicting a Spawn's icon

Every `Spawn` timestamp (the match start and each team-wipe respawn) is tagged with no place
(`pending: 'spawn'`); the user links it to a Spawn icon (`sp<n>` on `stations.jpg`, "Spawn N" in
the app). Claude predicts it the same way as a station, with `spawn.py` (same fields:
`predicted: { map, poi | null, runnerUp, at, why, by: 'claude', made }`; green in the app).
Started 2026-12-15 with **one match at a time**, reviewed before the next.

Recall, for each unlinked Spawn (`spawn.py todo KEY [MAP]`):
1. `spawn.py context KEY T`: the events after it and the first station event the user linked
   (its distance from every Spawn icon). That station is where a cashout marker points, not
   where we spawned.
2. `spawn.py frames KEY T`: T-5 to T+60 s. **The first ~3 s on the ground decide it**: the zone
   sign right beside us (`general.md` → "Spawns"), the compass, and every marker's distance
   and screen side, read at full resolution.
3. Fit the readings against every Spawn icon on the map (bearing and distance to each cashout
   marker the user has linked, `station.py scale` for metres). A marker letter stays on one
   station until its cashout ends, so the same letter at the start and at a respawn is a second
   check.
   Distances aren't exact: an icon 10–20 m off the readings still fits (`general.md` → "Spawns").
4. `spawn.py set KEY T <n | none> --runner-up N --at X,Y --why "..."`, with sure / likely /
   zone only / guess as for stations.

Record, after the user's answers: `spawn.py report KEY`, `spawn.py evidence <Map> --photos`
(the user's spawn photos go to `maps/<Map>/photos/spawns/`), then each map's `## Spawns` section
in `map.md`, `general.md` → "Spawns", and a line in the spawn score log below.

### Spawn score log

| Date | VOD | Spawns checked | Right | Note |
|---|---|---|---|---|
| 2026-12-15 | Perzzon Fortune R1 0:42:12 | 2 (likely 2) | 2 | start sp1 ✕ 5 m, respawn sp21 ✕ 3 m; zone sign beside us + two markers fitted against every icon; A = S1 from both spawns |
| 2026-12-15 | Perzzon Fortune Final 1:03:44 + Nozomi R2 4:24:20 | 4 (likely 3, zone only 1) | ? | Fortune start at Sector 4's pit (sp4, 24 m from the pad); Nozomi start sp3 vs sp29 (twins); 4:30:54 not a spawn (free camera) |
| 2026-12-15 | Perzzon Monaco R1 6:19:42 + carnifex Galaxy Final 1:44:01 (random) | 2 (likely 2) | 1 | Galaxy sp13 right (✕ 3 m), matched to the user's sp13 photo (departure-board hall); Monaco "none" wrong: sp5, the runner-up (✕ 22 m), whose photo shows the same VAULT 1 at 78–79 m; trilateration alone, the photos not checked |
| 2026-12-15 | 4 random: digcron Nozomi Final 0:27:35, lycommit Bernal R1 7:12:23, impieux Galaxy R2 3:32:09, Perzzon Bernal R2 0:11:24 | 6 (likely 6) | ? | first round with the photo-first and 10–20 m rules; Nozomi sp3 + Galaxy sp13 by photo, the rest by readings (Bernal has no spawn photos) |

## Attacks: predicting an Attack's station and its spawns

Started 2026-12-17. The station first, then the spawn each attempt started from (`general.md` →
"Attacks"); the same `predicted` fields as a Defend, plus `chain` (the Defend's id) on the ones
the chain gave. The app reviews them as Defends (the Matches tab's `⚔ evaluated / made`).

Recall, per VOD or for every VOD:
0. **`attack.py split KEY`** after a merge or update: one Attack per attempt (cut at our team
   wipes, the next starting at the respawn; under 5 s dropped). The first attempt keeps the
   Attack's id, link and notes; each keeps `cut: { from: <original start>, n }`. Running it again
   changes nothing.
0b. **`spawn.py coins KEY START ...`** for the round's matches (OCR, ~2 min a match): adds the
   creator's coin-ins that start an Attack's attempt, then `attack.py split KEY` again: a coin-in
   ends the attempt before it (at the death) and starts a new one (the user, 2026-12-21).
1. **`attack.py chain`** (no frames): every unlinked Attack whose station follows from a Defend
   the user linked. Rerun it after each Defend review: it refreshes its own predictions and drops
   them when their Defend is unlinked.
2. **`attack.py todo KEY [MAP]`**: what's left, each with its attempts and spawns; "waits for the
   … Defend" ones come from the chain once that Defend is reviewed, so predict only "no chain".
3. **Rounds of 3–4 matches on one map** (the user: 4 on 2026-12-18, 3 on 2026-12-19; Defends: 3): one `attack-predictor` agent per match
   (`vod_review/attack-predictions/r<round>_<vod id>_<start>.json` and `…_spawns.json`), then
   `attack.py apply KEY FILE` and `spawn.py apply KEY FILE_spawns`.

**"✗ Not an attack"** (the app, 2026-12-18): the user's verdict that an interval isn't a Cashout
Attack at all (`verdict: 'not_attack'` on it): reviewed, and `chain` / `todo` / `set` skip it. Count
these as tagging misses (vod-tagger's Attack phases), not station misses.

Record, after the user's review: `attack.py backtest` for the chain; for the predictor's answers
the same as Defends (the station's entry, Mistakes, the predictor's steps in
`.claude/agents/attack-predictor.md`), and a line in the attack score log below.

### Attack score log

| Date | VOD | Attacks checked | Right | Note |
|---|---|---|---|---|
| 2026-12-17 | all 24 VODs | 25 linked (backtest) | 20 of 20 with a chain | 227 chain predictions written; 5 linked Attacks had no chain |
| 2026-12-17 | 9 VODs | 48 chain predictions reviewed | 40 | 8 misses: 6 had our team wipe in/just before the Attack (the first attempt went elsewhere); chain now "Likely; check the first attempt" when wiped (backtest: Sure 41/43, Likely 19/25) |
| 2026-12-17 | all VODs | after `attack.py split` (one Attack per attempt) | ends in our steal 33/33, after steal 27/35 | Sure 42/44, Likely 9/14; 18 chain predictions on the new attempts |

| 2026-12-18 | 4 VODs, Las Vegas (r2: attack-predictor, 4 matches) | 20 Attacks (18 real), 10 spawns | stations 15 of 18, spawns 8 of 10 | 2 misses had the right runner-up, 1 at a new icon (S22); 2 not attacks; both spawn misses: sp28 new icon, a spawn not the Attack's (vault first). likely 10/13, zone only 3/3, guess 2/2 |
| 2026-12-18 | 4 VODs, SYS-HORIZON (r3) | 13 Attacks (11 real), 6 spawns | stations 10 of 11, not-attack flags 2 of 2, spawns 3 of 6 | miss: "sure" from the steal chain, a new icon S15 27 m from the Defend's S9 (that link was wrong: moved to S15); spawn misses: new sp33 (fit 9 m off) ×2, sp8→sp10 on a vault run. likely 5/5, zone only 4/4, sure 1/2 |
| 2026-12-21 | 3 VODs, Kyoto (r6) + 2 Galaxy coin-ins (r5b) | 10 Attacks, 3 + 2 spawns | stations 10 of 10, spawns 3 of 3 (Kyoto) + 1 of 2 (Galaxy) | 9 from the chain (all Defends linked), 2 checked on frames (S5 sure, S5 likely); Kyoto's first spawn icons sp1–sp4 (3 "none" right, ✕ 0.5 / 15 / 6 m); Galaxy sp16 → sp17 (runner-up, 26 m apart, A behind at the drop-in); the user: a coin-in during our own Defend isn't the Attack's; the detector missed lamp 0:18:17 (fixed) |
| 2026-12-22 | luiboolin Kyoto Final (b1) + carnifex Galaxy 3 matches (b1) | 9 Attacks (+1 not-attack flag), 7 spawns | stations 8 of 9 (9 with the runner-up), not-attack flag 1 of 1, spawns 5 of 7 | Galaxy 4/4, spawns 2/2 (new sp28 "none" ✕ 2 m); Kyoto miss: B trilaterated from 210–222 m at 2.9 u/m between S1 and S4 (40 m apart), the 41 m reading at 3:47:00 said S4; spawn misses sp6, sp8 (new icons) both given sp1 although neither looked like sp1's photo; the user: the match drop-in is never an Attack's spawn (`attempts` fixed, 71 Attacks); 3:47:46 linked S1 vs 3:46:50 S4 asked |
| 2026-12-22 | MatoTM Monaco 0:24:18 (b1) | 4 Attacks (1 real), 1 spawn | station 1 of 1, not-attack flags 0 of 3, spawn 0 of 1 (runner-up right) | the 3 not-attacks: 4 s and 6 s ("too short") and one starting at our Cashout Complete ("suspended structure fell down"); under 10 s, 6 of 9 reviewed weren't attacks; sp18 failed on a bearing read with an assumed FOV; 0:29:01 linked S3 + new S33 12 m from the user's spot: asked |
| 2026-12-22 | commit + MatoTM, Nozomi-Citadel (b1) | 15 Attacks, 2 spawns | stations 15 of 15, spawns 2 of 2 | 9 chain (Sure) + 6 from frames (✕ 1–18 m); one 12 s attempt ending 5 s before the Finish "not an attack" (station right, flag missed) |
| 2026-12-22 | Perzzon, Appoh, impieux, Fortune Stadium (b1) | 18 Attacks (16 real), 11 spawns | stations 16 of 16, not-attack flags 2 of 2, spawns 10 of 11 (the miss the runner-up, 12 m apart) | the best round yet: spawn ✕ 1–11 m at 16.4 u/m; both not-attacks under 10 s / the box gone within seconds |
| 2026-12-21 | 3 VODs, Galaxy Estates (r5) | 10 Attacks (9 real), 3 spawns | stations 9 of 9, not-attack flag 1 of 1, spawns 3 of 3 | 6 from the chain, 3 from frames (S6 ×2 on an assumed anchor, S1); both "none" spawns = new sp27 (✕ ~7 m); long readings fit ~9.8 u/m (answers 8.8); the user asked for coin-in spawns: `spawn.py coins` added 3 (1 linked sp18 from the user's note) |
| 2026-12-19 | 4 VODs, Fangwai City (r4) | 22 Attacks (19 real), 10 spawns | stations 12 of 19 (13 with the runner-up), not-attack flags 2 of 3 (1 missed), spawns 1 of 10 (2 with the runner-up) | the scale: 10.9 u/m vs 13–15 on long readings FAILed the right answer in S8 (commit 3:02:12) and the S16 spawn fit, and in ~7 spawns (new sp24/25/26, sp6); 2 "sure" on S29 from the steal's Defend, linked S2 (asked); our box being stolen + going back = an Attack. sure 2/4, likely 2/4, zone only 2/2 |

## Score log

| Date | VOD | Defends checked | Right | Note |
|---|---|---|---|---|
| 2026-12-05 | Mato | 37 linked (30 with a guess by look) | 3 | before this knowledge: `station.py predict` alone |
| 2026-12-05 | carnifexGG | 44 predicted by reasoning (1 sure, 13 likely, 17 zone only, 13 guess) | ? | waiting for the user's review |
| 2026-12-07 | Appoh, Perzzon, impieux, carnifexGG, Mato (all maps) | 160 predicted by reasoning | 58 | sure 7 of 7 (chains from linked events); over half the misses at stations added in review |
| 2026-12-07 | · Fangwai City | 43 | 14 | zone right in 38 |
| 2026-12-07 | · Monaco | 36 | 12 | 18 of 24 misses at new S20–S29 |
| 2026-12-07 | · Skyway Stadium | 34 | 16 | 16 of 18 misses at new S11–S20 |
| 2026-12-07 | · Galaxy Estates | 30 | 13 | 10 of 17 misses at new S13–S19 |
| 2026-12-07 | · Nozomi-Citadel | 15 | 3 | Perzzon 1 of 10; scale was 12 u/m, really ~14 |
| 2026-12-07 | · Fortune Stadium | 2 | 0 | first map.md |
| 2026-12-08 | · Fortune Stadium round 1 (Appoh R1, impieux R2 + Final) | 8 | 6 | sure 2/2, likely 1/1, zone only 1/2, guess 2/3; both "none" right but ✕ 48 / 71 m off; scale 16.4 u/m |
| 2026-12-08 | · Fortune Stadium round 2 (Appoh R2 + Final, Perzzon R1) | 8 | 6 | likely 3/3, guess 3/5; zone 8/8; both misses' runner-up right (S3, "none" = new S14); ✕ 13 / 17 m off |
| 2026-12-08 | · Galaxy Estates (Appoh, impieux, carnifexGG; 12 old "none"s from 12-06) | 12 | 6 | sure 1/1, likely 2/3, zone only 2/3, guess 1/5; 6 right at new S20–S22 (✕ 9–33 m); 4 of 6 misses at icons added after the prediction; scale 8.8 |
| 2026-12-08 | · Skyway Stadium (Appoh, Perzzon, impieux; 10 old "none"s from 12-06) | 10 | 7 | likely 1/2, zone only 6/8; 7 right at new S21–S25 (✕ 2–66 m); misses S12, S5, S17 (S17 made after the prediction) |
| 2026-12-08 | · Monaco + Fangwai City (Perzzon, impieux; old "none"s) | 4 | 3 | Monaco 3/3 at new S30, S31 (✕ 42 / 42 / 180 m off); Fangwai "none" → S31, added after the prediction from another Defend |
| 2026-12-08 | · Fortune Stadium round 3 (Perzzon R2 + Final, Appoh R1 2:55) | 10 | 7 | likely 4/6, zone only 1/1, guess 2/3; zone 9/10; 4 "none"s right (new S15, S17; ✕ 31 / 14 m); misses S16 (new; ✕ 36 m, wrong jump pad) and S2 ×2 (runner-up; two SECTOR 6 signs) |
| 2026-12-08 | · Fortune Stadium round 4 (Perzzon R1 3:34, R2 3:46, Final 3:58) | 12 | 10 | likely 7/8, zone only 1/1, guess 2/3; zone 11/12; 2 "none"s right (new S18, ✕ 15 m); misses S2 (runner-up; S13 a third time) and S12 at 3:42:54 (S7, ✕ 172 m: distance read off a teammate's label) |
| 2026-12-09 | · Nozomi-Citadel (commit R1, R2, Final) | 11 | 10 | rescored after the twin merge (old S12 into S7, S13 into S9; 7/11 before): likely 4/4, zone only 4/4, guess 2/3; S11 at 9:35:26 ✕ 85 m off: zone carried over a redeploy, S11's billboard seen but not matched; scale 14.2 |
| 2026-12-09 | · Bernal round 1 (commit R1, R2, Final) | 8 | 5 | likely 2/2, zone only 1/1, guess 2/5; zone 8/8; 2 "none"s right (new S16, S17; ✕ 44 / 0 m); 3 misses all runner-up (S2, S8, S14; ✕ 44 / 31 / 16 m), all from map-image anchors on repeated features; S11 = Suspended Structures; scale 14.2 (n=1) |
| 2026-12-09 | · Las Vegas round 1 (Appoh R1, R2, Final) | 8 | 3 | likely 0/1, guess 3/7; zone 7/8; 3 misses at new S18, S19, S21 (✕ 37 / 35 / 1 m), 2 runner-up right (S4, S3; ✕ 37 / 25 m); "none" right at new S20 (✕ 12 m); scale 14.7 u/m |
| 2026-12-09 | · Kyoto round 1 (Perzzon, Appoh, impieux R1) | 10 | 10 | all "none" (no icons; new S1–S7), all guess; ✕ 0–181 m off, only S6 placed right (red pavilion); scale assumed 4.5–5 u/m, really 2.7; pagoda distances judged 3–7× short |
| 2026-12-09 | · SYS-HORIZON round 1 (Perzzon R1, R2, Final) | 9 | 9 | all "none" (no icons; new S1–S7); sure 1/1, likely 1/1, zone only 1/1, guess 6/6; zone 4/9; ✕ 19–155 m (7 over 45 m): map 180° off, scale assumed 11–12 (really ~19), a pinned VAULT marker read as a bearing; scale 18.9 |
| 2026-12-09 | · Seoul round 1 (commit R2 6:04, R2 11:36, carnifexGG R1 2:34) | 9 | 9 | all "none" (no icons; new S1–S6); guess 9/9; zone 5/9; ✕ 14–186 m (median 105): colour-matched anchors on the pre-rework image, "아파트 101" read as Apartments, 2:41 copied 2:35's spot; scale 14.2 (11 assumed) |
| 2026-12-09 | · Bernal round 2 (Perzzon R1, R2, Final) | 8 | 5 | likely 5/6, guess 0/2; zone 7/8; hits ✕ 0–2 m; misses S5 (runner-up; ✕ 23 m, FINALS wall seen from another roof), S9 (✕ 103 m, Gateway jump missed), new S18 (✕ 20 m, teammate label read as the marker); S10 = Suspended Structures; scale 12.7 |
| 2026-12-09 | · Kyoto round 2 (carnifexGG R1, R2, Final) | 10 | 10 | likely 5/5, guess 5/5; zone 9/10; 4 "none"s right (new S8–S11; S9, S10 on Suspended Structures; ✕ 29 / 9 / 41 / 93 m); S5 at 0:47:29 ✕ 24 m; screen bearings ~1.7× too narrow on this stream (FOV ~130°); scale 2.9 |
| 2026-12-09 | · Nozomi-Citadel round 2 (commit R1, R2, Final 1:58–2:28) | 8 | 5 | 3/8 before the S6 + S10 merge; likely 1/3, zone only 3/4, guess 1/1; zone 7/8; 3 misses all at new S14–S16 (✕ 38 / 38 / 56 m), no runner-up right: a station's tell copied at another station; scale 14 (script 10.7 from short readings) |
| 2026-12-09 | · SYS-HORIZON round 2 (commit R1, R2, Final) | 10 | 7 | likely 2/5, zone only 1/1, guess 4/4; zone 10/10; 2 "none"s right (new S8; ✕ 7 / 22 m); 3 misses all S2 → new S9 (✕ 60–61 m, runner-up S5 wrong): the S2-photo corridor repeats in the Library's west block; scale 15.3 (was 18.9) |
| 2026-12-09 | · Seoul round 2 (commit R1 5:52, carnifex R2 2:45 + Final 2:55) | 8 | 8 | likely 3/3, guess 5/5; zone 7/8; 5 "none"s right at new S7–S10 (✕ 3 / 26 (S8 moving) / 42 / 20 / 18 m); S2 ✕ 0–1 m, S6 ✕ 24 m; script scale 10.0 (short readings), long readings 12–14 |
| 2026-12-09 | · Las Vegas round 2 (commit R1, R2, Final) | 12 (+1 unanswered) | 5 | likely 1/2, zone only 2/2, guess 2/8; zone 11/12; hits ✕ 1–7 m; 6 of 7 misses "none" at existing icons (✕ 24–62 m), runner-up right ×3; assumed anchors 21–55 m off, readings fit within ~10 %; scale 13.1 (n=7), long reading 14.9 |
| 2026-12-15 | · Kyoto round 3 (lamp R1 + R2, Appoh R2 + Final, Perzzon R2 + Final, carnifex Final; 12-10 predictions) | 15 | 14 | likely 0/1, guess 14/14; zone 12/15; 14 "none"s right at new S12–S17 (✕ 6–80 m; 7:49:42 / 4:12:40 relinked by the user from S2 / S4 to the platforms S16 / new S17); miss S9 (✕ 57 m, pagoda depth); S8 runner-up for all 6 S14s; FOV carnifex ~125°, lamp ~120°; scale 2.9 |
| 2026-12-15 | · Bernal round 3 (commit R2 11:01 + Final 11:12, Perzzon R1 3:02, Appoh R2 2:36, digcron R1 1:57 + 1:58; 12-10 predictions) | 6 | 4 | likely 1/1, zone only 1/1, guess 2/4; 4 right at new S19–S21 (✕ 1–16 m); 2 misses "none" from assumed anchors at existing icons (S11 runner-up, ✕ 16 m, decor read as another box; S12 never named, ✕ 32 m); ground scale ~12 |
| 2026-12-15 | · SYS-HORIZON round 3 (digcron R1 2:57, Final 3:23) | 2 | 2 | both "none" at new S10, S11; ✕ 30 / 140 m: spot from a later frame though the box was 7 m away at the start; Campus hall read as Art Gallery, anchor = C assumed at S7 |
| 2026-12-15 | · Fangwai + Seoul (commit R1 4:48 – Final 5:09; Final 6:17–6:20) | 7 | 4 | likely 3/3, zone only 1/1, guess 0/3; zone 7/7; all 3 misses `none` at existing icons from assumed anchors (Fangwai S12, S14 ✕ 61 / 70 m, one shared wrong tower spot; Seoul S7 ✕ ~29 m); runner-up right 1/3; hits ✕ 3–15 m |
| 2026-12-15 | · Las Vegas round 3 + Galaxy Estates (impieux Sandstorm R2 1:39:04; commit Final 1:39:20) | 2 | 1 | guess 1/2; zone 2/2; Galaxy "none" right at new S23 (✕ 4 m, five readings agreed); Las Vegas "none" was S2 (✕ ~41 m, runner-up S16 wrong): a bottom-band (behind) marker read as ahead-left |
| 2026-12-15 | · Fortune Stadium (commit 0:37:26, 4:27:56) | 2 | 2 | both S1, from the chain (Attack / steal timing); ✕ 1 / 24 m; no "How I found it" |
| 2026-12-15 | **All 6 misses this review: `none` from an assumed anchor at an existing icon** → `station.py apply` now skips such a `none` (`player.anchor_kind`) | 34 | 30 | after the user's Kyoto relinks (28 before) |
| 2026-12-16 | · Fortune Stadium round 5 (lostboy 3:50:46, luiboolin 1:10:13 + 4:07:48, aztract 1:10:10) | 4 | 2 | likely 1/1, guess 1/3; zone 4/4; both misses "none"-as-runner-up right at new S20 / S19 (✕ 2 / 7 m), the pick forced onto S17 / S7 (41 / 28 m) by the assumed-anchor rule; hits ✕ 2 / 14 m; scale 16.1 |
| 2026-12-16 | · Kyoto round 4 (digcron R2 3:48:39, luiboolin Final 3:43:48, notbubbaa_ Final 1:03:49) | 3 | 1 | guess 1/3; zone 3/3; both misses' runner-up none right at new S18, S19 (✕ 2 / 9 m), blocked by the assumed-anchor rule (picked S13 37 m, S15 155 m off); S10 right at ✕ 26 m (on a structure); set's check used 12 u/m on Kyoto |
| 2026-12-16 | · Bernal + Seoul (aztract R1 0:11:05 Suspended Structures; R1 0:39:45) | 2 | 1 | likely 1/2; zone 2/2; Bernal S4 → new S22 (the bell tower, ✕ 32 m; runner-up "none" right, 15 m): S4's own dome seen standing apart, explained away; Seoul S6 ✕ 6 m, the scaffold deck above the roof = S6 (one icon at every height) |
| 2026-12-16 | · Skyway Stadium (LostBoyKaleido High Rise Final 7:30:48, notBubbaa R2 0:17:02) | 2 | 2 | zone only 2/2; both S2; runner-ups "none" for a second Open Office station: S2's box moves (atrium, INFO DESK room, blue SKYWAY roof), one icon per building; ✕ 25 m (roof, assumed spot) / 0 m (at = icon) |
| 2026-12-16 | **All 4 misses: a right `none` (runner-up) forced onto an icon by the 2026-12-15 rule** → `apply` accepts `none` with `player.independent_checks`; `set` uses each map's scale | 11 | 6 | 5 of the 5 misses at new icons |
| 2026-12-18 | · Seoul round 5 (perzzon12 Final 2:03:35, R1 7:30:19 + 7:33:12) | 3 | 2 | guess 2/3; zone 2/3; 2 "none"s right at new S11, S12 (✕ 1 / 74 m); miss S4 (runner-up, ✕ 34 m): anchored on a GIMBAP PAL kiosk that repeats, checks that leaned on the anchor; 7:33's bearings from edge-pinned markers and a hidden compass; scale 14 |
| 2026-12-18 | · Monaco (uni_ R1 1:10:13; grad R1 0:05:15, Final 0:24:38) | 3 | 2 | likely 0/1, guess 2/2; zone 3/3; 2 "none"s right at new S32 (✕ 5 / 12 m) via independent_checks; miss S23 (runner-up; ✕ 24 m): start's 14 m was a teammate label, "confirmed" anchor at the cylinder ~20 m away, a 40–70 % scale misfit read as ruling S23 out; no compass; scale 11.0 |
| 2026-12-18 | · Las Vegas round 4 (grad R2 2:59:15, perzzon12 Final 3:22:31) | 2 | 2 | likely 1/1, guess 1/1; zone 2/2; both "none" right at new S24, S23 (✕ 3.5 / 10.5 m at 14.7); S24 placed from the re-found impieux photo spot; S23's at from short readings, the 34 m landing-roof reading unused; scale 14.4 long |
| 2026-12-18 | · SYS-HORIZON batch 3 (balise Final 1:17:05, perzzon12 Final 2:42:24) | 2 | 2 | likely 1/1, guess 1/1; zone 2/2; both "none" (independent checks) right at new S17 (Art Gallery's first icon), S16 (Campus courtyard N); ✕ 8 / 3 m; long readings fit 15.3 (script now 11.4) |
| 2026-12-18 | · Bernal + Fortune Stadium (perzzon12 R1 4:08:51; uni_ R2 3:10:27) | 2 | 1 | guess 1/2; Bernal "none" right at new S23 (Shopping District's first icon), ✕ 33 m: teammate label 23 m read as B, green FINALS buildings anchored to Small Park's copy, marker drawn over a doorway read as the box; Fortune "none" vs S9 (user: very low confidence), ✕ 29 m, runner-up S13 |
| 2026-12-18 | · Kyoto round 5 (EkaZo Final 1:05:48) | 1 | 0 | guess 0/1; zone 0/1; "none" in Residential was S4 (✕ 81 m, runner-up S2 wrong): right hall anchor carried 11 s past a zipline (A 121 → 33 m); the 121 m reading at the hall lands 6 m from S4; scale 2.8 held |
| 2026-12-18 | **Batch 3: all 13 predicted "none"; 9 right at 8 new icons (✕ ≤ 12 m in 6), 4 misses at existing icons (2 runner-up)** → independent checks must hold across the anchor's error; teammate labels (3rd time); re-place after a fast distance drop | 13 | 9 | |
