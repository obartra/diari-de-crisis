// Local stand-in for Netlify: static files with the production CSP, and the encrypted-document API in memory.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../../public', import.meta.url)), INVITE = 'TEST-INVITE';
const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'none'";
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const docs = new Map(), queued = new Map(); let seq = 0; const log = [];
const read = async (req) => { const parts = []; for await (const c of req) parts.push(c); return Buffer.concat(parts); };
http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const end = (status, headers = {}, body = null) => { res.writeHead(status, headers); res.end(body); };
  const m = /^\/api\/d\/([0-9a-f]{32})$/.exec(url.pathname);
  if (m) {
    const id = m[1], cur = docs.get(id);
    if (req.method === 'GET') {
      if (!cur) return end(404);
      if (req.headers['x-diari-have'] === cur.etag) { log.push('GET 304'); return end(304, { 'x-diari-etag': cur.etag }); } // same answer as netlify/functions/diary.mts
      log.push('GET 200'); return end(200, { 'content-type': 'application/octet-stream', 'x-diari-etag': cur.etag }, cur.bytes);
    }
    const body = await read(req), ifMatch = req.headers['x-diari-if-match'];
    if (body.length < 30) return end(400);
    if (!ifMatch) {
      if (req.headers['x-diari-invite'] !== INVITE) return end(403);
      if (cur) return end(412);
      const etag = '"v' + (++seq) + '"'; docs.set(id, { bytes: body, etag }); log.push('PUT 201'); return end(201, { 'x-diari-etag': etag });
    }
    if (!cur) return end(404);
    if (queued.has(id)) { docs.set(id, { bytes: queued.get(id), etag: '"v' + (++seq) + '"' }); queued.delete(id); } // another phone slips in first
    const now = docs.get(id);
    if (now.etag !== ifMatch) { log.push('PUT 412'); return end(412, { 'x-diari-etag': now.etag }); }
    const etag = '"v' + (++seq) + '"'; docs.set(id, { bytes: body, etag }); log.push('PUT 204'); return end(204, { 'x-diari-etag': etag });
  }
  if (url.pathname === '/__queue') { queued.set(url.searchParams.get('id'), await read(req)); return end(204); }
  if (url.pathname === '/__dump') { return end(200, { 'content-type': 'application/json' }, JSON.stringify({ log, docs: [...docs].map(([id, d]) => ({ id, etag: d.etag, size: d.bytes.length, latin1: d.bytes.toString('latin1') })) })); }
  const p = url.pathname === '/' ? '/index.html' : url.pathname, f = path.join(ROOT, path.normalize(p));
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) return end(404, {}, 'nf');
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'content-security-policy': CSP }); fs.createReadStream(f).pipe(res);
}).listen(8766, () => console.log('up'));
