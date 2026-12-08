# Tagging creator VODs

Before the user reviews another creator's VOD in the map tool (`app/`), I pre-fill it with
timestamps; the user then links each one to its place on the map. Last updated 2026-12-05.

- **How to run it:** the `tag-vod` skill (`.claude/skills/tag-vod/SKILL.md`).
- **What counts as each event:** `.claude/skills/tag-vod/conventions.md`.
- This file: what's built, the state of each VOD, the rules learned the hard way, and what's next.

## What gets tagged

Only **Cashout** and **Ranked Cashout** matches; other modes get nothing.

- **`Start`** (one per match): the match's `map` and `match: { gameMode, class, specialization,
  weapon, gadgets[3], round, variant, unsure?, note? }`. `round` is Round 1 / Round 2 / Final;
  `variant` is the arena variant (wiki names: Standard Issue, Suspended Structures, …); `unsure`
  lists best-guess fields.
- **`Finish`** (one per match): `result`: "Qualified", "Winner", or the placement ("3rd place").
- **`Spawn`**: the match start and each respawn after our team wipe, as
  `{ pending: 'spawn', map }` with no link.
- **Match events**, as `{ tag, map, why }` with no link (the user picks the icon):
  - Moments: Enemy Team Wiped, Our Team Wiped, Team Started Cashout, Cashout Complete, Team Opened
    Vault, Team Stole a Cashout.
  - Phases, with an `end`: Cashout Defend, Cashout Attack.
  - Second pass: Enemy Appears (`enemy-appears.py`), at most one per stretch of a Defend. It links
    to an Enemy icon.
- **Not tagged:** Vault / Cashout Station sightings (the user marks those).

## Timestamps must match the video the app plays

The tagging scripts read the video with ffmpeg, which counts time from the file's first frame. The
app plays the same file in the browser, which counts from the file's internal clock. These agree
only when the file **starts at 0**.

MatoTM's download started at 62.0 s, so every tag showed up 62 s early in the app (a Spawn on the
loading screen). Twitch's own playlist starts at 0 and is 11,370.95 s long, the same as the file
once it starts at 0, so Twitch `?t=` links now line up too. yt-dlp had reported 62 s more.

What keeps it right now:
- **`vod.py download`** rewrites a file that doesn't start at 0 (`vod.py zero FILE`: a stream
  copy, seconds even for a 3 h VOD, every frame kept). The tags made from it then already match
  the app.
- **`vod.py merge` and `update`** refuse a video that doesn't start at 0, or that has a tag after
  its end. `merge` stores the file's real length as `duration`, not yt-dlp's.
- **`vod.py check [KEY ...]`** runs the same check on VODs already in `map-data.json` (and fixes
  `duration`). All 7 tagged VODs pass it (2026-12-05).
- **After a merge**, seek the app's video (headless Chrome on a copy of the app) to one Spawn and
  one Finish and check they land on the drop-in and the result banner.
- For a YouTube VOD the app plays the embed and the tags come from
  `vod_review/youtube/source/<id>.mp4`; the same rule applies to that file.

## Tagged VODs

| VOD (key in `map-data.json`) | Length | Matches | Has |
|---|---|---|---|
| lamp, `2026-11-18_twitch_2932592999.mp4` | 55 min | 2 | events |
| Appoh, `2026-11-22_twitch_2937768620.mp4` | 7:08 | 34 | events |
| Perzzon, `2026-11-25_twitch_2940202040.mp4` | 8:03 | 39 | events |
| commit, `2026-12-01_yt_bZsmUqUAiNw` | 11:55 | 54 | events |
| MatoTM, `2026-12-03_twitch_2948315636.mp4` | 3:09 | 14 | events, Enemy Appears (with feedback panel), station predictions |
| impieux, `2026-12-03_twitch_2948184012.mp4` | 7:20 | 34 | events |
| carnifexGG, `2026-12-04_twitch_2948777350.mp4` | 7:04 | 34 | events, station predictions by reasoning (44, waiting for review) |

"Events" means Start / Finish with round, result and loadout, plus Spawns, match events and phases.
Copies of what was merged are in `vod_review/<key>.tags.json` (and `.events.json` for the 12-02
pass on the first four, `.enemy-appears.json` for MatoTM).

- **Left alone, on the user's orders:** EkaZo's `2026-11-18_yt_GaTOtOUnEds` and commit's
  `2026-11-25_yt_RBOcoevyM50` have one Start/Finish per whole tournament. They get no rounds,
  events or splitting.
- **Couldn't download:** Twitch 2934613784 is subscriber-only. `vod.py` has no cookie option
  (yt-dlp's `--cookies-from-browser` would work if the user is subscribed).
- **Maps with missing icons:** Kyoto has none. Seoul and SYS-HORIZON have spawns but no vaults
  or stations. Everything there is "place new".

## The pipeline (`tag-vod` skill)

probe → the user allows hosts → download → `vod-mapper` (match list) → `vod-tagger`s in parallel →
`vod.py combine` (checks) → `vod.py merge` (or `update` for a VOD already in the app) → optional
second passes (`enemy-appears.py`, `station.py`).

Scripts in `.claude/skills/tag-vod/scripts/`:
- `vod.py`: probe, download, zero, avatar, combine, merge, update, check, propagate.
- `ocr-scan.py` + `ocr.swift`: 1 fps on-screen text (macOS Vision), the base of every rule.
- `scoreboard.py`: who holds a cashout, second by second.
- `events.py`: candidate events for a match (with `--scoreboard`, the phases).
- `structure.py`: the match list from a quick pass. `frames.py`, `sheets.py`: frames and contact
  sheets to confirm by eye.
- `enemy-appears.py` + `bars.swift`: Enemy Appears from enemy health bars and hits we take (the
  kill feed was dropped 2026-12-05, at the user's request).
- `station.py` + `fprint.swift`: station predictions (below): predict, report, evidence, todo,
  frames, set, apply.

Pixel work is Swift fed raw frames by ffmpeg: there's no numpy / PIL, and PyPI is blocked by the
proxy.

### Rules that still apply

- **Hosts:** each Twitch VOD has its own `*.cloudfront.net` stream host, and `probe` lists it.
  The user allows hosts in the ACC Dashboard; I never edit the allowlist.
- **Channel name:** take it from `uploader_id` / `login`, not the stream title (which can hold
  emote names).
- **Downloads:** run them in a Supacode tab, one command per tab (never built by zsh word
  splitting). Wait until yt-dlp's `.temp.mp4` remux is gone before closing the tab. `ps` is
  blocked, so check the file and the log instead.
- **Agents:**
  - Use fresh agents with a short brief, 6–12 matches each. One agent per long VOD (or a fork of
    the main session) runs out of context.
  - Keep every command under ~5 min. Up to ~10 taggers at once is fine on this Mac.
  - Taggers find match boundaries themselves; the mapper's ranges can be off by a minute or two.
- **Loadouts** come from the in-match HUD, not the pre-match screen (it can show the last match's
  kit).
- **Writing `map-data.json`:** the server refuses saves from a tab loaded before a script wrote
  the file ("Reload the page"). Tell the user to reload after every merge or update. Say plainly
  what's merged and what was only tried on a copy.
- **Testing the app on a copy:** copy `app/` to `/tmp/apptest/`, add a `maps/` symlink, and give
  it a `vod_review/` holding symlinks to single videos (the server writes `.txt` files there).
  Run it on another `PORT` and drive headless Chrome over its DevTools port
  (`/tmp/apptest/drive.mjs`, in `/tmp`, so it may need rewriting).
- **Don't pipe a long script through `head`:** it stops the script.

### Known gaps in the tags

- Overlays (chat, alerts, face cam) can cover the scoreboard, kill feed or round label. Most of
  commit's phases were rebuilt by hand because of its chat overlay.
- Monaco's yellow backgrounds can fake `+ $N` scoreboard bars.
- "Near station" Attacks start 6–29 s off: the cashout marker distance is often unread at 1 fps.
- A cashout still running at 0:00 is tagged as a Defend to the finish, with no complete.
- Spot-checks after the 12-02 pass: 44 of 50 random tags right and no false events; 5 of the 6
  misses were near-station Attacks.

## In the app (VOD Review)

- **Creator VODs:** YouTube (plays in the embed) and Twitch (a local file in `vod_review/`), each
  with matches between Start and Finish, a creator picker (logo in `vod_review/logos/`), and
  collapsible matches.
- **Arena variant:** `vod.py variants [KEY ...]` reads it off the pre-match screen (top right,
  ~70–20 s before the Start; a zoomed, high-contrast crop when it's faint) into `match.variant`.
  Run 2026-12-05 on all 7 tagged VODs: 214 of 215 matches (Perzzon's first starts 10 s into its
  VOD, so no pre-match screen). Bernal's reads "SUSPENDED SPONSOR STRUCTURES". The Start form
  has an Arena variant box; the Matches tab picks it as step 2, with the wiki's icons
  (`app/public/picker/variants/`).
- **Start / Finish:** the Start row shows map · variant · round · mode · loadout (`?` = best guess, the
  note on hover), and opening it gives editable fields. Changing a match's map moves its unlinked
  tags along. The Finish row shows the result, and opening it gives a Result box.
- **Unlinked tags:** a dashed "location not set" / "icon not set" chip, with the `why` on hover.
  Doubtful ones get a yellow "check it" chip. Opening one switches to its map and highlights the
  allowed icon button (`TAG_ICONS`: Enemy Appears links only to an Enemy icon). Linking clears
  `pending` / `map`; `tag` stays. The hosted site hides unlinked tags.
- **Phases** show as a time range with ▶ and End buttons.
- **Editing while playing:** a timestamp opened for editing stays open through play / pause (to
  mark clue moments). Another timestamp or **＋ New** (after 10 ») replaces it.
- **Cashout Defend station panel** (built 2026-12-05; the user reviewed all of MatoTM's Defends with it):
  - **Predicted station:** the guess, its `why`, and **Use prediction**. Once linked, it shows
    ✓ right or ✗ wrong.
  - **On the map:** a dashed blue "predicted" ring, with Cashout Stations made visible.
  - **How I found it:** 7 clue chips, a note and **＋ Mark clue moment**, stored as
    `howFound: { clues, note, moments }`.
- **Enemy Appears feedback panel** (built 2026-12-05; the user checked 47 of MatoTM's 49 with it):
  - **Detected:** the time the detector found (`predicted: { t }`, kept by `vod.py merge` /
    `update`), its `why`, and how far off it is once moved ("3.2 s late").
  - **Is it right?:** ✓ Right, ✗ No enemy (`verdict: right / false`; both put it back at the
    detected time), and **Actual is now**, which moves it to the real first sighting
    (`verdict: moved` on save). A "no enemy" one shows a struck-through "no enemy" chip.
  - **How I spotted it:** clue chips (saw them, health bar, we got hit, kill feed, sound, ping,
    something else), a note and clue moments, in `howFound`, as on a Defend.
  - **`enemy-appears.py report KEY [--frames DIR]`** reads it back: each checked one, per source
    (health bar / hit / kill feed) how many were real and the median time error, the clues, and
    the **misses**: timestamps the user made and linked to an Enemy icon inside a Defend, more
    than 3 s from any detection. `vod.py update` won't re-add one the user moved.
  - MatoTM's 49 got `predicted` backfilled (none were linked yet).
- **Predictions to review** (built 2026-12-06): a Defend with a predicted station is reviewed once
  linked; an Enemy Appears once it has a verdict or a link.
  - In the timestamp list, an unreviewed one has a blue tint and a **REVIEW** badge, and a reviewed
    one a green ✓. A match's Start shows "N to review" or "✓ predictions".
  - The Matches tab has a filter (All / Predictions to review / Predictions reviewed) and the same
    chip on each match. This is separate from "Mark reviewed", which marks a whole match as done.
  - On 2026-12-06: carnifexGG had 44 to review, and MatoTM 2 (12 of its matches were done).

## Station of a Cashout Defend

**Knowledge** (built 2026-12-05 from the user's review of MatoTM's 37 Defends):
`.claude/skills/tag-vod/knowledge/`: `README.md` (how to recall it when predicting and how to
record new answers), `general.md` (timings, same-cashout rules, the HUD, weak clues), and per
map `maps/<Map>/map.md` (zones, landmarks with coordinates, every station, mistakes),
`maps/<Map>/<Variant>.md`, `stations.jpg` (numbered map) and `photos/` (the user's clue frames).
Predictions are now made by Claude reasoning from it (`station.py todo / frames / set`);
`station.py predict`'s guess by look is only a hint. `station.py evidence` gathers the user's
answers per map for the next update.

- **The user's answers (2026-12-05), recorded in the knowledge:** a station on a variant's
  structure is always its own icon; Monaco's S8 and S9 are in buildings, S6 under a canopy, S12
  inside the construction building; Up Down Left Right = Suspended Structures + Moving Platforms
  (a station there is one or the other). Galaxy's duplicate S10 was deleted and its one link moved
  to the station kept (now S10; the later ones shift down one).
- **First test, carnifexGG (2026-12-05):** all 44 unlinked Defends on Fangwai (27), Monaco (8)
  and Skyway (9) predicted by 5 fresh agents, each following `knowledge/README.md` → Recall and
  writing a JSON file that `station.py apply KEY FILE...` wrote in one go (agents mustn't write
  `map-data.json` at the same time). Confidence: 1 sure, 13 likely, 17 zone only, 13 guess.
  Things they noticed are in each map file's **"To check"** section (`[mine]`, unconfirmed):
  e.g. an office block north-east of Fangwai's temple that may hold a station not on the map,
  which Skyway Estate station is the mansion (S4 or S9), and HUD metres ≈ map units ÷ 10 on
  Monaco. Hard parts: night rounds, a small stream layout early on, teammates starting the
  cashout far away.

**`station.py predict KEY`** writes `predicted: { map, poi, why }` on each unlinked Defend:
- If another event of the same cashout is linked (the `vod.py` chains), it uses that station.
- Otherwise it goes by look: Vision feature prints of the Defend's first ~18 s, compared with
  frames at every linked station event on that map (in any VOD with a local video).
- A map with fewer than two linked stations gets no guess.
- A linked Defend's prediction is never changed. Frames and prints are cached in
  `~/.cache/tag-vod/station/`.

**`station.py report KEY [--frames DIR]`** reads back predicted vs actual, the clues used and
notes, and saves a frame of every clue moment.

- **MatoTM:** 30 guesses (Fangwai 14, Monaco 13, Nozomi-Citadel 3) and 9 Skyway Defends with no
  guess.
  - Nearly all are weak: the top two scores are usually within 0.02, and stations with many
    linked frames (Cashout Station 6 on Fangwai and Monaco) are favoured.
  - On older Fangwai VODs, the by-look method got the right station first 3 times in 9.
- **Tried and not good enough:** OCR of signs (it reads HUD words), and the distance to the other
  active cashout's marker alone (leaves 6–21 of 21 stations, and is wrong 5 times in 16).
- **`vod.py propagate KEY`** links the rest of a cashout's chain (Defend, the start or steal
  pop-up, Complete, and the Attack after our cashout was stolen) from one link; 33 of the 35
  chains the user linked agree. A dry run would link 7 timestamps in impieux's and Perzzon's
  VODs. **It hasn't been run for real: waiting on the user.**

## Not committed yet

Everything up to the arena variants is in commit `a1d9a28`. Since then (2026-12-05):
- `.claude/skills/tag-vod/knowledge/` (new, 7.3 MB with photos and maps);
- `station.py` (evidence, todo, frames, set, apply), `enemy-appears.py` (no kill feed),
  `SKILL.md`, `conventions.md`, this file;
- `map-data.json`: Galaxy's duplicate station removed, carnifexGG's 44 predictions.

## Next

1. **The user reviews carnifexGG's 44 Defend predictions** in VOD Review (link the actual
   station, "How I found it", notes). Matches → "Predictions to review" lists the matches left.
   Enemy Appears waits until this is done (the user's call, 2026-12-06). Then **record** (`knowledge/README.md` → Record):
   `station.py report 2026-12-04_twitch_2948777350.mp4`, `station.py evidence --photos`, look at
   the photos, update the map files and their "To check" lists, and add the score to the log.
   Then predict **impieux's** 36 (Fangwai 15, Monaco 11, Skyway 10) with the improved knowledge.
2. **Compass heading:** find the N / E / S / W letters in the compass strip by pixel template
   (2.2 px per degree, heading at x = 960), then use distance + bearing to the other active
   cashout. Calibrate each map's north from the linked Defends.
3. **Enemy Appears on impieux's and carnifexGG's VODs**, now without the kill feed (the user's
   review of MatoTM's 47: health bars and hits are what they want; `conventions.md`). It needs
   their OCR TSVs in `/tmp/tag-vod/<key>/tagger*/`, which won't survive a reboot.
4. **Near-station Attacks:** start at the first marker reading ≤ 30 m after landing (not on the
   respawn camera), and split an Attack when its cashout moves to a third team.
5. **Decide on `propagate`** (the user's call).
6. **A confidence per event**, beyond "check it".
7. **Delete the backup** `/tmp/tag-vod/mato_original_start62.mp4` (10 GB) once the user is happy
   with MatoTM's timing.
