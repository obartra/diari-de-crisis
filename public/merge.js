// Field-level last-write-wins merge. Runs on the phone: the server only stores
// encrypted bytes, so every device merges what it downloads with what it has.
// Every record carries _t: { field: epoch ms of that field's last change }.
// Only fields that have a timestamp exist; a deleted record is { deleted: true }.

const BAD = new Set(['__proto__', 'constructor', 'prototype']);
export const COLLS = ['seizures', 'days', 'changes'];

export function emptyState() {
  return { v: 1, settings: { _t: {} }, seizures: {}, days: {}, changes: {} };
}

export function mergeRec(a, b, stats) {
  if (!a) { if (b && stats) stats.changed = true; return b; }
  if (!b) return a;
  const at = a._t || {}, bt = b._t || {}, out = { _t: {} };
  for (const k of new Set([...Object.keys(at), ...Object.keys(bt)])) {
    if (BAD.has(k) || k === '_t') continue;
    const ta = typeof at[k] === 'number' ? at[k] : -1;
    const tb = typeof bt[k] === 'number' ? bt[k] : -1;
    if (tb > ta) { out[k] = b[k] === undefined ? null : b[k]; out._t[k] = tb; if (stats) stats.changed = true; }
    else { out[k] = a[k] === undefined ? null : a[k]; out._t[k] = ta; }
  }
  return out;
}

// Merges b into a. stats.changed becomes true when b contributed anything newer.
export function mergeState(a, b, stats) {
  a = a || emptyState(); b = b || emptyState();
  const out = emptyState();
  out.settings = mergeRec(a.settings || { _t: {} }, b.settings || { _t: {} }, stats) || { _t: {} };
  for (const c of COLLS) {
    const ac = a[c] || {}, bc = b[c] || {};
    for (const id of new Set([...Object.keys(ac), ...Object.keys(bc)])) {
      if (BAD.has(id)) continue;
      const r = mergeRec(ac[id], bc[id], stats);
      if (r) out[c][id] = r;
    }
  }
  return out;
}

function cleanMeds(v) {
  if (!Array.isArray(v)) return [];
  return v.slice(0, 30).map((m) => ({
    id: String((m && m.id) || '').slice(0, 32),
    name: String((m && m.name) || '').slice(0, 120),
    time: String((m && m.time) || '').slice(0, 5),
  })).filter((m) => m.id);
}

// Applied to everything downloaded: keeps only well-formed records and caps
// timestamps so a phone with a wrong clock cannot lock a field forever.
export function sanitize(input, now) {
  const out = emptyState();
  if (!input || typeof input !== 'object') return out;
  const cap = now + 5 * 60 * 1000;
  const rec = (r, isSettings) => {
    if (!r || typeof r !== 'object' || Array.isArray(r) || !r._t || typeof r._t !== 'object') return null;
    const o = { _t: {} };
    for (const k of Object.keys(r._t)) {
      if (BAD.has(k) || k === '_t' || k.length > 64) continue;
      const ts = r._t[k];
      if (typeof ts !== 'number' || !isFinite(ts)) continue;
      let v = r[k];
      if (v === undefined) v = null;
      if (isSettings && k === 'meds') v = cleanMeds(v);
      else if (typeof v === 'string') v = v.slice(0, 2000);
      else if (!(v === null || typeof v === 'number' || typeof v === 'boolean')) continue;
      o[k] = v; o._t[k] = Math.min(ts, cap);
    }
    return o;
  };
  out.settings = rec(input.settings, true) || { _t: {} };
  for (const c of COLLS) {
    const src = input[c];
    if (!src || typeof src !== 'object' || Array.isArray(src)) continue;
    let n = 0;
    for (const id of Object.keys(src)) {
      if (BAD.has(id) || id.length > 64 || ++n > 20000) continue;
      const r = rec(src[id], false);
      if (r) out[c][id] = r;
    }
  }
  return out;
}
