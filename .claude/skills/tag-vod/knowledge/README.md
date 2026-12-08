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
    `2026-12-03_twitch_2948184012`, carnifexGG `2026-12-04_twitch_2948777350`.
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
   a fresh `stations.jpg` if many changed (see `general.md` → "Tools").
5. Add a line to the score log below.
6. Tell the user what was learned, briefly, and what's still unclear (questions for them).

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
