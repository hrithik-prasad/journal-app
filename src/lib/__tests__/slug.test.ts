import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as schema from "@/db/schema";

let testDb: ReturnType<typeof drizzle>;
let sqlite: InstanceType<typeof Database>;

vi.mock("@/db", () => ({
  get db() {
    return testDb;
  },
}));

beforeEach(() => {
  sqlite = new Database(":memory:");
  sqlite.pragma("foreign_keys = ON");
  testDb = drizzle(sqlite, { schema });

  sqlite.exec(`
    CREATE TABLE journals (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      collection_id TEXT NOT NULL,
      trim_size TEXT NOT NULL,
      page_count INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'draft',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE journal_pages (
      id TEXT PRIMARY KEY,
      journal_id TEXT NOT NULL REFERENCES journals(id) ON DELETE CASCADE,
      template_id TEXT NOT NULL,
      "order" INTEGER NOT NULL,
      repeat_count INTEGER NOT NULL DEFAULT 1,
      customizations TEXT NOT NULL DEFAULT '{}',
      canvas_data TEXT
    );
  `);
});

afterEach(() => {
  sqlite.close();
});

describe("generateSlug", () => {
  it("converts name to kebab-case", async () => {
    const { generateSlug } = await import("../slug");
    expect(generateSlug("My Gratitude Journal")).toBe("my-gratitude-journal");
  });

  it("strips special characters", async () => {
    const { generateSlug } = await import("../slug");
    expect(generateSlug("Hello! World @2026")).toBe("hello-world-2026");
  });

  it("collapses multiple dashes", async () => {
    const { generateSlug } = await import("../slug");
    expect(generateSlug("a   b---c")).toBe("a-b-c");
  });

  it("truncates to 60 chars", async () => {
    const { generateSlug } = await import("../slug");
    const long = "a".repeat(100);
    expect(generateSlug(long).length).toBeLessThanOrEqual(60);
  });

  it("trims leading/trailing dashes", async () => {
    const { generateSlug } = await import("../slug");
    expect(generateSlug("--hello--")).toBe("hello");
  });
});

describe("ensureUniqueSlug", () => {
  it("returns slug as-is when no conflict", async () => {
    const { ensureUniqueSlug } = await import("../slug");
    expect(
      ensureUniqueSlug("my-journal", testDb as typeof import("@/db").db),
    ).toBe("my-journal");
  });

  it("appends -2 when slug exists", async () => {
    const now = new Date().toISOString();
    sqlite.exec(
      `INSERT INTO journals (id, name, slug, collection_id, trim_size, page_count, status, created_at, updated_at) VALUES ('1', 'Test', 'my-journal', 'botanical-noir', 'standard', 0, 'draft', '${now}', '${now}')`,
    );

    const { ensureUniqueSlug } = await import("../slug");
    expect(
      ensureUniqueSlug("my-journal", testDb as typeof import("@/db").db),
    ).toBe("my-journal-2");
  });

  it("increments suffix when multiple conflicts", async () => {
    const now = new Date().toISOString();
    sqlite.exec(
      `INSERT INTO journals (id, name, slug, collection_id, trim_size, page_count, status, created_at, updated_at) VALUES ('1', 'Test', 'my-journal', 'botanical-noir', 'standard', 0, 'draft', '${now}', '${now}')`,
    );
    sqlite.exec(
      `INSERT INTO journals (id, name, slug, collection_id, trim_size, page_count, status, created_at, updated_at) VALUES ('2', 'Test', 'my-journal-2', 'botanical-noir', 'standard', 0, 'draft', '${now}', '${now}')`,
    );

    const { ensureUniqueSlug } = await import("../slug");
    expect(
      ensureUniqueSlug("my-journal", testDb as typeof import("@/db").db),
    ).toBe("my-journal-3");
  });
});
