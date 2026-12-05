import { handle } from "../lib/diary.mts";
import { readContext, siteStore } from "../lib/blobs.mts";

// Everything this endpoint does is in ../lib. This file only hands that code
// the two things that exist on Netlify alone: the storage context and the
// invitation. The server has no dependencies.
type Context = { params: Record<string, string> };
type Config = { path: string; method: string[] };

export default (req: Request, context: Context) => {
  // Netlify sets the storage context for each request, so it is read here and not once at start-up.
  const blobs = readContext((globalThis as any).netlifyBlobsContext || Netlify.env.get("NETLIFY_BLOBS_CONTEXT"));
  return handle(req, context.params.id ?? "", siteStore("diaries", blobs), Netlify.env.get("DIARI_INVITE"));
};

export const config: Config = { path: "/api/d/:id", method: ["GET", "PUT"] };
