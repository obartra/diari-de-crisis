import { getStore } from "@netlify/blobs";
import { handle } from "../lib/diary.mts";

// Everything this endpoint does is in ../lib/diary.mts. This file only hands
// it the two things that exist on Netlify alone: the blob store and the
// invitation code. The storage library is the server's single dependency.
type Context = { params: Record<string, string> };
type Config = { path: string; method: string[] };

export default (req: Request, context: Context) =>
  handle(req, context.params.id ?? "", getStore({ name: "diaries", consistency: "strong" }), Netlify.env.get("DIARI_INVITE"));

export const config: Config = { path: "/api/d/:id", method: ["GET", "PUT"] };
