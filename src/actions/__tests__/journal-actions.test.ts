import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as schema from "@/db/schema";

// We'll mock the db module to use an in-memory database for tests
let testDb: ReturnType<typeof drizzle>;
let sqlite: InstanceType<typeof Database>;

vi.mock("@/db", () => ({
  get db() {
    return testDb;
  },
}));

// Need to also mock next/cache since server actions use revalidatePath
vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

beforeEach(() => {
  sqlite = new Database(":memory:");
  sqlite.pragma("foreign_keys = ON");
  testDb = drizzle(sqlite, { schema });

  // Create tables manually for in-memory db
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

describe("journal actions", () => {
  it("creates a journal with expanded preset pages", async () => {
    const { createJournal } = await import("../journal-actions");

    const result = await createJournal({
      name: "Test Gratitude",
      presetId: "gratitude",
      collectionId: "botanical-noir",
      trimSize: "standard",
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.id).toBeDefined();
      expect(result.slug).toBe("test-gratitude");
    }
  });

  it("rejects invalid input", async () => {
    const { createJournal } = await import("../journal-actions");

    const result = await createJournal({
      name: "",
      presetId: "gratitude",
      collectionId: "botanical-noir",
      trimSize: "standard",
    });

    expect(result.ok).toBe(false);
  });

  it("lists journals ordered by createdAt desc", async () => {
    const { createJournal, listJournals } = await import("../journal-actions");

    await createJournal({
      name: "First",
      presetId: "gratitude",
      collectionId: "botanical-noir",
      trimSize: "standard",
    });
    await createJournal({
      name: "Second",
      presetId: "weekly-planner",
      collectionId: "soft-serene",
      trimSize: "compact",
    });

    const result = await listJournals();
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.journals).toHaveLength(2);
      expect(result.journals[0].name).toBe("Second");
      expect(result.journals[1].name).toBe("First");
    }
  });

  it("gets a journal with its pages", async () => {
    const { createJournal, getJournal } = await import("../journal-actions");

    const createResult = await createJournal({
      name: "Test",
      presetId: "gratitude",
      collectionId: "botanical-noir",
      trimSize: "standard",
    });

    if (!createResult.ok) throw new Error("Create failed");

    const result = await getJournal(createResult.id);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.journal.name).toBe("Test");
      // Unique page rows (collapsed — not expanded by repeat)
      expect(result.pages.length).toBe(29);
      // Total page count includes repeats
      expect(result.journal.pageCount).toBeGreaterThan(370);
      expect(result.pages[0].order).toBe(0);
    }
  });

  it("gets a journal by slug", async () => {
    const { createJournal, getJournalBySlug } = await import(
      "../journal-actions"
    );

    const createResult = await createJournal({
      name: "Slug Test",
      presetId: "gratitude",
      collectionId: "botanical-noir",
      trimSize: "standard",
    });

    if (!createResult.ok) throw new Error("Create failed");

    const result = await getJournalBySlug("slug-test");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.journal.name).toBe("Slug Test");
      expect(result.journal.slug).toBe("slug-test");
      expect(result.pages.length).toBe(29);
      expect(result.journal.pageCount).toBeGreaterThan(370);
    }
  });

  it("lists journals with slug field", async () => {
    const { createJournal, listJournals } = await import("../journal-actions");

    await createJournal({
      name: "Slug List",
      presetId: "gratitude",
      collectionId: "botanical-noir",
      trimSize: "standard",
    });

    const result = await listJournals();
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.journals[0].slug).toBe("slug-list");
    }
  });

  it("deletes a journal and its pages", async () => {
    const { createJournal, deleteJournal, listJournals } = await import(
      "../journal-actions"
    );

    const createResult = await createJournal({
      name: "To Delete",
      presetId: "gratitude",
      collectionId: "botanical-noir",
      trimSize: "standard",
    });

    if (!createResult.ok) throw new Error("Create failed");

    const deleteResult = await deleteJournal(createResult.id);
    expect(deleteResult.ok).toBe(true);

    const listResult = await listJournals();
    if (listResult.ok) {
      expect(listResult.journals).toHaveLength(0);
    }
  });

  it("creates a blank journal when no presetId given", async () => {
    const { createJournal, getJournal } = await import("../journal-actions");

    const result = await createJournal({
      name: "Blank Journal",
      presetId: undefined,
      collectionId: "botanical-noir",
      trimSize: "standard",
    });

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("Create failed");

    const journal = await getJournal(result.id);
    expect(journal.ok).toBe(true);
    if (!journal.ok) throw new Error("Get failed");
    expect(journal.journal.pageCount).toBe(1);
    expect(journal.pages).toHaveLength(1);
    expect(journal.pages[0].templateId).toBe("t-blank");
  });

  it("created journal pages have canvas_data populated", async () => {
    const { createJournal, getJournal } = await import("../journal-actions");

    const result = await createJournal({
      name: "Canvas Data Test",
      presetId: "gratitude",
      collectionId: "botanical-noir",
      trimSize: "standard",
    });

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("Create failed");

    const journal = await getJournal(result.id);
    expect(journal.ok).toBe(true);
    if (!journal.ok) throw new Error("Get failed");

    for (const page of journal.pages) {
      expect(page.canvasData).not.toBeNull();
      const parsed = JSON.parse(page.canvasData as string);
      expect(parsed).toHaveProperty("elements");
      expect(parsed).toHaveProperty("background");
    }
  });
});
