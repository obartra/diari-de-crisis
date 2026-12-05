import { createHash, timingSafeEqual } from "node:crypto";

// Storage for encrypted diaries. The server only ever holds opaque bytes:
// each diary is one document named by an id that the phone derives from the
// key in its link. Encryption, decryption and merging all happen on the phone.
//
//   GET /api/d/:id   read the document (x-diari-have: <version> answers 204 when unchanged)
//   PUT /api/d/:id   with x-diari-if-match: <version>  replace, only if nobody wrote in between (412 otherwise)
//                    without it                        create a new diary (needs x-diari-invite, fails if the id exists)
//
// Before the first write of each day the previous bytes are kept as a backup
// (a rolling week, plus the first version of each month).
//
// This file has no imports beyond Node itself and takes its storage as an
// argument, so the tests run exactly this code against a store kept in memory.

// The part of Netlify Blobs this needs.
type Meta = Record<string, unknown>;
export type Store = {
  getMetadata(key: string): Promise<{ etag?: string; metadata: Meta } | null>;
  getWithMetadata(key: string, options: { type: "arrayBuffer" }): Promise<{ data: ArrayBuffer; etag?: string; metadata: Meta } | null>;
  get(key: string, options: { type: "arrayBuffer" }): Promise<ArrayBuffer | null>;
  set(key: string, data: ArrayBuffer, options?: { onlyIfNew?: boolean; onlyIfMatch?: string; metadata?: Meta }): Promise<{ modified: boolean; etag?: string }>;
};

const ID = /^[0-9a-f]{32}$/;
export const MIN_BYTES = 30;
export const MAX_BYTES = 3_000_000;

const reply = (status: number, headers: Record<string, string> = {}, body: BodyInit | null = null) =>
  new Response(body, {
    status,
    headers: {
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      "cross-origin-resource-policy": "same-origin",
      ...headers,
    },
  });

function inviteOk(given: string | null, expected: string | undefined): boolean {
  if (!expected || !given) return false; // no invite configured: nobody can create diaries
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

export async function handle(req: Request, id: string, store: Store, invite: string | undefined): Promise<Response> {
  if (!ID.test(id)) return reply(404);
  if (req.method !== "GET" && req.method !== "PUT") return reply(405, { allow: "GET, PUT" });
  // A browser says where a request comes from. One sent by another site's
  // page is refused; the app itself and the command-line helper are not.
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return reply(403);

  const key = `d/${id}`;

  if (req.method === "GET") {
    const have = req.headers.get("x-diari-have");
    if (have) {
      const meta = await store.getMetadata(key);
      if (meta === null) return reply(404);
      // 204, not 304: browsers and caches give 304 a meaning of their own, and
      // this is not their kind of conditional request.
      if (meta.etag === have) return reply(204, { "x-diari-etag": have });
    }
    const entry = await store.getWithMetadata(key, { type: "arrayBuffer" });
    if (entry === null) return reply(404);
    return reply(200, { "content-type": "application/octet-stream", "x-diari-etag": entry.etag ?? "" }, entry.data);
  }

  const declared = Number(req.headers.get("content-length") ?? "0");
  if (declared > MAX_BYTES) return reply(413); // refuse before reading it
  const body = await req.arrayBuffer();
  if (body.byteLength < MIN_BYTES) return reply(400);
  if (body.byteLength > MAX_BYTES) return reply(413);

  const ifMatch = req.headers.get("x-diari-if-match");
  if (!ifMatch) {
    if (!inviteOk(req.headers.get("x-diari-invite"), invite)) return reply(403);
    const made = await store.set(key, body, { onlyIfNew: true });
    if (!made.modified) return reply(412);
    return reply(201, { "x-diari-etag": made.etag ?? "" });
  }

  const meta = await store.getMetadata(key);
  if (meta === null) return reply(404);
  if (meta.etag !== ifMatch) return reply(412, { "x-diari-etag": meta.etag ?? "" });

  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  if (meta.metadata?.lastBackup !== today) {
    const previous = await store.get(key, { type: "arrayBuffer" });
    if (previous) {
      await store.set(`bak/${id}/day-${now.getUTCDay()}`, previous);
      await store.set(`bak/${id}/${today.slice(0, 7)}`, previous, { onlyIfNew: true });
    }
  }

  const saved = await store.set(key, body, { onlyIfMatch: ifMatch, metadata: { lastBackup: today } });
  if (!saved.modified) return reply(412);
  return reply(204, { "x-diari-etag": saved.etag ?? "" });
}
