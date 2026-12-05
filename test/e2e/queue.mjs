// Test helper: pretend another phone writes just before the next upload.
import { derive, importKey, seal, open } from '../../public/crypto.js';
import { mergeState } from '../../public/merge.js';
const [secret, patch] = process.argv.slice(2), base = 'http://localhost:8766';
const d = await derive(secret), key = await importKey(d.raw);
const cur = await open(key, d.id, await (await fetch(base + '/api/d/' + d.id)).arrayBuffer());
await fetch(base + '/__queue?id=' + d.id, { method: 'POST', body: await seal(key, d.id, mergeState(cur, JSON.parse(patch))) });
console.log('queued');
