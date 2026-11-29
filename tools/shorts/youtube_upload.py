#!/usr/bin/env python3
"""Upload and schedule the Shorts in shorts/youtube_uploads.csv, and set their thumbnails.

Uses is_this_ai_ok's uploader (../is_this_ai_ok/src/youtube_upload.py) and its saved sign-in
(../is_this_ai_ok/secrets/), which is the is_this_ai_ok channel: THE FINALS videos go there too.
Refuses to run against any other channel.

  python3 tools/shorts/youtube_upload.py                          plan only: what's uploaded, what would be
  python3 tools/shorts/youtube_upload.py --upload [--only 001]     upload rows with a publish time and no youtube_id
  python3 tools/shorts/youtube_upload.py --thumbnails [--only 001] set thumbnail.png (next to the row's video)

Rows need publish_date (YYYY-MM-DD), publish_time ("11:00 AM PT"), title, file; optional
description ("\\n" = newline) and tags (comma-separated). Videos upload private with publishAt,
so YouTube publishes them at that time; the new id is written to youtube_id. A row whose title is
already on the channel is reported, not re-uploaded.
"""
import argparse
import csv
import json
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
UPLOADER = ROOT.parent / "is_this_ai_ok" / "src"
CHANNEL = "is_this_ai_ok"
CSV = ROOT / "shorts" / "youtube_uploads.csv"
THUMB_API = "https://www.googleapis.com/upload/youtube/v3/thumbnails/set"
THUMB_MAX = 2 * 1024 * 1024  # YouTube's limit

sys.path.insert(0, str(UPLOADER))
import youtube_upload as y  # noqa: E402


def matches(row, only):
    return not only or any(o in row["file"] or o == row.get("youtube_id") for o in only)


def set_thumbnail(auth, video_id, png):
    if png.stat().st_size > THUMB_MAX:
        raise SystemExit(f"{png} is over 2 MB; save it as a smaller PNG or JPEG")
    req = urllib.request.Request(f"{THUMB_API}?videoId={video_id}", data=png.read_bytes(), method="POST",
                                 headers={**auth.header(), "Content-Type": "image/png"})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            json.load(r)
    except urllib.error.HTTPError as e:
        body = e.read().decode(errors="replace")
        hint = " (custom thumbnails need a phone-verified channel)" if e.code == 403 else ""
        raise SystemExit(f"thumbnail for {video_id} failed: {e.code}{hint}: {body}")


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--upload", action="store_true", help="upload pending rows (default: only print the plan)")
    ap.add_argument("--thumbnails", action="store_true", help="set each uploaded row's thumbnail.png")
    ap.add_argument("--only", nargs="+", metavar="NNN_OR_ID", help="only rows whose file contains this, or with this youtube_id")
    a = ap.parse_args()

    with CSV.open(newline="") as f:
        reader = csv.DictReader(f)
        fields, rows = reader.fieldnames, list(reader)

    auth = y.Auth()
    me = y.api_get(auth, "channels", part="snippet", mine="true")["items"][0]["snippet"]["title"]
    if me != CHANNEL:
        raise SystemExit(f"signed in as {me!r}, not {CHANNEL!r}: not uploading")
    on_channel = y.channel_uploads(auth)  # {id: {title, privacy, publish_at}}
    by_title = {v["title"].strip(): k for k, v in on_channel.items()}
    known = y.video_info(auth, [r["youtube_id"] for r in rows if r.get("youtube_id")])

    for row in rows:
        if not matches(row, a.only):
            continue
        vid = row.get("youtube_id") or by_title.get(row["title"].strip())
        if vid:
            v = known.get(vid) or on_channel.get(vid) or {}
            print(f"{row['file']}: on YouTube as {vid} ({v.get('privacy', '?')}, publish {v.get('publish_at') or 'now'})")
            if not row.get("youtube_id"):
                row["youtube_id"] = vid
        elif not (row.get("publish_date") and row.get("publish_time")):
            print(f"{row['file']}: no publish date/time yet")
            continue
        else:
            when = y.publish_at(row)
            body = y.build_body(row, when)
            issues = [p for p in y.problems(row, body) if not p.startswith("missing file")]
            if not (ROOT / row["file"]).is_file():
                issues.append(f"missing file {row['file']}")
            if when <= datetime.now(timezone.utc):
                issues.append(f"publish time {when.isoformat()} is in the past")
            if issues:
                print(f"{row['file']}: NOT uploading: {'; '.join(issues)}")
                continue
            if not a.upload:
                print(f"{row['file']}: would upload, publish {when.isoformat()} — {row['title']}")
                continue
            print(f"{row['file']}: uploading, publish {when.isoformat()}")
            vid = y.upload(auth, ROOT / row["file"], body, notify=True)
            row["youtube_id"] = vid
            print(f"  → https://youtu.be/{vid}")
        if a.thumbnails and vid:
            png = (ROOT / row["file"]).parent / "thumbnail.png"
            if png.is_file():
                set_thumbnail(auth, vid, png)
                print(f"  thumbnail set from {png.relative_to(ROOT)}")
            else:
                print(f"  no {png.relative_to(ROOT)}")

    tmp = CSV.with_suffix(".csv.tmp")
    with tmp.open("w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fields)
        w.writeheader()
        w.writerows(rows)
    tmp.replace(CSV)


if __name__ == "__main__":
    main()
