import type { NextApiRequest, NextApiResponse } from "next";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { view, ask, change } from "../../src/case";
export default function handler(req: NextApiRequest, res: NextApiResponse) {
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
        summary: b.summary,
      });
      db.exec("COMMIT");
      return res.json(result);
    }
    if (!["view", "ask"].includes(b.action)) change(db, owner, b);
    const data = view(db, owner);
    const result =
      b.action === "ask"
        ? {
            ...ask(data, String(b.note).slice(0, 400)),
            version: data.s.version,
          }
        : data;
    db.exec("COMMIT");
    res.json(result);
  } catch (err) {
    if (db.isTransaction) db.exec("ROLLBACK");
    res
      .status(409)
      .json({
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
