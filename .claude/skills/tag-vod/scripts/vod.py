#!/usr/bin/env python3
"""Download, check and merge a creator's VOD for the map tool's VOD review.

  vod.py probe URL             title, channel, length, where it'll be saved, and the stream host
                               the sandbox must allow (prints JSON)
  vod.py download URL          download at 1080p60 (long: run it in its own Supacode tab)
  vod.py avatar URL            the channel's Twitch avatar -> vod_review/logos/<login>.png
  vod.py combine OUT.json PART.json ...
                               join the taggers' part files, sort, check them, print a summary;
                               exits 1 if a check fails
  vod.py merge TAGS.json URL   add the VOD to app/data/map-data.json (refuses if it already has
                               timestamps)

URL: a twitch.tv/videos/<id> or YouTube (watch / live / youtu.be) link.
Twitch VODs are saved as vod_review/<upload date>_twitch_<id>.mp4 and reviewed from that file
(source 'twitch'). YouTube VODs go to vod_review/youtube/source/<id>.mp4 (only for tagging; the
app plays the YouTube embed) and get the key <date added>_yt_<id> (source 'youtube').
"""
import datetime, json, os, re, subprocess, sys, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
DATA = os.environ.get('MAP_DATA') or os.path.join(ROOT, 'app', 'data', 'map-data.json')  # MAP_DATA: test on a copy
VOD_DIR = os.path.join(ROOT, 'vod_review')
LOGO_DIR = os.path.join(VOD_DIR, 'logos')
TWITCH_CLIENT_ID = 'ue6666qo983tsx6so1t0vnawi233wa'  # Twitch's public web client id (as yt-dlp uses)
LABEL = {'spawn': 'Spawn', 'vault': 'Vault', 'cashout_station': 'Cashout Station'}
MODES = ('Cashout', 'Ranked Cashout')
CLASSES = ('Light', 'Medium', 'Heavy')


def parse_url(url):
    m = re.search(r'twitch\.tv/videos/(\d+)', url)
    if m:
        return 'twitch', m.group(1)
    m = re.search(r'(?:youtu\.be/|[?&]v=|/(?:live|shorts|embed)/)([\w-]{11})', url)
    if m:
        return 'youtube', m.group(1)
    sys.exit('not a Twitch VOD or YouTube link: ' + url)


def canonical(source, vid):
    return f'https://www.twitch.tv/videos/{vid}' if source == 'twitch' else f'https://www.youtube.com/watch?v={vid}'


FORMAT = {'twitch': '1080p60/1080p/best', 'youtube': '299+140/bv*[height<=1080][vcodec^=avc1]+ba[ext=m4a]/b'}


def info(url):
    source, vid = parse_url(url)
    out = subprocess.run(['yt-dlp', '-J', '--no-warnings', canonical(source, vid)], capture_output=True, text=True)
    if out.returncode:
        sys.exit(out.stderr.strip().splitlines()[-1] if out.stderr.strip() else 'yt-dlp failed')
    j = json.loads(out.stdout)
    date = j.get('upload_date') or ''
    date = f'{date[:4]}-{date[4:6]}-{date[6:]}' if len(date) == 8 else datetime.date.today().isoformat()
    if source == 'twitch':
        file = os.path.join(VOD_DIR, f'{date}_twitch_{vid}.mp4')
        key = os.path.basename(file)
        login = j.get('uploader_id') or j.get('uploader')
        author_url = f'https://www.twitch.tv/{login}'
    else:
        file = os.path.join(VOD_DIR, 'youtube', 'source', f'{vid}.mp4')
        key = f'{datetime.date.today().isoformat()}_yt_{vid}'
        login = j.get('uploader_id') or ''
        author_url = j.get('uploader_url') or j.get('channel_url')
    return {
        'source': source, 'id': vid, 'url': canonical(source, vid), 'title': j.get('title'),
        'author': j.get('uploader') or j.get('channel'), 'login': login, 'authorUrl': author_url,
        'duration': j.get('duration'), 'uploadDate': date, 'key': key, 'file': file,
    }


def stream_host(i):
    out = subprocess.run(['yt-dlp', '-f', FORMAT[i['source']], '--get-url', '--no-warnings', i['url']],
                         capture_output=True, text=True)
    hosts = sorted({re.sub(r'^(https?://[^/]+).*', r'\1', u).split('//')[-1] for u in out.stdout.split()})
    return hosts


def creator_id(i):
    """The app's creator id: an existing logo's name if one matches the channel, else the login."""
    norm = lambda s: re.sub(r'[^a-z0-9]', '', (s or '').lower())
    if os.path.isdir(LOGO_DIR):
        for f in os.listdir(LOGO_DIR):
            n = os.path.splitext(f)[0]
            if f.endswith('.png') and norm(n) in (norm(i['login']), norm(i['author'])):
                return n
    return (i['login'] or i['author'] or '').lstrip('@').lower()


def cmd_probe(url):
    i = info(url)
    i['streamHosts'] = stream_host(i)
    i['creator'] = creator_id(i)
    i['hasLogo'] = os.path.exists(os.path.join(LOGO_DIR, i['creator'] + '.png'))
    i['downloaded'] = os.path.exists(i['file'])
    print(json.dumps(i, indent=1))


def cmd_download(url):
    i = info(url)
    os.makedirs(os.path.dirname(i['file']), exist_ok=True)
    out = os.path.splitext(i['file'])[0] + '.%(ext)s'
    args = ['yt-dlp', '-f', FORMAT[i['source']], '-N', '8', '-o', out, i['url']]
    if i['source'] == 'youtube':
        args[1:1] = ['--merge-output-format', 'mp4']
    print(' '.join(args), flush=True)
    sys.exit(subprocess.run(args).returncode)


def cmd_avatar(url):
    i = info(url)
    if i['source'] != 'twitch':
        sys.exit('only Twitch avatars are fetched; save a YouTube logo by hand as vod_review/logos/<creator>.png')
    q = json.dumps({'query': '{ user(login:"%s") { profileImageURL(width:600) } }' % i['login']}).encode()
    req = urllib.request.Request('https://gql.twitch.tv/gql', data=q, headers={'Client-ID': TWITCH_CLIENT_ID})
    user = json.load(urllib.request.urlopen(req, timeout=30))['data']['user']
    if not user:
        sys.exit('no Twitch user ' + i['login'])
    os.makedirs(LOGO_DIR, exist_ok=True)
    out = os.path.join(LOGO_DIR, creator_id(i) + '.png')
    urllib.request.urlretrieve(user['profileImageURL'], out)
    print(out)


def check(matches, maps):
    errs, warns = [], []
    prev = None
    for k, m in enumerate(matches, 1):
        where = f'match {k} ({m.get("start")}-{m.get("finish")})'
        if not (isinstance(m.get('start'), (int, float)) and isinstance(m.get('finish'), (int, float))) or m['finish'] <= m['start']:
            errs.append(f'{where}: start/finish missing or out of order')
            continue
        if prev and m['start'] < prev['finish']:
            errs.append(f'{where}: overlaps the previous match ({prev["start"]}-{prev["finish"]})')
        if m.get('map') not in maps:
            errs.append(f'{where}: unknown map {m.get("map")!r}')
        lo = m.get('match') or {}
        if lo.get('gameMode') not in MODES:
            errs.append(f'{where}: game mode {lo.get("gameMode")!r} (only {", ".join(MODES)} are tagged)')
        if lo.get('class') not in CLASSES:
            warns.append(f'{where}: class {lo.get("class")!r}')
        for f in ('specialization', 'weapon'):
            if not lo.get(f):
                warns.append(f'{where}: no {f}')
        if len([g for g in lo.get('gadgets') or [] if g]) != 3:
            warns.append(f'{where}: {len(lo.get("gadgets") or [])} gadgets')
        last = {}
        for e in m.get('events') or []:
            if e.get('type') not in LABEL:
                errs.append(f'{where}: event type {e.get("type")!r}')
                continue
            if not m['start'] <= e['t'] <= m['finish']:
                errs.append(f'{where}: {e["type"]} at {e["t"]} is outside the match')
            if e['t'] - last.get(e['type'], -1e9) < 5:
                warns.append(f'{where}: two {e["type"]} events within 5 s ({last[e["type"]]}, {e["t"]})')
            last[e['type']] = e['t']
        if not any(e['type'] == 'spawn' and e['t'] - m['start'] < 30 for e in m.get('events') or []):
            warns.append(f'{where}: no spawn near the start')
        prev = m
    return errs, warns


def cmd_combine(out, parts):
    data = json.load(open(DATA))
    maps = data['maps']
    matches = []
    for p in parts:
        matches += json.load(open(p))['matches']
    for m in matches:
        m['events'] = sorted(m.get('events') or [], key=lambda e: e['t'])
        if not (m.get('match') or {}).get('unsure'):
            (m.get('match') or {}).pop('unsure', None)
    matches.sort(key=lambda m: m.get('start') or 0)
    errs, warns = check(matches, maps)
    json.dump({'matches': matches}, open(out, 'w'), indent=1)
    fmt = lambda s: f'{int(s) // 3600}:{int(s) % 3600 // 60:02d}:{int(s) % 60:02d}'
    print(f'{len(matches)} matches -> {out}')
    for m in matches:
        lo = m.get('match') or {}
        n = {t: sum(e['type'] == t for e in m['events']) for t in LABEL}
        icons = {t: sum(p['type'] == t for p in maps.get(m.get('map'), {}).get('pois', [])) for t in LABEL}
        print(f'{fmt(m["start"])}-{fmt(m["finish"])} {m.get("map", "?"):<22} {lo.get("gameMode", "?"):<15} '
              f'{lo.get("class", "?")} · {lo.get("specialization", "?")} · {lo.get("weapon", "?")} · '
              f'{" / ".join(lo.get("gadgets") or [])}  spawn/vault/cashout {n["spawn"]}/{n["vault"]}/{n["cashout_station"]}'
              + (f'  unsure: {",".join(lo["unsure"])}' if lo.get('unsure') else '')
              + ('  (map has no icons yet)' if not sum(icons.values()) else ''))
    for w in warns:
        print('warning: ' + w)
    for e in errs:
        print('ERROR: ' + e)
    sys.exit(1 if errs else 0)


def cmd_merge(tags_file, url):
    i = info(url)
    tags = json.load(open(tags_file))
    data = json.load(open(DATA))
    errs, _ = check(tags['matches'], data['maps'])
    if errs:
        sys.exit('fix these first (vod.py combine shows them):\n' + '\n'.join(errs))
    if (data.get('vods', {}).get(i['key']) or {}).get('timestamps'):
        sys.exit(i['key'] + ' already has timestamps in map-data.json')
    stamp = int(datetime.datetime.now().timestamp() * 1000)
    n = [0]

    def new_id():  # like the app's newId(): base-36 time + random-ish suffix
        n[0] += 1
        v, s = stamp, ''
        while v:
            v, r = divmod(v, 36)
            s = '0123456789abcdefghijklmnopqrstuvwxyz'[r] + s
        return s + format(n[0], '03d') + os.urandom(2).hex()

    r1 = lambda x: round(float(x), 1)
    ts = []
    for m in tags['matches']:
        ts.append({'id': new_id(), 't': r1(m['start']), 'text': 'Start', 'map': m['map'], 'match': m['match']})
        for e in m['events']:
            ts.append({'id': new_id(), 't': r1(e['t']), 'text': LABEL[e['type']], 'pending': e['type'], 'map': m['map']})
        ts.append({'id': new_id(), 't': r1(m['finish']), 'text': 'Finish'})
    ts.sort(key=lambda x: x['t'])
    entry = {'source': i['source'], i['source']: i['url'], 'name': i['title'], 'author': i['author'],
             'authorUrl': i['authorUrl'], 'creator': creator_id(i), 'map': tags['matches'][0]['map'] if tags['matches'] else None,
             'duration': r1(i['duration'] or 0), 'timestamps': ts}
    data.setdefault('vods', {})[i['key']] = entry
    tmp = DATA + '.tmp'
    with open(tmp, 'w') as f:
        f.write(json.dumps(data, indent=2, ensure_ascii=False))  # as server.js writes it
    os.replace(tmp, DATA)
    print(f'{i["key"]}: {len(tags["matches"])} matches, {len(ts)} timestamps -> {os.path.relpath(DATA, ROOT)}')


def main():
    cmd, args = (sys.argv[1], sys.argv[2:]) if len(sys.argv) > 2 else (None, [])
    if cmd in ('probe', 'download', 'avatar'):
        {'probe': cmd_probe, 'download': cmd_download, 'avatar': cmd_avatar}[cmd](args[0])
    elif cmd == 'combine' and len(args) >= 2:
        cmd_combine(args[0], args[1:])
    elif cmd == 'merge' and len(args) == 2:
        cmd_merge(args[0], args[1])
    else:
        sys.exit(__doc__)


if __name__ == '__main__':
    main()
