"use server";

import { desc, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { revalidatePath } from "next/cache";
import { PRESETS } from "@/config/presets";
import { TRIM_SIZES } from "@/config/trim-sizes";
import { db } from "@/db";
import { journalPages, journals } from "@/db/schema";
import type { CreateJournalInput } from "@/lib/schemas";
import { createJournalSchema } from "@/lib/schemas";
import { ensureUniqueSlug, generateSlug } from "@/lib/slug";
import { templateToElements } from "@/lib/template-converters";
import { expandPreset, totalPageCount } from "@/lib/template-engine";
import type { JournalStatus, TrimSizeId } from "@/lib/types";

type ActionOk<T = object> = { ok: true } & T;
type ActionErr = { ok: false; error: string };
type ActionResult<T = object> = ActionOk<T> | ActionErr;

export async function createJournal(
  input: CreateJournalInput,
): Promise<ActionResult<{ id: string; slug: string }>> {
  const parsed = createJournalSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid input" };
  }

  const { name, presetId, collectionId, trimSize } = parsed.data;
  const trimSizeDef = TRIM_SIZES[trimSize as TrimSizeId];
  const journalId = nanoid();
  const slug = ensureUniqueSlug(generateSlug(name));
  const now = new Date().toISOString();

  if (!presetId) {
    // blank journal — one empty page
    db.transaction((tx) => {
      tx.insert(journals)
        .values({
          id: journalId,
          name,
          slug,
          collectionId,
          trimSize,
          pageCount: 1,
          status: "draft",
          createdAt: now,
          updatedAt: now,
        })
        .run();

      tx.insert(journalPages)
        .values({
          id: nanoid(),
          journalId,
          templateId: "t-blank",
          order: 0,
          repeatCount: 1,
          customizations: "{}",
          canvasData: JSON.stringify({ elements: [], background: null }),
        })
        .run();
    });

    revalidatePath("/");
    return { ok: true, id: journalId, slug };
  }

  const preset = PRESETS.find((p) => p.id === presetId);
  if (!preset) {
    return { ok: false, error: "Unknown preset" };
  }

  const expanded = expandPreset(preset);

  db.transaction((tx) => {
    tx.insert(journals)
      .values({
        id: journalId,
        name,
        slug,
        collectionId,
        trimSize,
        pageCount: totalPageCount(expanded),
        status: "draft",
        createdAt: now,
        updatedAt: now,
      })
      .run();

    for (const page of expanded) {
      const elements = templateToElements(
        page.templateId,
        page.customizations,
        trimSizeDef.widthPx,
        trimSizeDef.heightPx,
      );
      const canvasData = JSON.stringify({ elements, background: null });

      tx.insert(journalPages)
        .values({
          id: nanoid(),
          journalId,
          templateId: page.templateId,
          order: page.order,
          repeatCount: page.repeatCount,
          customizations: JSON.stringify(page.customizations),
          canvasData,
        })
        .run();
    }
  });

  revalidatePath("/");
  return { ok: true, id: journalId, slug };
}

export async function deleteJournal(id: string): Promise<ActionResult> {
  db.delete(journals).where(eq(journals.id, id)).run();
  revalidatePath("/");
  return { ok: true };
}

export async function updateJournalStatus(
  id: string,
  status: JournalStatus,
): Promise<ActionResult> {
  const journal = db.select().from(journals).where(eq(journals.id, id)).get();
  db.update(journals)
    .set({ status, updatedAt: new Date().toISOString() })
    .where(eq(journals.id, id))
    .run();

  if (journal) {
    revalidatePath(`/journals/${journal.slug}`);
  }
  return { ok: true };
}

export async function getJournal(id: string): Promise<
  ActionResult<{
    journal: typeof journals.$inferSelect;
    pages: (typeof journalPages.$inferSelect)[];
  }>
> {
  const journal = db.select().from(journals).where(eq(journals.id, id)).get();

  if (!journal) {
    return { ok: false, error: "Journal not found" };
  }

  const pages = db
    .select()
    .from(journalPages)
    .where(eq(journalPages.journalId, id))
    .orderBy(journalPages.order)
    .all();

  return { ok: true, journal, pages };
}

export async function getJournalBySlug(slug: string): Promise<
  ActionResult<{
    journal: typeof journals.$inferSelect;
    pages: (typeof journalPages.$inferSelect)[];
  }>
> {
  const journal = db
    .select()
    .from(journals)
    .where(eq(journals.slug, slug))
    .get();

  if (!journal) {
    return { ok: false, error: "Journal not found" };
  }

  const pages = db
    .select()
    .from(journalPages)
    .where(eq(journalPages.journalId, journal.id))
    .orderBy(journalPages.order)
    .all();

  return { ok: true, journal, pages };
}

export async function listJournals(): Promise<
  ActionResult<{ journals: (typeof journals.$inferSelect)[] }>
> {
  const result = db
    .select()
    .from(journals)
    .orderBy(desc(journals.createdAt))
    .all();

  return { ok: true, journals: result };
}
