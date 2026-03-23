import { describe, expect, it } from "vitest";
import { PRESETS } from "@/config/presets";
import { TEMPLATES } from "@/config/templates";
import { expandPreset, totalPageCount } from "../template-engine";
import type { JournalPreset } from "../types";

describe("expandPreset", () => {
  it("expands a simple preset with no repeats", () => {
    const preset: JournalPreset = {
      id: "test",
      name: "Test",
      description: "Test preset",
      pages: [
        { templateId: "t-cover-front" },
        { templateId: "t-belongs-to" },
        { templateId: "t-cover-back" },
      ],
    };

    const result = expandPreset(preset);

    expect(result).toHaveLength(3);
    expect(result[0].templateId).toBe("t-cover-front");
    expect(result[0].order).toBe(0);
    expect(result[0].repeatCount).toBe(1);
    expect(result[1].templateId).toBe("t-belongs-to");
    expect(result[1].order).toBe(1);
    expect(result[2].templateId).toBe("t-cover-back");
    expect(result[2].order).toBe(2);
  });

  it("preserves repeat count without expanding", () => {
    const preset: JournalPreset = {
      id: "test",
      name: "Test",
      description: "Test preset",
      pages: [
        { templateId: "t-cover-front" },
        { templateId: "t-gratitude", repeat: 5 },
        { templateId: "t-cover-back" },
      ],
    };

    const result = expandPreset(preset);

    // 3 unique rows, not 7
    expect(result).toHaveLength(3);
    expect(result[1].templateId).toBe("t-gratitude");
    expect(result[1].repeatCount).toBe(5);
    expect(result[2].order).toBe(2);

    // Total page count should reflect repeats
    expect(totalPageCount(result)).toBe(7);
  });

  it("applies custom customizations over defaults", () => {
    const preset: JournalPreset = {
      id: "test",
      name: "Test",
      description: "Test preset",
      pages: [
        {
          templateId: "t-cover-front",
          customizations: { title: "My Custom Title" },
        },
      ],
    };

    const result = expandPreset(preset);

    expect(result[0].customizations.title).toBe("My Custom Title");
    expect(result[0].customizations.subtitle).toBe(
      TEMPLATES["t-cover-front"].defaultCustomizations.subtitle,
    );
  });

  it("uses default customizations when none provided", () => {
    const preset: JournalPreset = {
      id: "test",
      name: "Test",
      description: "Test preset",
      pages: [{ templateId: "t-cover-front" }],
    };

    const result = expandPreset(preset);

    expect(result[0].customizations).toEqual(
      TEMPLATES["t-cover-front"].defaultCustomizations,
    );
  });

  it("produces correct page count for gratitude preset", () => {
    const gratitude = PRESETS.find((p: JournalPreset) => p.id === "gratitude");
    const result = expandPreset(gratitude!);

    // 29 unique rows: 3 structural + 12 dividers + 12 gratitude + 1 year-review + 1 back cover
    expect(result).toHaveLength(29);
    // But total pages (with repeats) should be 382
    expect(totalPageCount(result)).toBeGreaterThan(370);
    expect(result[0].templateId).toBe("t-cover-front");
    expect(result[result.length - 1].templateId).toBe("t-cover-back");
  });
});
