import type { Config } from "@netlify/functions";
import { getStore } from "@netlify/blobs";
import { createHash, timingSafeEqual } from "node:crypto";
// @ts-ignore plain JS module shared with the app
import { emptyState, mergeState, sanitize } from "../../public/merge.js";

// The whole diary is one JSON document ("state") in a Netlify Blobs store.
// Phones POST their full local copy; the server merges field by field and
// returns the result. Once per day the previous version is kept as a backup.

const MAX_BYTES = 2_000_000;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

function keyOk(given: string | null): boolean {
  const expected = Netlify.env.get("DIARI_KEY");
  if (!expected || !given) return false;
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

export default async (req: Request) => {
  if (!keyOk(req.headers.get("x-diari-key"))) return json({ error: "bad_key" }, 401);

  const store = getStore({ name: "diari", consistency: "strong" });
  const current: any = (await store.get("state", { type: "json" })) ?? emptyState();

  if (req.method === "GET") return json(current);

  const text = await req.text();
  if (text.length > MAX_BYTES) return json({ error: "too_large" }, 413);

  let incoming;
  try {
    incoming = sanitize(JSON.parse(text), Date.now());
  } catch {
    return json({ error: "bad_json" }, 400);
  }

  const stats = { changed: false };
  const merged: any = mergeState(current, incoming, stats);
  const meta = { ...(current._meta ?? {}) };

  if (stats.changed) {
    const today = new Date().toISOString().slice(0, 10);
    const hadData = Object.keys(current.seizures ?? {}).length + Object.keys(current.days ?? {}).length > 0;
    if (hadData && meta.lastBackup !== today) {
      await store.setJSON(`backup/${today}`, current);
      meta.lastBackup = today;
    }
    merged._meta = meta;
    await store.setJSON("state", merged);
  } else {
    merged._meta = meta;
  }

  return json(merged);
};

export const config: Config = { path: "/api/sync", method: ["GET", "POST"] };
