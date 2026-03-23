const Database = require("better-sqlite3");
const db = new Database("./data/journal.db");

const cols = db.pragma("table_info(journals)");
const hasSlug = cols.some((c) => c.name === "slug");

if (!hasSlug) {
  db.exec('ALTER TABLE journals ADD COLUMN slug TEXT NOT NULL DEFAULT ""');

  const journals = db.prepare("SELECT id, name FROM journals").all();
  const updateSlug = db.prepare("UPDATE journals SET slug = ? WHERE id = ?");

  for (const j of journals) {
    const slug = j.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60);
    updateSlug.run(slug, j.id);
  }

  db.exec(
    "CREATE UNIQUE INDEX IF NOT EXISTS journals_slug_unique ON journals(slug)",
  );
  console.log(
    "Migration complete: added slug column and generated slugs for",
    journals.length,
    "journals",
  );
} else {
  console.log("Slug column already exists");
}

db.close();
