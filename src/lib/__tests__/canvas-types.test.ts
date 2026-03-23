import { describe, expect, it } from "vitest";
import { createDefaultElement } from "@/lib/canvas-types";

describe("createDefaultElement", () => {
  describe("base properties", () => {
    it("all elements have x, y, width, height, rotation, zIndex, locked, opacity", () => {
      for (const type of [
        "text",
        "writing-lines",
        "shape",
        "image",
        "icon",
        "background",
        "border",
      ] as const) {
        const el = createDefaultElement(type);
        expect(el).toHaveProperty("x");
        expect(el).toHaveProperty("y");
        expect(el).toHaveProperty("width");
        expect(el).toHaveProperty("height");
        expect(el).toHaveProperty("rotation");
        expect(el).toHaveProperty("zIndex");
        expect(el).toHaveProperty("locked");
        expect(el).toHaveProperty("opacity");
      }
    });

    it("default opacity is 1", () => {
      expect(createDefaultElement("text").opacity).toBe(1);
    });

    it("default rotation is 0", () => {
      expect(createDefaultElement("text").rotation).toBe(0);
    });

    it("default locked is false", () => {
      expect(createDefaultElement("text").locked).toBe(false);
    });

    it("all elements have groupId: null", () => {
      for (const type of [
        "text",
        "writing-lines",
        "shape",
        "image",
        "icon",
        "background",
        "border",
      ] as const) {
        expect(createDefaultElement(type).groupId).toBeNull();
      }
    });
  });

  describe("unique IDs", () => {
    it("two text elements get unique IDs", () => {
      const a = createDefaultElement("text");
      const b = createDefaultElement("text");
      expect(a.id).not.toBe(b.id);
    });

    it("two writing-lines elements get unique IDs", () => {
      const a = createDefaultElement("writing-lines");
      const b = createDefaultElement("writing-lines");
      expect(a.id).not.toBe(b.id);
    });

    it("two shape elements get unique IDs", () => {
      const a = createDefaultElement("shape");
      const b = createDefaultElement("shape");
      expect(a.id).not.toBe(b.id);
    });
  });

  describe("text element", () => {
    it("returns TextElement with type text", () => {
      const el = createDefaultElement("text");
      expect(el.type).toBe("text");
    });

    it("default fontFamily is Georgia", () => {
      const el = createDefaultElement("text");
      if (el.type !== "text") throw new Error("wrong type");
      expect(el.fontFamily).toBe("Georgia");
    });

    it("default fontSize is 16", () => {
      const el = createDefaultElement("text");
      if (el.type !== "text") throw new Error("wrong type");
      expect(el.fontSize).toBe(16);
    });

    it("default text content is Text", () => {
      const el = createDefaultElement("text");
      if (el.type !== "text") throw new Error("wrong type");
      expect(el.text).toBe("Text");
    });

    it("default fontWeight is normal", () => {
      const el = createDefaultElement("text");
      if (el.type !== "text") throw new Error("wrong type");
      expect(el.fontWeight).toBe("normal");
    });

    it("default fontStyle is normal", () => {
      const el = createDefaultElement("text");
      if (el.type !== "text") throw new Error("wrong type");
      expect(el.fontStyle).toBe("normal");
    });

    it("default textDecoration is none", () => {
      const el = createDefaultElement("text");
      if (el.type !== "text") throw new Error("wrong type");
      expect(el.textDecoration).toBe("none");
    });

    it("default fill is #000000", () => {
      const el = createDefaultElement("text");
      if (el.type !== "text") throw new Error("wrong type");
      expect(el.fill).toBe("#000000");
    });

    it("default align is left", () => {
      const el = createDefaultElement("text");
      if (el.type !== "text") throw new Error("wrong type");
      expect(el.align).toBe("left");
    });

    it("default lineHeight is 1.5", () => {
      const el = createDefaultElement("text");
      if (el.type !== "text") throw new Error("wrong type");
      expect(el.lineHeight).toBe(1.5);
    });
  });

  describe("writing-lines element", () => {
    it("returns WritingLinesElement with correct type", () => {
      const el = createDefaultElement("writing-lines");
      expect(el.type).toBe("writing-lines");
    });

    it("default lineCount is 10", () => {
      const el = createDefaultElement("writing-lines");
      if (el.type !== "writing-lines") throw new Error("wrong type");
      expect(el.lineCount).toBe(10);
    });

    it("default lineSpacing is 32", () => {
      const el = createDefaultElement("writing-lines");
      if (el.type !== "writing-lines") throw new Error("wrong type");
      expect(el.lineSpacing).toBe(32);
    });

    it("default lineColor is #cccccc", () => {
      const el = createDefaultElement("writing-lines");
      if (el.type !== "writing-lines") throw new Error("wrong type");
      expect(el.lineColor).toBe("#cccccc");
    });

    it("default lineStyle is solid", () => {
      const el = createDefaultElement("writing-lines");
      if (el.type !== "writing-lines") throw new Error("wrong type");
      expect(el.lineStyle).toBe("solid");
    });

    it("default lineThickness is 1", () => {
      const el = createDefaultElement("writing-lines");
      if (el.type !== "writing-lines") throw new Error("wrong type");
      expect(el.lineThickness).toBe(1);
    });
  });

  describe("shape element", () => {
    it("returns ShapeElement with correct type", () => {
      const el = createDefaultElement("shape");
      expect(el.type).toBe("shape");
    });

    it("default shapeType is rect", () => {
      const el = createDefaultElement("shape");
      if (el.type !== "shape") throw new Error("wrong type");
      expect(el.shapeType).toBe("rect");
    });

    it("default fill is #e5e5e5", () => {
      const el = createDefaultElement("shape");
      if (el.type !== "shape") throw new Error("wrong type");
      expect(el.fill).toBe("#e5e5e5");
    });

    it("default stroke is #000000", () => {
      const el = createDefaultElement("shape");
      if (el.type !== "shape") throw new Error("wrong type");
      expect(el.stroke).toBe("#000000");
    });

    it("default strokeWidth is 1", () => {
      const el = createDefaultElement("shape");
      if (el.type !== "shape") throw new Error("wrong type");
      expect(el.strokeWidth).toBe(1);
    });

    it("default cornerRadius is 0", () => {
      const el = createDefaultElement("shape");
      if (el.type !== "shape") throw new Error("wrong type");
      expect(el.cornerRadius).toBe(0);
    });
  });

  describe("image element", () => {
    it("returns ImageElement with correct type", () => {
      const el = createDefaultElement("image");
      expect(el.type).toBe("image");
    });

    it("default src is empty string", () => {
      const el = createDefaultElement("image");
      if (el.type !== "image") throw new Error("wrong type");
      expect(el.src).toBe("");
    });

    it("default cropX is 0", () => {
      const el = createDefaultElement("image");
      if (el.type !== "image") throw new Error("wrong type");
      expect(el.cropX).toBe(0);
    });

    it("default shadow is false", () => {
      const el = createDefaultElement("image");
      if (el.type !== "image") throw new Error("wrong type");
      expect(el.shadow).toBe(false);
    });

    it("default borderRadius is 0", () => {
      const el = createDefaultElement("image");
      if (el.type !== "image") throw new Error("wrong type");
      expect(el.borderRadius).toBe(0);
    });
  });

  describe("icon element", () => {
    it("returns IconElement with correct type", () => {
      const el = createDefaultElement("icon");
      expect(el.type).toBe("icon");
    });

    it("default width is 48", () => {
      const el = createDefaultElement("icon");
      expect(el.width).toBe(48);
    });

    it("default height is 48", () => {
      const el = createDefaultElement("icon");
      expect(el.height).toBe(48);
    });

    it("default iconId is empty string", () => {
      const el = createDefaultElement("icon");
      if (el.type !== "icon") throw new Error("wrong type");
      expect(el.iconId).toBe("");
    });

    it("default fill is #000000", () => {
      const el = createDefaultElement("icon");
      if (el.type !== "icon") throw new Error("wrong type");
      expect(el.fill).toBe("#000000");
    });
  });

  describe("background element", () => {
    it("returns BackgroundElement with correct type", () => {
      const el = createDefaultElement("background");
      expect(el.type).toBe("background");
    });

    it("default bgType is solid", () => {
      const el = createDefaultElement("background");
      if (el.type !== "background") throw new Error("wrong type");
      expect(el.bgType).toBe("solid");
    });

    it("default bgColor is #ffffff", () => {
      const el = createDefaultElement("background");
      if (el.type !== "background") throw new Error("wrong type");
      expect(el.bgColor).toBe("#ffffff");
    });

    it("default patternType is none", () => {
      const el = createDefaultElement("background");
      if (el.type !== "background") throw new Error("wrong type");
      expect(el.patternType).toBe("none");
    });
  });

  describe("border element", () => {
    it("returns BorderElement with correct type", () => {
      const el = createDefaultElement("border");
      expect(el.type).toBe("border");
    });

    it("default borderStyle is solid", () => {
      const el = createDefaultElement("border");
      if (el.type !== "border") throw new Error("wrong type");
      expect(el.borderStyle).toBe("solid");
    });

    it("default borderColor is #000000", () => {
      const el = createDefaultElement("border");
      if (el.type !== "border") throw new Error("wrong type");
      expect(el.borderColor).toBe("#000000");
    });

    it("default borderWidth is 2", () => {
      const el = createDefaultElement("border");
      if (el.type !== "border") throw new Error("wrong type");
      expect(el.borderWidth).toBe(2);
    });

    it("default margin is 16", () => {
      const el = createDefaultElement("border");
      if (el.type !== "border") throw new Error("wrong type");
      expect(el.margin).toBe(16);
    });
  });
});
