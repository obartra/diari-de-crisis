// The server code, run directly against a store kept in memory.
import assert from 'node:assert/strict';
import { handle, MAX_BYTES } from '../netlify/lib/diary.mts';
import { memoryStore, siteHeaders } from './e2e/server.mjs';

const ID = 'a'.repeat(32), URL_ = 'https://example.test/api/d/' + ID, INVITE = 'the-invite';
const bytes = (n, fill = 7) => new Uint8Array(n).fill(fill);
const call = (store, method, headers = {}, body, id = ID) => handle(new Request(URL_, { method, headers, body }), id, store, INVITE);
const store = memoryStore();

assert.equal((await call(store, 'GET')).status, 404, 'unknown diary');
assert.equal((await call(store, 'GET', {}, undefined, 'not-an-id')).status, 404, 'malformed id');
assert.equal((await call(store, 'PUT', {}, bytes(64))).status, 403, 'creating needs an invitation');
assert.equal((await call(store, 'PUT', { 'x-diari-invite': 'wrong' }, bytes(64))).status, 403, 'wrong invitation');
assert.equal((await call(memoryStore(), 'PUT', { 'x-diari-invite': '' }, bytes(64))).status, 403, 'empty invitation');
assert.equal((await handle(new Request(URL_, { method: 'PUT', headers: { 'x-diari-invite': 'x' }, body: bytes(64) }), ID, memoryStore(), undefined)).status, 403, 'no invitation configured: nobody can create');
assert.equal((await call(store, 'PUT', { 'x-diari-invite': INVITE }, bytes(10))).status, 400, 'too small');
assert.equal((await call(store, 'PUT', { 'x-diari-invite': INVITE }, bytes(MAX_BYTES + 1))).status, 413, 'too large');

const made = await call(store, 'PUT', { 'x-diari-invite': INVITE }, bytes(64));
const v1 = made.headers.get('x-diari-etag');
assert.equal(made.status, 201); assert.ok(v1);
assert.equal((await call(store, 'PUT', { 'x-diari-invite': INVITE }, bytes(64, 9))).status, 412, 'an existing diary cannot be created again');

const got = await call(store, 'GET');
assert.equal(got.status, 200); assert.equal(got.headers.get('x-diari-etag'), v1);
assert.deepEqual(new Uint8Array(await got.arrayBuffer()), bytes(64));
assert.equal(got.headers.get('cache-control'), 'no-store'); assert.equal(got.headers.get('x-content-type-options'), 'nosniff');
assert.equal(got.headers.get('access-control-allow-origin'), null, 'no other site may read the answer');

const same = await call(store, 'GET', { 'x-diari-have': v1 });
assert.equal(same.status, 204, 'unchanged is 204, with the version echoed'); assert.equal((await same.arrayBuffer()).byteLength, 0); assert.equal(same.headers.get('x-diari-etag'), v1);
assert.equal((await call(store, 'GET', { 'x-diari-have': '"old"' })).status, 200, 'a stale version gets the document');

const stale = await call(store, 'PUT', { 'x-diari-if-match': '"old"' }, bytes(64, 1));
assert.equal(stale.status, 412); assert.equal(stale.headers.get('x-diari-etag'), v1);
assert.deepEqual(new Uint8Array(await (await call(store, 'GET')).arrayBuffer()), bytes(64), 'a refused write changes nothing');

const saved = await call(store, 'PUT', { 'x-diari-if-match': v1 }, bytes(80, 2));
const v2 = saved.headers.get('x-diari-etag');
assert.equal(saved.status, 204); assert.notEqual(v2, v1);
const backups = [...store.items.keys()].filter((k) => k.startsWith('bak/' + ID + '/'));
assert.equal(backups.length, 2, 'the first write of the day keeps the previous bytes twice: day slot and month slot');
for (const k of backups) assert.deepEqual(new Uint8Array(store.items.get(k).data), bytes(64));
assert.equal((await call(store, 'PUT', { 'x-diari-if-match': v2 }, bytes(90, 3))).status, 204);
assert.equal([...store.items.keys()].filter((k) => k.startsWith('bak/')).length, 2, 'later writes that day do not overwrite the backup');
assert.equal((await call(store, 'PUT', { 'x-diari-if-match': v2 }, bytes(64))).status, 412, 'the version moved on');
assert.equal((await call(store, 'PUT', { 'x-diari-if-match': '"v1"' }, bytes(64), 'b'.repeat(32))).status, 404, 'no diary with that id');

assert.equal((await call(store, 'GET', { 'sec-fetch-site': 'cross-site' })).status, 403, "another site's page is refused");
assert.equal((await call(store, 'GET', { 'sec-fetch-site': 'same-site' })).status, 403);
assert.equal((await call(store, 'GET', { 'sec-fetch-site': 'same-origin' })).status, 200);
assert.equal((await call(store, 'DELETE')).status, 405);

// The headers every page is served with.
const h = siteHeaders(), csp = h['content-security-policy'];
assert.ok(csp.startsWith("default-src 'none'"), 'nothing is allowed unless listed');
assert.ok(!csp.includes('unsafe-inline') && !csp.includes('unsafe-eval') && !/\bdata:|\bblob:|\*/.test(csp), 'no inline code or styles, no wildcards');
for (const part of ["script-src 'self'", "style-src 'self'", "connect-src 'self'", "frame-ancestors 'none'", "base-uri 'none'", "form-action 'none'"]) assert.ok(csp.includes(part), part);
for (const name of ['strict-transport-security', 'x-content-type-options', 'referrer-policy', 'cross-origin-opener-policy', 'cross-origin-resource-policy', 'permissions-policy', 'x-frame-options']) assert.ok(h[name], name + ' is set');
console.log('server tests passed');

// The hand-made storage client: the exact requests it sends, checked against a fake of Netlify's storage.
{
  const { siteStore, readContext } = await import('../netlify/lib/blobs.mts');
  const context = { uncachedEdgeURL: 'https://uncached.example', edgeURL: 'https://edge.example', siteID: 'site-123', token: 'tok-abc' };
  const sent = [], kept = new Map(); let n = 0, failures = 0;
  const fetcher = async (url, init) => {
    const head = Object.fromEntries(Object.entries(init.headers).map(([k, v]) => [k.toLowerCase(), v]));
    sent.push({ method: init.method, url, head, bytes: init.body ? init.body.byteLength : null });
    if (failures > 0) { failures--; return new Response(null, { status: 503 }); }
    const cur = kept.get(url);
    if (init.method === 'PUT') {
      if (head['if-none-match'] === '*' && cur) return new Response(null, { status: 412 });
      if (head['if-match'] && (!cur || cur.etag !== head['if-match'])) return new Response(null, { status: 412 });
      const etag = '"e' + (++n) + '"'; kept.set(url, { body: init.body, etag, meta: head['x-amz-meta-user'] });
      return new Response(null, { status: 200, headers: { etag } });
    }
    if (!cur) return new Response(null, { status: 404 });
    return new Response(init.method === 'HEAD' ? null : cur.body, { status: 200, headers: { etag: cur.etag, ...(cur.meta ? { 'x-amz-meta-user': cur.meta } : {}) } });
  };
  const blobs = siteStore('diaries', readContext(Buffer.from(JSON.stringify(context)).toString('base64')), fetcher, [1, 1]);
  const URL1 = 'https://uncached.example/site-123/site:diaries/d/abc';

  assert.equal(await blobs.getMetadata('d/abc'), null); assert.equal(await blobs.getWithMetadata('d/abc', { type: 'arrayBuffer' }), null); assert.equal(await blobs.get('d/abc', { type: 'arrayBuffer' }), null);
  assert.deepEqual(sent.map((r) => r.method + ' ' + r.url), ['HEAD ' + URL1, 'GET ' + URL1, 'GET ' + URL1], 'strong consistency: the uncached address, the site id, the site-wide store');
  assert.deepEqual(sent[0].head, { authorization: 'Bearer tok-abc' }, 'reads carry the token and nothing else');

  const made = await blobs.set('d/abc', bytes(64).buffer, { onlyIfNew: true });
  assert.deepEqual(made, { modified: true, etag: '"e1"' });
  assert.deepEqual(sent.at(-1).head, { authorization: 'Bearer tok-abc', 'cache-control': 'max-age=0, stale-while-revalidate=60', 'if-none-match': '*' });
  assert.deepEqual(await blobs.set('d/abc', bytes(64).buffer, { onlyIfNew: true }), { modified: false }, 'creating twice is refused');

  const saved = await blobs.set('d/abc', bytes(80).buffer, { onlyIfMatch: '"e1"', metadata: { lastBackup: '2026-12-05' } });
  assert.equal(saved.modified, true);
  assert.equal(sent.at(-1).head['if-match'], '"e1"'); assert.equal(sent.at(-1).head['x-amz-meta-user'], 'b64;' + Buffer.from('{"lastBackup":"2026-12-05"}').toString('base64'));
  assert.deepEqual(await blobs.set('d/abc', bytes(80).buffer, { onlyIfMatch: '"e1"' }), { modified: false }, 'a stale version is refused');
  assert.deepEqual(await blobs.getMetadata('d/abc'), { etag: saved.etag, metadata: { lastBackup: '2026-12-05' } }, 'metadata comes back decoded');
  const read = await blobs.getWithMetadata('d/abc', { type: 'arrayBuffer' });
  assert.equal(read.data.byteLength, 80); assert.equal(read.etag, saved.etag);

  failures = 2; assert.equal((await blobs.get('d/abc', { type: 'arrayBuffer' })).byteLength, 80, 'two failures are retried');
  failures = 3; await assert.rejects(blobs.get('d/abc', { type: 'arrayBuffer' }), /answered 503/, 'a third failure is reported, not hidden');
  failures = 3; await assert.rejects(blobs.set('d/abc', bytes(64).buffer, { onlyIfMatch: saved.etag }), /answered 503/, 'a failed write is never reported as saved');
  assert.throws(() => siteStore('diaries', {}), /not available/, 'no storage context: fail loudly');
  assert.deepEqual(readContext('not base64 json'), {}); assert.deepEqual(readContext(undefined), {});

  // And the whole server on top of it.
  kept.clear(); const viaBlobs = (method, headers, body) => handle(new Request(URL_, { method, headers, body }), ID, blobs, INVITE);
  const c = await viaBlobs('PUT', { 'x-diari-invite': INVITE }, bytes(64)); assert.equal(c.status, 201);
  const w = await viaBlobs('PUT', { 'x-diari-if-match': c.headers.get('x-diari-etag') }, bytes(70)); assert.equal(w.status, 204);
  assert.equal((await viaBlobs('GET', { 'x-diari-have': w.headers.get('x-diari-etag') })).status, 204);
  assert.equal((await viaBlobs('PUT', { 'x-diari-if-match': c.headers.get('x-diari-etag') }, bytes(70))).status, 412);
  assert.equal([...kept.keys()].filter((k) => k.includes('/bak/')).length, 2, 'backups go through the same client');
  console.log('storage client tests passed');
}
