#!/usr/bin/env python3
"""Frames at exact times, optionally cropped, tiled into one image (to confirm candidates).

  frames.py VIDEO OUT.png T1 T2 ... [--crop w:h:x:y] [--width 480] [--cols 4]

Each time is an input seek, so any time is fast. --crop is in 1920x1080 pixels, e.g.
  bottom-right HUD (loadout):  560:300:1360:780
  centre (objects, pop-ups):   960:540:480:270
  bottom bar (respawn text):   1920:120:0:960
Tiles go left to right, top to bottom; the tile order and times are printed (this ffmpeg has no
drawtext filter to label them).
"""
import argparse, os, shutil, subprocess, tempfile


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('video')
    ap.add_argument('out')
    ap.add_argument('times', nargs='+', type=float)
    ap.add_argument('--crop')
    ap.add_argument('--width', type=int, default=480)
    ap.add_argument('--cols', type=int, default=4)
    a = ap.parse_args()
    with tempfile.TemporaryDirectory() as d:
        files = []
        for i, t in enumerate(a.times):
            f = os.path.join(d, f'{i:03d}.png')
            vf = (f'crop={a.crop},' if a.crop else '') + f'scale={a.width}:-2'
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t), '-i', a.video, '-frames:v', '1', '-vf', vf, f],
                           check=True)
            files.append(f)
        cols = min(a.cols, len(files))
        print(a.out + ': ' + ' | '.join(f'tile {i + 1} (row {i // cols + 1}): {t:.1f}' for i, t in enumerate(a.times)))
        if len(files) == 1:
            shutil.move(files[0], a.out)
            return
        layout = '|'.join(f"{'+'.join(['w0'] * (i % cols)) or '0'}_{'+'.join(['h0'] * (i // cols)) or '0'}"
                          for i in range(len(files)))
        inputs = sum((['-i', f] for f in files), [])
        chain = ''.join(f'[{i}]' for i in range(len(files)))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex',
                        f'{chain}xstack=inputs={len(files)}:layout={layout}:fill=black', a.out], check=True)


if __name__ == '__main__':
    main()
