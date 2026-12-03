# Tagging creator VODs: how it was done, what went wrong, what's next

Written 2026-12-01, after pre-tagging four creator VODs for VOD review in the map tool. Updated
2026-12-02 with the match events (team wipes, cashout pop-ups, Defend / Attack phases).

## Goal

Before the user reviews another creator's VOD in the map tool (`app/`), pre-fill it:

- **One `Start` and one `Finish` per match**, for **Cashout and Ranked Cashout only**. Other
  modes (Point Break, limited-time modes, …) aren't tagged at all.
- **On each `Start`:** the match's map, plus `match: { gameMode, class, specialization, weapon,
  gadgets[3], round, unsure?, note? }`. `round` is Round 1 / Round 2 / Final; `unsure` lists
  fields that are a best guess.
- **On each `Finish`:** `result`: "Qualified", "Winner" (won the Final), or the placement the
  game shows ("3rd place", "5th place", …).
- **`Spawn`**, without a location: the match start, plus each respawn after a team wipe. Stored
  as `{ text, pending: 'spawn', map }` with no `link`.
- **Match events**, with no icon or location yet. Stored as `{ text, tag: <type>, map }`, plus
  `end` for the phases. The user picks the icon and places or links it while reviewing.
  - Moments: Enemy Team Wiped, Our Team Wiped (the user chose these names), Team Started
    Cashout, Cashout Complete, Team Opened Vault, Team Stole a Cashout.
  - Phases (intervals): Cashout Defend, Cashout Attack.

The rules for every field and event are in `.claude/skills/tag-vod/conventions.md`.

## App changes made for this

- **Twitch VODs:** a downloaded VOD in `vod_review/` gets `source: 'twitch'` and a `twitch`
  link. Like YouTube creator VODs, it has Start/Finish markers, a creator picker (the logo goes in
  `vod_review/logos/<login>.png`) and its title in the list. `hasMatches()` in `app.js` covers
  both sources.
- **Timestamps waiting for their place on the map:**
  - `pending` (Spawn): a dashed "location not set" chip. Opening one switches to its match's map
    and highlights the Spawn button, with a hint explaining how to set the location.
  - `tag` (match events): a dashed "icon not set" chip, and a hint to pick the icon and place it.
  - Saving with a link clears `pending` and `map`. `tag` stays, so a phase keeps its `end`.
  - The hosted site hides both kinds until they're linked.
- **Phases** (`TAGS` / `INTERVAL_TAGS` / `hasEnd` in `app.js`) show as a time range with ▶ and
  End buttons, like clips of secondary icons.
- **Start row:** map · round, then the game mode and loadout (a `?` marks a best guess, and
  hovering shows the note). Opening the `Start` gives Map / Round / game mode / class /
  specialization / weapon / gadgets fields. Changing the map moves the match's unlinked tags with
  it.
- **Finish row:** shows the result; opening it gives a Result box with suggestions.
- **Server:** `writeData` keeps any VOD that's on disk but missing from what a tab sends. An open
  tab can no longer wipe a VOD that was added to `map-data.json` directly. (It did once:
  see Anomalies.)
- **Drills (unrelated, same session):** an existing drill has "＋ Add New Drill icons", the same
  picker as when creating a drill, to move New Drill icons into it.

## The pipeline as it was first run (2026-12-01)

1. **Probe** the link with `yt-dlp --print` (title, uploader, duration) and
   `yt-dlp -f <fmt> --get-url`. The host in the stream URL is what the sandbox has to allow.
2. **Allow domains.** The user adds them in the ACC Dashboard. I never edit the allowlist.
   - Twitch: `twitch.tv` and `ttvnw.net` for metadata.
   - **One CloudFront host per VOD** for the video: `d2nvs31859zcd8`, `dgeft87wbj63p`,
     `d1m7jfoe9zdc1j` (all `.cloudfront.net`).
   - `static-cdn.jtvnw.net` for avatars.
   - YouTube (`googlevideo.com`) was already reachable.
3. **Download** at 1080p60, in a Supacode tab:
   - Twitch: `yt-dlp -f 1080p60 -N 8` into `vod_review/<upload date>_twitch_<id>.mp4`.
   - YouTube: `-f 299+140` into `vod_review/youtube/source/<id>.mp4`. Not in `vod_review/`, so
     it doesn't show up as a local video. In the app it stays a YouTube VOD that plays in the
     embed.
   - Sizes: 2.2 GB for 55 min. 18, 22 and 28 GB for 7, 8 and 12 h.
4. **Structure pass** (one agent): keyframe contact sheets of the whole video at one frame per
   20–30 s. It finds every match, its mode and map, and a time range for it.
5. **Detail pass** (several agents in parallel, 6–12 matches each): exact start and finish,
   spawns and the loadout. Each writes a part JSON.
6. **Combine and check** the parts: no overlapping matches, every event inside its match, valid
   map ids, game mode is Cashout or Ranked Cashout. Then **merge** them into
   `app/data/map-data.json` as a new VOD entry.
7. **Reference icons** from thefinals.wiki are in `tools/loadout-icons/`, with `index.json`
   giving each item's class.

### What worked best for finding events

Looking at frames was expensive and imprecise. The agents that did best mostly **read the
screen as text**:

- **Frames and text:** pull 1 frame per second at 1280×720 with ffmpeg, in 120 s chunks, then
  run macOS Vision text recognition (a 30-line Swift script) on each frame. Each second becomes a
  line of on-screen text, with positions.
- **Rules over that text:**
  - **Start:** the in-game timer (9:00 for a round, 20:00 for a final), back-calculated to when
    it began, or the first second the HUD appears.
  - **Finish:** the `QUALIFIED`, `ELIMINATED` or `TOURNAMENT WINNERS` banner.
  - **Team-wipe spawn:** `TEAM RESPAWNING IN n` in the bottom bar; the spawn is when it reaches
    zero. `RESPAWN AVAILABLE` is a single death, so it's skipped.
  - **Loadout:** item names that show up in the HUD text, matched against `index.json`.
- **Images only to confirm:** one cropped frame per candidate, plus the loadout and mode cards.
- **Death detection** could also come from the red bottom bar (a 1920×24 crop at 2 fps, checking
  the share of red pixels), with no text recognition at all.

## Results (2026-12-01)

| VOD | Length | Cashout matches tagged | Skipped | Notes |
|---|---|---|---|---|
| lamp, Twitch 2932592999 | 55 min | 2 (Kyoto, Ranked Cashout) | 2 Point Break | Kyoto has no icons on the map yet |
| commit, YouTube bZsmUqUAiNw | 11:55 | 54 (18 unranked tournaments) | 1 "Orbital Hitters" | 90 spawns |
| Appoh, Twitch 2937768620 | 7:08 | 34 (13 tournaments; T1 Cashout, the rest Ranked Cashout) | 0 | always Heavy; 9 rounds on Kyoto |
| Perzzon, Twitch 2940202040 | 8:03 | 39 (14 Ranked tournaments) | 0 | loadouts from the end of each loadout countdown |

These have Start, Finish (round and result written in `note`, not as fields yet), Spawn and the
loadout. None of them has the match events yet: see "What to do next".

## Anomalies and problems

**Downloads and the sandbox**
- **Domains:** every Twitch VOD came from a different CloudFront host, and each one had to be
  allowed by hand. Avatars need `static-cdn.jtvnw.net` too.
- **Wrong channel:** I first took lamp's login as "lampischiller". That's an emote name in the
  stream title; the login is `lamp`. Take it from yt-dlp's `uploader_id`, not the title.
- **Broken commands:** a zsh `for spec in ...; set -- $spec` loop doesn't split words. The first
  two Twitch downloads ran with empty arguments and left fragment files with mangled names (plus
  four stray log files) in `vod_review/`. Pass arguments explicitly, never by word splitting.
- **Sandbox limits:** `ps` isn't allowed, and `curl --noproxy` is blocked by a hook. Completion
  checks have to look for the output file and the log's "100%" line.
- **Download speed:** YouTube swung between 7 KiB/s and 70 MiB/s. It recovered on its own.
- **Piping a script through `head`** stops it once `head` has its lines. `scoreboard.py` was cut
  off after its first chunk that way.

**The app and data**
- **Overwritten merge:** the first merge into `map-data.json` was wiped 14 seconds later by an
  open browser tab's autosave, which sends the whole file. The server now keeps VODs that a tab
  doesn't know about. Edits to an *existing* VOD, such as removing lamp's Point Break matches,
  still need the user to reload the tab right after.
- **Server not running:** it was down when the user went looking for lamp's VOD, so "I don't see
  any timestamps" was really "the server isn't up and the merge hasn't happened".
- **Tested on a copy, not merged:** on 2026-12-02 the new tags were only run on 3 matches and
  shown in a copy of the app in `/tmp`. The user looked in the real app and found nothing. Say
  plainly what's been merged into `map-data.json` and what hasn't.
- **Testing the app on a copy:** `node app/server.js` from a copy in `/tmp` needs `maps/` next to
  `app/` (it crashes without it). Its `vod_review/` must only hold symlinks to the videos, not a
  link to the real folder, because the server writes `.txt` files next to each video.
- **Maps with no icons:** Kyoto had no spawns, vaults or stations on the map, so nothing could
  be linked; everything there is "place new".
- **Point Break:** its spawns aren't the cashout spawn points, and it has no vaults or stations.
  That's one reason non-cashout modes are now skipped.
- **Repeated titles:** commit reuses stream titles, so two different commit VODs are both called
  "MASSIVE MID SEASON UPDATE GAMING".

**The agents**
- **Too much in one agent:**
  - One agent per 7–12 h VOD always failed. A forked agent carries this conversation's context
    and adds every contact sheet and frame it looks at, and two forks hit the model's input limit
    ("Input is too long").
  - Another was killed by the watchdog, after 900 s with no output while one ffmpeg command
    decoded all 18 GB.
  - What worked: fresh agents with a short written brief, about 4 tournaments (6–12 matches)
    each, keyframe-only decoding, every command under about 5 min, and results written as they
    go.
- **Different definitions:** the first commit agent marked team-wipe spawns when the team
  *landed*, about 10 s after the countdown hit zero. The others used the countdown reaching zero.
  The early matches (T1R1 to T2R1) still have the later times.
- **Wrong times in the structure pass** (1 frame per 24 s): one tournament's Final was put in
  the wrong place (T2F actually started inside "T2R2"), and one round's start was off by about
  110 s (T8R1). Detail agents have to find the real boundaries themselves, not trust the ranges.
- **Wrong loadouts from the pre-match screen:** it sometimes still showed the previous loadout.
  The HUD during the match is the reliable source (T8F ARN-220, not XP-54; T9R1 Medium Cerberus,
  not Light M11).
  - Weapons can also change during a match (T15F: ARN-220, then XP-54).
  - Light specializations were often never shown by name, so they were inferred from the rest of
    the kit and marked unsure.
- **Edge cases:** one VOD ended partway through a match (commit T18F; its Finish is the last
  gameplay frame). Overlays (face cam, alerts) sometimes cover the HUD.

## The reusable version

All of the above is packaged:
- **The `tag-vod` skill** (`.claude/skills/tag-vod/`): give it YouTube or Twitch links and it
  runs every step. `conventions.md` holds the rules every agent follows, and `scripts/` holds the
  tools:
  - `vod.py`: probe, download, avatar, combine with checks, merge (new VODs only).
  - `ocr-scan.py` and `ocr.swift`: read the screen as text.
  - `scoreboard.py`: who holds a cashout, second by second, from the top-left scoreboard.
  - `events.py`: candidate events for a match (with `--scoreboard`, the Defend / Attack phases).
  - `structure.py`: the match list from a quick pass.
  - `frames.py` and `sheets.py`: frames and contact sheets.
- **The `vod-mapper` agent:** one per VOD; finds the matches, modes, maps and ranges.
- **The `vod-tagger` agent:** one per batch of 6–12 matches, run in parallel; tags the events
  and loadouts.

Subagents can't start subagents, so the skill runs in the main session and launches these
agents itself.

Tested on lamp's VOD against the tags checked by eye:
- **Quick pass** (`--every 10`): the whole 55 min in 66 s. `structure.py` found both Kyoto
  Ranked Cashout rounds, and the Point Break matches were left out.
- **1 fps pass:** 11 min of match in 81 s. `events.py` gave the start (237 against 236.5), the
  team-wipe spawn (444), the finish (QUALIFIED at 863), the mode and the loadout names directly.

**First real run:** a `vod-tagger` agent did Appoh's T6 (2 rounds) in 5 min using 73k tokens. The
older per-run agents took about 25 min and 120–150k tokens for a similar share of the work. It
reported script issues, all fixed:
- `events.py` took the summary screen's "KNOCKED OUT" column header as a finish banner. It now
  uses the first banner after the start.
- Lobby cards from the next round showed up as candidates. Candidates are now limited to between
  the start and the finish.
- The timer message's wording was misleading.
- `frames.py` didn't print where it wrote the image.

## Match events (2026-12-02)

**How they're found** (the exact rules are in `conventions.md`):
- **Round:** the label at the very top left, `KNOCKOUT ROUND 1 CASHOUT` / `FINAL ROUND CASHOUT`.
  It appears ~40–60 s before the match and on and off during it. The bracket screen before it
  lists every round, so it's ignored, except for its heading ("TOURNAMENT/ FINAL ROUND").
- **Result:** QUALIFIED → "Qualified", WINNERS → "Winner", otherwise the "Nth PLACE" text shown
  after the knock-out.
- **Pop-ups:** the four centre banners read by the text pass, first second, about 1 s accurate.
  The announcer's subtitles say similar things further down the screen ("Pay day for The Vogues.
  Cashout complete.") and are excluded by position.
- **Team wipes:** the kill feed only shows our team's fights. A team-wipe line has team names;
  the killer is on the left (x ≈ 0.81), the wiped team on the right (x ≈ 0.90). Our team name
  comes from the squad panel (bottom left). Every team name starts with "The".
- **Scoreboard (`scoreboard.py`):** per second and row, is it ours (the team tile's blue) and
  does it hold a cashout (the yellow `+ $N`)?
  - Found the hard way:
    - The rows sit at different pixels per creator (lamp's are ~12 px higher than Appoh's), so
      they're located from the text's money boxes, by density peaks.
    - Only the opaque team tile is a reliable "ours" signal. Fortune Stadium's blue walls made
      pink and orange rows look blue when the gaps between boxes were sampled too.
    - The `+ $N` text is thin: 10+ yellow pixels, or the text, counts. `2 ~ $20,000` isn't a
      cashout; it needs two amounts.
    - A Defend ends only after 5 readable seconds without our `+ $N` (hysteresis): single-second
      flicker made false steals.
  - A wiped team's tile shows its respawn countdown. That confirms our wipes, but doesn't say
    who wiped another team.
- **Defend end, confirmed with the user on Appoh T1R2 (1404–1407 s):** our progress bar blinks
  red/yellow while it's being stolen. The end is the second the `+ $18,000` moves to the thief's
  row, which matches the announcer's line.
- **Attack:** in Appoh T1 every single-bar stretch checked was a real attack:
  - right after our cashout was stolen;
  - fighting 15–28 m from the other team's station after our own completed.

  So the rules are: after a steal; 2+ other bars (1 in the Final); or 1 bar while we're within
  30 m of a CASHOUT marker showing the same amount.
  - The user ruled out STEAL prompts as a start signal, and leaving the station or opening a
    vault as an end signal: leaving looks the same as moving on after our cashout is done.
- **Known gaps:**
  - commit's YouTube VOD has a chat overlay over the scoreboard at times. There, Defends come
    from the pop-ups alone.
  - The marker distance is often unread, and `$` is often read as `5` (`58000`).
  - Starts from the timer: the clock sits at 9:00 for ~30 s after deploy, so the timer start is
    ~30 s after the lineup start the earlier taggers used. The taggers still set the start
    themselves.

**Tested** on Appoh T1R1–R2 and lamp T1R1: text pass, scoreboard, `events.py`, `combine`,
`merge` into a copy, and the app in headless Chrome on a copy of the data. On those three matches
the Defend and Attack intervals match what was checked by hand, including both steals in Appoh
T1R2. Not yet run on a whole VOD.

## Match events added to the existing VODs (2026-12-02, evening)

All four VODs tagged on 2026-12-01 now have the match events, `round` on every Start and
`result` on every Finish, merged into `app/data/map-data.json` with `vod.py update`:

| VOD | Matches | Events added | Start / Finish moved |
|---|---|---|---|
| Appoh, Twitch 2937768620 | 34 | 473 | none |
| lamp, Twitch 2932592999 | 2 | 32 | none |
| Perzzon, Twitch 2940202040 | 39 | 568 | 5 finishes (late banner, one overtime), 1 start |
| commit, YouTube bZsmUqUAiNw | 54 | 943 | 1 finish (T1R1: 2384 -> 2334) |

- **How:** each VOD's match list came from its own Start/Finish pairs (no `vod-mapper`), then
  `vod-tagger` agents ran in batches of 6–9 matches: 5 for Perzzon, 6 for commit, 4 for Appoh,
  1 for lamp. Each took 15–35 min and 70–155k tokens. More than ~10 at once pushes the load
  average past 50 on this 18-core Mac. The copies are in `vod_review/<key>.events.json`.
- **`update`:**
  - It keeps everything the user linked, and the existing spawns (a tagger's spawn within 15 s of
    one isn't added).
  - On this first pass it takes the tagger's Start/Finish times, while they have no round /
    result yet.
  - A re-run adds nothing.
- **Server:** it now notices when something else writes `map-data.json`, and refuses saves from a
  tab loaded before that ("Reload the page"), so a tab's autosave can't undo a merge.
- **App:** a tag's `why` shows on hover. Doubtful ones ("check it", "scoreboard unreadable",
  "no banner") get a yellow "icon not set · check it" chip.
- **Spot-checks** (frames, random tags; Attacks near a station, Final Defends and wipes
  over-sampled):
  - Appoh + lamp 18/20 correct, Perzzon 13/15, commit 13/15; no false events in 50.
  - commit's 316 enemy wipes are real: all 16 in T1R1 are separate team-name lines, our team on
    the left. A wipe can be tagged a few seconds late when the line fades in.
  - 5 of the 6 misses are "near station" Attacks 6–29 s off. The marker under 30 m is often not read
    at 1 fps; a start was taken on the respawn camera; a third team taking the target cashout
    didn't split the Attack.

**Fixed in the scripts along the way** (each was hand-fixed by several taggers first):
- **Clock:** a round's clock first reads ~9:28, not 9:00. A Final's reads 14:00 (Ranked) or
  20:00 (unranked). Lone misread readings ("17:16") are dropped by asking a neighbour to agree;
  they used to put the start late and drop every event before it.
- **Pop-ups:** our own pop-ups read `CASHOUT STARTED … BONUS` / `CASHOUT STOLEN … BONUS` when the
  creator did it themself, and `TEAM …` when a teammate did.
- **Scoreboard:** a Final's second row was lost when it read "$0" (OCR: "SO", "$O").
- **Wipes:** our tile's countdown alone isn't our wipe unless `TEAM RESPAWNING` follows. A centre
  `TEAM WIPE` pop-up confirms enemy wipes when overlays cover the kill feed.
- **Completes:** our `+ $N` going with no other row picking it up is a complete with no pop-up read,
  not a steal.

**Still found by hand:**
- commit's chat overlay hides the round label and the scoreboard's lower rows. Most of commit's
  phases were rebuilt from frames.
- Monaco's yellow backgrounds fake `+ $N` bars.
- Perzzon's stream overlays cover parts of the kill feed.
- A cashout running when the clock hits 0:00 is tagged as a Defend to the finish, with no complete.

**Rounds on the older VODs:** EkaZo's (`2026-11-18_yt_GaTOtOUnEds`) matches 2 and 3 are Finals.
Match 1 only shows "RANKED CASHOUT" with no round, so it has none. commit's older VOD
(`2026-11-25_yt_RBOcoevyM50`) has one Start/Finish per **whole tournament** (R1 → R2 → Final,
~33 min each), so one round per Start doesn't fit. It was left as it is.

**map-my-vod** now takes Twitch VODs: matches from Start/Finish, the cut from the local file,
`?t=1h2m3s` links. Pending/tag timestamps are left out of its outputs.

## What to do next

1. **Review in the app:** reload the tab (the server refuses saves from a tab that's older than the
   merge). Pick a VOD in VOD Review and look for the "icon not set" tags and the Defend / Attack
   ranges.
2. **Near-station Attacks:** start at the first marker reading ≤ 30 m after landing (not on the
   respawn camera), and split an Attack when its cashout moves to a third team.
3. **commit's older VOD** (`2026-11-25_yt_RBOcoevyM50`): split each tournament into its rounds
   (the scan in this session found them: R2 starts ~600–700 s and the Final ~1300–1365 s into
   each clip), if the user wants per-round Starts. Its map-my-vod outputs were made per tournament.
4. **commit's 2026-12-01 VOD still has 190 unlinked Vault / Cashout Station tags** from the first
   run (before they were dropped from tagging). Remove them if the user doesn't want them.
5. **Still open from before:** a confidence per event beyond "check it"; map coverage before
   tagging (now in the skill: report maps with no icons before step 4).
