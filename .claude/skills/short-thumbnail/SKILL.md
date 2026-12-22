---
name: short-thumbnail
description: Make the vertical (1080×1920) thumbnail for a positioning Short in shorts/NNN_.../ — one object (the HD cashout station render in shorts/image/, or a cut-out of the creator's footage) glowing in the middle over the map's slightly blurred loading-screen art, with big outlined yellow/white text and a small map label. Use when the user asks for or wants to change a Short's thumbnail, or invokes /short-thumbnail.
---

# Short thumbnail

Style the user picked (from popular THE FINALS Shorts): one sharp object in the
middle, a blurred background, 3–4 lines of huge uppercase text with thick black outlines, key
words yellow, and a small label under the text (since 006: the map name is the text and
the zone the label; see the map-name layout below). The text matches the video's
title keywords (001: "WHERE TO / *POSITION / ON A / *CASHOUT" + "NOZOMI CITADEL", for the
title "THE FINALS Positioning Tips for Beginners | ..."). Keep text and object in the
middle: Shorts shelves crop the top and sides.

1. **Images (the default since 003).** `shorts/image/` holds a clean HD render of the
   object (`Cashout_Station_HD.png`, transparent) and each map's loading-screen art
   (`Loading_Screen_Las_Vegas_Stadium_Afternoon.jpg`, `NOZOMI_Afternoon.png`,
   `Monaco_Default_Afternoon_PRIME_TIME.webp`, ...). Use the object centred and upright
   over the Short's map, only slightly blurred so the map stays recognisable:
   ```json
   { "subject": { "image": "shorts/image/Cashout_Station_HD.png", "height": 1150, "shift": -50, "rotate": 0 },
     "background": { "image": "shorts/image/Loading_Screen_Las_Vegas_Stadium_Afternoon.jpg", "blur": 8 },
     "lines": ["See Them", "*Coming", "*First"], "label": "Las Vegas" }
   ```
   (003's). `background.x` moves the 9:16 crop (default centred); the subject PNG is
   trimmed to its opaque part. Render:
   ```bash
   node tools/shorts/make-thumbnail.mjs shorts/NNN_...     # → thumbnail.png + thumbnail_src/
   ```

   **Map-name layout: the default for every Short since 006 (the user's pick); use it
   without asking.** The map name is the biggest text (yellow, two lines), then a
   smaller white "Positioning / Guide", and the zone (or station name) as the label.
   Copy the latest `thumbnail.json` (008's) and change the map art, name and label.
   Lines take `{ "text", "size" }`: 250 px for a short word ("Galaxy"), 215 for
   7-letter words ("Fangwai", "Fortune", "Stadium") to stay off the edges, 150 for the
   phrase; a map name with a separator splits on it ("SYS-HORIZON" → `*SYS` 250 / `*Horizon` 215,
   012). The label is the zone as the Short names it; for a station between zones or with a
   variant, the variant and the zones (011: "Moving Platform / Entrance & Villa Compound", the
   user corrected "Villa Compound"). Compare the render side by side with the previous Short's thumbnail:
   ```json
   "lines": [{ "text": "*Galaxy", "size": 250 }, { "text": "*Estates", "size": 250 },
             { "text": "Positioning", "size": 150 }, { "text": "Guide", "size": 150 }], "label": "Nova Villas"
   ```

   **Station variant badge** (011, the user's ask): a station on a moving platform gets the
   app's purple variant badge on the station's top-right corner, about as big as two letters
   of the map name: `"badge": { "image": "shorts/image/Moving_Platform_Badge.svg", "size": 250 }`.
   The label can then be two lines, the variant and the zones:
   `"label": ["Moving Platform", "Entrance & Villa Compound"], "labelSize": 58` (72 px runs
   to the edges).

2. **From the footage** (001, 002; when there's no image of the object). Find a frame
   where it's big and unblocked, e.g. one frame a second:
   ```bash
   ffmpeg -ss <clip t> -t 12 -i vod_review/youtube/source/<file>.mp4 -vf "fps=1,scale=480:-1,tile=4x3" -frames:v 1 sheet.png
   ```
   The background is another frame of the same place without the object (a blurred
   copy of it looks doubled):
   ```json
   { "subject": { "at": "24:29.0" }, "background": { "at": "24:35.0", "x": 500 },
     "lines": ["Where to", "*Position", "On a", "*Cashout"], "label": "Nozomi Citadel" }
   ```
   `at` is a time in the creator's YouTube video. Other options (`crop`, `pick`,
   `height`, `rotate`, `shift`, `size`) are in the script's header.
   The script cuts out every subject with macOS Vision (`tools/shorts/lift.swift`), uses the
   biggest one not touching the frame's bottom edge (skips first-person hands), and
   prints them all; set `subject.pick` to choose another. If Vision joins the object to
   things around it (002: the cashout box came with the crates behind it, commit's
   hand, a strip of wall), set `subject.crop: [x, y, w, h]` in source px so it only
   looks there; tighten it until the stray pieces drop out (002 used
   `[1110, 290, 410, 620]`). Small objects get soft when
   enlarged; a closer frame helps (003's box was far and in a dark room, so it moved to
   the images). HUD markers drawn on the object come with it.

3. Show the user the render.

4. Setting it on YouTube is the `short-upload` skill (`--thumbnails`). The Shorts feed
   often shows the frame picked in the YouTube app instead, so also tell the user to
   pick the thumbnail there.
