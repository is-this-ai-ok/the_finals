#!/usr/bin/env python3
"""Keyframe contact sheets of a time range (fast: only keyframes are decoded).

  sheets.py VIDEO START END OUTPREFIX [--every S] [--cols 8] [--rows 6] [--width 240] [--crop w:h:x:y]

Writes OUTPREFIX_01.png, _02.png, ... and OUTPREFIX.json (each tile's time), and prints the
start time of every row so a tile can be mapped back to the video. --every keeps at most one
keyframe per S seconds (default: every keyframe, about one per 2 s on Twitch/YouTube). --crop
crops each frame first (in 1920x1080 pixels), e.g. 480:270:1440:810 for the bottom-right HUD.
Keep ranges to about an hour per call so each call stays short.
"""
import argparse, json, subprocess


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('video')
    ap.add_argument('start', type=float)
    ap.add_argument('end', type=float)
    ap.add_argument('out')
    ap.add_argument('--every', type=float, default=0)
    ap.add_argument('--cols', type=int, default=8)
    ap.add_argument('--rows', type=int, default=6)
    ap.add_argument('--width', type=int, default=240)
    ap.add_argument('--crop')
    a = ap.parse_args()

    probe = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-skip_frame', 'nokey', '-show_entries',
                            'frame=pts_time', '-of', 'csv=p=0', '-read_intervals', f'{a.start}%{a.end}', a.video],
                           capture_output=True, text=True, check=True).stdout
    keys = [float(x) for x in probe.split() if x and a.start <= float(x) < a.end]
    times, last = [], None
    for t in keys:
        if last is None or t - last >= a.every:
            times.append(t)
            last = t
    # Pick the same keyframes in ffmpeg: keep a keyframe when it's `every` s after the last kept one.
    sel = f"select='isnan(prev_selected_t)+gte(t-prev_selected_t\\,{a.every - 0.01})'," if a.every else ''
    vf = sel + (f'crop={a.crop},' if a.crop else '') + f'scale={a.width}:-2,tile={a.cols}x{a.rows}'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-skip_frame', 'nokey', '-ss', str(a.start), '-t', str(a.end - a.start),
                    '-i', a.video, '-vf', vf, '-fps_mode', 'vfr', f'{a.out}_%02d.png'], check=True)
    json.dump(times, open(f'{a.out}.json', 'w'))
    per = a.cols * a.rows
    name = a.out.split('/')[-1]
    for k in range(0, len(times), per):
        rows = ' '.join(f'{times[j]:.0f}' for j in range(k, min(k + per, len(times)), a.cols))
        print(f'{name}_{k // per + 1:02d}: rows start at {rows}')


if __name__ == '__main__':
    main()
