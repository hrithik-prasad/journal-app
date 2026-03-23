import { like } from "drizzle-orm";
import { db } from "@/db";
import { journals } from "@/db/schema";

export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

export function ensureUniqueSlug(slug: string, txOrDb: typeof db = db): string {
  const existing = txOrDb
    .select({ slug: journals.slug })
    .from(journals)
    .where(like(journals.slug, `${slug}%`))
    .all();

  const taken = new Set(existing.map((r) => r.slug));
  if (!taken.has(slug)) return slug;

  let i = 2;
  while (taken.has(`${slug}-${i}`)) {
    i++;
  }
  return `${slug}-${i}`;
}
