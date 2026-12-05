import type { Store } from "./diary.mts";

// The few calls this site makes to Netlify's blob storage, written out by
// hand so that the server has no dependencies at all. It sends the same
// requests @netlify/blobs 10.7 sends for a site-wide store read with strong
// consistency: test/server.test.mjs pins every one of them.
//
// Netlify hands each function a context (base64 JSON) with the address of
// the storage, the site's id and a short-lived token.

export type BlobsContext = { uncachedEdgeURL?: string; siteID?: string; token?: string };

export function readContext(encoded: unknown): BlobsContext {
  if (typeof encoded !== "string" || !encoded) return {};
  try { return JSON.parse(Buffer.from(encoded, "base64").toString("utf8")) ?? {}; } catch { return {}; }
}

const METADATA_HEADER = "x-amz-meta-user";
const METADATA_PREFIX = "b64;";
const encodeMetadata = (metadata?: Record<string, unknown>) =>
  metadata ? METADATA_PREFIX + Buffer.from(JSON.stringify(metadata)).toString("base64") : null;
function decodeMetadata(res: Response): Record<string, unknown> {
  const value = res.headers.get("netlify-blobs-metadata") || res.headers.get(METADATA_HEADER);
  if (!value?.startsWith(METADATA_PREFIX)) return {};
  return JSON.parse(Buffer.from(value.slice(METADATA_PREFIX.length), "base64").toString("utf8"));
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function siteStore(name: string, context: BlobsContext, fetcher: typeof fetch = fetch, retryDelays = [300, 1200]): Store {
  const { uncachedEdgeURL, siteID, token } = context;
  if (!uncachedEdgeURL || !siteID || !token) throw new Error("Netlify Blobs is not available here: the function was given no storage context");
  const address = (key: string) => new URL(`/${siteID}/site:${name}/${key}`, uncachedEdgeURL).toString();

  // A busy or failing storage answer is tried again a couple of times. Writes
  // are safe to repeat: every write that matters carries a condition.
  async function send(method: string, key: string, headers: Record<string, string> = {}, body?: ArrayBuffer): Promise<Response> {
    for (let attempt = 0; ; attempt++) {
      const last = attempt >= retryDelays.length;
      try {
        const res = await fetcher(address(key), { method, body, headers: { authorization: `Bearer ${token}`, ...headers } });
        if (last || (res.status !== 429 && res.status < 500)) return res;
      } catch (error) {
        if (last) throw error;
      }
      await sleep(retryDelays[attempt]);
    }
  }
  const unexpected = (res: Response, what: string) => new Error(`Netlify Blobs answered ${res.status} to ${what}`);

  return {
    async getMetadata(key) {
      const res = await send("HEAD", key);
      if (res.status === 404) return null;
      if (res.status !== 200 && res.status !== 304) throw unexpected(res, "HEAD");
      return { etag: res.headers.get("etag") ?? undefined, metadata: decodeMetadata(res) };
    },
    async getWithMetadata(key) {
      const res = await send("GET", key);
      if (res.status === 404) return null;
      if (res.status !== 200) throw unexpected(res, "GET");
      return { data: await res.arrayBuffer(), etag: res.headers.get("etag") ?? undefined, metadata: decodeMetadata(res) };
    },
    async get(key) {
      const res = await send("GET", key);
      if (res.status === 404) return null;
      if (res.status !== 200) throw unexpected(res, "GET");
      return res.arrayBuffer();
    },
    async set(key, data, options = {}) {
      const headers: Record<string, string> = { "cache-control": "max-age=0, stale-while-revalidate=60" };
      const metadata = encodeMetadata(options.metadata);
      if (metadata) headers[METADATA_HEADER] = metadata;
      if (options.onlyIfMatch) headers["if-match"] = options.onlyIfMatch;
      else if (options.onlyIfNew) headers["if-none-match"] = "*";
      const res = await send("PUT", key, headers, data);
      if (res.status === 412 && (options.onlyIfMatch || options.onlyIfNew)) return { modified: false };
      if (res.status !== 200) throw unexpected(res, "PUT"); // stricter than the library, which reads any other answer to a conditional write as success
      return { modified: true, etag: res.headers.get("etag") ?? "" };
    },
  };
}
