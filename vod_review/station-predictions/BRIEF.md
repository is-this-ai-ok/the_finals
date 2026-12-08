# Predict the Cashout Station of each Cashout Defend in ONE match

> Superseded on 2026-12-07 by the `station-predictor` agent (`.claude/agents/station-predictor.md`) and section 5 of the tag-vod skill.


Repo: /Users/eugine_kang/Documents/hobby/The Finals. Skill folder: .claude/skills/tag-vod/.

1. Read `.claude/skills/tag-vod/knowledge/README.md` and follow its **Recall** section exactly:
   `general.md`, then `maps/<Map>/map.md`, then `maps/<Map>/<Variant>.md` if it exists, and look at
   `maps/<Map>/stations.jpg`.
2. `python3 .claude/skills/tag-vod/scripts/station.py todo KEY` lists the VOD's unlinked Defends; only
   do the Defend times given below (this match). For each one:
   `python3 .claude/skills/tag-vod/scripts/station.py frames KEY T` and look at `sheet.jpg` and single
   frames. Use the same-cashout rule first (another Defend in this match on the same cashout =
   same station).
3. **Do NOT run `station.py set` or `apply`, and do NOT edit map-data.json or any knowledge file**: the
   user is editing map-data.json in the app right now.
4. **Position first, then the station.** For each Defend, as the user does in their notes:
   - pick a clue frame and place the **player**: grid x, y and facing (landmark + compass);
   - from the **marker** (its distance, and its side of the screen with the compass) place the
     **station**: grid x, y, using the map's scale (`station.py scale <Map>` gives grid units per
     HUD metre; HUD metres include height);
   - then the icon nearest that spot that fits the frames. If no icon is close (more than ~15 m
     from your spot) or none fits, answer `"none"`: a new station is a real answer (over half of
     the misses on 2026-12-07 were at stations with no icon yet).
   Write the result to the OUTPUT file given below, a JSON list, one entry per Defend:
   `[{"t": <Defend start, seconds, as in todo>, "station": "<number, e.g. 14>" | "none",
   "runner_up": "<number>" (your second choice, if any), "at": [x, y] (the station's estimated
   grid spot), "player": {"t": "<H:MM:SS of the clue frame>", "x": .., "y": .., "facing": "<e.g. SW>"},
   "why": "<frames seen, the knowledge entry it matches, and: sure / likely / zone only / guess>"}]`.
   Always give `at` and `player` (a rough spot beats none: the app draws it for the user).
5. Keep every command under ~5 min. Don't pipe long scripts through `head`.
6. Write your "To check" notes (unconfirmed observations only; skip if none) to your OWN file: the
   OUTPUT path with `.json` replaced by `.notes.md`, starting with a heading `## <match label>`.
   Other agents run at the same time: never write to `notes.md` (read it only).
7. Final reply (short): one line per Defend (time, station, confidence), then any "To check" notes
   (things noticed that the map's knowledge doesn't have, marked as unconfirmed).
