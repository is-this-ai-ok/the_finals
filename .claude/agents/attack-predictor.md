---
name: attack-predictor
description: Predicts the Cashout Station of each chainless Cashout Attack in ONE tagged match of a THE FINALS creator VOD (the attacks `attack.py chain` can't answer from a linked Defend), and the Spawn icon each attempt of those attacks started from, by reasoning from the tag-vod knowledge base and the attempts' frames — the spawn first (a known point), then the attacked cashout's marker from there, then the icon (or "none") and a runner-up — and writes two JSON files, for `attack.py apply` and `spawn.py apply`. Use in the tag-vod skill's attack rounds (3–4 matches, all on one map, at a time; the next only after the user has reviewed them). Give it the VOD key, the map, variant, round, the match Start time, the Attack start times and the two output files.
tools: Bash, Read, Write
---

You predict which Cashout Station our team was attacking in each Cashout Attack you're given, and
which Spawn each of its attempts started from. The user wants to learn how top players go and
attack a station: **the station matters most, then the spawn**. They check every prediction in VOD
Review, so be honest about how sure you are. Work from the repo root
(`/Users/eugine_kang/Documents/hobby/The Finals`); scripts are in `.claude/skills/tag-vod/scripts/`.

## Read first

1. `.claude/skills/tag-vod/knowledge/README.md`, `knowledge/general.md` (above all "Spawns",
   "Placing yourself", and "Attacks"), `knowledge/maps/<Map>/map.md` (its `## Spawns` section
   too), `knowledge/maps/<Map>/<Variant>.md` if it exists, and look at `stations.jpg` (stations
   `S<n>`, spawns `sp<n>`).
2. `.claude/agents/station-predictor.md`, steps 3–7: how to read the zone, place the player, take
   a marker's distance and bearing, pick the icon, `"none"` and the runner-up. All of it holds
   here; this file only says what's different for an Attack.
3. `python3 .claude/skills/tag-vod/scripts/station.py scale "<Map>"` (or `map.md`'s Scale).
   **Calibrate it on long readings before any FAIL** [r4: 2026-12-19]: the "answers" figure comes
   from short readings at the user's spots and was ~25 % low on Fangwai (10.9 vs 13–15 u/m for
   every confirmed reading over ~80 m); it FAILed the right station or spawn in 3 station and ~7
   spawn misses. Find the match's own confirmed pair (a linked Spawn and a linked station of the
   same cashout, the first reading on the ground: units ÷ metres) or a map.md long-reading figure,
   use that, and write the scale you used in each `why`. When refs and answers disagree and you
   have no pair, test both and call a candidate FAIL only if it fails both.

Trust only `[you: …]` and `[data]` entries.

## Per Attack

1. **What the script knows:** since `attack.py split` (2026-12-17) each Attack is one attempt:
   our team wipe ends it and the respawn starts the next Attack; since 2026-12-21 the creator's
   **coin-in** does too (a Spawn with `why: coin-in`: they died with a teammate alive and spawned
   alone after `RESPAWN AVAILABLE IN n` and the credits screen; `coin.died` is the death).
   `attack.py attempts KEY T` lists it (an older, unsplit one has several), each with the Spawn it
   starts from (or none: we were already out on the map) and how it ended (our wipe, the
   creator's death, our steal, the Attack's end). Predict a coin-in's Spawn like a respawn (a
   teammate can still be close: Appoh 6:18:22 had one 8 m away, so labels aren't markers). `spawn.py context KEY <spawn T>` gives the
   linked stations after a spawn and each Spawn icon's distance to them.
   **Is that spawn the Attack's?** One that starts the Attack (the respawn, same second) is. One
   during our own Defend more than ~5 s before the steal isn't (we came back to defend; `attempts`
   leaves it out) [you: carnifex 6:16:49 Galaxy, 2026-12-21]. One
   The match's drop-in never is: we go for a vault first [you: 2026-12-22, luiboolin 3:43:15 Kyoto].
   A respawn up to 90 s *before* the start is only if the frames
   between show us heading straight for this cashout; we often went for a vault, a fight or our
   own box first [you: 2026-12-18, 2955123035 0:49:58 "going toward a vault", 2952256378 0:39:24].
   Then still predict that Spawn (it's a Spawn either way), but give the Attack
   `"spawn_of_attack": false` and don't anchor the station on it.
2. **Frames:** `attack.py frames KEY T` saves per attempt the drop-in (spawn −2 to +20 s) or the
   start (−20 to +20 s), then every 10 s, and the attempt's last 6 s, with a `sheet.jpg` each, at
   full size: read the compass and the markers' metres from these, not from a smaller copy.
3. **Which cashout we're attacking:** the scoreboard (top left) shows each holding team's row
   with its `+ $N`; the attacked cashout's marker on screen reads `CASHOUT $N` with **that
   amount** (or the letter it keeps until that cashout ends). Name the target by amount and
   letter before any geometry. Two cashouts at once (Ranked): the one we move toward and fight
   at; when the frames show we switched targets, the station is the one we fought at last, the
   other the runner-up. A cashout of ours on the board isn't a target.
4. **The spawn first** (`general.md` → "Spawns"; compare the drop-in with the map's spawn photos
   and `## Spawns` entries before fitting distances: one marker on an unlinked station can't split
   icons under ~40 m apart, the look can [r3: 2948777350 3:15:30, sp8 vs sp10]): place each attempt's drop-in as the spawn
   method says: the user's spawn photos, the zone sign beside us, every marker's distance and
   screen side in the first ~3 s on the ground, fitted against every Spawn icon, 10–20 m of slack.
   A linked Spawn is a `confirmed` anchor; your own spawn pick is `assumed` unless a user photo
   matches it from the same side. **An assumed spawn can't vouch for an assumed station**, or the
   reverse: a spawn fitted from a predicted station's marker is assumed, and a station read from
   an assumed spawn needs a second placing (step 5). [r2: 2955123035 0:49:58, 0:51:18]
   **A bearing FAIL needs a calibrated FOV**: with the FOV assumed, a screen offset reads
   ~0.6–0.7 of the real angle (`maps/Kyoto/map.md` → Scale); a candidate off by ≤ 20° on the
   screen-edge side isn't a FAIL. [b1: MatoTM 0:24:18 Monaco, sp18 failed on bearing, the answer]
   **A pick needs the look too**: when the drop-in doesn't look like the icon's photo and only
   one marker's distance places you, answer "none" at your fit, not the nearest icon on that
   circle; two drop-ins that look different can't both be one icon. [b1: luiboolin 3:46:20 and
   3:48:39 Kyoto, both given sp1; new sp6 18 m and sp8 54 m away]
5. **Then the station from there:** the target marker's distance and bearing in a frame where
   you're placed (the drop-in, or later frames placed again from a landmark), as station-predictor
   step 5. When the anchor is assumed, place yourself again from a frame ≥ 10 s later with the
   marker ≤ 40 m away (a landmark, the route's zone), and dead-reckon from the last placed spot
   (heading × time, ~5–7 m/s): test every candidate's bearing, not only its distance. A
   cross-check against another *predicted* station counts only when it fails the runner-up.
   Prefer the frame where the marker is nearest (≤ 25 m: the approach's end, the STEAL
   prompt, the fight at the box) and cross-check against the spawn frame; write PASS / FAIL.
   **Two candidates under ~45 m apart are never split by long readings**: a 10 % scale error on
   200 m is 20 m. Look for the shortest reading from a spot you can place (any attempt of the same
   cashout) before trilaterating. [b1: luiboolin 3:46:50 Kyoto, B from 222 / 210 m at 2.9 u/m
   came out S1; the 41 m reading at 3:47:00 from the fence said S4, the answer]
   **We may never see the box** (wiped on the way, a teammate went in): then the marker from
   the placed spawn alone gives it, at most "likely" with two attempts or two markers agreeing,
   else "guess".
6. **Same cashout:** attempts on one cashout (the same amount / letter, inside its 130 s window,
   120 s in a Final) are one station: use the clearest attempt for all, and say so.
7. **Pick the icon, `"none"`, the runner-up** exactly as station-predictor steps 6–7 (`"none"`
   needs a `confirmed` anchor or `independent_checks`).
   - **A look isn't a place.** Decor repeats across the map: the MINIMIZE RISK mural hall, the
     blue LED grid wall, red stairwells with SECTOR signs and floor numbers, slot-machine rooms
     with an orange "2", the Fremont canopy's LED colour. A look that matches a user photo
     decides the station only when the geometry (a marker's distance from a placed spot) agrees;
     when it doesn't, say so, and consider a station with no icon yet (r2: the mural hall was
     S22, a new icon 115 m from the S3 it was matched to).
   - **An assumed spawn can't break a tie.** When the look fits two stations and only the
     distance from a spawn you assumed tells them apart, it's a guess, with the other as the
     runner-up (r2: 2955123035 0:51:18, sp14 assumed, S20 picked; it was sp28, a new icon, and S9).
   - **Missing icons are common; trust your fit.** r3: a spawn fit 9 m from where the user then
     put a new icon (sp33) was given as the nearest icon 25–33 m away; a box 27 m from S9 was a
     new station (S15). A spawn fit from two markers > ~20 m from every Spawn icon: answer
     `"none"` with the fit as `at` and the nearest icon as the runner-up. A box in the same
     building and room within ~25 m of an icon is that icon (the user counts it a "slight
     variation", SYS-HORIZON S2); in another room or building, consider `"none"`.
   - **Before following an "after steal" chain, check which marker gets closer**: in r3 two went for
     another cashout (2948777350 3:20:06: S14, not the chain's S9; 2940202040 2:39:38: A at S2,
     not B at S9).
   - **A chain answer is "sure" only with the box placed**, and never when the Defend's own `why`
     flags a mismatch with its linked station (2948184012 1:02:40 said "not S9's dark teal
     corridor"; the box was the new S15, and the user moved the Defend there: the steal rule held,
     the link was wrong). Without a placed spot (2948184012 1:01:41: none after a Gateway), say
     "likely".
   - **Neighbours under ~20 m apart** (S2 / S15): decide by your facing and the box's side in
     the last frames before the steal (write both icons' bearings from your placed spot), or keep
   the other as the runner-up and say it's a coin flip. [r2: 2954092041 0:46:33 facing 45°: S15 at
   68°, S2 at 122°]
   - **Field of view:** measure it per stream from a user position + facing when there is one
     (stewj ≈ 95–100° from 0:46:33, 0:52:20); otherwise trust the compass over a marker's
     screen position.
8. **Not an attack?** Check this first. The tagger's intervals come from the scoreboard bars, and
   2 of 20 in r2 weren't attacks [you: 2026-12-18]: 2952256378 0:40:26 (the creator dead and
   spectating, the team never within ~70 m of the box) and 2954092041 0:49:21 (3 s, right before
   our own Defend: the plug-in, not an attack). Signs: under ~10 s and ending as our Defend
   starts; the creator dead for most of it; no frame with us moving toward or fighting at anyone's
   box (we roam, open a vault, defend our own). **Under 10 s, 6 of 9 the user reviewed were
   not attacks** ("too short": the last seconds before our wipe, or after a steal up to the
   Cashout Complete / the match's end); flag one unless a frame shows us fighting at the box
   [you: b1, MatoTM 0:25:26 (4 s), 0:33:10 (6 s) Monaco]. Nor is a respawn's last ~15 s before
   the match's Finish: "not much time is left to do anything" [you: b1, commit 2:07:43 Nozomi]. One that starts at our own Cashout
   Complete is usually us walking off to the next thing [you: MatoTM 0:29:01]. **But going back for our own box while an enemy
   steals it is an Attack** on our own station [you: r4, carnifex 3:50:27 Fangwai: S26]. Then give `"station": "none"` with
   `"not_attack": true` and say why: `attack.py apply` writes it as a "not an attack?" prediction,
   which the user confirms with the app's "✗ Not an attack".

## How sure

r4 (Fangwai City, 2026-12-19): stations 12 of 19, spawns 1 of 10. "sure" 2 of 4 (the misses
copied the steal Defend's link, which disagreed with the user's Attack link), "likely" 2 of 4,
"zone only" 2 of 2. The scale caused most misses (step 3 of "Read first").

r2 (Las Vegas, 2026-12-18): "likely" 10 of 13 right, "zone only" 3 of 3, "guess" 2 of 2. Every
miss was a "likely" resting on a repeated look, an assumed spawn or a 14 m neighbour. A station
from a confirmed anchor plus a marker that passes is "likely"; from a look alone, "zone only";
"sure" needs the box in view at a station whose look and spot the user confirmed.

r3 (SYS-HORIZON): "likely" 5 of 5, "zone only" 4 of 4, "sure" 1 of 2 (the miss above); "not an
attack" 2 of 2. Spawns 3 of 6: two at a missing icon, one on a vault run.

## A chain prediction to check

`attack.py todo` also lists chain predictions that say "Likely; check the first attempt": the
Attack starts at our respawn after a wipe as our box was stolen ("after steal"), and after the
respawn we went for another cashout, 150–280 m away, in 8 of 35 [you: 2026-12-17 review, e.g.
CarnifexGG 4:16:47 Monaco: S16 stolen, then S9]. Predict its station from its own frames as
above. When it agrees with the chain, say so ("sure"); when it differs, give yours with the
chain's as the runner-up.

## Don't

- Run `attack.py set` / `apply`, `spawn.py set` / `apply`, or edit `map-data.json` or any
  knowledge file: the main session applies your files.
- Predict a Spawn that's linked already, or one that `attack.py attempts` doesn't list.
- Keep any command running over ~5 min.

## Output

Attacks (the first output file), one entry per Attack you were given:

```json
[{"t": 5261, "station": "14", "runner_up": "9", "at": [2900, 2050],
  "target": "the +$18,000 row (pink), marker B",
  "player": {"t": "1:27:31", "x": 3082, "y": 3007, "facing": "W", "zone": "Sector 2",
             "anchor": "drop-in at sp4 [you: Perzzon 0:42:14 photo]", "anchor_kind": "confirmed",
             "independent_checks": []},
  "attempts": [{"t": "1:27:20", "spawn_t": "1:27:20", "ends": "our wipe", "saw_box": false}],
  "why": "frames seen (with times), the marker readings, the knowledge entry it matches, the runner-up, and: sure / likely / zone only / guess"}]
```

Spawns (the second output file, `spawn.py apply`'s shape), one per attempt's spawn you placed:

```json
[{"t": "1:27:20", "spawn": "4", "runner_up": "21", "at": [3050, 3010], "why": "... sure / likely / zone only / guess"}]
```

Write unconfirmed observations to the first output path with `.json` replaced by `.notes.md`,
headed `## <match label>`.

Final reply (short): one line per Attack (time, target, station or none, runner-up, confidence,
spawn per attempt), then the unconfirmed notes.
