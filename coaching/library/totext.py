"""transcripts/<id>.json (whisper.cpp) -> text/<id>.txt: a header, then "[m:ss] text" lines."""
import json, os, csv
os.makedirs('text', exist_ok=True)
meta = {r[0]: r for r in csv.reader(open('index.tsv'), delimiter='\t')}
def ms(t):  # "00:01:02,340" -> seconds
    h, m, s = t.replace(',', '.').split(':'); return int(h) * 3600 + int(m) * 60 + float(s)
def clock(s):
    s = int(s); return (f"{s//3600}:{s%3600//60:02}:{s%60:02}" if s >= 3600 else f"{s//60}:{s%60:02}")
for id, (_, ch, date, dur, views, title) in meta.items():
    f = f'transcripts/{id}.json'
    if not os.path.exists(f): continue
    segs = json.load(open(f))['transcription']
    with open(f'text/{id}.txt', 'w') as o:
        o.write(f"# {title}\n# channel: {ch} | uploaded {date} | {dur} | https://youtu.be/{id}\n\n")
        for sg in segs:
            t = sg['text'].strip()
            if t: o.write(f"[{clock(ms(sg['timestamps']['from']))}] {t}\n")
