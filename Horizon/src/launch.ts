import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
if (!existsSync("data/books.sqlite")) await import("./setup.ts");
if (!existsSync("data/owner.key"))
  writeFileSync("data/owner.key", randomBytes(18).toString("hex"), {
    mode: 0o600,
  });
console.log(
  "\nOWNER (private) http://127.0.0.1:3000/#owner=" +
    readFileSync("data/owner.key", "utf8") +
    "\nLENDER http://127.0.0.1:3000/\n",
);
