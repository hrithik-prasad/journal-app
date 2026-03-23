const Database = require("better-sqlite3");
const db = new Database("./data/journal.db");

const cols = db.pragma("table_info(journal_pages)");
const hasRepeatCount = cols.some((c) => c.name === "repeat_count");

if (!hasRepeatCount) {
  db.exec(
    "ALTER TABLE journal_pages ADD COLUMN repeat_count INTEGER NOT NULL DEFAULT 1",
  );
  console.log("Migration complete: added repeat_count column to journal_pages");
} else {
  console.log("repeat_count column already exists");
}

db.close();
