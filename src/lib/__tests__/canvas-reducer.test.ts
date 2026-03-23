import { describe, expect, it } from "vitest";
import {
  type CanvasStateWithHistory,
  canvasReducer,
  getActivePage,
  initialCanvasState,
} from "@/lib/canvas-reducer";
import type { PageCanvasState } from "@/lib/canvas-types";
import { createDefaultElement } from "@/lib/canvas-types";

function makePage(id: string): PageCanvasState {
  return { id, elements: [], background: null };
}

function makeState(
  pages: PageCanvasState[],
  activeIndex = 0,
): CanvasStateWithHistory {
  return {
    current: {
      pages,
      activePageIndex: activeIndex,
      selectedElementIds: [],
    },
    history: {},
    redoStack: {},
  };
}

describe("canvasReducer", () => {
  describe("LOAD_PAGES", () => {
    it("sets pages from payload", () => {
      const pages = [makePage("p1"), makePage("p2")];
      const next = canvasReducer(initialCanvasState, {
        type: "LOAD_PAGES",
        pages,
      });
      expect(next.current.pages).toEqual(pages);
    });

    it("resets activePageIndex to 0", () => {
      const state = makeState([makePage("p1"), makePage("p2")], 1);
      const next = canvasReducer(state, {
        type: "LOAD_PAGES",
        pages: [makePage("p1"), makePage("p2")],
      });
      expect(next.current.activePageIndex).toBe(0);
    });

    it("clears selectedElementIds", () => {
      const state: CanvasStateWithHistory = {
        current: {
          pages: [makePage("p1")],
          activePageIndex: 0,
          selectedElementIds: ["e1", "e2"],
        },
        history: {},
        redoStack: {},
      };
      const next = canvasReducer(state, {
        type: "LOAD_PAGES",
        pages: [makePage("p1")],
      });
      expect(next.current.selectedElementIds).toEqual([]);
    });

    it("resets history", () => {
      const state: CanvasStateWithHistory = {
        current: {
          pages: [makePage("p1")],
          activePageIndex: 0,
          selectedElementIds: [],
        },
        history: { p1: [[]] },
        redoStack: {},
      };
      const next = canvasReducer(state, {
        type: "LOAD_PAGES",
        pages: [makePage("p1")],
      });
      expect(next.history).toEqual({});
    });

    it("resets redoStack", () => {
      const state: CanvasStateWithHistory = {
        current: {
          pages: [makePage("p1")],
          activePageIndex: 0,
          selectedElementIds: [],
        },
        history: {},
        redoStack: { p1: [[]] },
      };
      const next = canvasReducer(state, {
        type: "LOAD_PAGES",
        pages: [makePage("p1")],
      });
      expect(next.redoStack).toEqual({});
    });
  });

  describe("ADD_ELEMENT", () => {
    it("adds element to active page's elements array", () => {
      const state = makeState([makePage("p1")]);
      const el = createDefaultElement("text");
      const next = canvasReducer(state, { type: "ADD_ELEMENT", element: el });
      expect(next.current.pages[0].elements).toHaveLength(1);
      expect(next.current.pages[0].elements[0].id).toBe(el.id);
    });

    it("creates history entry for the page", () => {
      const state = makeState([makePage("p1")]);
      const el = createDefaultElement("text");
      const next = canvasReducer(state, { type: "ADD_ELEMENT", element: el });
      expect(next.history.p1).toHaveLength(1);
    });

    it("clears redo stack for the page", () => {
      const state: CanvasStateWithHistory = {
        current: {
          pages: [makePage("p1")],
          activePageIndex: 0,
          selectedElementIds: [],
        },
        history: {},
        redoStack: { p1: [[]] },
      };
      const el = createDefaultElement("text");
      const next = canvasReducer(state, { type: "ADD_ELEMENT", element: el });
      expect(next.redoStack.p1).toEqual([]);
    });
  });

  describe("UPDATE_ELEMENT", () => {
    it("updates matching element properties", () => {
      const el = { ...createDefaultElement("text"), id: "e1" };
      if (el.type !== "text") throw new Error("wrong type");
      const state = makeState([{ id: "p1", elements: [el], background: null }]);
      const next = canvasReducer(state, {
        type: "UPDATE_ELEMENT",
        elementId: "e1",
        updates: { x: 99 },
      });
      expect(next.current.pages[0].elements[0].x).toBe(99);
    });

    it("does not affect other elements", () => {
      const e1 = { ...createDefaultElement("text"), id: "e1" };
      const e2 = { ...createDefaultElement("shape"), id: "e2" };
      const state = makeState([
        { id: "p1", elements: [e1, e2], background: null },
      ]);
      const next = canvasReducer(state, {
        type: "UPDATE_ELEMENT",
        elementId: "e1",
        updates: { x: 99 },
      });
      expect(next.current.pages[0].elements[1].x).toBe(e2.x);
    });

    it("creates history entry", () => {
      const el = { ...createDefaultElement("text"), id: "e1" };
      const state = makeState([{ id: "p1", elements: [el], background: null }]);
      const next = canvasReducer(state, {
        type: "UPDATE_ELEMENT",
        elementId: "e1",
        updates: { x: 5 },
      });
      expect(next.history.p1).toHaveLength(1);
    });
  });

  describe("MOVE_ELEMENT", () => {
    it("updates x and y of matching element", () => {
      const el = { ...createDefaultElement("text"), id: "e1" };
      const state = makeState([{ id: "p1", elements: [el], background: null }]);
      const next = canvasReducer(state, {
        type: "MOVE_ELEMENT",
        elementId: "e1",
        x: 50,
        y: 75,
      });
      const moved = next.current.pages[0].elements[0];
      expect(moved.x).toBe(50);
      expect(moved.y).toBe(75);
    });

    it("creates history entry", () => {
      const el = { ...createDefaultElement("text"), id: "e1" };
      const state = makeState([{ id: "p1", elements: [el], background: null }]);
      const next = canvasReducer(state, {
        type: "MOVE_ELEMENT",
        elementId: "e1",
        x: 10,
        y: 20,
      });
      expect(next.history.p1).toHaveLength(1);
    });
  });

  describe("RESIZE_ELEMENT", () => {
    it("updates width, height, x, y of matching element", () => {
      const el = { ...createDefaultElement("text"), id: "e1" };
      const state = makeState([{ id: "p1", elements: [el], background: null }]);
      const next = canvasReducer(state, {
        type: "RESIZE_ELEMENT",
        elementId: "e1",
        width: 300,
        height: 150,
        x: 10,
        y: 20,
      });
      const resized = next.current.pages[0].elements[0];
      expect(resized.width).toBe(300);
      expect(resized.height).toBe(150);
      expect(resized.x).toBe(10);
      expect(resized.y).toBe(20);
    });
  });

  describe("DELETE_ELEMENT", () => {
    it("removes elements by IDs", () => {
      const e1 = { ...createDefaultElement("text"), id: "e1" };
      const e2 = { ...createDefaultElement("text"), id: "e2" };
      const state = makeState([
        { id: "p1", elements: [e1, e2], background: null },
      ]);
      const next = canvasReducer(state, {
        type: "DELETE_ELEMENT",
        elementIds: ["e1"],
      });
      expect(next.current.pages[0].elements).toHaveLength(1);
      expect(next.current.pages[0].elements[0].id).toBe("e2");
    });

    it("removes deleted IDs from selectedElementIds", () => {
      const el = { ...createDefaultElement("text"), id: "e1" };
      const state: CanvasStateWithHistory = {
        current: {
          pages: [{ id: "p1", elements: [el], background: null }],
          activePageIndex: 0,
          selectedElementIds: ["e1"],
        },
        history: {},
        redoStack: {},
      };
      const next = canvasReducer(state, {
        type: "DELETE_ELEMENT",
        elementIds: ["e1"],
      });
      expect(next.current.selectedElementIds).toEqual([]);
    });

    it("creates history entry", () => {
      const el = { ...createDefaultElement("text"), id: "e1" };
      const state = makeState([{ id: "p1", elements: [el], background: null }]);
      const next = canvasReducer(state, {
        type: "DELETE_ELEMENT",
        elementIds: ["e1"],
      });
      expect(next.history.p1).toHaveLength(1);
    });
  });

  describe("SET_ACTIVE_PAGE", () => {
    it("changes activePageIndex", () => {
      const state = makeState([makePage("p1"), makePage("p2")], 0);
      const next = canvasReducer(state, { type: "SET_ACTIVE_PAGE", index: 1 });
      expect(next.current.activePageIndex).toBe(1);
    });

    it("clears selectedElementIds", () => {
      const state: CanvasStateWithHistory = {
        current: {
          pages: [makePage("p1"), makePage("p2")],
          activePageIndex: 0,
          selectedElementIds: ["e1"],
        },
        history: {},
        redoStack: {},
      };
      const next = canvasReducer(state, { type: "SET_ACTIVE_PAGE", index: 1 });
      expect(next.current.selectedElementIds).toEqual([]);
    });
  });

  describe("SELECT_ELEMENT", () => {
    it("without addToSelection: replaces selection with single ID", () => {
      const state: CanvasStateWithHistory = {
        current: {
          pages: [makePage("p1")],
          activePageIndex: 0,
          selectedElementIds: ["existing"],
        },
        history: {},
        redoStack: {},
      };
      const next = canvasReducer(state, {
        type: "SELECT_ELEMENT",
        elementId: "e1",
        addToSelection: false,
      });
      expect(next.current.selectedElementIds).toEqual(["e1"]);
    });

    it("with addToSelection: appends ID to existing selection", () => {
      const state: CanvasStateWithHistory = {
        current: {
          pages: [makePage("p1")],
          activePageIndex: 0,
          selectedElementIds: ["existing"],
        },
        history: {},
        redoStack: {},
      };
      const next = canvasReducer(state, {
        type: "SELECT_ELEMENT",
        elementId: "e1",
        addToSelection: true,
      });
      expect(next.current.selectedElementIds).toEqual(["existing", "e1"]);
    });

    it("does not create a history entry", () => {
      const state = makeState([makePage("p1")]);
      const next = canvasReducer(state, {
        type: "SELECT_ELEMENT",
        elementId: "e1",
        addToSelection: false,
      });
      expect(next.history).toEqual({});
    });
  });

  describe("DESELECT_ALL", () => {
    it("empties selectedElementIds", () => {
      const state: CanvasStateWithHistory = {
        current: {
          pages: [makePage("p1")],
          activePageIndex: 0,
          selectedElementIds: ["e1", "e2"],
        },
        history: {},
        redoStack: {},
      };
      const next = canvasReducer(state, { type: "DESELECT_ALL" });
      expect(next.current.selectedElementIds).toEqual([]);
    });

    it("does not create a history entry", () => {
      const state = makeState([makePage("p1")]);
      const next = canvasReducer(state, { type: "DESELECT_ALL" });
      expect(next.history).toEqual({});
    });
  });

  describe("REORDER_ELEMENTS", () => {
    it("front: sets highest zIndex + 1", () => {
      const e1 = { ...createDefaultElement("text"), id: "e1", zIndex: 1 };
      const e2 = { ...createDefaultElement("text"), id: "e2", zIndex: 5 };
      const state = makeState([
        { id: "p1", elements: [e1, e2], background: null },
      ]);
      const next = canvasReducer(state, {
        type: "REORDER_ELEMENTS",
        elementId: "e1",
        direction: "front",
      });
      const updated = next.current.pages[0].elements.find((e) => e.id === "e1");
      expect(updated?.zIndex).toBe(6);
    });

    it("back: sets lowest zIndex - 1", () => {
      const e1 = { ...createDefaultElement("text"), id: "e1", zIndex: 1 };
      const e2 = { ...createDefaultElement("text"), id: "e2", zIndex: 5 };
      const state = makeState([
        { id: "p1", elements: [e1, e2], background: null },
      ]);
      const next = canvasReducer(state, {
        type: "REORDER_ELEMENTS",
        elementId: "e2",
        direction: "back",
      });
      const updated = next.current.pages[0].elements.find((e) => e.id === "e2");
      expect(updated?.zIndex).toBe(0);
    });

    it("forward: swaps with next element's zIndex", () => {
      const e1 = { ...createDefaultElement("text"), id: "e1", zIndex: 1 };
      const e2 = { ...createDefaultElement("text"), id: "e2", zIndex: 3 };
      const state = makeState([
        { id: "p1", elements: [e1, e2], background: null },
      ]);
      const next = canvasReducer(state, {
        type: "REORDER_ELEMENTS",
        elementId: "e1",
        direction: "forward",
      });
      const updated = next.current.pages[0].elements.find((e) => e.id === "e1");
      expect(updated?.zIndex).toBe(4);
    });

    it("backward: swaps with previous element's zIndex", () => {
      const e1 = { ...createDefaultElement("text"), id: "e1", zIndex: 1 };
      const e2 = { ...createDefaultElement("text"), id: "e2", zIndex: 3 };
      const state = makeState([
        { id: "p1", elements: [e1, e2], background: null },
      ]);
      const next = canvasReducer(state, {
        type: "REORDER_ELEMENTS",
        elementId: "e2",
        direction: "backward",
      });
      const updated = next.current.pages[0].elements.find((e) => e.id === "e2");
      expect(updated?.zIndex).toBe(0);
    });
  });

  describe("SET_PAGE_BACKGROUND", () => {
    it("updates active page background", () => {
      const state = makeState([makePage("p1")]);
      const next = canvasReducer(state, {
        type: "SET_PAGE_BACKGROUND",
        background: "#ff0000",
      });
      expect(next.current.pages[0].background).toBe("#ff0000");
    });

    it("creates history entry", () => {
      const state = makeState([makePage("p1")]);
      const next = canvasReducer(state, {
        type: "SET_PAGE_BACKGROUND",
        background: null,
      });
      expect(next.history.p1).toHaveLength(1);
    });
  });

  describe("UNDO", () => {
    it("restores previous state from history", () => {
      const el = { ...createDefaultElement("text"), id: "e1" };
      const state: CanvasStateWithHistory = {
        current: {
          pages: [{ id: "p1", elements: [el], background: null }],
          activePageIndex: 0,
          selectedElementIds: [],
        },
        history: { p1: [[]] },
        redoStack: {},
      };
      const next = canvasReducer(state, { type: "UNDO" });
      expect(next.current.pages[0].elements).toEqual([]);
    });

    it("pushes current state to redo stack", () => {
      const el = { ...createDefaultElement("text"), id: "e1" };
      const state: CanvasStateWithHistory = {
        current: {
          pages: [{ id: "p1", elements: [el], background: null }],
          activePageIndex: 0,
          selectedElementIds: [],
        },
        history: { p1: [[]] },
        redoStack: {},
      };
      const next = canvasReducer(state, { type: "UNDO" });
      expect(next.redoStack.p1).toHaveLength(1);
    });

    it("returns same state if no history", () => {
      const state = makeState([makePage("p1")]);
      const next = canvasReducer(state, { type: "UNDO" });
      expect(next).toBe(state);
    });
  });

  describe("REDO", () => {
    it("restores state from redo stack", () => {
      const el = { ...createDefaultElement("text"), id: "e1" };
      const state: CanvasStateWithHistory = {
        current: {
          pages: [{ id: "p1", elements: [], background: null }],
          activePageIndex: 0,
          selectedElementIds: [],
        },
        history: {},
        redoStack: { p1: [[el]] },
      };
      const next = canvasReducer(state, { type: "REDO" });
      expect(next.current.pages[0].elements).toEqual([el]);
    });

    it("pushes current state to history on redo", () => {
      const el = { ...createDefaultElement("text"), id: "e1" };
      const state: CanvasStateWithHistory = {
        current: {
          pages: [{ id: "p1", elements: [], background: null }],
          activePageIndex: 0,
          selectedElementIds: [],
        },
        history: {},
        redoStack: { p1: [[el]] },
      };
      const next = canvasReducer(state, { type: "REDO" });
      expect(next.history.p1).toHaveLength(1);
    });

    it("returns same state if no redo", () => {
      const state = makeState([makePage("p1")]);
      const next = canvasReducer(state, { type: "REDO" });
      expect(next).toBe(state);
    });
  });

  describe("history limits", () => {
    it("history is capped at 50 entries per page", () => {
      let state = makeState([makePage("p1")]);
      for (let i = 0; i < 55; i++) {
        const el = { ...createDefaultElement("text"), id: `e${i}` };
        state = canvasReducer(state, { type: "ADD_ELEMENT", element: el });
      }
      expect((state.history.p1 ?? []).length).toBeLessThanOrEqual(50);
    });
  });

  describe("ADD_PAGE", () => {
    it("inserts page at correct position", () => {
      const state = makeState([makePage("p1"), makePage("p2")]);
      const newPage = makePage("p3");
      const next = canvasReducer(state, {
        type: "ADD_PAGE",
        page: newPage,
        afterIndex: 0,
      });
      expect(next.current.pages[1].id).toBe("p3");
    });

    it("sets active to new page", () => {
      const state = makeState([makePage("p1"), makePage("p2")]);
      const newPage = makePage("p3");
      const next = canvasReducer(state, {
        type: "ADD_PAGE",
        page: newPage,
        afterIndex: 0,
      });
      expect(next.current.activePageIndex).toBe(1);
    });

    it("clears selection", () => {
      const state: CanvasStateWithHistory = {
        current: {
          pages: [makePage("p1")],
          activePageIndex: 0,
          selectedElementIds: ["e1"],
        },
        history: {},
        redoStack: {},
      };
      const next = canvasReducer(state, {
        type: "ADD_PAGE",
        page: makePage("p2"),
        afterIndex: 0,
      });
      expect(next.current.selectedElementIds).toEqual([]);
    });
  });

  describe("DELETE_PAGE", () => {
    it("removes the page", () => {
      const state = makeState([makePage("p1"), makePage("p2"), makePage("p3")]);
      const next = canvasReducer(state, { type: "DELETE_PAGE", pageId: "p2" });
      expect(next.current.pages.map((p) => p.id)).toEqual(["p1", "p3"]);
    });

    it("cleans up history and redoStack for deleted page", () => {
      const state: CanvasStateWithHistory = {
        current: {
          pages: [makePage("p1"), makePage("p2")],
          activePageIndex: 0,
          selectedElementIds: [],
        },
        history: { p1: [[]], p2: [[]] },
        redoStack: { p2: [[]] },
      };
      const next = canvasReducer(state, { type: "DELETE_PAGE", pageId: "p2" });
      expect(next.history.p2).toBeUndefined();
      expect(next.redoStack.p2).toBeUndefined();
    });

    it("cannot delete last page", () => {
      const state = makeState([makePage("p1")]);
      const next = canvasReducer(state, { type: "DELETE_PAGE", pageId: "p1" });
      expect(next).toBe(state);
    });

    it("adjusts activePageIndex when deleting active last page", () => {
      const state = makeState([makePage("p1"), makePage("p2")], 1);
      const next = canvasReducer(state, { type: "DELETE_PAGE", pageId: "p2" });
      expect(next.current.activePageIndex).toBe(0);
    });
  });

  describe("DUPLICATE_PAGE", () => {
    it("creates deep copy with new IDs for elements", () => {
      const el = { ...createDefaultElement("text"), id: "e1" };
      const state = makeState([{ id: "p1", elements: [el], background: null }]);
      const next = canvasReducer(state, {
        type: "DUPLICATE_PAGE",
        pageId: "p1",
      });
      const clone = next.current.pages[1];
      expect(clone.id).not.toBe("p1");
      expect(clone.elements[0].id).not.toBe("e1");
    });

    it("inserts after source", () => {
      const state = makeState([makePage("p1"), makePage("p2")]);
      const next = canvasReducer(state, {
        type: "DUPLICATE_PAGE",
        pageId: "p1",
      });
      expect(next.current.pages).toHaveLength(3);
      expect(next.current.activePageIndex).toBe(1);
    });

    it("copied page has same background", () => {
      const state = makeState([
        { id: "p1", elements: [], background: "#aabbcc" },
      ]);
      const next = canvasReducer(state, {
        type: "DUPLICATE_PAGE",
        pageId: "p1",
      });
      expect(next.current.pages[1].background).toBe("#aabbcc");
    });
  });

  describe("REORDER_PAGES", () => {
    it("moves page from one index to another", () => {
      const state = makeState([makePage("p1"), makePage("p2"), makePage("p3")]);
      const next = canvasReducer(state, {
        type: "REORDER_PAGES",
        fromIndex: 0,
        toIndex: 2,
      });
      expect(next.current.pages.map((p) => p.id)).toEqual(["p2", "p3", "p1"]);
    });

    it("preserves active page tracking by ID", () => {
      const state = makeState(
        [makePage("p1"), makePage("p2"), makePage("p3")],
        0,
      );
      const next = canvasReducer(state, {
        type: "REORDER_PAGES",
        fromIndex: 0,
        toIndex: 2,
      });
      expect(next.current.pages[next.current.activePageIndex].id).toBe("p1");
    });

    it("returns same state when fromIndex equals toIndex", () => {
      const state = makeState([makePage("p1"), makePage("p2")]);
      const next = canvasReducer(state, {
        type: "REORDER_PAGES",
        fromIndex: 1,
        toIndex: 1,
      });
      expect(next).toBe(state);
    });
  });

  describe("ADD_ELEMENT_TO_PAGE", () => {
    it("adds element to specific page by ID, not just active", () => {
      const state = makeState([makePage("p1"), makePage("p2")], 0);
      const el = createDefaultElement("text");
      const next = canvasReducer(state, {
        type: "ADD_ELEMENT_TO_PAGE",
        pageId: "p2",
        element: el,
      });
      expect(next.current.pages[1].elements).toHaveLength(1);
      expect(next.current.pages[0].elements).toHaveLength(0);
    });

    it("creates history entry for the target page", () => {
      const state = makeState([makePage("p1"), makePage("p2")], 0);
      const el = createDefaultElement("text");
      const next = canvasReducer(state, {
        type: "ADD_ELEMENT_TO_PAGE",
        pageId: "p2",
        element: el,
      });
      expect(next.history.p2).toHaveLength(1);
    });

    it("returns same state when page not found", () => {
      const state = makeState([makePage("p1")]);
      const el = createDefaultElement("text");
      const next = canvasReducer(state, {
        type: "ADD_ELEMENT_TO_PAGE",
        pageId: "nonexistent",
        element: el,
      });
      expect(next).toBe(state);
    });
  });

  describe("getActivePage helper", () => {
    it("returns active page", () => {
      const state = makeState([makePage("p1"), makePage("p2")], 1);
      expect(getActivePage(state)?.id).toBe("p2");
    });

    it("returns undefined for empty pages", () => {
      expect(getActivePage(initialCanvasState)).toBeUndefined();
    });
  });
});
