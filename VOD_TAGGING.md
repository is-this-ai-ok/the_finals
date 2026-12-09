# Tagging creator VODs

Before the user reviews another creator's VOD in the map tool (`app/`), I pre-fill it with
timestamps; the user then links each one to its place on the map. Last updated 2026-12-09.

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
| carnifexGG, `2026-12-04_twitch_2948777350.mp4` | 7:04 | 34 | events, station predictions (reviewed) |
| **the user's own**, `2026-12-07_rec_22-15-34.mp4` | 38 min | 3 | events (2026-12-08; Skyway ×2, Fangwai, Ranked) |
| **the user's own**, `2026-12-07_rec_18-56-53.mp4` | 1:51 | 8 | events (2026-12-08 night, 173 timestamps; Fortune, Skyway, Nozomi, Fangwai ×2, Monaco ×3) |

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

## The user's own screen recordings (2026-12-08)

Long OBS sessions in `screen_recording/` (4K30, H.264) are tagged like a creator's VOD, minus
probe / download:
- **Hard-link** each into `vod_review/<date>_rec_<HH-MM-SS>.mp4` (`ln`: no extra space; the
  original stays for `edit-match-recordings`).
- **Merge** with `vod.py merge TAGS.json vod_review/<key> is-this-ai-ok`: source `recording`,
  key = the file name. The creator logo is the user's avatar, `vod_review/logos/is-this-ai-ok.png`
  (from `is_this_ai_ok/social_network/brand_v2/out/01-face-neutral-bg-map-avatar.png`).
- **App / server:** `recording` is a creator-style VOD (`hasMatches`, the VOD list shows "My
  recording"; `server.js` writes its `.txt` without the extra "00:00 Start").
- Tell the agents the frames are 4K, so they scale them down (relative crops).
- First recording, maps played: Fortune, Skyway, Nozomi, Fangwai ×2, Monaco ×3 (won the Final),
  unranked; second: Skyway ×2, Fangwai, Ranked.

**The plan (the user's):** build the station knowledge from creators' VODs first, then test the
predictions on the user's own recordings, starting with their Fortune match (first recording,
~3:20).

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
- A "near station" Attack can be our own next cashout: after a Complete the team walks up to the
  next station and its $N marker reads close. Appoh 4:06:08 (Kyoto) was one; deleted
  2026-12-09. A Team Started Cashout at that marker within ~45 s means it wasn't an Attack.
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

### Prediction rounds (2026-12-08)

Rounds of **3 matches on one map**, each reviewed and recorded before the next (`SKILL.md` →
Predicted stations). Fortune Stadium, from creators' VODs only:

| Round | Matches | Right | Notes |
|---|---|---|---|
| 1 | Appoh R1, impieux R2 + Final | 6 / 8 | 2 copied from user-linked events; both "none"s right but ✕ 48 / 71 m off; new S12, S13 |
| 2 | Appoh R2 + Final, Perzzon R1 | 6 / 8 | zone 8/8; both misses had the runner-up right; new S14 |
| 3 | Perzzon R2 + Final, Appoh R1 | 7 / 10 | 4 "none"s right (new S15, S17); miss at new S16 (wrong jump pad) |
| 4 | Perzzon's 2nd tournament (R1, R2, Final) | 10 / 12 | 1 runner-up (S2 vs S13 again), 1 miss (S7 for S12: distance read off a teammate's label); new S18. Recorded 2026-12-08 night |

**Evaluated predictions per map** (Defends predicted by Claude and linked by the user), at the
end of the day: Fangwai 58, Monaco 52, Skyway 44, Galaxy 42, **Fortune 40**, Nozomi 18, and 0 on
Bernal, Las Vegas, Kyoto, SYS-HORIZON, Seoul. The user's target: **40 on every map**. Older
"none" predictions reviewed the same day: Galaxy 6/12, Skyway 7/10, Monaco 3/3, Fangwai 0/1 (most
misses at icons added after the prediction was made).

**What changed in the process:**
- **The record step** (`SKILL.md`, `knowledge/README.md`, `station-recorder.md`) now always
  includes an analysis of what the predictors could do better (every miss and every badly placed
  ✕), changes to `station-predictor.md`, and a redraw of `stations.jpg` whenever a station was
  added or moved. The recorder edits only its map's files; the main session merges the rest.
- **`station.py stale [MAP]`**: old predictions a newer icon may answer (a "none" with a new icon
  within ~35 m of its ✕, or a pick with a newer icon nearer). Run it before every review / round.
- **`station.py set` / `apply` refuse a "none" without `at`** (the app draws it; `stale` needs it).
- **New rules in `general.md` / the predictor's steps** (from the reviews): zone by its look
  first, and the look beats geometry; a named anchor with its source tag ([mine] / assumed caps
  it at "guess" unless a ≤ 15 m marker or two independent checks fit); never anchor on a vault's
  HUD number, an unlinked station or earlier agents' notes; name which copy of a repeated landmark
  (jump pads, SECTOR signs); position and marker from the same frame; per-candidate checks: > 20 %
  distance or > 15° bearing off = failed; trust distance over screen side; two candidates within
  15° are told apart only by distance; placing allowance 5 m + 20 % of the projected distance
  before answering "none"; a zone with no icon is still the answer's zone; other variants' icons
  within 15 m; moving-platform icons; always `station.py scale`, never a fixed number.
- **`stations.jpg` redraw recipe** (`general.md` → Tools): the app on a copy in `/tmp/apptest`
  (labels S<n> / sp<n>, `settings` forced to show spawns and zones, `lastMap` set in index.html),
  port 5199 in a Supacode tab, headless Chrome screenshot. The test server's tab gets closed now
  and then: check `curl localhost:5199` (200) before a screenshot, or the image is blank.
- **Starter knowledge** for Bernal, Las Vegas, Kyoto, SYS-HORIZON, Seoul (`knowledge/maps/<Map>/`:
  map.md with zones and their grid extents, icons, vaults, scale, variants; stations.jpg). Kyoto,
  SYS-HORIZON and Seoul have **no station icons**: every answer there is "none" + `at`, and the
  user places the icons. Kyoto's grid is ~1600 units across (expect ~4–7 units/m). Seoul was
  reworked in Season 12 (the map image is older).
- The user's answers today are in each map's `map.md` (e.g. Fortune: S2 and S13 kept separate for
  now; a Sector 2 north-end station at ~(2880, 3520) not seen yet; Galaxy: S2 / S6 = "by the
  gravity beam in Astral Port", one answer).

### 2026-12-08 night

- **Fortune round 4 recorded** (`map.md`, score log in `knowledge/README.md`). The user's answers:
  S2 and S13 stay separate; the 3:42:54 "Team Started Cashout" was another teammate plugging in at
  another station, not S12; S7 is real (its icon predates VOD tagging, hence no Defends).
- **New rules** (`general.md` and `station-predictor.md`): the box within ~5 m at the Defend's
  start = that station; a Team Started Cashout can be a teammate at another station (two of our
  cashouts at once); distances only from "CASHOUT $N" markers, never a teammate's name label; never
  confirm a pick with positions worked out backwards from it; a re-found court / plaza view is good
  to ~10 m and a bottom-band marker's bearing to ~30°; the station's prior in `map.md` breaks a
  tie distance can't.
- **Scale exception:** when `station.py scale`'s "answers" rests on fewer than 6 readings, use
  `map.md`'s scale measured between confirmed stations. Nozomi's "answers" 18.1 (4 short readings)
  put long readings off the map; `map.md`'s 14 fits. Dropping readings under 30 m in the script was
  tried and left too few (Nozomi n=1), so the script is unchanged. Las Vegas readings fit ~12–13
  (refs 16.2) and Bernal's ~8–9.5 (refs 11.6): neither has answers yet.
- **Predicted, not applied** (9 matches, files in `vod_review/station-predictions/`):

  | Map | Files | Picks | Confidence |
  |---|---|---|---|
  | Nozomi | `n1_bZsmUqUAiNw_33604` / `_34304` / `_34966` | R1: S1, S1, S6, S2 · R2: S12, S13, S6, S6 · F: S2, S9, S9 | 4 likely, 5 zone only, 2 guess |
  | Bernal | `b1_bZsmUqUAiNw_25943` / `_26606` / `_27291` | R1: S13, S1, none · R2: none, S5, none · F: S7, S11 | 2 likely, 1 zone only, rest guess; 3 "none" = possible new stations |
  | Las Vegas | `v1_2937768620_3924` / `_4570` / `_5213` | R1: S7, S10, S16 · R2: (earlier) · F: S13, S13, none | 1 likely, rest guess |

  Open question from the Bernal Final predictor: S3 and S11 are 9 m apart: is one the station on
  the Suspended Structures glass box above the other?
- **Stopped by the user** before writing anything: the blind test on the user's own Fortune
  Defend (first recording, 0:07:53, `u1_rec185653_343.json`), Kyoto ×3, SYS-HORIZON ×3. Seoul was
  never started.
- **The user's first recording** was re-mapped (the reboot had cleared `/tmp`), tagged by two
  taggers, combined and merged: 8 matches, 173 timestamps, 19 Defends. Fixed by hand: our team
  name in Nozomi R1 and Monaco R1 (`events.py` took another team for ours, so wipe sides were
  swapped). Unsure: the third gadget in Monaco R2 / Final (Explosive or Pyro Mine). The Final's
  clock started at 14:00. The headless-Chrome seek check wasn't done (the file starts at 0 and
  `vod.py check` passes).

## Not committed yet

Everything up to the station agents and knowledge is in `ca8fd7b` (2026-12-08 morning); the
app's Save committed review notes in `c12a4a4`. Since then (2026-12-08):
- `vod.py` (merge of a recording), `station.py` (stale, "none" needs `at`), `app.js`,
  `server.js` (the `recording` source);
- `station-predictor.md`, `station-recorder.md`, `SKILL.md`, `knowledge/README.md`,
  `general.md`, every map's `map.md` / `stations.jpg`, the five new map folders, ~45 clue photos;
- `vod_review/logos/is-this-ai-ok.png`, `vod_review/2026-12-07_rec_22-15-34.tags.json` (the
  recordings' `.mp4` hard links are git-ignored);
- `map-data.json`: the second recording's 53 timestamps, Fortune rounds 1–4's 38 predictions,
  the first recording's 173 timestamps;
- the night's knowledge changes (Fortune round 4, the new rules, the scale exception) and
  `vod_review/2026-12-07_rec_18-56-53.tags.json`; the 9 prediction files and notes.

## Next

1. **Reviewed and recorded (2026-12-09):** Nozomi 7/11 (10/11 if S7/S12 and S9/S13 are merged),
   Bernal 5/8, Las Vegas 3/8: 15/27 right, 8 more with the runner-up right. Recorded in each
   map's `map.md` (Bernal and Las Vegas `stations.jpg` redrawn, `Suspended Structures.md` /
   `Sandstorm.md` new), the rules in `general.md`, `station-predictor.md` and the score log.
   Scales: Nozomi 14.2, Las Vegas 14.7, Bernal 14.2 (n=1). **Open:** the user's call on merging
   Nozomi's twins (keep S12, S13 or the midpoints) and the recorders' questions.
2. **Kyoto, SYS-HORIZON, Seoul: applied, reviewed and recorded (2026-12-09).** All 28 "none"
   right (the user added Kyoto S1–S7, SYS-HORIZON S1–S7, Seoul S1–S6); the spots were poor (✕
   median ~90 m). Scales now: Kyoto 2.7 (map.md; `station.py scale` gives 5.7 from 3 readings),
   SYS-HORIZON 18.9, Seoul 14.2. SYS-HORIZON was turned 180° in the app (rotation 270; build.js
   keeps it via `align.rotation`). "SEOUL 2023" on the pre-match screen is just Seoul. Open: the
   recorders' questions (in each map.md's To check). Next rounds on these maps can now use icons.
3. **The blind test on the user's own Fortune Defend** (first recording 0:07:53, Start 0:05:43,
   4K frames), with no review first: the user's plan. Restart only when the user says so. The
   recording's other 18 Defends (Skyway, Nozomi, Fangwai, Monaco) have no prediction yet.
4. **Commit** (above), when the user asks.
5. **Compass heading:** find the N / E / S / W letters in the compass strip by pixel template
   (2.2 px per degree, heading at x = 960), then use distance + bearing to the other active
   cashout. Calibrate each map's north from the linked Defends. Agents keep reporting the compass
   unreadable on bright backgrounds; the Bernal R2 predictor read it from a full-resolution crop
   (x 760–1160, y 0–60, ×4).
6. **Enemy Appears on impieux's and carnifexGG's VODs**, without the kill feed (`conventions.md`).
   Their OCR TSVs in `/tmp/tag-vod/<key>/tagger*/` were lost in the reboot, so it needs a fresh
   OCR pass.
7. **Near-station Attacks:** start at the first marker reading ≤ 30 m after landing (not on the
   respawn camera), and split an Attack when its cashout moves to a third team.
8. **Decide on `propagate`** (the user's call).
9. **A confidence per event**, beyond "check it".
