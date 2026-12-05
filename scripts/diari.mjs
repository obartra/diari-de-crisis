#!/usr/bin/env node
// Admin helper for encrypted diaries. Uses the same crypto and merge code as
// the app, so everything is encrypted and decrypted on this machine.
//
//   node scripts/diari.mjs new   --invite CODE          create an empty diary, print its link
//                                [--key XXXX-...]      (for a key you already handed out)
//   node scripts/diari.mjs get   --key XXXX-...         print the decrypted diary as JSON
//   node scripts/diari.mjs merge --key XXXX-... FILE    merge a JSON file into the diary
//
// --url (or DIARI_URL) sets the site; the default is the production one.

import { readFile } from 'node:fs/promises';
import { derive, importKey, seal, open, newSecret } from '../public/crypto.js';
import { emptyState, mergeState, sanitize } from '../public/merge.js';

const args = process.argv.slice(2), cmd = args.shift();
const opt = (name) => { const i = args.indexOf('--' + name); return i < 0 ? undefined : args.splice(i, 2)[1]; };
const base = (opt('url') || process.env.DIARI_URL || 'https://diari-crisis.netlify.app').replace(/\/$/, '');
const fail = (msg) => { console.error(msg); process.exit(1); };

async function vaultFor(secret) {
  const d = await derive(secret);
  return { id: d.id, key: await importKey(d.raw), url: base + '/api/d/' + d.id };
}
async function pull(v) {
  const res = await fetch(v.url);
  if (res.status === 404) fail('No diary exists for this key.');
  if (!res.ok) fail('Download failed: HTTP ' + res.status);
  return { etag: res.headers.get('x-diari-etag'), state: sanitize(await open(v.key, v.id, await res.arrayBuffer()), Date.now()) };
}

if (cmd === 'new') {
  const invite = opt('invite') || process.env.DIARI_INVITE || fail('--invite is required');
  const secret = opt('key') || newSecret(), v = await vaultFor(secret);
  if (!/^[A-Z0-9]{4}(-[A-Z0-9]{4}){3}$/.test(secret)) fail('A key looks like XXXX-XXXX-XXXX-XXXX.');
  const res = await fetch(v.url, { method: 'PUT', headers: { 'content-type': 'application/octet-stream', 'x-diari-invite': invite }, body: await seal(v.key, v.id, emptyState()) });
  if (res.status === 403) fail('The invite code was refused.');
  if (res.status === 412) fail('A diary already exists for this key.');
  if (res.status !== 201) fail('Create failed: HTTP ' + res.status);
  console.log(base + '/#k=' + secret);
} else if (cmd === 'get') {
  const v = await vaultFor(opt('key') || fail('--key is required'));
  console.log(JSON.stringify((await pull(v)).state, null, 2));
} else if (cmd === 'merge') {
  const v = await vaultFor(opt('key') || fail('--key is required'));
  const file = args[0] || fail('Give the JSON file to merge.');
  const incoming = sanitize(JSON.parse(await readFile(file, 'utf8')), Date.now());
  for (let round = 0; round < 5; round++) {
    const cur = await pull(v), stats = { changed: false };
    const merged = mergeState(cur.state, incoming, stats);
    if (!stats.changed) { console.log('Nothing new to merge.'); process.exit(0); }
    const res = await fetch(v.url, { method: 'PUT', headers: { 'content-type': 'application/octet-stream', 'x-diari-if-match': cur.etag }, body: await seal(v.key, v.id, merged) });
    if (res.status === 412) continue; // a phone wrote in between: download and try again
    if (!res.ok) fail('Upload failed: HTTP ' + res.status);
    const n = (c) => Object.values(merged[c]).filter((r) => !r.deleted).length;
    console.log(`Merged. The diary now has ${n('seizures')} seizures, ${n('days')} days, ${n('changes')} medication changes.`);
    process.exit(0);
  }
  fail('Could not upload after several tries.');
} else {
  fail('Usage: diari.mjs new --invite CODE | get --key KEY | merge --key KEY FILE   [--url URL]');
}
