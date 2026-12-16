# Lists every match with unlinked, unpredicted Cashout Defends, one station-predictor job each.
# Run from the repo root: python3 vod_review/station-predictions/make_queue.py KEY ... > queue.json
import json, sys
d = json.load(open('app/data/map-data.json'))
letters = {'Fangwai City': 'w', 'Skyway Stadium': 'k', 'Kyoto': 'y', 'Fortune Stadium': 'f', 'Nozomi-Citadel': 'n',
           'Las Vegas': 'v', 'Galaxy Estates': 'g', 'Bernal': 'b', 'Seoul': 's', 'Monaco': 'm', 'SYS-HORIZON': 'h'}
q = []
for key in sys.argv[1:]:
    ts = sorted(d['vods'][key]['timestamps'], key=lambda x: x['t'])
    start = cur = None
    for x in ts:
        if x.get('text') == 'Start':
            start, cur = x, None
        if x.get('tag') != 'cashout_defend' or x.get('link') or x.get('predicted'):
            continue
        if cur is None:
            m, mp = start['match'], start['map'].replace('.webp', '')
            vid = key.split('_')[-1].split('.')[0]
            cur = {'key': key, 'map': mp, 'variant': m.get('variant'), 'round': m.get('round'), 'start': int(start['t']),
                   'defends': [], 'out': f"vod_review/station-predictions/{letters[mp]}a_{vid}_{int(start['t'])}.json"}
            q.append(cur)
        cur['defends'].append(int(x['t']))
print(json.dumps(q, indent=0))
