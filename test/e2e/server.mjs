// Local stand-in for Netlify. It serves public/ with the response headers from
// netlify.toml and answers the API with the real server code
// (netlify/lib/diary.mts) over a store kept in memory, so the tests cannot
// drift from what is deployed.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { handle } from '../../netlify/lib/diary.mts';

const REPO = fileURLToPath(new URL('../..', import.meta.url)), ROOT = path.join(REPO, 'public'), INVITE = 'TEST-INVITE';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };

// The headers netlify.toml sets on every path ("/*").
export function siteHeaders() {
  const toml = fs.readFileSync(path.join(REPO, 'netlify.toml'), 'utf8');
  const block = /\[\[headers\]\]\s*for = "\/\*"\s*\[headers\.values\]([\s\S]*?)(?=\n\[\[|\n\[[a-z]|$)/.exec(toml);
  const out = {};
  for (const m of (block ? block[1] : '').matchAll(/^\s*([A-Za-z-]+) = "(.*)"\s*$/gm)) out[m[1].toLowerCase()] = m[2];
  return out;
}

// Netlify Blobs, as far as the server code uses it.
export function memoryStore() {
  const items = new Map(); let seq = 0;
  return {
    items,
    async getMetadata(key) { const e = items.get(key); return e ? { etag: e.etag, metadata: e.metadata } : null; },
    async getWithMetadata(key) { const e = items.get(key); return e ? { data: e.data, etag: e.etag, metadata: e.metadata } : null; },
    async get(key) { const e = items.get(key); return e ? e.data : null; },
    async set(key, data, options = {}) {
      const cur = items.get(key);
      if (options.onlyIfNew && cur) return { modified: false };
      if (options.onlyIfMatch && (!cur || cur.etag !== options.onlyIfMatch)) return { modified: false };
      const etag = '"v' + (++seq) + '"';
      items.set(key, { data, etag, metadata: options.metadata || {} });
      return { modified: true, etag };
    },
  };
}

const read = async (req) => { const parts = []; for await (const c of req) parts.push(c); return Buffer.concat(parts); };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const HEADERS = siteHeaders(), store = memoryStore(), queued = new Map(), log = [];
  if (!HEADERS['content-security-policy']) throw new Error('could not read the headers from netlify.toml');
  http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost:8766');
    const end = (status, headers = {}, body = null) => { res.writeHead(status, headers); res.end(body); };
    const m = /^\/api\/d\/([^/]+)$/.exec(url.pathname);
    if (m) {
      const id = m[1], body = req.method === 'GET' || req.method === 'HEAD' ? undefined : await read(req);
      // Another phone slips in first: its upload lands just before this one is handled.
      if (req.method === 'PUT' && req.headers['x-diari-if-match'] && queued.has(id)) { await store.set('d/' + id, queued.get(id)); queued.delete(id); }
      const out = await handle(new Request(url, { method: req.method, headers: req.headers, body }), id, store, INVITE);
      log.push(req.method + ' ' + out.status);
      return end(out.status, Object.fromEntries(out.headers), Buffer.from(await out.arrayBuffer()));
    }
    if (url.pathname === '/__queue') { const b = await read(req); queued.set(url.searchParams.get('id'), b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); return end(204); }
    if (url.pathname === '/__dump') {
      const docs = [...store.items].filter(([k]) => k.startsWith('d/')).map(([k, e]) => ({ id: k.slice(2), etag: e.etag, size: e.data.byteLength, latin1: Buffer.from(e.data).toString('latin1') }));
      return end(200, { 'content-type': 'application/json' }, JSON.stringify({ log, docs, backups: [...store.items.keys()].filter((k) => k.startsWith('bak/')).length }));
    }
    const p = url.pathname === '/' ? '/index.html' : url.pathname, f = path.join(ROOT, path.normalize(p));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return end(404, HEADERS, 'not found');
    res.writeHead(200, { ...HEADERS, 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  }).listen(8766, () => console.log('up'));
}
