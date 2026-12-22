# Tagging conventions (THE FINALS creator VODs)

Every agent that tags a VOD follows this file. It replaces the per-run briefs used before; see
`VOD_TAGGING.md` in the repo root for why each rule is the way it is.

## What gets tagged

Only **Cashout** and **Ranked Cashout** matches. Every other mode is skipped completely (Point
Break, Quick Cash, Bank It, Power Shift, Terminal Attack, Head2Head, limited-time modes such as
"Orbital Hitters", the practice range, custom games).

- **Ranked or not:** read the mode from the round/lineup card or scoreboard header.
  `KNOCKOUT ROUND 1 RANKED CASHOUT` = "Ranked Cashout". `KNOCKOUT ROUND 1 CASHOUT`,
  `FINAL ROUND CASHOUT`, or an unranked tournament = "Cashout".
- **Still unclear:** pick the best guess and put `gameMode` in `unsure`.
- Each round of a tournament (Round 1, Round 2, Final) is its own match.

## Per match

- **start:** when the match begins, i.e. the deploy just before the first spawn. Use the round
  timer or the first second the in-game HUD appears. A round's clock first reads about 9:28 at
  the deploy, then sits at 9:00 for a while (`events.py` takes the first reading near the top
  value). A Final's clock always starts at 14:00, ranked or not, and a Final is
  between two teams (the user, 2026-12-16).
  - Some streamers open a match on a small "break" layout (the game in an inset beside chat);
    `events.py` misses the timer there and starts the match 10–45 s late. Read the inset's clock,
    and look for pop-ups (the opening vault) in that stretch.
- **finish:** the `QUALIFIED`, `TEAM ELIMINATED`/`KNOCKED OUT` or `TOURNAMENT WINNERS` banner. If
  the VOD ends partway through, use the last gameplay second and say so in `note`.
  - The announcer's subtitle "…emerge as the winners" isn't a finish; `events.py` has taken it as
    one (at the Final's start). The finish is the banner.
- **result** (on the match, shown on its `Finish`): `"Qualified"`, `"Winner"` (won the Final), or
  the placement the game shows after a knock-out, e.g. `"3rd place"`, `"5th place"`, `"2nd place"`
  (lost the Final). Copy the placement from the screen; don't work it out from the round.
  A creator who leaves mid-match ("ABANDONING MATCH", no placement) gets `"Abandoned"` with the
  Finish at the moment they leave (splashhh006 2963423345, 2026-12-21; `combine` warns, that's fine).
  `events.py` prints a guess (`result:`); confirm a placement with one frame if it says
  "not read".
- **map:** an app map id: `Bernal.webp`, `Fangwai City.webp`, `Fortune Stadium.webp`,
  `Las Vegas.webp` (Las Vegas Stadium), `Nozomi-Citadel.webp`, `SYS-HORIZON.webp`,
  `Skyway Stadium.webp`, `Seoul.webp`, `Galaxy Estates.webp`, `Monaco.webp`, `Kyoto.webp`.
  Read it from the intro or lineup card, not from what the map looks like.
- **match** (the loadout, for the `Start` timestamp):
  `{ gameMode, class, specialization, weapon, gadgets: [3], round, variant, unsure?: [...], note? }`.
  - **variant:** the arena variant, with the wiki's name: `Standard Issue`, `Duck and Cover`,
    `Suspended Structures`, `Moving Platforms`, `Under Construction`, `High Rise`,
    `Up Down Left Right` or `Sandstorm`. The pre-match screen shows it at the top right, ~70–20 s
    before the start, faint (`3 SUSPENDED STRUCTURES | SUNNY | 11:30 AM`; Bernal's reads
    `SUSPENDED SPONSOR STRUCTURES`); the HUD shows it only now and then. Earlier than ~70 s it
    can still be the last match's. `vod.py variants` fills any left out after the merge.
  - **round:** `"Round 1"`, `"Round 2"` or `"Final"`. Read it from the label at the very top left
    that appears ~40–60 s before the match and stays on and off during it
    (`KNOCKOUT ROUND 1 CASHOUT`, `FINAL ROUND CASHOUT`; `events.py` prints `round:`). The bracket
    screen before it lists every round, so don't take the round from there.
  - **Source:** the **in-match HUD** (bottom-right icons, and the item names its text shows).
    The pre-match loadout screen sometimes still shows the previous loadout.
  - **Names:** exact thefinals.wiki names, as in
    `tools/loadout-icons/{specializations,weapons,gadgets}/` (icons) and
    `tools/loadout-icons/index.json` (class per item).
  - **Class** follows from the specialization.
  - **Guesses:** if the specialization never shows by name (common for Light), infer it from the
    kit and add it to `unsure`. Same for any other field you couldn't read.
  - **Weapon change mid-match:** record the starting weapon; put the switch in `note`.
  - **note:** anything else worth knowing, e.g. "Team The Retros. Face cam covers the HUD 3:10–3:40."

## Events (`type`, `t` in seconds of the video, at most 1 decimal)

None of these get a map location or an icon from you: the user picks the icon and places it while
reviewing. Vault and cashout station sightings aren't tagged any more (the user marks those).

- **`spawn`:** the match start, plus every **team-wipe respawn**. The team-wipe respawn's time is
  the second the bottom bar's `TEAM RESPAWNING IN n` countdown reaches zero, not when the team
  lands. `RESPAWN AVAILABLE IN n` is a single player's death: the tagger doesn't tag it, but a
  **coin-in** (the creator's own countdown runs to 0, then the "PRESS START / CREDITS" screen and
  they spawn alone) that starts an Attack's attempt is a Spawn too: `spawn.py coins` adds it in
  the attack rounds, at the first second back in the world, with `why: coin-in` and
  `coin: { died }` (the user, 2026-12-21).
  - **A stream banner over the bottom bar** (luiboolin's merch ad, the whole VOD) hides
    `TEAM RESPAWNING` and `events.py` then drops every real wipe of ours: take the respawn from
    the second our scoreboard tile's countdown reaches zero (±1 s; it matches the HUD coming
    back), and keep the wipes the kill feed confirms.

**Moments** (one `t`, first second it shows):
- **`team_wipe_enemy`** ("Enemy Team Wiped"): our team wiped another team. The kill feed (top
  right) shows a line with **team names** instead of player names: our team on the left (the
  killer side, with our blue), the wiped team on the right.
- **`team_wipe_ours`** ("Our Team Wiped"): the same kind of line with our team on the right. Our
  team tile on the scoreboard then shows the respawn countdown, and `TEAM RESPAWNING IN n`
  follows (its zero is the `spawn`).
  - A centre `TEAM WIPE` pop-up confirms one of ours, when the kill feed is hard to read.
  - Our tile's countdown alone isn't enough: with no `TEAM RESPAWNING` after it, it's the tile's
    icon misread as a number (`events.py` drops those and says so).
  - Wipes between two other teams aren't in our kill feed and aren't tagged. (Their scoreboard
    tiles show a countdown too, but that doesn't say who wiped them.)
- **`team_started_cashout`**: the centre pop-up `TEAM STARTED CASHOUT` (our team deposited a
  cashbox), or `CASHOUT STARTED … BONUS` (the creator did it themself).
- **`cashout_complete`**: the centre pop-up `CASHOUT COMPLETE … BONUS`.
- **`team_opened_vault`**: the centre pop-up `TEAM OPENED VAULT` (our team tapped the vault first),
  or `VAULT OPENED BONUS $1,000` (the creator did it themself). `VAULT OPENED +500` alone, the
  score line under it, doesn't count.
- **`team_stole_cashout`**: the centre pop-up `TEAM STOLE A CASHOUT`, or `CASHOUT STOLEN … BONUS`
  (the creator stole it themself).
- The centre pop-ups sit just below the middle of the screen. The announcer's subtitles further
  down ("Pay day for The Vogues. Cashout complete.", "… just stole a cashout") and the objective
  list don't count, though they're a useful cross-check.

**Phases** (`t` and `end`):
- **`cashout_defend`** ("Cashout Defend"): our team holds a cashout. On the scoreboard (top left)
  our row (the blue team tile) has the yellow `+ $N` extension.
  - **Starts** at `team_started_cashout` or `team_stole_cashout`.
  - **Ends** at `cashout_complete`, or the second our row loses its `+ $N` for good because
    another team stole it (that row gets the same `+ $N`). Just before a steal our progress bar
    blinks red and yellow; the blinking isn't the end, the `+ $N` leaving is (a steal can fail).
  - Our `+ $N` going with **no other row picking it up** is a complete with no pop-up read (the
    creator was often on the respawn screen): tag a `cashout_complete` there (`why`: scoreboard).
  - If we steal it back, that's a new Defend from the `team_stole_cashout`.
  - A team wipe while the cashout is still ours doesn't end it.
  - **`events.py` often says "stolen" when it was a complete** (Ranked runs two cashouts at once,
    so another row still has its own `+ $N`). If our total rose by the cashout's amount
    ($36,500 → $54,500), it's a complete: change the `why` and drop the Attack it added after.
  - **Twitch / Discord alerts over the scoreboard** blank our row for a few seconds and split one
    Defend into two with a fake steal (and a fake short Attack): merge them.
- **`cashout_attack`** ("Cashout Attack"): our team is attacking another team's cashout.
  - **Starts** at the earliest of:
    - our cashout being stolen (the Attack starts the second the Defend ends);
    - **2+ other rows** with `+ $N` while ours has none (Rounds 1 and 2); **1** in the Final
      (only 2 teams);
    - **1 other row** with `+ $N` (Rounds 1 and 2) **and** we're within ~30 m of a `CASHOUT`
      marker showing that amount (e.g. `$8000` for `+ $8,000`). After our own cashout completes
      we may be attacking the other one, or moving on: this rule separates the two.
  - **Ends** at the earliest of: `team_stole_cashout` (a Defend starts there); that cashout's
    `+ $N` disappearing (completed, or taken by a third team); the match finish.
  - **Our team wipe ends it**, and the respawn starts a new Attack (one per attempt; the user,
    2026-12-17). Taggers may still give one Attack across wipes: `attack.py split` cuts it after
    the merge.
  - **Not** start or end signals: `STEAL` / `HOLD TO STEAL` / `BEING STOLEN` prompts; leaving
    the station, opening a vault, depositing our own box. Leaving looks
    the same as moving on after our cashout is done.
  - An Attack and a Defend can overlap (we deposit our own box while still attacking).
- **`why`** on a phase says which rule gave it (`complete`, `stolen`, `after steal`,
  `2+ other bars`, `near station`, `no banner`). `events.py` adds "check it" to single-bar Attacks
  and "scoreboard unreadable" where an overlay covers the HUD: confirm those with frames.
- `scoreboard.py` reads the rows from the pixels (our tile's blue, the yellow extension) and the
  text (the amounts). Overlays (chat, alerts) over the top left make it unreadable (`?`); then
  Defends come from the pop-ups alone.

**`enemy_appears`** ("Enemy Appears", a moment; second pass, `enemy-appears.py`): an enemy shows up
while we defend. Each Cashout Defend is cut into stretches: its start → each Enemy Team Wiped →
the end; an Our Team Wiped ends a stretch and the next one starts at our respawn (nothing while
we're wiped). Each stretch gets **at most one**, at the first of:
- an enemy health bar on screen: a thin strip (about 66 × 6 px) in that team's colour, its tile's
  colour on the scoreboard, with the player's name under it. Our teammates' bars are green (a
  pre-made squad) or blue (teammates matched at random), and both are ignored. It
  shows once we aim at or hit them;
- our health going down (we took a hit: the bottom-left "119/175").

What the user wants (their review of MatoTM's 47, 2026-12-05): **the enemy on our screen**, so
they can place them on the map and see where they came from.
- Health bars (12 of 14 real, 11 to the second) and hits we take (12 of 12) are what they want.
  A hit counts even when no bar shows (we got shot from off screen).
- **Never the kill feed alone**: a teammate's kill far away doesn't show where the enemy is. It was
  real 11 times in 21, and 3–36 s before the enemy was on screen. It's not used any more.
- The 2 false bars (and 1 early one) were olive / yellow-brown (144,139,3; 151,147,34;
  158,109,48), low on the screen (y 728, 810) or at its edge (x 1839): check such hits by eye.
- A bar whose colour matches **none of the match's team tiles** (the `teams [...]` line it prints)
  is false until its shot shows otherwise: 24 of 25 such bars were false across three VODs
  (2026-12-15). Red scenery on Fangwai City (railing, carpet; 162,28,39); Kyoto's wood and
  Fortune's orange walls up close (153,108,60; 171,125,40; 201,143,52); Las Vegas's Sandstorm
  sand and orange interiors, our own HUD, a teammate's blue bar beside an orange object
  (144–177, 49–108, 3–58: 18 of 18 in notbubbaa_'s VOD). The one real one was a yellow
  (226,183,51) strip beside a player. Look at every such shot and drop the false ones from
  `ea.json` before the update.
- Bars that do match a tile can still be HUD (lostboykaleido, 2026-12-16: 19 of 22 bars false):
  a yellow strip (184–245, 138–188, 34–49) at the screen centre just under the crosshair
  (x 910–928, y 602), 11 times, a HUD bar, not a player; our own team-health panel bottom-left
  (x < 300, y > 800) against orange/red walls; the compass/clock at the top (y < 100); purple
  scenery on Nozomi matching a purple tile. The real ones had a player name under the bar.

None in a stretch is normal (a quick complete, nobody came). It's linked later to an Enemy icon
(a secondary icon), whose place and direction the user sets. It keeps its detected time as
`predicted: { t }`, and the user's feedback as `verdict` (right / moved / false) and `howFound`.

**Optional `why`** on any event, e.g. `"popup"`, `"kill feed"`, saying how you know.

## Output file

```json
{ "matches": [ { "start": 236.5, "finish": 862, "map": "Kyoto.webp", "result": "Qualified",
    "match": { "gameMode": "Ranked Cashout", "class": "Heavy", "specialization": "Mesh Shield",
               "weapon": "KS-23", "gadgets": ["Dome Shield", "RPG-7", "Healing Emitter"],
               "round": "Round 1", "note": "Team The Mighty Ducks." },
    "events": [ { "t": 238, "type": "spawn" },
                { "t": 280, "type": "team_wipe_enemy", "why": "kill feed" },
                { "t": 310, "type": "team_started_cashout" },
                { "t": 310, "end": 423, "type": "cashout_defend", "why": "stolen" },
                { "t": 424, "end": 440, "type": "cashout_attack", "why": "after steal" } ] } ] }
```

Write it after every match, so nothing is lost if you're stopped.

## Tools: `.claude/skills/tag-vod/scripts/`

| Script | Use |
|---|---|
| `ocr-scan.py VIDEO FROM TO OUT.tsv` | Reads the screen as text at 1 fps (macOS Vision). About 80 s per 10 min of video. Resumable. **Start here.** |
| `scoreboard.py VIDEO OCR.tsv FROM TO OUT.sb` | Who holds a cashout each second (top-left scoreboard). About 10 s per 10 min of video. Resumable. Needs the OCR TSV of the same range. |
| `events.py OCR.tsv FROM TO --scoreboard OUT.sb [--json]` | Mode cards and round, timer and start, team respawns, finish and result, our team name, the centre pop-ups, kill-feed team wipes, Defend/Attack phases, loadout names. `--json` prints `{round, result, team, events}`: a draft. |
| `frames.py VIDEO OUT.png T1 T2 … [--crop w:h:x:y]` | Exact frames, tiled; for confirming candidates and reading the HUD. |
| `sheets.py VIDEO FROM TO PREFIX [--every S]` | Keyframe contact sheets, for a quick look at a long stretch. |
| `enemy-appears.py VIDEO TAGS.json OUT.json --ocr GLOB` | Second pass: Enemy Appears in each Defend (`bars.swift` finds the health bars). |
| `enemy-appears.py report KEY [--frames DIR]` | The user's feedback on them: precision and timing per source, clues, misses. |

Useful crops (in 1920×1080 pixels):
- bottom-right HUD: `560:300:1360:780`
- centre: `960:540:480:270`
- top-left scoreboard: `480:330:0:0`; kill feed: `620:200:1300:0`
- bottom bar: `1920:120:0:960`

## Limits (you'll be stopped otherwise)

- **900 s with no output kills you.** Keep every command well under ~5 min, and never decode a
  whole multi-hour file in one command. `ocr-scan.py` works in 120 s chunks. Scan one match or
  about an hour per call.
- **Images use up your context.** Read the text first; look only at small crops of the
  candidates you need to confirm, plus the mode/lineup card and a HUD crop per match. Don't open
  full 1080p frames unless you have to.
- **Scratch files** go in your own directory under `/tmp/tag-vod/<vod>/`. Don't edit the app or
  `app/data/map-data.json`.
