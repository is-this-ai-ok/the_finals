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
description has commas and quotes). The publish date and time are the user's.

## Writing the row

- **Title** (≤ 100 chars), searched words first; the series template is
  `THE FINALS Positioning Tips for Beginners | Cashout <Defense|Attack> on <Map>`
  (001: "... | Cashout Defense on Nozomi Citadel"). Shorts feeds cut titles at ~40 chars.
- **Description**, lines joined with a literal `\n`: the lesson in one or two
  sentences; the comment question; then credits in the Map My VOD style:
  `clips from <creator>: <channel url> (original VOD <youtu.be link>)`,
  `high-res map made by https://apesquad.org/maps`,
  `tool used for mapping https://is-this-ai-ok.github.io/the_finals/`,
  `music: <track> by Embark Studios`, the track from the spec's `musicNote` (001: "The
  World's Greatest Game Show 2 (PRIME TIME Edition)", 002: "Here We Go (PRIME TIME
  Edition)");
  last line `#THEFINALS #Shorts`.
- **Tags** (≤ 500 chars, counted the YouTube way: +2 for a tag with spaces, +1 per
  comma): THE FINALS, The Finals tips/positioning/guide/beginner/cashout, the map,
  the zone, Embark Studios, the creator's names.
- **TikTok caption** (TikTok search reads it, so keywords first): the thumbnail's phrase
  + "in THE FINALS: a positioning tip for beginners.", then "Cashout <defense|attack> at
  <Zone> on <Map>:" and the lesson, the comment question, and `Clips: <creator>
  (<channel>) · Map: Ape Squad (apesquad.org/maps)`; tag the creator's TikTok `@handle`
  if known. Hashtags (five): `#thefinals #thefinalstips #thefinalsgame #<map, no spaces> #fpstips`.

## YouTube

THE FINALS videos go to the **is_this_ai_ok** channel (Map My VOD is there too). The
uploader uses is_this_ai_ok's sign-in and refuses any other channel.
```bash
python3 tools/shorts/youtube_upload.py                          # plan: nothing changes
python3 tools/shorts/youtube_upload.py --upload --only 002      # upload pending rows (private, publishAt)
python3 tools/shorts/youtube_upload.py --thumbnails --only 002  # set thumbnail.png
```
Confirm the date and time with the user before `--upload` ("tomorrow" said just after
midnight is ambiguous). The upload is the outward step: run it only when asked. After
it, the row has `youtube_id`; the video stays private until the publish time. The
plan shows what YouTube currently has: if the user changed the time in YouTube
Studio, it's not in the CSV, so update the CSV to match (don't change YouTube unasked).
Custom thumbnails need a phone-verified channel (a 403 says so).

Remind the user: creator's OK for the footage, and Embark's music can draw a Content
ID claim (the video normally stays up).

## TikTok

There's no TikTok API here: the user posts in the app (caption + hashtags from the row,
upload the same `.mp4`) and the agent fills `publish_date`, `publish_time` and
`tiktok_url` in afterwards.
