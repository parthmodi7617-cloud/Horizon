import { load, source } from "./import.ts";
const db = load(source(), "data/books.sqlite");
console.table(
  db
    .prepare("SELECT kind,count(*) AS vouchers FROM vouchers GROUP BY kind")
    .all(),
);
db.close();
