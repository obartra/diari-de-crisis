import assert from 'node:assert/strict';
import { emptyState, mergeState, mergeRec, sanitize } from '../public/merge.js';
// field-level: two phones edit different fields of the same day
const a = emptyState(), b = emptyState();
a.days['2026-12-05'] = { sleepH: 7, _t: { sleepH: 100 } };
b.days['2026-12-05'] = { stress: 3, _t: { stress: 120 } };
let m = mergeState(a, b);
assert.deepEqual(m.days['2026-12-05'], { sleepH: 7, stress: 3, _t: { sleepH: 100, stress: 120 } });
// newer wins, older loses, both directions give the same answer
a.days['2026-12-05'] = { sleepH: 7, _t: { sleepH: 100 } }; b.days['2026-12-05'] = { sleepH: 5, _t: { sleepH: 200 } };
assert.equal(mergeState(a, b).days['2026-12-05'].sleepH, 5);
assert.equal(mergeState(b, a).days['2026-12-05'].sleepH, 5);
// cleared field (null) propagates
a.days.x = { note: 'hola', _t: { note: 1 } }; b.days.x = { note: null, _t: { note: 2 } };
assert.equal(mergeState(a, b).days.x.note, null);
// deletion tombstone survives a stale copy
a.seizures.s1 = { ts: '2026-12-01T10:00', _t: { ts: 1 } }; b.seizures.s1 = { ts: '2026-12-01T10:00', deleted: true, _t: { ts: 1, deleted: 5 } };
assert.equal(mergeState(a, b).seizures.s1.deleted, true);
assert.equal(mergeState(b, a).seizures.s1.deleted, true);
// stats.changed only when the second argument brings something newer
let st = { changed: false }; mergeState(b, a, st); assert.equal(st.changed, false);
st = { changed: false }; mergeState(a, b, st); assert.equal(st.changed, true);
// idempotent
const once = mergeState(a, b), twice = mergeState(once, b); assert.deepEqual(once, twice);
// sanitize: drops junk, caps future clocks, blocks prototype keys, cleans meds
const now = 1_000_000;
const dirty = JSON.parse('{"settings":{"meds":[{"id":"m1","name":"Keppra","time":"08:00","x":1},{"name":"noid"}],"_t":{"meds":5}},"days":{"__proto__":{"a":1,"_t":{"a":1}},"d1":{"sleepH":7,"obj":{"x":1},"far":1,"_t":{"sleepH":9999999999999,"obj":3,"far":"x","__proto__":4}}},"seizures":"nope","changes":{"c1":["a"]}}');
const clean = sanitize(dirty, now);
assert.deepEqual(clean.settings.meds, [{ id: 'm1', name: 'Keppra', time: '08:00' }]);
assert.deepEqual(clean.days.d1, { sleepH: 7, _t: { sleepH: now + 300000 } });
assert.deepEqual(Object.keys(clean.days), ['d1']);
assert.deepEqual(clean.seizures, {}); assert.deepEqual(clean.changes, {});
assert.equal(({}).a, undefined);
console.log('merge tests passed');
