import { notFound } from "next/navigation";
import { getJournalBySlug } from "@/actions/journal-actions";
import { TRIM_SIZES } from "@/config/trim-sizes";
import type { CanvasElement } from "@/lib/canvas-types";
import type { TrimSizeId } from "@/lib/types";
import { PrintCanvasClient } from "./print-canvas-client";

export default async function PrintCanvasPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const result = await getJournalBySlug(slug);

  if (!result.ok) {
    notFound();
  }

  const { journal, pages } = result;
  const trimSize = TRIM_SIZES[journal.trimSize as TrimSizeId];

  const printPages = pages.map((p) => {
    let elements: CanvasElement[] = [];
    if (p.canvasData) {
      try {
        const parsed = JSON.parse(p.canvasData) as {
          elements?: CanvasElement[];
        };
        elements = parsed.elements ?? [];
      } catch {
        // malformed — render empty page
      }
    }
    return { id: p.id, elements };
  });

  return (
    <PrintCanvasClient
      pages={printPages}
      widthPx={trimSize.widthPx}
      heightPx={trimSize.heightPx}
    />
  );
}
