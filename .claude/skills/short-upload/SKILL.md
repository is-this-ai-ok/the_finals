---
name: short-upload
description: Write the YouTube and TikTok upload rows (title, description, tags, caption, hashtags, file) for a positioning Short in shorts/youtube_uploads.csv and shorts/tiktok_uploads.csv, upload and schedule it on YouTube, and set its thumbnail. Use when the user asks for a Short's title/description/tags, to upload or schedule it, to set its thumbnail on YouTube, or invokes /short-upload.
---

# Short upload

Every Short gets one row in each CSV (`shorts/`), modelled on is_this_ai_ok's
`social_network/<platform>/upload_schedule.csv`:

- `youtube_uploads.csv`: `publish_date, publish_time, title, description, tags, file, youtube_id`
- `tiktok_uploads.csv`: `publish_date, publish_time, caption, hashtags, file, tiktok_url`
  (TikTok videos have no title or description field, just one caption ≤ 2200 chars;
  the hashtags are pasted after it)

`file` is the repo-relative `.mp4`. Write the CSVs with Python's `csv` module (the
description has commas and quotes).

**Schedule (from 2026-12-10): Tuesdays, Wednesdays and Thursdays at 11:00 AM PT**, YouTube
and TikTok on the same day (before that it was Wednesday and Saturday). Propose the next
free Tue/Wed/Thu slot after the rows already in the CSV (check the weekday with
`python3 -c "import datetime;print(datetime.date(Y,M,D).strftime('%A'))"`), one Short per
day, in the order the user wants (default: Short number). 008 went on Tue 12-15 beside 006
Wed 12-16 and 007 Thu 12-17. The user has the final say on dates; don't move a video
already on YouTube unasked.

## Writing the row

- **Title** (≤ 100 chars), searched words first; the series template is
  `THE FINALS Positioning Tips for Beginners | Cashout <Defense|Attack> on <Map> <Zone>`
  (006: "... | Cashout Defense on Galaxy Estates Nova Villas"; 001–005 had the map only).
  Shorts feeds cut titles at ~40 chars.
- **Description**, lines joined with a literal `\n`: the lesson in a few sentences in
  the Short's own story (006–008: "How do top players defend a cashout? Your team just
  wiped the enemy and you have time to set up at <station/zone> on <Map>. A low-rank
  player like me would … <each top player> … The enemies come from … <takeaways>");
  the comment question as the user said it in the outro (since 010: "Tell me in the
  comments which map you struggle to defend."); then credits in the Map My VOD style, **one line per creator, in the
  order they first appear in the Short**:
  `clips from <creator>: https://www.youtube.com/@<YouTube handle> (original VOD <link>)`
  (the VOD's Twitch `https://www.twitch.tv/videos/<id>` or `https://youtu.be/<id>`),
  `high-res map made by https://apesquad.org/maps`,
  `tool used for mapping https://is-this-ai-ok.github.io/the_finals/`,
  `music: <track> by Embark Studios`, the track from the spec's `musicNote` (001: "The
  World's Greatest Game Show 2 (PRIME TIME Edition)", 002: "Here We Go (PRIME TIME
  Edition)");
  last line `#THEFINALS #ReachTheFinals #Shorts` (#reachthefinals on every Short from 009,
  the user's ask).
- **Tags** (≤ 500 chars, counted the YouTube way: +2 for a tag with spaces, +1 per
  comma): THE FINALS, The Finals tips/positioning/guide/beginner/cashout, cashout
  defense, defend cashout, the map, the zone, a key idea or two (roof, zipline, jump
  pad), Embark Studios, and every creator's name and YouTube handle (commit, lycommit;
  impieux, impieuxLIVE).
- **TikTok caption** (TikTok search reads it, so keywords first): since 006
  "<Map> positioning guide in THE FINALS for beginners." (the thumbnail's words), then
  "Cashout <defense|attack> at <Zone> on <Map>:" and the lesson in a sentence, the
  question "What's your advice for low-rank players?", and `Clips: <creator>
  (<TikTok @handle>), … · Map: Ape Squad (apesquad.org/maps)`, creators in order of
  appearance. Hashtags (six): `#thefinals #reachthefinals #thefinalstips #thefinalsgame #<map, no spaces> #fpstips`.

**Handles: each platform gets the creator's handle on that platform** (the user's ask,
006): YouTube rows link the creator's YouTube channel, TikTok captions tag their TikTok
`@handle`. With no known TikTok, put their YouTube channel in the TikTok caption
(`youtube.com/@<handle>`) and tell the user, who may find one. Known handles (add new
ones here when the user gives them or you find them on the creator's Twitch panels /
YouTube About links; don't guess a TikTok). **Look up a new creator's handles when they
first appear in a Short (at the spec), not at upload:** Twitch is blocked here, but
`https://www.youtube.com/@<name>/about` and `https://www.tiktok.com/@<name>` load; a YouTube
channel whose links include their twitch.tv counts as confirmed, and its linked TikTok too;
an account whose bio is about THE FINALS is "likely" (ask the user once). 2026-12-22's
lookup found most of the table below that way.

| creator | YouTube | TikTok |
|---|---|---|
| Appoh | @Appoh | @appohcustoms |
| AztractTV (Aztract) | @Aztract | @aztract1 |
| carnifexGG | @carnifexGG | @carnifexgg |
| commit | @lycommit | @ly.commit |
| digcron | @digcron | @digcron |
| EkaZo (Twitch ekazoko) | @EkaZo | @ekazo |
| HotCrossBunTV | @hotcrossbuntv | @hotcrossbuntv |
| impieux | @impieuxLIVE | none known (youtube.com/@impieuxLIVE) |
| LostBoyKaleido | @lostboykaleido | @lostboykaleido |
| luiboolin | @luiboolin | @luiboolinontwitch |
| MatoTM | @MatoTM | @matotm |
| NAGHOSTX6 (NaGhost) | @naghostx6 | @naghostx6 |
| NotBubba (notbubbaa_) | @notbubbaa | @notbubbaa |
| Perzzon | @Perzzon | none known (youtube.com/@Perzzon) |
| Splashhh006 | @splashhh006 | none known (youtube.com/@splashhh006) |

Not found yet (2026-12-22; credit their Twitch): Balise, Grad, mrllamacr, and lamp, uni_, stewj
(accounts with those names exist but nothing ties them to the creator).

## YouTube

THE FINALS videos go to the **is_this_ai_ok** channel (Map My VOD is there too). The
uploader uses is_this_ai_ok's sign-in and refuses any other channel.
```bash
python3 tools/shorts/youtube_upload.py                          # plan: nothing changes
python3 tools/shorts/youtube_upload.py --upload --only 002      # upload pending rows (private, publishAt)
python3 tools/shorts/youtube_upload.py --thumbnails --only 002  # set thumbnail.png
```
**Before the upload, have the thumbnail** (`short-thumbnail` skill) so `--upload` is followed
by `--thumbnails` in the same step (012 was uploaded without one and the user had to ask).
Confirm the date and time with the user before `--upload` ("tomorrow" said just after
midnight is ambiguous). The upload is the outward step: run it only when asked. After
it, the row has `youtube_id`; the video stays private until the publish time. The
plan shows what YouTube currently has: if the user changed the time in YouTube
Studio, it's not in the CSV, so update the CSV to match (don't change YouTube unasked).
Custom thumbnails need a phone-verified channel (a 403 says so).

Remind the user: every creator's OK for the footage, and Embark's music can draw a Content
ID claim (the video normally stays up).

**After the upload, review the Short's notes** (the user's ask, 2026-12-22): follow
positioning-short's "After the upload: review the notes" and tell the user what you changed
in the skills so the next Short needs fewer notes.

## TikTok

There's no TikTok API here: the user posts in the app (caption + hashtags from the row,
upload the same `.mp4`) and the agent fills `publish_date`, `publish_time` and
`tiktok_url` in afterwards.
