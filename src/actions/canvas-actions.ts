"use server";

import { eq } from "drizzle-orm";
import { db } from "@/db";
import { journalPages } from "@/db/schema";

type ActionOk<T = object> = { ok: true } & T;
type ActionErr = { ok: false; error: string };
type ActionResult<T = object> = ActionOk<T> | ActionErr;

export async function saveCanvasData(
  pageId: string,
  canvasData: string,
): Promise<ActionResult> {
  try {
    db.update(journalPages)
      .set({ canvasData })
      .where(eq(journalPages.id, pageId))
      .run();
    return { ok: true };
  } catch {
    return { ok: false, error: "Failed to save canvas data" };
  }
}

export async function saveAllCanvasData(
  updates: { pageId: string; canvasData: string }[],
): Promise<ActionResult> {
  if (updates.length === 0) return { ok: true };
  try {
    db.transaction((tx) => {
      for (const { pageId, canvasData } of updates) {
        tx.update(journalPages)
          .set({ canvasData })
          .where(eq(journalPages.id, pageId))
          .run();
      }
    });
    return { ok: true };
  } catch {
    return { ok: false, error: "Failed to save canvas data" };
  }
}

export async function loadCanvasData(
  journalId: string,
): Promise<
  ActionResult<{ pages: { id: string; canvasData: string | null }[] }>
> {
  try {
    const pages = db
      .select({ id: journalPages.id, canvasData: journalPages.canvasData })
      .from(journalPages)
      .where(eq(journalPages.journalId, journalId))
      .orderBy(journalPages.order)
      .all();
    return { ok: true, pages };
  } catch {
    return { ok: false, error: "Failed to load canvas data" };
  }
}
