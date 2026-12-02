# Tagging creator VODs: how it was done, what went wrong, what to improve

Written 2026-12-01, after pre-tagging four creator VODs for VOD review in the map tool.

## Goal

Before the user reviews another creator's VOD in the map tool (`app/`), pre-fill it:

- **One `Start` and one `Finish` per match**, for **Cashout and Ranked Cashout only**. Other
  modes (Point Break, limited-time modes, …) aren't tagged at all.
- **On each `Start`:** the match's map, plus `match: { gameMode, class, specialization, weapon,
  gadgets[3], unsure?, note? }`. `unsure` lists fields that are a best guess; `note` holds round
  and result.
- **Primary-icon moments, without a location:**
  - `Spawn`: the match start, plus each respawn after a team wipe.
  - `Vault`: when the vault itself is on screen.
  - `Cashout Station`: when a station itself is on screen.

  Each is stored as `{ text, pending: <type>, map }` with no `link`. The user sets the location
  later in the app, by placing a new icon or linking an existing one.

## App changes made for this

- **Twitch VODs:** a downloaded VOD in `vod_review/` gets `source: 'twitch'` and a `twitch`
  link. Like YouTube creator VODs, it has Start/Finish markers, a creator picker (the logo goes in
  `vod_review/logos/<login>.png`) and its title in the list. `hasMatches()` in `app.js` covers
  both sources.
- **Timestamps with no location yet** (`pending`):
  - The list shows them with a dashed "location not set" chip.
  - Opening one switches to its match's map and highlights the button for its icon type, with a
    hint explaining how to set the location.
  - Saving with a link clears `pending` and `map`.
  - The hosted site hides them.
- **Loadout line:** each `Start` row shows the game mode and loadout (a `?` marks a best guess,
  and hovering shows the note). Opening the `Start` gives a game mode / class / specialization /
  weapon / gadgets editor.
- **Server:** `writeData` keeps any VOD that's on disk but missing from what a tab sends. An open
  tab can no longer wipe a VOD that was added to `map-data.json` directly. (It did once:
  see Anomalies.)

## The pipeline as it was actually run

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
   spawns, vault and cashout station visits, and the loadout. Each writes a part JSON.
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
  - **Vault:** `TEAM OPENED VAULT`, or the `VAULT` objective marker with a distance of 15 m or
    less.
  - **Cashout station:** `CASHOUT STARTED`, `STOLE`, `CASHOUT COMPLETE`, `HOLD TO STEAL`, or the
    `CASHOUT` marker with a distance of 12–25 m or less.
  - **Loadout:** item names that show up in the HUD text, matched against `index.json`.
- **Images only to confirm:** one cropped frame per candidate, plus the loadout and mode cards.
- **Death detection** could also come from the red bottom bar (a 1920×24 crop at 2 fps, checking
  the share of red pixels), with no text recognition at all.

## Results

| VOD | Length | Cashout matches tagged | Skipped | Notes |
|---|---|---|---|---|
| lamp, Twitch 2932592999 | 55 min | 2 (Kyoto, Ranked Cashout) | 2 Point Break | Kyoto has no icons on the map yet |
| commit, YouTube bZsmUqUAiNw | 11:55 | 54 (18 unranked tournaments) | 1 "Orbital Hitters" | 388 timestamps: 90 spawns, 55 vaults, 135 cashout stations |
| Appoh, Twitch 2937768620 | 7:08 | 34 (13 tournaments; T1 Cashout, the rest Ranked Cashout) | 0 | 328 timestamps; always Heavy; 9 rounds on Kyoto |
| Perzzon, Twitch 2940202040 | 8:03 | 39 (14 Ranked tournaments) | 0 | 319 timestamps; loadouts from the end of each loadout countdown |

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

**The app and data**
- **Overwritten merge:** the first merge into `map-data.json` was wiped 14 seconds later by an
  open browser tab's autosave, which sends the whole file. The server now keeps VODs that a tab
  doesn't know about. Edits to an *existing* VOD, such as removing lamp's Point Break matches,
  still need the user to reload the tab right after.
- **Server not running:** it was down when the user went looking for lamp's VOD, so "I don't see
  any timestamps" was really "the server isn't up and the merge hasn't happened".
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
- **Banner vs object:** the big yellow `VAULT` / `CASHOUT STATION` objective banners don't mean
  the object is on screen. Most vault and station tags were placed from bonus pop-ups and marker
  distance, so they're visits, not confirmed sightings: a few seconds off, some false, some
  missed. One batch found no vaults at all.
- **Edge cases:** one VOD ended partway through a match (commit T18F; its Finish is the last
  gameplay frame). Overlays (face cam, alerts) sometimes cover the HUD.

## The reusable version

All of the above is now packaged:
- **The `tag-vod` skill** (`.claude/skills/tag-vod/`): give it YouTube or Twitch links and it
  runs every step. `conventions.md` holds the rules every agent follows, and `scripts/` holds the
  tools:
  - `vod.py`: probe, download, avatar, combine with checks, merge.
  - `ocr-scan.py` and `ocr.swift`: read the screen as text.
  - `events.py`: candidate events for a match.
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
  The vault pop-up came 5 s after the vault was seen.
- **Cashout:** the pop-ups found only part of the station visits, so confirming candidates with
  frames is still needed there.

**First real run:** a `vod-tagger` agent did Appoh's T6 (2 rounds) in 5 min using 73k tokens. The
older per-run agents took about 25 min and 120–150k tokens for a similar share of the work. It
reported four script issues, all fixed:
- `events.py` took the summary screen's "KNOCKED OUT" column header as a finish banner. It now
  uses the first banner after the start.
- Lobby cards from the next round showed up as cashout candidates. Candidates are now limited
  to between the start and the finish.
- The timer message's wording was misleading.
- `frames.py` didn't print where it wrote the image.

`events.py` now also counts the at-the-station prompts (`STEAL`, `ATTACH`) and `RECLAIMED CASHOUT`
toward cashout visits, and ignores the rules card ("2. DEPOSIT A CASHBOX"). On Appoh's T13F it
then found the station visit the tagger had added by hand. Two more `vod-tagger` runs finished
the Appoh batches that ran out of context: one did 2 rounds, the other 1 round (38k tokens,
3 min).

## What to improve

1. **OCR first, everywhere.** Make the 1 fps text-recognition pass, plus the rules above, the
   standard tool (it's now in the `tag-vod` skill). Images are only for checking candidates and
   reading loadout and mode cards. It's cheaper, more precise (about 1 s) and doesn't use up
   context.
2. **Structure from text as well.** Recognise text on every keyframe (about every 2 s) and look
   for `KNOCKOUT ROUND n`, `FINAL ROUND`, mode names, `QUALIFIED` and `WINNERS`. Then match
   boundaries no longer depend on a 24 s visual sample.
3. **One written convention** for every agent (the skill's `conventions.md`): when a spawn is
   (countdown reaches zero), what counts as a vault or station sighting, where the loadout comes
   from (the HUD), and the game-mode rules.
4. **A confidence per event** (for example `confirmed`, `marker` or `bonus`), not just
   per-loadout `unsure`. The app could then show which tags to double-check.
5. **Check before merging:** overlaps, events outside their match, duplicate events within a few
   seconds, unknown map ids, missing loadout fields. Show a summary before writing.
6. **Spot-check the results:** have an agent open about 10 random tags per VOD and confirm each,
   to measure the false-positive rate.
7. **Domains up front:** probe the stream host before downloading and tell the user exactly which
   host to allow, in one message, along with the avatar host.
8. **Map coverage:** before tagging, report maps with no icons yet (Kyoto), so the user knows
   they'll be placing new ones.
9. **map-my-vod:** teach its script `source: 'twitch'` (match splitting and the local video
   source), so Twitch VODs can become Map My VOD uploads too.
10. **Better vault and station detection:** match the station and vault object templates in
    cropped frames, or use more of the marker distance data. This is the weakest part right now.
