'use strict';

// Changes to map-data.json / drills.json as a list of edits, so the app and the
// tag-vod scripts (vod.py has the same in Python) can each change the file while
// the other has it open: an edit is applied to the file as it is now, instead of
// one side's whole copy replacing the other's.
//
// An edit is { path, from?, to? }: `from` is the value before (absent: there was
// none), `to` the value after (absent: deleted). A path step is an object key, or
// { id } for an item of a list whose items all have an `id` (POIs, timestamps,
// Short ideas...). Other lists (zones, distanceRefs) change as a whole. A new list
// item has `after`: the id of the item before it (null: first). A reordered list
// is { path, order: [ids] }.
(function (exports) {
  const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  const clone = (v) => (v === undefined ? v : JSON.parse(JSON.stringify(v)));
  const same = (a, b) => a === b || (typeof a === 'object' && typeof b === 'object' && JSON.stringify(a) === JSON.stringify(b));

  const ids = (list) => list.every((x) => isObj(x) && typeof x.id === 'string') && new Set(list.map((x) => x.id)).size === list.length;
  const keyed = (a, b) => (a.length || b.length) > 0 && ids(a) && ids(b);

  // The edits that turn `a` into `b`.
  function diff(a, b, path = [], edits = []) {
    if (isObj(a) && isObj(b)) {
      for (const k of Object.keys(a)) if (!(k in b)) edits.push({ path: [...path, k], from: a[k] });
      for (const k of Object.keys(b)) {
        if (!(k in a)) edits.push({ path: [...path, k], to: b[k] });
        else diff(a[k], b[k], [...path, k], edits);
      }
    } else if (Array.isArray(a) && Array.isArray(b) && keyed(a, b)) {
      const inA = new Map(a.map((x) => [x.id, x]));
      const inB = new Set(b.map((x) => x.id));
      for (const x of a) if (!inB.has(x.id)) edits.push({ path: [...path, { id: x.id }], from: x });
      b.forEach((x, i) => {
        const step = [...path, { id: x.id }];
        if (inA.has(x.id)) diff(inA.get(x.id), x, step, edits);
        else edits.push({ path: step, to: x, after: i ? b[i - 1].id : null });
      });
      const order = b.filter((x) => inA.has(x.id)).map((x) => x.id);
      if (order.join('\n') !== a.filter((x) => inB.has(x.id)).map((x) => x.id).join('\n')) edits.push({ path, order: b.map((x) => x.id) });
    } else if (!same(a, b)) edits.push({ path, from: a, to: b });
    return edits;
  }

  // The list / object at `path` in `doc`, or undefined.
  function walk(doc, path) {
    let v = doc;
    for (const s of path) {
      if (typeof s === 'string') v = isObj(v) ? v[s] : undefined;
      else v = Array.isArray(v) ? v.find((x) => isObj(x) && x.id === s.id) : undefined;
      if (v === undefined) return undefined;
    }
    return v;
  }

  const showPath = (path) => path.map((s) => (typeof s === 'string' ? s : '#' + s.id)).join(' › ');

  // Apply `edits` to `doc` in place (objects not edited stay the same objects).
  // Where `doc` no longer has the value an edit started from (someone else changed
  // it too), `ours` decides: true applies the edit anyway, false keeps doc's. An
  // edit inside something doc no longer has is skipped. Returns those conflicts:
  // [{ path, text, kept: 'ours' | 'theirs' }].
  function apply(doc, edits, { ours = true } = {}) {
    const conflicts = [];
    for (const e of edits) {
      const parent = walk(doc, e.path.slice(0, e.order ? undefined : -1));
      if (e.order) {
        if (Array.isArray(parent)) reorder(parent, e.order);
        continue;
      }
      const step = e.path[e.path.length - 1];
      if (parent === undefined || (typeof step === 'string' ? !isObj(parent) : !Array.isArray(parent))) {
        conflicts.push({ path: e.path, text: showPath(e.path) + ' (no longer there)', kept: 'theirs' });
        continue;
      }
      const at = typeof step === 'string' ? -1 : parent.findIndex((x) => isObj(x) && x.id === step.id);
      const now = typeof step === 'string' ? parent[step] : at < 0 ? undefined : parent[at];
      const has = typeof step === 'string' ? step in parent : at >= 0;
      if (has === ('to' in e) && same(now, e.to)) continue; // already so
      if (has !== ('from' in e) || !same(now, e.from)) {
        conflicts.push({ path: e.path, text: showPath(e.path), kept: ours ? 'ours' : 'theirs' });
        if (!ours) continue;
      }
      if (typeof step === 'string') {
        if ('to' in e) parent[step] = clone(e.to);
        else delete parent[step];
      } else if (!('to' in e)) {
        if (at >= 0) parent.splice(at, 1);
      } else if (at >= 0) parent[at] = clone(e.to);
      else {
        const prev = e.after == null ? -1 : parent.findIndex((x) => isObj(x) && x.id === e.after);
        parent.splice(e.after == null ? 0 : prev < 0 ? parent.length : prev + 1, 0, clone(e.to));
      }
    }
    return conflicts;
  }

  // Put the items whose ids are in `order` in that order, in the places they take up now.
  function reorder(list, order) {
    const rank = new Map(order.map((id, i) => [id, i]));
    const slots = [];
    list.forEach((x, i) => isObj(x) && rank.has(x.id) && slots.push(i));
    const items = slots.map((i) => list[i]).sort((x, y) => rank.get(x.id) - rank.get(y.id));
    slots.forEach((i, j) => (list[i] = items[j]));
  }

  Object.assign(exports, { diff, apply, clone, showPath });
})(typeof module === 'object' ? module.exports : (window.Merge = {}));
