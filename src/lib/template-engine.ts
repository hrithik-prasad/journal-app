import { TEMPLATES } from "@/config/templates";
import type { ExpandedPage, JournalPreset } from "./types";

export function expandPreset(preset: JournalPreset): ExpandedPage[] {
  const pages: ExpandedPage[] = [];
  let order = 0;

  for (const presetPage of preset.pages) {
    const template = TEMPLATES[presetPage.templateId];

    pages.push({
      templateId: presetPage.templateId,
      order: order++,
      repeatCount: presetPage.repeat ?? 1,
      customizations: {
        ...template.defaultCustomizations,
        ...presetPage.customizations,
      },
    });
  }

  return pages;
}

export function totalPageCount(pages: { repeatCount: number }[]): number {
  return pages.reduce((sum, p) => sum + p.repeatCount, 0);
}
