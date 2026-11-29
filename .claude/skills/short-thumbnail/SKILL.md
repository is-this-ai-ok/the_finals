---
name: short-thumbnail
description: Make the vertical (1080×1920) thumbnail for a positioning Short in shorts/NNN_.../ — one object (e.g. the cashout station) cut out of the creator's footage, glowing over a blurred frame, with big outlined yellow/white text and a small map label. Use when the user asks for or wants to change a Short's thumbnail, or invokes /short-thumbnail.
---

# Short thumbnail

Style the user picked (from popular THE FINALS Shorts): one sharp object, a blurred
in-game background, 3–4 lines of huge uppercase text with thick black outlines, key
words yellow, and a small "<MAP>" label under the text. The text matches the video's
title keywords (001: "WHERE TO / *POSITION / ON A / *CASHOUT" + "NOZOMI CITADEL", for the
title "THE FINALS Positioning Tips for Beginners | ..."). Keep text and object in the
middle: Shorts shelves crop the top and sides.

1. **Find the frames.** The object should be big and unblocked: look through the
   clip around the spot, e.g. one frame a second:
   ```bash
   ffmpeg -ss <clip t> -t 12 -i vod_review/youtube/source/<file>.mp4 -vf "fps=1,scale=480:-1,tile=4x3" -frames:v 1 sheet.png
   ```
   The background is another frame of the same place without the object (a blurred
   copy of it looks doubled).

2. **thumbnail.json** in the Short's folder (001's is the example):
   ```json
   { "subject": { "at": "24:29.0" }, "background": { "at": "24:35.0", "x": 500 },
     "lines": ["Where to", "*Position", "On a", "*Cashout"], "label": "Nozomi Citadel" }
   ```
   `at` is a time in the creator's YouTube video. Other options (`pick`, `height`,
   `rotate`, `shift`, `size`) are in the script's header.

3. **Render** and show the user:
   ```bash
   node tools/shorts/make-thumbnail.mjs shorts/NNN_...     # → thumbnail.png + thumbnail_src/
   ```
   It cuts out every subject with macOS Vision (`tools/shorts/lift.swift`), uses the
   biggest one not touching the frame's bottom edge (skips first-person hands), and
   prints them all; set `subject.pick` to choose another. Small objects get soft when
   enlarged; a closer frame helps. HUD markers drawn on the object come with it.

4. Setting it on YouTube is the `short-upload` skill (`--thumbnails`). The Shorts feed
   often shows the frame picked in the YouTube app instead, so also tell the user to
   pick the thumbnail there.
