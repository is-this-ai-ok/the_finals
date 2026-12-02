#!/usr/bin/env python3
"""Read a time range of a VOD as text: 1 frame per second, macOS Vision OCR.

  ocr-scan.py VIDEO START END OUT.tsv [--fps N | --every S]

Appends to OUT.tsv one line per text box: "<t>\t<x>\t<y>\t<w>\t<h>\t<text>" (t in seconds of
the video; x, y, w, h fractions of the frame, y from the top). Works in 120 s chunks so each
ffmpeg call is short; re-running skips chunks already in OUT.tsv. About 15-30 s of wall time per
120 s of video. Read the result with events.py.
--every S reads one frame every S seconds by seeking (no full decode), for a quick pass over a
whole VOD: about 1 s of wall time per frame, so --every 10 does an hour of video in ~6 min.
"""
import os, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.expanduser('~/.cache/tag-vod')
OCR = os.path.join(CACHE, 'ocr')
CHUNK = 120


def ocr_binary():
    src = os.path.join(HERE, 'ocr.swift')
    if not os.path.exists(OCR) or os.path.getmtime(OCR) < os.path.getmtime(src):
        os.makedirs(CACHE, exist_ok=True)
        subprocess.run(['swiftc', '-O', src, '-o', OCR], check=True)
    return OCR


def done_chunks(out):
    if not os.path.exists(out):
        return set()
    with open(out) as f:
        return {int(float(line.split('\t', 1)[0]) // CHUNK) for line in f if line.strip()}


def main():
    args = sys.argv[1:]
    fps, every = 1.0, None
    for flag in ('--fps', '--every'):
        if flag in args:
            i = args.index(flag)
            if flag == '--fps':
                fps = float(args[i + 1])
            else:
                every = float(args[i + 1])
            del args[i:i + 2]
    video, start, end, out = args[0], float(args[1]), float(args[2]), args[3]
    ocr = ocr_binary()
    done = done_chunks(out)
    c = int(start // CHUNK) * CHUNK
    while c < end:
        a, b = max(c, start), min(c + CHUNK, end)
        if c // CHUNK not in done:
            with tempfile.TemporaryDirectory() as d:
                if every:
                    times = []
                    t = a if a % every == 0 else (a // every + 1) * every
                    while t < b:
                        times.append(t)
                        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t), '-i', video, '-frames:v', '1',
                                        '-vf', 'scale=1280:720', '-q:v', '3',
                                        os.path.join(d, f'{len(times) - 1:05d}.jpg')], check=True)
                        t += every
                else:
                    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(a), '-t', str(b - a), '-i', video,
                                    '-vf', f'fps={fps},scale=1280:720', '-q:v', '3', '-start_number', '0',
                                    os.path.join(d, '%05d.jpg')], check=True)
                res = subprocess.run([ocr, d], capture_output=True, text=True, check=True).stdout
            with open(out, 'a') as f:
                for line in res.splitlines():
                    name, rest = line.split('\t', 1)
                    k = int(name.split('.')[0])
                    t = times[k] if every else a + k / fps
                    f.write(f'{t:.1f}\t{rest}\n')
            print(f'{a:.0f}-{b:.0f} done', flush=True)
        c += CHUNK


if __name__ == '__main__':
    main()
