"""The edits that turn one map-data.json into another, and applying them to the file as it is now:
app/public/merge.js in Python (the same edits, see there), so a script and the app can both change
the file while the other has it open. Used by vod.py's write_data."""
import json


def _same(a, b):
    return a is b or json.dumps(a, sort_keys=True) == json.dumps(b, sort_keys=True)


def _ids(items):
    return all(isinstance(x, dict) and isinstance(x.get('id'), str) for x in items) and \
        len({x['id'] for x in items}) == len(items)


def diff(a, b, path=(), edits=None):
    edits = [] if edits is None else edits
    if isinstance(a, dict) and isinstance(b, dict):
        for k in a:
            if k not in b:
                edits.append({'path': [*path, k], 'from': a[k]})
        for k in b:
            if k not in a:
                edits.append({'path': [*path, k], 'to': b[k]})
            else:
                diff(a[k], b[k], (*path, k), edits)
    elif isinstance(a, list) and isinstance(b, list) and (a or b) and _ids(a) and _ids(b):
        in_a = {x['id']: x for x in a}
        in_b = {x['id'] for x in b}
        for x in a:
            if x['id'] not in in_b:
                edits.append({'path': [*path, {'id': x['id']}], 'from': x})
        for i, x in enumerate(b):
            step = (*path, {'id': x['id']})
            if x['id'] in in_a:
                diff(in_a[x['id']], x, step, edits)
            else:
                edits.append({'path': list(step), 'to': x, 'after': b[i - 1]['id'] if i else None})
        if [x['id'] for x in b if x['id'] in in_a] != [x['id'] for x in a if x['id'] in in_b]:
            edits.append({'path': list(path), 'order': [x['id'] for x in b]})
    elif not _same(a, b):
        edits.append({'path': list(path), 'from': a, 'to': b})
    return edits


def _walk(doc, path):
    v = doc
    for s in path:
        if isinstance(s, str):
            v = v.get(s) if isinstance(v, dict) else None
        else:
            v = next((x for x in v if isinstance(x, dict) and x.get('id') == s['id']), None) if isinstance(v, list) else None
        if v is None:
            return None
    return v


def show_path(path):
    return ' › '.join(s if isinstance(s, str) else '#' + s['id'] for s in path)


def apply(doc, edits, ours=True):
    """Apply edits to doc in place; where doc no longer has an edit's `from`, `ours` decides whether the
    edit or doc's value stays. Returns the paths (as text) where both changed."""
    conflicts = []
    for e in edits:
        if 'order' in e:
            lst = _walk(doc, e['path'])
            if isinstance(lst, list):
                rank = {i: n for n, i in enumerate(e['order'])}
                slots = [n for n, x in enumerate(lst) if isinstance(x, dict) and x.get('id') in rank]
                items = sorted((lst[n] for n in slots), key=lambda x: rank[x['id']])
                for n, x in zip(slots, items):
                    lst[n] = x
            continue
        parent, step = _walk(doc, e['path'][:-1]), e['path'][-1]
        if not (isinstance(parent, dict) if isinstance(step, str) else isinstance(parent, list)):
            conflicts.append(show_path(e['path']) + ' (no longer there)')
            continue
        if isinstance(step, str):
            at, has = -1, step in parent
            now = parent.get(step)
        else:
            at = next((n for n, x in enumerate(parent) if isinstance(x, dict) and x.get('id') == step['id']), -1)
            has, now = at >= 0, parent[at] if at >= 0 else None
        if has == ('to' in e) and (not has or _same(now, e['to'])):
            continue  # already so
        if has != ('from' in e) or (has and not _same(now, e['from'])):
            conflicts.append(show_path(e['path']))
            if not ours:
                continue
        to = json.loads(json.dumps(e['to'])) if 'to' in e else None
        if isinstance(step, str):
            if 'to' in e:
                parent[step] = to
            else:
                parent.pop(step, None)
        elif 'to' not in e:
            if at >= 0:
                parent.pop(at)
        elif at >= 0:
            parent[at] = to
        elif e.get('after') is None:
            parent.insert(0, to)
        else:
            prev = next((n for n, x in enumerate(parent) if isinstance(x, dict) and x.get('id') == e['after']), -1)
            parent.insert(prev + 1 if prev >= 0 else len(parent), to)
    return conflicts
