# Tag-vod run for `twitch_youtube_links.csv` (2026-12-15)

The four Twitch links in `twitch_youtube_links.csv` went through the `tag-vod` skill:
download → map (vod-mapper) → tag (vod-tagger) → combine / merge → Enemy Appears →
Cashout Defend station prediction (rounds of 3 matches on one map, reviewed before the next).
The run was stopped on 2026-12-15 partway through (twice: once mid-tagging, then again in a
second session right after the remaining taggers were restarted); this file is where to pick it up.

## Status system (the CSV's `status` column)

| Status | Meaning |
|---|---|
| `downloading` | yt-dlp running in a Supacode tab |
| `mapping` | vod-mapper agent finding the matches (`structure.json`) |
| `tagging` | vod-tagger agents writing `part<N>.json` |
| `tagging paused` | stopped partway; some parts written (see below) |
| `enemy-appears` | merged into the app; `enemy-appears.py` running |
| `ready to predict` | merged + Enemy Appears done; no station predictions yet |
| `predicting <round> <Map>` | station-predictor agents running for a round |
| `awaiting review <round> <Map>` | predictions applied; the user reviews them in VOD Review |
| `done` | every Defend predicted and reviewed |
| `failed: <reason>` | a step broke |

## Where each VOD is

| VOD (key) | Creator | Length | Status | In the app |
|---|---|---|---|---|
| `2026-12-14_twitch_2958156610.mp4` | aztracttv | 2h02m | **awaiting review** | 9 matches, 193 timestamps + 31 Enemy Appears; all 26 Defends predicted |
| `2026-12-14_twitch_2958849301.mp4` | notbubbaa_ | 4h13m | **awaiting review** | 23 matches (all Ranked), 471 timestamps + 68 Enemy Appears; all 65 Defends predicted |
| `2026-12-10_twitch_2955123035.mp4` | luiboolin | 4h21m | **awaiting review** | 20 matches, 427 timestamps + 45 Enemy Appears (1 Team Deathmatch skipped); all 51 Defends predicted |
| `2026-12-07_twitch_2952256378.mp4` | lostboykaleido | 8h41m | **awaiting review** | 28 matches, 557 timestamps + 39 Enemy Appears; all 61 Defends predicted |

All four videos are downloaded in `vod_review/` (start at 0, lengths checked) and each creator's
logo is in `vod_review/logos/`. Combined tags are kept next to the videos
(`vod_review/<key>.tags.json`, `<key>.enemy-appears.json`).

### lostboykaleido: what's left

- `structure.json`: 36 matches, 28 Cashout / Ranked Cashout to tag. Skipped: 5 Quick Cash and a
  3-round Solo Showdown.
- **Done:** `part2.json`, 8 matches (T4R1–T7R1: Las Vegas ×2 tournaments, Fortune, Skyway).
- **Not done:** T1R1–T3F (8), T8R1–T11F (8), T12R1–T13F (4). Those taggers were stopped; their
  OCR TSVs / scoreboards are partly done (resumable).
- Work files are copied to `vod_review/tag-vod-work/2026-12-07_twitch_2952256378/` (no images),
  because `/tmp/tag-vod/` can be cleared on restart.
- Mapper notes for the taggers: ranges padded ~60 s; the streamer uses a "break" layout (game
  inset beside chat) so timer-read starts can be late; T9F's summary reads "5TH PLACE" (odd for a
  Final, check); T12R1's placement wasn't read; T13F runs to the VOD's end (31274 s).

## Status after session 3 (2026-12-16)

Steps 1, 2 and 4 below are done: every Defend in the four VODs has a station prediction (203),
the 5 stale ones were re-predicted, and lostboykaleido is tagged, merged, Enemy-Appears'd and
predicted. What's left is the user's review (step 3 for every map, not only Fortune), then
`station.py evidence <Map> --photos` + a `station-recorder` per map, and optional spawns (step 5).
Per-match picks and the predictors' questions are in "Applied (session 3)" below.

## Next steps (as written at the end of session 2)

**User decision (2026-12-15): predict stations for ALL remaining matches without waiting for a
review between rounds** ("the predictions were very good"). The 3-matches-per-map review gate is
lifted for this batch. Still one `station-predictor` agent per match.

1. **Predict every unpredicted Defend (in progress, session 3, 2026-12-15).** Waves of 8 in queue
   order; wave 1 = queue entries 0–7 (aztracttv ×6, notbubbaa_ Skyway R1/R2) started. A queue entry
   whose `out` file exists is done; applied ones are listed under "Applied" below. The queue is
   `vod_review/station-predictions/queue-2026-12-15.json`: 48 matches / 130 Defends across
   aztracttv (6 matches: Bernal, Las Vegas, Seoul, Fangwai ×3), notbubbaa_ (23) and
   luiboolin (19), with each match's `key`, `map`, `variant`, `round`, `start`, `defends` (seconds)
   and `out` file (`<map letter>a_<vod id>_<start>.json`; letters: w Fangwai, k Skyway, y Kyoto,
   f Fortune, n Nozomi, v Las Vegas, g Galaxy, b Bernal, s Seoul, m Monaco). By map: Nozomi 11,
   Fortune 10, Las Vegas 9, Kyoto 6, Fangwai 3, Skyway 3, Bernal 2, Galaxy 2, Seoul 1, Monaco 1.
   Run them in waves of ~8 parallel agents (the 2026-12-06 batch hit the daily API cap), then
   `station.py apply <key> FILE.json ...` per VOD, and tell the user to reload the app tab.
   Rebuild the queue if anything was linked or predicted since:
   `python3 vod_review/station-predictions/make_queue.py <key> ... > vod_review/station-predictions/queue-2026-12-15.json`.
   Each agent gets the key, map, variant, round, Start time, Defend times and output file.
2. **Re-predict the 5 stale ones** (`station.py stale`: Kyoto ×2, SYS-HORIZON ×3; icons added since).
3. **aztracttv's f5 Fortune predictions (12 Defends) are still unreviewed.** Whenever the user
   reviews them: `station.py evidence "Fortune Stadium" --photos`, a `station-recorder` agent,
   merge its `general.md` / score-log / `station-predictor.md` changes (`SKILL.md` →
   "Predicted stations" step 5). Files: `vod_review/station-predictions/f5_2958156610_{2967,3639,4321}.json`.
   Predictor questions for the user:
   - The "BICU 163248 41G9" blue-counter print showed at several stations: just repeated decor?
   - Is the orange basketball court under the big HOLTOW banner a Sector 1 tell?
   - 1:10:10's runner-up is an iconless station in Sector 5's east block: add an icon?
4. **Finish lostboykaleido.** Taggers for part1 (T1R1–T3F, 8), part3 (T8R1–T11F, 8) and part4
   (T12R1–T13F, 4) were restarted and then stopped again within minutes; no new part file was
   written. Their scratch folders (OCR TSVs, scoreboards; some scans were being resumed, so
   check each `.log`/`.sblog` for a finished run before reusing a TSV) are synced to
   `vod_review/tag-vod-work/2026-12-07_twitch_2952256378/`. Copy it back to
   `/tmp/tag-vod/2026-12-07_twitch_2952256378.mp4/` if `/tmp` was cleared, start the three
   `vod-tagger` agents again (video `vod_review/2026-12-07_twitch_2952256378.mp4`,
   `structure.json`, part2.json as the format example), then `vod.py combine`, `merge`,
   `variants`, Enemy Appears (drop bars whose colour matches no team tile), and then predict its
   Defends too (same no-review rule).
5. **Optional:** spawn predictions (`spawn.py`, one match at a time) for any of these VODs.

## What was learned (already written into `.claude/skills/tag-vod/conventions.md`)

- **Enemy Appears false bars:** 24 of 25 bars whose colour matched no team tile were false
  (Fangwai red railings and carpet, Kyoto wood, Fortune orange walls, Las Vegas Sandstorm sand and
  orange interiors, our own HUD). Rule now: false until its shot shows a player; drop them from
  `ea.json` before the update. Removed by hand: aztracttv 2, notbubbaa_ 18, luiboolin 4.
  Building that colour check into `enemy-appears.py` would save the manual look.
- **Stream banner over the bottom bar** (luiboolin's merch ad): `TEAM RESPAWNING` is hidden, so
  respawns come from our scoreboard tile's countdown (±1 s).

## Open questions for the user

- An unranked Cashout Final (lostboykaleido T6F, Las Vegas ~5:13:47) started at 14:00, but
  `conventions.md` says unranked Finals start at 20:00. Did that change this season?
- The three Fortune questions in step 3.

## Applied (session 3)

Rolling 8 agents at a time, refilled in queue order; started through queue entry 47 (all started).

- ba_2958156610_420 (aztracttv Bernal R1): 0:07:58 S10, 0:11:05 S4. Q: is Chapel's yellow
  octagonal bell chamber S4's "dome", or a separate bell tower ~20 m south (~1822, 3655)?
- sa_2958156610_2124 (aztracttv Seoul R1): 0:38:32 S4, 0:39:45 S6 (zone only). Q: is there a
  second Data Center station on the high scaffold deck above the SEOUL-billboard turf roof?
- va_2958156610_1279 (aztracttv Las Vegas Sandstorm R1): 0:22:10 S7 (ru S4), 0:26:35 S5 (ru S11).
- wa_2958156610_6619 (aztracttv Fangwai Final): 1:51:26 S19 (ru S23, guess), 1:58:12 S21.
- ka_2958849301_34 (notbubbaa_ Skyway UDLR R1): 1:35 S12 (ru S13), 4:40 S8 (ru S18), 7:25 S9 (ru S4, guess).
- wa_2958156610_5191 (aztracttv Fangwai R1): 1:28:35 S31 (ru S24), 1:30:09 S29 (ru S26, guess), 1:33:25 S11 (ru S24, zone only).
- ka_2958849301_1455 (notbubbaa_ Skyway High Rise Final): 0:25:07 S19 (ru S24), 0:28:17 S17 (ru S1).
- ya_2958849301_3506 (notbubbaa_ Kyoto Suspended Final): 1:00:00 S14 (ru S12), 1:03:49 S10 (guess; maybe a new structure ~26 m S of S10, ~(677, 960)).
- ya_2958849301_2861 (notbubbaa_ Kyoto SI R2): 0:49:22 S4 (ru S1), 0:52:09 + 0:54:13 S6 (same cashout).
- wa_2958156610_5912 (aztracttv Fangwai R2): 1:41:07 S19 (ru S1, guess), 1:42:45 S13 (ru S22), 1:46:39 S7 (ru S3, guess).
  → aztracttv's queue is done (all 6 matches applied).
- fa_2958849301_4206 (notbubbaa_ Fortune R1): 1:11:08 S4 (ru S1), 1:17:14 S9 (ru S2). Note: the VOD has a 14 s cut at 1:17:13 (round clock 2:23 → 2:09).
- ya_2958849301_2142 (notbubbaa_ Kyoto Moving Platforms R1): 0:36:33 + 0:37:34 S15 (same cashout), 0:40:38 S17, 0:42:19 S6, 0:44:53 S15 (guess; S11 if static).
- fa_2958849301_5532 (notbubbaa_ Fortune Final): 1:33:36 S1 (ru S7, weak), 1:36:34 S15 (ru S16, zone only). Notes: "BICU 163248 41G9" is on both ISEUL-T and Holtow counters (answers step-3 Q1: decor); possible Gateway at 1:33:27.
- na_2958849301_6109 (notbubbaa_ Nozomi R1): 1:42:38 + 1:43:50 S12 (ru S1, same cashout), 1:48:31 S3.
- fa_2958849301_4850 (notbubbaa_ Fortune R2): 1:21:33 S4 (ru S6), 1:24:26 + 1:25:25 S5 (ru S14, same cashout), 1:27:19 S4 (guess). BICU print again repeating decor.
- na_2958849301_6845 (notbubbaa_ Nozomi R2): 1:54:58 S7, 2:00:47 S11 (ru S6, guess).
- na_2958849301_7479 (notbubbaa_ Nozomi Final): 2:05:42 S8 (ru S7, guess), 2:08:36 S15 (ru S2, guess).
- va_2958849301_9377 (notbubbaa_ Las Vegas Sandstorm Final): 2:37:05 S2 (ru S15), 2:40:07 S20 (ru S9). Q: vault beside a "SECTOR 1" sign in Argon NW (2:39:40), no vault icon there.
- va_2958849301_8027 (notbubbaa_ Las Vegas R1): 2:15:08 S18, 2:18:40 + 2:20:27 S19 (guess, same cashout), 2:22:00 S17 (guess; maybe an iconless station ~(1880, 2180)), 2:23:18 S5 (guess; another team's B, not our D). Tagging note: the 8543 Attack's steal at 8598 was of B, not our stolen D.
- na_2958849301_12038 (notbubbaa_ Nozomi R2): 3:22:00 S15 (ru S2), 3:27:30 + 3:29:24 S6 (ru S11, same cashout). VOD cut ~28 s at 3:27:28.
- na_2958849301_11363 (notbubbaa_ Nozomi R1, 2nd tournament): 3:10:15 S1 (ru S12), 3:13:22 + 3:14:24 S4 (ru S8, same cashout).
- va_2958849301_8740 (notbubbaa_ Las Vegas R2): 2:26:39 S10 (ru S17), 2:30:41 + 2:31:41 S21 (ru S3, guess, same cashout).
- na_2958849301_12666 (notbubbaa_ Nozomi Final, 2nd): 3:32:24 S13 (ru S9), 3:35:43 S2 (ru S10, weak).
- ga_2958849301_9861 (notbubbaa_ Galaxy R1): 2:45:15 S20 (ru S15, guess), 2:48:58 S10 (ru S5), 2:51:40 S16 (ru S8, guess).
- va_2958849301_13270 (notbubbaa_ Las Vegas R1, 2nd): 3:42:04 S10, 3:46:29 S2 (ru S15, zone only).
- ba_2955123035_1013 (luiboolin Bernal R1): 0:18:31 S10 (ru S12), 0:23:59 S12.
- va_2958849301_14737 (notbubbaa_ Las Vegas Sandstorm Final, 2nd): 4:06:47 S20 (ru S7, guess), 4:09:45 S17 (ru S12, guess).
- ga_2958849301_10522 (notbubbaa_ Galaxy R2): 2:57:47 S9 (ru S6, guess), 2:59:17 S15 (guess; maybe an iconless station at Cosmo's west edge ~(2280, 2680)), 3:03:03 S10.
  → notbubbaa_: 22 of 23 applied; Skyway R2 (ka_742) still running.
- va_2958849301_14003 (notbubbaa_ Las Vegas R2, 2nd): 3:54:25 S5 (ru S11), 3:59:25 S6 (ru S21), 4:01:17 S3 (ru S8, guess).
- va_2955123035_2541 (luiboolin Las Vegas R2): 0:44:56 S7 (guess; maybe new station in Zaraby's LED-grid alley), 0:46:34 S6 (ru S21).
- na_2955123035_5623 (luiboolin Nozomi R2): 1:40:28 S6 (ru S11).
- va_2955123035_1863 (luiboolin Las Vegas R1): 0:31:53 S3 (ru S8), 0:35:05 S17 (guess), 0:38:14 S4 (ru S13, guess).
- na_2955123035_4966 (luiboolin Nozomi R1): 1:25:41 S1 (ru S12), 1:29:07 S6 (ru S11), 1:29:58 + 1:32:04 S7 (same cashout).
- fa_2955123035_4084 (luiboolin Fortune R2): 1:10:13 S9, 1:15:35 S8 (ru S10, guess). Q: two north-facing jump pads on Sector 5's north edge (2nd ~(1507, 3769))?
- na_2955123035_6212 (luiboolin Nozomi Final): 1:44:36 S1 (ru S12), 1:51:43 S4 (zone only, Bathhouse).
- fa_2955123035_3410 (luiboolin Fortune R1): 0:58:04 S8 (ru S11, guess), 1:01:08 S4 (ru S6), 1:04:26 S11 (ru S3, guess).
- ya_2955123035_12723 (luiboolin Kyoto Suspended R2): 3:33:06 S5 (ru S14), 3:39:53 + 3:41:27 S9 (ru S3, same cashout).
- na_2955123035_11148 (luiboolin Nozomi R2, 2nd): 3:06:25 S7 (ru S8), 3:10:46 S2 (ru S15), 3:13:34 S3 (guess).
- ma_2955123035_7692 (luiboolin Monaco Suspended R1, snow): 2:08:39 S11 (guess), 2:11:42 S19 (ru S24), 2:14:36 S30 (guess; VOD cut 58 s at the pop-up).
- ya_2955123035_12026 (luiboolin Kyoto SI R1): 3:22:34 S5, 3:24:19 S13 (ru S11, guess), 3:27:40 S7.
- ya_2955123035_13395 (luiboolin Kyoto MP Final): 3:43:48 S15 (guess; maybe an iconless platform route at Villa Compound's NE edge).
- na_2955123035_10487 (luiboolin Nozomi R1, 2nd): 2:55:38 + 2:57:42 S1 (ru S12, same cashout), 2:59:18 S15 (ru S2), 3:01:19 S4 (guess).
- fa_2955123035_8996 (luiboolin Fortune R2, 2nd): 2:32:22 S11 (ru S3), 2:33:46 S4 (guess), 2:35:46 S2 (zone only), 2:37:14 + 2:38:56 S2 (guess, same cashout). Tagging note: the 9242–9346 Attack's steal at 9346 took box D, not 9226's box C, so `propagate` would chain the wrong station there.
- fa_2955123035_15250 (luiboolin Fortune Final): 4:18:46 S1 (ru S18, guess).
- fa_2955123035_13971 (luiboolin Fortune R1, 2nd): 3:53:33 S1 (ru S4), 4:00:04 S9 (ru S2).
- fa_2955123035_14645 (luiboolin Fortune R2, 3rd): 4:07:48 S7 (guess; likely an iconless station in Sector 5's cyan east block ~(1884, 3509)), 4:11:33 S18 (ru S6).

Stale re-predictions (step 2), files `vod_review/station-predictions/st_<vod id>_<start>.json`:
- st_2948184012_3906 (SYS-HORIZON Final, 4016 + 4383): applied, 1:06:56 S7 → S12, 1:13:03 S8 → S11.
- st_2940202040_9818 (SYS-HORIZON R2, 10026): applied, S7 → S12 (guess).
- st_2937768620_20598 (Kyoto Suspended Final, 21147): applied, S2 kept (ru S12). S16 is a Moving Platforms icon, `station.py stale` now ignores icons of another variant (fixed in session 3).
- st_2953549055_13241 (Kyoto Suspended R2, 13719): applied, S13 (guess; spot ~(450, 675) by the west boundary wall, 37 m from S13 — maybe an iconless station)

lostboykaleido (session 3): part1 tagger (T1R1–T3F, scratch tagger1/) restarted; part3 (tagger3/: T8R1–T11F) restarted; part4 (tagger4/: T12R1–T13F) to start as a slot frees.
- part1.json done (8 matches, T1R1–T3F; copied to vod_review/tag-vod-work/). T2R1 start worked back from the clock (break scene until 7697, `unsure`). T2F (Monaco Duck and Cover Final, unranked card) also started at 14:00 — second case for the open question on unranked Final clocks.
- part4.json done (4 matches, T12R1–T13F: Las Vegas + Seoul ×3; copied). T13F (unranked Final) clock also started at 14:00 — third case.
- part3.json done (8 matches; T9F is a Winner — the 5TH PLACE summary is after the win). Combined 28 matches, no errors; merged (557 timestamps), kept as vod_review/2026-12-07_twitch_2952256378.tags.json; variants all set. Enemy Appears running in a Supacode tab (log /tmp/tag-vod/ea_2952256378.log).
- Enemy Appears: 58 found, 19 false bars dropped (HUD strip under the crosshair ×11, own HUD/scenery ×8; rule added to conventions.md), 39 added; kept as vod_review/2026-12-07_twitch_2952256378.enemy-appears.json. Work files synced to vod_review/tag-vod-work/.
- Station predictions: queue vod_review/station-predictions/queue-lostboy.json (28 matches / 61 Defends), rolling 8 agents, started through entry 27 (all started).
- va_2952256378_2364 (lostboy LV R2): 0:47:13 S19 (ru S14).
- ma_2952256378_8974 (lostboy Monaco Duck and Cover Final): 2:31:55 + 2:33:44 S10 (ru S15, same cashout), 2:35:44 S11 (sure).
- na_2952256378_10174 (lostboy Nozomi R1): 2:50:35 S1 (ru S12), 2:54:47 S7 (ru S8, guess).
- na_2952256378_10858 (lostboy Nozomi R2): 3:01:48 S1 (ru S12), 3:04:39 S15 (ru S10, guess), 3:07:28 S7 (ru S8).
- ma_2952256378_7532 (lostboy Monaco Suspended R1): 2:08:17 S1 (ru S4), 2:11:55 S5 (maybe a new station by the grotto ~20 m S), 2:13:03 S1 (ru S3). Note: this streamer's in-game FOV is 100.
- ma_2952256378_8250 (lostboy Monaco SI R2): 2:18:56 S9 (ru S12, guess), 2:21:47 S5 (ru S30, guess), 2:23:45 S18 (guess; by the "LE COIN CAFE").
- va_2952256378_1647 (lostboy LV R1): 0:29:32 S7 (maybe new ~9 m NE on Zaraby's north edge), 0:32:49 S5 (zone), 0:34:24 S2 (ru S15, guess).
- na_2952256378_11515 (lostboy Nozomi Final): 3:13:15 S1 (ru S12, guess), 3:16:48 S7.
- fa_2952256378_13594 (lostboy Fortune R1): 3:50:46 S17 (guess; the frames point to the iconless Sector 2 north-end station ~(2780, 3410)), 3:53:32 S2 (ru S13; VOD cut ~25 s at the pop-up).
- va_2952256378_12174 (lostboy LV R1, 2nd): 3:24:53 + 3:26:06 S6 (ru S21, same cashout), 3:28:09 S5 (ru S11, guess).
- fa_2952256378_14303 (lostboy Fortune R2): 3:59:27 S10 (ru S8).
- va_2952256378_12828 (lostboy LV Sandstorm R2): 3:35:51 S10 (ru S17), 3:37:42 S19 (ru S14, guess).
- va_2952256378_18827 (lostboy LV Sandstorm Final): 5:15:18 S7 (ru S4).
- ka_2952256378_19781 (lostboy Skyway R1): 5:31:14 S3 (ru S11).
- na_2952256378_20812 (lostboy Nozomi R1, 2nd): 5:55:36 S4 (zone; maybe a second Bathhouse station ~(900, 2150)).
- va_2952256378_17419 (lostboy LV R1, 3rd): 4:52:45 S5 (ru S11, guess), 4:56:04 S4 (ru S7), 4:57:35 S18 (ru S1).
- fa_2952256378_24478 (lostboy Fortune R1, 2nd): 6:55:15 S3 (ru S11).
- va_2952256378_18152 (lostboy LV R2, 2nd): 5:04:40 S2 (ru S15), 5:09:43 S12 (ru S1, guess), 5:09:55 S5 (ru S11).
- ba_2952256378_22345 (lostboy Bernal R2): 6:13:33 S15 (ru S4), 6:20:54 S8 (ru S5).
- ba_2952256378_23073 (lostboy Bernal Final): 6:31:24 S1 (ru S19), 6:34:35 S12 (guess).
- ba_2952256378_21654 (lostboy Bernal Suspended R1): 6:07:20 S14 (ru S7, guess), 6:08:26 S10 (ru S12).
- ka_2952256378_25295 (lostboy Skyway UDLR R1): 7:03:04 S12 (guess; maybe a new platform station over the Estate–Market road), 7:07:59 S4 (ru S11, guess), 7:09:34 S13 (ru S3). Note: settings say FOV 100, but a 191 m marker's bearings only fit ~120–125°.
- va_2952256378_28251 (lostboy LV R1, 4th): 7:55:38 S2 (ru S15, zone only).
- sa_2952256378_29732 (lostboy Seoul R2): 8:16:35 S3 (ru S1, guess; Hospital east block), 8:20:49 S2 (ru S5).
- ka_2952256378_26014 (lostboy Skyway SI R2): 7:15:10 S13 (ru S3), 7:18:24 S10, 7:21:40 S9 (guess; maybe a new outdoor station in the Estate's west courtyard).
- sa_2952256378_29008 (lostboy Seoul Under Construction R1): 8:04:55 S7 (helipad), 8:12:31 + 8:13:47 S9 (ru S10, guess, same cashout).
- ka_2952256378_26724 (lostboy Skyway High Rise Final): 7:27:11 S20 (ru S5, guess), 7:30:48 S2 (zone only; INFO DESK room), 7:35:07 S19.
- sa_2952256378_30457 (lostboy Seoul MP Final): 8:34:23 S8 (guess; platform route unplaced), 8:36:42 S6.
  → lostboykaleido: all 28 matches applied.
- ka_2958849301_742 (notbubbaa_ Skyway SI R2): 0:13:29 + 0:14:34 S3 (ru S13, same cashout), 0:17:02 S2 (zone only; likely an iconless Open Office roof station), 0:18:28 S10 (ru S6, zone only).
  → notbubbaa_: all 23 matches applied.
- fa_2955123035_8336 (luiboolin Fortune R1, 3rd): 2:21:45 S1 (guess), 2:22:25 S8 (zone), 2:23:23 S2, 2:26:17 + 2:27:39 S18 (ru S6, same cashout). Note: a station can fall through a broken floor (2:21:35) and still be stolen where it lands.
  → luiboolin: all 20 matches applied. Batch complete.
