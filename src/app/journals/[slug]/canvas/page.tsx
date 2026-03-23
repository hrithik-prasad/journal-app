import { notFound } from "next/navigation";
import { getJournalBySlug } from "@/actions/journal-actions";
import { TRIM_SIZES } from "@/config/trim-sizes";
import type { TrimSizeId } from "@/lib/types";
import { CanvasEditorShell } from "./canvas-editor-shell";

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function CanvasPage({ params }: Props) {
  const { slug } = await params;
  const result = await getJournalBySlug(slug);

  if (!result.ok) {
    notFound();
  }

  const { journal, pages } = result;
  const trimSize = TRIM_SIZES[journal.trimSize as TrimSizeId];

  if (!trimSize) {
    notFound();
  }

  return (
    <CanvasEditorShell
      journal={journal}
      pages={pages}
      trimSize={trimSize}
      collectionId={journal.collectionId as import("@/lib/types").CollectionId}
    />
  );
}
