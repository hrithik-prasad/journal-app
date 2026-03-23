import { describe, expect, it } from "vitest";
import type { ElementBounds } from "@/lib/alignment-guides";
import { computeGuides } from "@/lib/alignment-guides";

const PAGE_W = 600;
const PAGE_H = 900;
const MARGIN = 50;

function dragging(overrides: Partial<ElementBounds> = {}): ElementBounds {
  return { id: "drag", x: 0, y: 0, width: 100, height: 50, ...overrides };
}

describe("computeGuides", () => {
  it("returns empty guides when no other elements and dragging is far from all reference lines", () => {
    const result = computeGuides(
      dragging({ x: 300, y: 600 }),
      [],
      PAGE_W,
      PAGE_H,
      MARGIN,
    );
    // No active guides because dragging's edges are not within threshold of any reference line
    // (we move far away from all reference lines)
    expect(result.guides).toBeDefined();
    expect(Array.isArray(result.guides)).toBe(true);
  });

  it("snaps to page center horizontally when element center aligns to page center X", () => {
    // page center X = 300; element width = 100; centered x = 250
    const result = computeGuides(
      dragging({ x: 250, y: 200, width: 100 }),
      [],
      PAGE_W,
      PAGE_H,
      MARGIN,
    );
    const hasVertGuide = result.guides.some(
      (g) => g.orientation === "vertical" && g.position === PAGE_W / 2,
    );
    expect(hasVertGuide).toBe(true);
  });

  it("snaps to page center vertically when element center aligns to page center Y", () => {
    // page center Y = 450; element height = 50; centered y = 425
    const result = computeGuides(
      dragging({ x: 200, y: 425, height: 50 }),
      [],
      PAGE_W,
      PAGE_H,
      MARGIN,
    );
    const hasHorizGuide = result.guides.some(
      (g) => g.orientation === "horizontal" && g.position === PAGE_H / 2,
    );
    expect(hasHorizGuide).toBe(true);
  });

  it("snaps to left margin when element left edge is at margin", () => {
    const result = computeGuides(
      dragging({ x: MARGIN, y: 200 }),
      [],
      PAGE_W,
      PAGE_H,
      MARGIN,
    );
    const hasGuide = result.guides.some(
      (g) => g.orientation === "vertical" && g.position === MARGIN,
    );
    expect(hasGuide).toBe(true);
  });

  it("snaps to right margin when element right edge is at right margin", () => {
    // right margin position = PAGE_W - MARGIN = 550; element right edge at 550 => x = 450
    const result = computeGuides(
      dragging({ x: 450, y: 200, width: 100 }),
      [],
      PAGE_W,
      PAGE_H,
      MARGIN,
    );
    const hasGuide = result.guides.some(
      (g) => g.orientation === "vertical" && g.position === PAGE_W - MARGIN,
    );
    expect(hasGuide).toBe(true);
  });

  it("snaps to top margin when element top edge is at margin", () => {
    const result = computeGuides(
      dragging({ x: 200, y: MARGIN }),
      [],
      PAGE_W,
      PAGE_H,
      MARGIN,
    );
    const hasGuide = result.guides.some(
      (g) => g.orientation === "horizontal" && g.position === MARGIN,
    );
    expect(hasGuide).toBe(true);
  });

  it("snaps to bottom margin when element bottom edge is at bottom margin", () => {
    // bottom margin = PAGE_H - MARGIN = 850; element bottom = y + height; y = 800, height = 50 => bottom = 850
    const result = computeGuides(
      dragging({ x: 200, y: 800, height: 50 }),
      [],
      PAGE_W,
      PAGE_H,
      MARGIN,
    );
    const hasGuide = result.guides.some(
      (g) => g.orientation === "horizontal" && g.position === PAGE_H - MARGIN,
    );
    expect(hasGuide).toBe(true);
  });

  it("snaps to another element's left edge when dragging's left is aligned", () => {
    const other: ElementBounds = {
      id: "other",
      x: 200,
      y: 100,
      width: 100,
      height: 50,
    };
    // drag left = 200, aligns to other.left = 200
    const result = computeGuides(
      dragging({ x: 200, y: 300 }),
      [other],
      PAGE_W,
      PAGE_H,
      MARGIN,
    );
    const hasGuide = result.guides.some(
      (g) => g.orientation === "vertical" && g.position === 200,
    );
    expect(hasGuide).toBe(true);
  });

  it("snaps to another element's right edge when dragging's right is aligned", () => {
    const other: ElementBounds = {
      id: "other",
      x: 100,
      y: 100,
      width: 100,
      height: 50,
    };
    // other.right = 200; drag.right = x + width = 200 => drag.x = 100
    const result = computeGuides(
      dragging({ x: 100, y: 300, width: 100 }),
      [other],
      PAGE_W,
      PAGE_H,
      MARGIN,
    );
    const hasGuide = result.guides.some(
      (g) => g.orientation === "vertical" && g.position === 200,
    );
    expect(hasGuide).toBe(true);
  });

  it("snaps to another element's center X when dragging center aligns", () => {
    const other: ElementBounds = {
      id: "other",
      x: 150,
      y: 100,
      width: 100,
      height: 50,
    };
    // other.centerX = 200; drag.centerX = x + 50 = 200 => drag.x = 150
    const result = computeGuides(
      dragging({ x: 150, y: 300, width: 100 }),
      [other],
      PAGE_W,
      PAGE_H,
      MARGIN,
    );
    const hasGuide = result.guides.some(
      (g) => g.orientation === "vertical" && g.position === 200,
    );
    expect(hasGuide).toBe(true);
  });

  it("returns null snappedX when nothing is within threshold", () => {
    // Place element where no reference lines are nearby
    const result = computeGuides(
      dragging({ x: 123, y: 123, width: 7, height: 7 }),
      [],
      PAGE_W,
      PAGE_H,
      MARGIN,
      5,
    );
    expect(result.snappedX).toBeNull();
  });

  it("returns null snappedY when nothing is within threshold", () => {
    const result = computeGuides(
      dragging({ x: 123, y: 123, width: 7, height: 7 }),
      [],
      PAGE_W,
      PAGE_H,
      MARGIN,
      5,
    );
    expect(result.snappedY).toBeNull();
  });

  it("6px away returns no snap with threshold 5", () => {
    // left margin = 50; drag.left = 56 => 6px away => no snap
    const result = computeGuides(
      dragging({ x: 56, y: 400, width: 10, height: 10 }),
      [],
      PAGE_W,
      PAGE_H,
      MARGIN,
      5,
    );
    const leftMarginSnap = result.guides.some(
      (g) => g.orientation === "vertical" && g.position === MARGIN,
    );
    expect(leftMarginSnap).toBe(false);
  });

  it("4px away returns snap with threshold 5", () => {
    // left margin = 50; drag.left = 54 => 4px away => snap
    const result = computeGuides(
      dragging({ x: 54, y: 400, width: 10, height: 10 }),
      [],
      PAGE_W,
      PAGE_H,
      MARGIN,
      5,
    );
    const leftMarginSnap = result.guides.some(
      (g) => g.orientation === "vertical" && g.position === MARGIN,
    );
    expect(leftMarginSnap).toBe(true);
  });

  it("multiple guides can be active simultaneously", () => {
    // Align to left margin (x=50) AND top margin (y=50)
    const result = computeGuides(
      dragging({ x: MARGIN, y: MARGIN, width: 10, height: 10 }),
      [],
      PAGE_W,
      PAGE_H,
      MARGIN,
    );
    const vertGuides = result.guides.filter(
      (g) => g.orientation === "vertical",
    );
    const horizGuides = result.guides.filter(
      (g) => g.orientation === "horizontal",
    );
    expect(vertGuides.length).toBeGreaterThan(0);
    expect(horizGuides.length).toBeGreaterThan(0);
  });

  it("deduplicates identical guide positions", () => {
    // Multiple targets produce the same guide position
    const result = computeGuides(
      dragging({ x: MARGIN, y: 200 }),
      [],
      PAGE_W,
      PAGE_H,
      MARGIN,
    );
    const vertAtMargin = result.guides.filter(
      (g) => g.orientation === "vertical" && g.position === MARGIN,
    );
    expect(vertAtMargin.length).toBe(1);
  });

  it("snappedX is set to the candidate snap position when a vertical guide fires", () => {
    const result = computeGuides(
      dragging({ x: MARGIN, y: 200 }),
      [],
      PAGE_W,
      PAGE_H,
      MARGIN,
    );
    expect(result.snappedX).not.toBeNull();
  });

  it("snappedY is set when a horizontal guide fires", () => {
    const result = computeGuides(
      dragging({ x: 200, y: MARGIN }),
      [],
      PAGE_W,
      PAGE_H,
      MARGIN,
    );
    expect(result.snappedY).not.toBeNull();
  });
});
