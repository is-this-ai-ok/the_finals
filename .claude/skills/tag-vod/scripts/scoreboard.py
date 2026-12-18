#!/usr/bin/env python3
"""Who holds a cashout, second by second, from the top-left scoreboard.

  scoreboard.py VIDEO OCR.tsv FROM TO OUT.tsv

OCR.tsv: ocr-scan.py's text for the same range. It's used to find where the scoreboard's rows
are in this VOD (creators' HUDs sit a few pixels apart), from the "$12,000" amounts, and to read
each row's "+ $N" and a wiped team's respawn countdown.

Each row of the scoreboard (rank, team tile, money, and a yellow "+ $N" extension while that team
holds a cashout) is read from the pixels at 1 fps:
  us    the team tile is our blue (a dim blue, with the countdown, while we're wiped)
  cash  the yellow extension is there
Appends one line per second to OUT.tsv:
  "<t>\t<row>:<us|them>:<+|->:<yellow px>:<+amount or ->:<countdown or -> ..." (rows top to
bottom), or "<t>\t?" when the scoreboard can't be read (an overlay or a menu covers it).
Works in 120 s chunks like ocr-scan.py; re-running skips chunks already in OUT.tsv. About 20 s of
wall time per 120 s of video. Read it with events.py --scoreboard.
"""
import collections, os, re, statistics, subprocess, sys

CHUNK = 120
W, H = 1920, 1080
CW, CH = 480, 330  # the crop read: the top-left corner
MONEY = re.compile(r'\$\s?(?:[\d,.]{3,}|0\b)')  # "$0" too: a Final's second team often has nothing yet
# "$19,500 + $12,000": the row's money, then the cashout's (a lone "~ $20,000" is the money only).
PLUS = re.compile(r'\$\s?(?:[\d,.]{3,}|0)\s*[^\d\s$]{0,2}\s*[$S]\s?([\d,.]{4,})')
ZERO = re.compile(r'(?<![\w$])[$S][O0]\b')  # "$0", often read "SO" or "$O"


def ocr_rows(tsv, a, b):
    """{t: [(y, x, text)]} for the scoreboard's money boxes (top left of the screen)."""
    rows = collections.defaultdict(list)
    with open(tsv) as f:
        for line in f:
            p = line.rstrip('\n').split('\t')
            if len(p) < 6:
                continue
            t, x, y, w, h = (float(v) for v in p[:5])
            text = ZERO.sub('$0', p[5])
            if a <= t <= b and x < CW / W and y + h < CH / H and MONEY.search(text):
                rows[t].append((y + h / 2, x, text))
    return rows


def calibrate(rows):
    """The rows' centre y and the money's left x (in pixels): the densest positions, at least 25 px
    apart (stray boxes between rows would chain neighbouring rows together)."""
    ys = [y * H for boxes in rows.values() for y, _, _ in boxes]
    dens = collections.Counter()
    for y in ys:
        for d in range(-5, 6):
            dens[round(y) + d] += 1
    out = []
    for y, n in dens.most_common():
        if n < max(5, len(rows) // 10) or len(out) == 4:
            break
        if all(abs(y - y2) >= 25 for y2, _ in out):
            xs = [x * W for boxes in rows.values() for yy, x, _ in boxes if abs(yy * H - y) < 8]
            out.append((y, round(statistics.median(xs))))
    return sorted(out)


def done_chunks(out):
    if not os.path.exists(out):
        return set()
    with open(out) as f:
        return {int(float(line.split('\t', 1)[0]) // CHUNK) for line in f if line.strip()}


def is_blue(c):
    r, g, b = c
    return b > 170 and g > 120 and r < 120 and b - r > 90


def is_yellow(c):
    r, g, b = c
    return r > 190 and g > 170 and b < 110


def row_text(boxes, y):
    """The OCR text of the row at y (pixels), if read this second."""
    return ' '.join(s for yy, _, s in boxes if abs(yy * H - y) < 14)


def main():
    video, tsv, a, b, out = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), sys.argv[5]
    rows = ocr_rows(tsv, a, b)
    cal = calibrate(rows)
    if cal:
        # The money column is the same for every row, but a row's OCR box can start at its team logo
        # (uni_'s T5, 2026-12-17), which put that row's tile on another row's: use the rightmost.
        mx = max(x for _, x in cal)
        cal = [(y, mx) for y, _ in cal]
    if not cal:
        sys.exit('no scoreboard rows found in the text: is OCR.tsv for this range, and is the scoreboard visible?')
    print('rows (y, money x): ' + ', '.join(f'{y},{x}' for y, x in cal), file=sys.stderr)
    done = done_chunks(out)
    for c in range(int(a // CHUNK), int(b // CHUNK) + 1):
        lo, hi = max(a, c * CHUNK), min(b, (c + 1) * CHUNK)
        if c in done or hi <= lo:
            continue
        p = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', str(lo), '-t', str(hi - lo), '-i', video,
                              '-vf', f'fps=1,scale={W}:{H},crop={CW}:{CH}:0:0', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                             stdout=subprocess.PIPE)
        lines, t = [], lo
        while True:
            buf = p.stdout.read(CW * CH * 3)
            if len(buf) < CW * CH * 3:
                break
            px = lambda x, y: buf[(y * CW + x) * 3:(y * CW + x) * 3 + 3]
            boxes = rows.get(float(round(t)), [])
            # Ours is the row whose team tile (just left of the money; opaque, so the background
            # doesn't show through) is our bright blue. While we're wiped it's a dim blue with the
            # countdown on it: then the bluest-on-average tile, if it's clearly blue.
            blue, tint = [], []
            for y, mx in cal:
                tile = [px(x, yy) for yy in range(max(0, y - 8), min(CH, y + 8), 2)
                        for x in range(max(0, mx - 56), max(1, mx - 10), 2)]
                blue.append(sum(map(is_blue, tile)) / max(1, len(tile)))
                r, g, b_ = (sum(c[i] for c in tile) / max(1, len(tile)) for i in range(3))
                tint.append(min(b_ - r - 40, g - r - 20))
            best = max(range(len(cal)), key=lambda k: blue[k])
            ours = best if blue[best] > 0.4 else None
            if ours is None:
                k = max(range(len(cal)), key=lambda k: tint[k])
                ours = k if tint[k] > 0 else None
            cells = []
            for k, (y, mx) in enumerate(cal, 1):
                us = k - 1 == ours
                yel = sum(is_yellow(px(x, yy)) for yy in range(max(0, y - 14), min(CH, y + 14))
                          for x in range(min(CW - 1, mx + 40), min(CW, mx + 300), 2))
                text = row_text(boxes, y)
                m = PLUS.search(text)
                amount = re.sub(r'\D', '', m.group(1)) if m else '-'
                # Rows without a cashout read 0 yellow pixels; the thin "+ $N" text alone can be ~10.
                cash = yel >= 10 or m is not None
                # A wiped team's tile shows its respawn countdown: a number other than the rank.
                nums = [int(n) for n in re.findall(r'(?<![\d$,])(\d{1,2})(?![\d,])', text.split('$')[0])]
                count = next((str(n) for n in nums if n != k and 1 <= n <= 40), '-')
                cells.append(f'{k}:{"us" if us else "them"}:{"+" if cash else "-"}:{yel}:{amount}:{count}')
            # No scoreboard text for a few seconds: something covers it, so the pixels mean nothing.
            seen = any(float(round(t)) + d in rows for d in range(-2, 3))
            lines.append(f'{t:.0f}\t' + (' '.join(cells) if seen else '?'))
            t += 1
        p.wait()
        with open(out, 'a') as f:
            f.write(''.join(l + '\n' for l in lines))
        print(f'{lo:.0f}-{hi:.0f}', file=sys.stderr, flush=True)


if __name__ == '__main__':
    main()
