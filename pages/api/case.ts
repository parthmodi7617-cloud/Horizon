import type { NextApiRequest, NextApiResponse } from "next";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { view, state, change } from "../../src/case";
import { respond } from "../../src/assistant";
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  res.setHeader("Cache-Control", "private,no-store");
  if (
    req.method !== "POST" ||
    req.headers["content-type"] !== "application/json" ||
    req.headers["x-horizon"] !== "demo"
  )
    return res.status(403).end();
  const key = readFileSync("data/owner.key", "utf8").trim();
  const owner = !!key && req.headers.authorization === "Bearer " + key;
  if (req.headers.authorization && !owner)
    return res.status(403).json({ error: "Invalid owner key." });
  const db = new DatabaseSync("data/books.sqlite");
  try {
    const b = req.body;
    if (!b || typeof b.action !== "string") return res.status(400).end();
    db.exec("BEGIN IMMEDIATE");
    if (b.action === "preview") {
      if (
        !owner ||
        typeof b.summary !== "boolean" ||
        typeof b.collections !== "boolean"
      )
        throw Error("Preview unavailable.");
      const result = view(db, false, {
        collections: b.collections,
        limited: b.limited === true,
        summary: b.summary,
      });
      db.exec("COMMIT");
      return res.json(result);
    }
    if (!["view", "ask"].includes(b.action)) change(db, owner, b);
    const data = view(db, owner);
    db.exec("COMMIT");
    if (b.action !== "ask") return res.json(data);
    const answer = await respond(data, String(b.note || "").slice(0, 400));
    if (state(db).version !== data.s.version)
      return res.status(409).json({ error: "Sharing changed. Ask again." });
    return res.json({ ...answer, version: data.s.version });
  } catch (err) {
    if (db.isTransaction) db.exec("ROLLBACK");
    res.status(409).json({
      error:
        err instanceof Error &&
        /^(Action unavailable|Record changed)/.test(err.message)
          ? err.message
          : "Unable to complete that request.",
    });
  } finally {
    db.close();
  }
}
