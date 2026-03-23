import { describe, expect, it } from "vitest";
import { templateToElements } from "@/lib/template-converters";

const STD_W = 1800;
const STD_H = 2700;
const CMP_W = 1650;
const CMP_H = 2550;

function allUniqueIds(elements: ReturnType<typeof templateToElements>) {
  const ids = elements.map((e) => e.id);
  return new Set(ids).size === ids.length;
}

function withinBounds(
  elements: ReturnType<typeof templateToElements>,
  w: number,
  h: number,
) {
  return elements.every(
    (e) =>
      e.x >= 0 && e.y >= 0 && e.x + e.width <= w + 1 && e.y + e.height <= h + 1,
  );
}

function hasIncrementingZIndex(
  elements: ReturnType<typeof templateToElements>,
) {
  if (elements.length < 2) return true;
  const zIndices = elements.map((e) => e.zIndex);
  return zIndices.every((z, i) => i === 0 || z >= zIndices[i - 1]);
}

describe("templateToElements", () => {
  describe("t-cover-front", () => {
    it("returns 3 text elements", () => {
      const els = templateToElements("t-cover-front", {}, STD_W, STD_H);
      expect(els).toHaveLength(3);
      expect(els.every((e) => e.type === "text")).toBe(true);
    });

    it("title text is centered", () => {
      const els = templateToElements("t-cover-front", {}, STD_W, STD_H);
      const title = els[0];
      if (title.type !== "text") throw new Error("wrong type");
      expect(title.align).toBe("center");
    });

    it("uses customization title", () => {
      const els = templateToElements(
        "t-cover-front",
        { title: "My Custom Journal" },
        STD_W,
        STD_H,
      );
      if (els[0].type !== "text") throw new Error("wrong type");
      expect(els[0].text).toBe("My Custom Journal");
    });

    it("falls back to default title when not customized", () => {
      const els = templateToElements("t-cover-front", {}, STD_W, STD_H);
      if (els[0].type !== "text") throw new Error("wrong type");
      expect(els[0].text).toBe("My Journal");
    });
  });

  describe("t-cover-back", () => {
    it("returns elements", () => {
      const els = templateToElements("t-cover-back", {}, STD_W, STD_H);
      expect(els.length).toBeGreaterThan(0);
    });

    it("all elements have unique IDs", () => {
      const els = templateToElements("t-cover-back", {}, STD_W, STD_H);
      expect(allUniqueIds(els)).toBe(true);
    });
  });

  describe("t-belongs-to", () => {
    it("returns text and writing-lines elements", () => {
      const els = templateToElements("t-belongs-to", {}, STD_W, STD_H);
      const types = els.map((e) => e.type);
      expect(types).toContain("text");
      expect(types).toContain("writing-lines");
    });

    it("returns more than 2 elements", () => {
      const els = templateToElements("t-belongs-to", {}, STD_W, STD_H);
      expect(els.length).toBeGreaterThanOrEqual(3);
    });
  });

  describe("t-table-of-contents", () => {
    it("returns elements including text and shape", () => {
      const els = templateToElements("t-table-of-contents", {}, STD_W, STD_H);
      expect(els.some((e) => e.type === "text")).toBe(true);
      expect(els.some((e) => e.type === "shape")).toBe(true);
    });

    it("returns many elements for all sections", () => {
      const els = templateToElements("t-table-of-contents", {}, STD_W, STD_H);
      // 2 base + 13 sections * 2 = 28
      expect(els.length).toBeGreaterThanOrEqual(28);
    });
  });

  describe("t-section-divider", () => {
    it("returns centered title text", () => {
      const els = templateToElements("t-section-divider", {}, STD_W, STD_H);
      const centered = els.find(
        (e) =>
          e.type === "text" && (e as { align?: string }).align === "center",
      );
      expect(centered).toBeDefined();
    });

    it("returns divider shapes", () => {
      const els = templateToElements("t-section-divider", {}, STD_W, STD_H);
      const dividers = els.filter(
        (e) =>
          e.type === "shape" &&
          (e as { shapeType?: string }).shapeType === "divider",
      );
      expect(dividers.length).toBeGreaterThanOrEqual(1);
    });

    it("uses customization title", () => {
      const els = templateToElements(
        "t-section-divider",
        { title: "February" },
        STD_W,
        STD_H,
      );
      const titleEl = els.find(
        (e) =>
          e.type === "text" && (e as { text?: string }).text === "February",
      );
      expect(titleEl).toBeDefined();
    });
  });

  describe("t-gratitude", () => {
    it("returns header text", () => {
      const els = templateToElements("t-gratitude", {}, STD_W, STD_H);
      const header = els[0];
      expect(header.type).toBe("text");
      if (header.type !== "text") throw new Error("wrong type");
      expect(header.fontWeight).toBe("bold");
    });

    it("returns 3 prompt texts and 3 writing-lines blocks", () => {
      const els = templateToElements("t-gratitude", {}, STD_W, STD_H);
      const writingLines = els.filter((e) => e.type === "writing-lines");
      expect(writingLines).toHaveLength(3);
    });

    it("uses customization prompt1", () => {
      const els = templateToElements(
        "t-gratitude",
        { prompt1: "Custom prompt" },
        STD_W,
        STD_H,
      );
      const found = els.find(
        (e) =>
          e.type === "text" &&
          (e as { text?: string }).text === "Custom prompt",
      );
      expect(found).toBeDefined();
    });
  });

  describe("t-daily-combined", () => {
    it("returns sections with writing lines", () => {
      const els = templateToElements("t-daily-combined", {}, STD_W, STD_H);
      const wl = els.filter((e) => e.type === "writing-lines");
      expect(wl).toHaveLength(3);
    });

    it("has 3 section header labels", () => {
      const els = templateToElements("t-daily-combined", {}, STD_W, STD_H);
      const headers = ["Morning", "Afternoon", "Evening"];
      for (const label of headers) {
        const found = els.find(
          (e) => e.type === "text" && (e as { text?: string }).text === label,
        );
        expect(found).toBeDefined();
      }
    });
  });

  describe("t-intentions", () => {
    it("returns prompt texts and writing lines", () => {
      const els = templateToElements("t-intentions", {}, STD_W, STD_H);
      expect(els.some((e) => e.type === "text")).toBe(true);
      expect(els.some((e) => e.type === "writing-lines")).toBe(true);
    });

    it("uses customization prompt", () => {
      const els = templateToElements(
        "t-intentions",
        { prompt: "My custom intention" },
        STD_W,
        STD_H,
      );
      const found = els.find(
        (e) =>
          e.type === "text" &&
          (e as { text?: string }).text === "My custom intention",
      );
      expect(found).toBeDefined();
    });
  });

  describe("t-reflection", () => {
    it("returns prompt texts and writing lines", () => {
      const els = templateToElements("t-reflection", {}, STD_W, STD_H);
      expect(els.some((e) => e.type === "text")).toBe(true);
      expect(els.some((e) => e.type === "writing-lines")).toBe(true);
    });

    it("has Reflection header", () => {
      const els = templateToElements("t-reflection", {}, STD_W, STD_H);
      const header = els.find(
        (e) =>
          e.type === "text" && (e as { text?: string }).text === "Reflection",
      );
      expect(header).toBeDefined();
    });
  });

  describe("t-weekly-planner", () => {
    it("returns 7 day sections with writing lines", () => {
      const els = templateToElements("t-weekly-planner", {}, STD_W, STD_H);
      const days = [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ];
      for (const day of days) {
        const found = els.find(
          (e) => e.type === "text" && (e as { text?: string }).text === day,
        );
        expect(found).toBeDefined();
      }
    });

    it("has 7 writing-lines blocks for days plus 1 goal line", () => {
      const els = templateToElements("t-weekly-planner", {}, STD_W, STD_H);
      const wl = els.filter((e) => e.type === "writing-lines");
      expect(wl).toHaveLength(8);
    });
  });

  describe("t-monthly-tracker", () => {
    it("returns grid of shapes for 31 days", () => {
      const els = templateToElements("t-monthly-tracker", {}, STD_W, STD_H);
      const shapes = els.filter((e) => e.type === "shape");
      expect(shapes).toHaveLength(31);
    });

    it("has text labels for each day", () => {
      const els = templateToElements("t-monthly-tracker", {}, STD_W, STD_H);
      const dayLabel = els.find(
        (e) => e.type === "text" && (e as { text?: string }).text === "1",
      );
      expect(dayLabel).toBeDefined();
    });
  });

  describe("t-monthly-review", () => {
    it("returns prompts and writing lines", () => {
      const els = templateToElements("t-monthly-review", {}, STD_W, STD_H);
      const wl = els.filter((e) => e.type === "writing-lines");
      expect(wl).toHaveLength(3);
    });

    it("uses customization winsPrompt", () => {
      const els = templateToElements(
        "t-monthly-review",
        { winsPrompt: "My wins:" },
        STD_W,
        STD_H,
      );
      const found = els.find(
        (e) =>
          e.type === "text" && (e as { text?: string }).text === "My wins:",
      );
      expect(found).toBeDefined();
    });
  });

  describe("t-quote-page", () => {
    it("returns quote text and attribution", () => {
      const els = templateToElements("t-quote-page", {}, STD_W, STD_H);
      const texts = els.filter((e) => e.type === "text");
      expect(texts.length).toBeGreaterThanOrEqual(2);
    });

    it("quote text is italic", () => {
      const els = templateToElements("t-quote-page", {}, STD_W, STD_H);
      const italic = els.find(
        (e) =>
          e.type === "text" &&
          (e as { fontStyle?: string }).fontStyle === "italic",
      );
      expect(italic).toBeDefined();
    });

    it("uses customization quote", () => {
      const els = templateToElements(
        "t-quote-page",
        { quote: "Be yourself", author: "Socrates" },
        STD_W,
        STD_H,
      );
      const quoteEl = els.find(
        (e) =>
          e.type === "text" &&
          (e as { text?: string }).text?.includes("Be yourself"),
      );
      expect(quoteEl).toBeDefined();
    });
  });

  describe("t-notes-themed", () => {
    it("returns header and writing lines", () => {
      const els = templateToElements("t-notes-themed", {}, STD_W, STD_H);
      expect(els.some((e) => e.type === "text")).toBe(true);
      expect(els.some((e) => e.type === "writing-lines")).toBe(true);
    });

    it("has divider shape", () => {
      const els = templateToElements("t-notes-themed", {}, STD_W, STD_H);
      const divider = els.find(
        (e) =>
          e.type === "shape" &&
          (e as { shapeType?: string }).shapeType === "divider",
      );
      expect(divider).toBeDefined();
    });

    it("uses customization title", () => {
      const els = templateToElements(
        "t-notes-themed",
        { title: "My Notes" },
        STD_W,
        STD_H,
      );
      const found = els.find(
        (e) =>
          e.type === "text" && (e as { text?: string }).text === "My Notes",
      );
      expect(found).toBeDefined();
    });
  });

  describe("t-how-to-use", () => {
    it("returns instruction text blocks", () => {
      const els = templateToElements("t-how-to-use", {}, STD_W, STD_H);
      const texts = els.filter((e) => e.type === "text");
      expect(texts.length).toBeGreaterThanOrEqual(2);
    });

    it("uses customization content split into paragraphs", () => {
      const els = templateToElements(
        "t-how-to-use",
        { content: "First sentence. Second sentence." },
        STD_W,
        STD_H,
      );
      const first = els.find(
        (e) =>
          e.type === "text" &&
          (e as { text?: string }).text === "First sentence.",
      );
      expect(first).toBeDefined();
    });
  });

  describe("t-year-review", () => {
    it("returns 12 month sections", () => {
      const els = templateToElements("t-year-review", {}, STD_W, STD_H);
      const months = [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
      ];
      for (const month of months) {
        const found = els.find(
          (e) => e.type === "text" && (e as { text?: string }).text === month,
        );
        expect(found).toBeDefined();
      }
    });

    it("uses customization title", () => {
      const els = templateToElements(
        "t-year-review",
        { title: "Year 2025" },
        STD_W,
        STD_H,
      );
      const found = els.find(
        (e) =>
          e.type === "text" && (e as { text?: string }).text === "Year 2025",
      );
      expect(found).toBeDefined();
    });
  });

  describe("unknown template", () => {
    it("returns empty array", () => {
      const els = templateToElements("t-nonexistent", {}, STD_W, STD_H);
      expect(els).toEqual([]);
    });
  });

  describe("unique IDs across templates", () => {
    const templates = [
      "t-cover-front",
      "t-cover-back",
      "t-belongs-to",
      "t-table-of-contents",
      "t-section-divider",
      "t-gratitude",
      "t-daily-combined",
      "t-intentions",
      "t-reflection",
      "t-weekly-planner",
      "t-monthly-tracker",
      "t-monthly-review",
      "t-quote-page",
      "t-notes-themed",
      "t-how-to-use",
      "t-year-review",
    ];

    for (const templateId of templates) {
      it(`all elements have unique IDs for ${templateId}`, () => {
        const els = templateToElements(templateId, {}, STD_W, STD_H);
        if (els.length > 1) {
          expect(allUniqueIds(els)).toBe(true);
        }
      });
    }
  });

  describe("positions within trim bounds", () => {
    it("standard trim elements start within bounds", () => {
      const els = templateToElements("t-cover-front", {}, STD_W, STD_H);
      expect(withinBounds(els, STD_W, STD_H)).toBe(true);
    });

    it("compact trim elements start within bounds", () => {
      const els = templateToElements("t-cover-front", {}, CMP_W, CMP_H);
      expect(withinBounds(els, CMP_W, CMP_H)).toBe(true);
    });
  });

  describe("proportional scaling", () => {
    it("compact trim produces smaller positions than standard trim", () => {
      const std = templateToElements("t-cover-front", {}, STD_W, STD_H);
      const cmp = templateToElements("t-cover-front", {}, CMP_W, CMP_H);
      // Title element y position should be proportionally smaller for compact
      expect(cmp[0].y).toBeLessThan(std[0].y);
    });
  });

  describe("customization fallbacks", () => {
    it("falls back to default values for missing customizations", () => {
      const els = templateToElements("t-cover-front", {}, STD_W, STD_H);
      if (els[0].type !== "text") throw new Error("wrong type");
      // Default title
      expect(els[0].text).toBe("My Journal");
    });

    it("uses provided customization over default", () => {
      const els = templateToElements(
        "t-cover-front",
        { fontFamily: "Arial" },
        STD_W,
        STD_H,
      );
      if (els[0].type !== "text") throw new Error("wrong type");
      expect(els[0].fontFamily).toBe("Arial");
    });
  });

  describe("zIndex ordering", () => {
    it("elements have non-decreasing zIndex values for t-cover-front", () => {
      const els = templateToElements("t-cover-front", {}, STD_W, STD_H);
      expect(hasIncrementingZIndex(els)).toBe(true);
    });

    it("elements have non-decreasing zIndex for t-gratitude", () => {
      const els = templateToElements("t-gratitude", {}, STD_W, STD_H);
      expect(hasIncrementingZIndex(els)).toBe(true);
    });
  });
});
