import { nanoid } from "nanoid";
import type {
  CanvasElement,
  JournalCanvasState,
  PageCanvasState,
} from "@/lib/canvas-types";

type CanvasAction =
  | { type: "ADD_ELEMENT"; element: CanvasElement }
  | {
      type: "UPDATE_ELEMENT";
      elementId: string;
      updates: Partial<CanvasElement>;
    }
  | { type: "MOVE_ELEMENT"; elementId: string; x: number; y: number }
  | {
      type: "RESIZE_ELEMENT";
      elementId: string;
      width: number;
      height: number;
      x: number;
      y: number;
    }
  | { type: "DELETE_ELEMENT"; elementIds: string[] }
  | { type: "SET_ACTIVE_PAGE"; index: number }
  | { type: "SELECT_ELEMENT"; elementId: string; addToSelection: boolean }
  | { type: "DESELECT_ALL" }
  | {
      type: "REORDER_ELEMENTS";
      elementId: string;
      direction: "forward" | "backward" | "front" | "back";
    }
  | { type: "SET_PAGE_BACKGROUND"; background: string | null }
  | { type: "UNDO" }
  | { type: "REDO" }
  | { type: "LOAD_PAGES"; pages: PageCanvasState[] }
  | { type: "ADD_PAGE"; page: PageCanvasState; afterIndex: number }
  | { type: "DELETE_PAGE"; pageId: string }
  | { type: "DUPLICATE_PAGE"; pageId: string }
  | { type: "REORDER_PAGES"; fromIndex: number; toIndex: number }
  | { type: "ADD_ELEMENT_TO_PAGE"; pageId: string; element: CanvasElement };

interface CanvasStateWithHistory {
  current: JournalCanvasState;
  history: Record<string, CanvasElement[][]>;
  redoStack: Record<string, CanvasElement[][]>;
}

const MAX_HISTORY = 50;

function getActivePageId(state: CanvasStateWithHistory): string | undefined {
  return state.current.pages[state.current.activePageIndex]?.id;
}

function pushHistory(
  history: Record<string, CanvasElement[][]>,
  pageId: string,
  snapshot: CanvasElement[],
): Record<string, CanvasElement[][]> {
  const existing = history[pageId] ?? [];
  const updated = [...existing, snapshot];
  return {
    ...history,
    [pageId]:
      updated.length > MAX_HISTORY
        ? updated.slice(updated.length - MAX_HISTORY)
        : updated,
  };
}

function updateActivePage(
  state: CanvasStateWithHistory,
  updater: (page: PageCanvasState) => PageCanvasState,
): CanvasStateWithHistory["current"]["pages"] {
  return state.current.pages.map((p, i) =>
    i === state.current.activePageIndex ? updater(p) : p,
  );
}

function reorder(
  elements: CanvasElement[],
  elementId: string,
  direction: "forward" | "backward" | "front" | "back",
): CanvasElement[] {
  const sorted = [...elements].sort((a, b) => a.zIndex - b.zIndex);
  const idx = sorted.findIndex((e) => e.id === elementId);
  if (idx === -1) return elements;

  const maxZ = sorted[sorted.length - 1].zIndex;
  const minZ = sorted[0].zIndex;

  return elements.map((el) => {
    if (el.id !== elementId) return el;
    switch (direction) {
      case "front":
        return { ...el, zIndex: maxZ + 1 };
      case "back":
        return { ...el, zIndex: minZ - 1 };
      case "forward": {
        const next = sorted[idx + 1];
        return next ? { ...el, zIndex: next.zIndex + 1 } : el;
      }
      case "backward": {
        const prev = sorted[idx - 1];
        return prev ? { ...el, zIndex: prev.zIndex - 1 } : el;
      }
      default:
        return el;
    }
  });
}

function canvasReducer(
  state: CanvasStateWithHistory,
  action: CanvasAction,
): CanvasStateWithHistory {
  const pageId = getActivePageId(state);

  switch (action.type) {
    case "ADD_ELEMENT": {
      if (!pageId) return state;
      const snapshot = structuredClone(
        state.current.pages[state.current.activePageIndex].elements,
      );
      return {
        current: {
          ...state.current,
          pages: updateActivePage(state, (p) => ({
            ...p,
            elements: [...p.elements, action.element],
          })),
        },
        history: pushHistory(state.history, pageId, snapshot),
        redoStack: { ...state.redoStack, [pageId]: [] },
      };
    }

    case "ADD_ELEMENT_TO_PAGE": {
      const targetIdx = state.current.pages.findIndex(
        (p) => p.id === action.pageId,
      );
      if (targetIdx === -1) return state;
      const snapshot = structuredClone(state.current.pages[targetIdx].elements);
      const newPages = state.current.pages.map((p, i) =>
        i === targetIdx
          ? { ...p, elements: [...p.elements, action.element] }
          : p,
      );
      return {
        current: { ...state.current, pages: newPages },
        history: pushHistory(state.history, action.pageId, snapshot),
        redoStack: { ...state.redoStack, [action.pageId]: [] },
      };
    }

    case "UPDATE_ELEMENT": {
      if (!pageId) return state;
      const snapshot = structuredClone(
        state.current.pages[state.current.activePageIndex].elements,
      );
      return {
        current: {
          ...state.current,
          pages: updateActivePage(state, (p) => ({
            ...p,
            elements: p.elements.map((el) =>
              el.id === action.elementId
                ? ({ ...el, ...action.updates } as CanvasElement)
                : el,
            ),
          })),
        },
        history: pushHistory(state.history, pageId, snapshot),
        redoStack: { ...state.redoStack, [pageId]: [] },
      };
    }

    case "MOVE_ELEMENT": {
      if (!pageId) return state;
      const snapshot = structuredClone(
        state.current.pages[state.current.activePageIndex].elements,
      );
      return {
        current: {
          ...state.current,
          pages: updateActivePage(state, (p) => ({
            ...p,
            elements: p.elements.map((el) =>
              el.id === action.elementId
                ? { ...el, x: action.x, y: action.y }
                : el,
            ),
          })),
        },
        history: pushHistory(state.history, pageId, snapshot),
        redoStack: { ...state.redoStack, [pageId]: [] },
      };
    }

    case "RESIZE_ELEMENT": {
      if (!pageId) return state;
      const snapshot = structuredClone(
        state.current.pages[state.current.activePageIndex].elements,
      );
      return {
        current: {
          ...state.current,
          pages: updateActivePage(state, (p) => ({
            ...p,
            elements: p.elements.map((el) =>
              el.id === action.elementId
                ? {
                    ...el,
                    x: action.x,
                    y: action.y,
                    width: action.width,
                    height: action.height,
                  }
                : el,
            ),
          })),
        },
        history: pushHistory(state.history, pageId, snapshot),
        redoStack: { ...state.redoStack, [pageId]: [] },
      };
    }

    case "DELETE_ELEMENT": {
      if (!pageId) return state;
      const snapshot = structuredClone(
        state.current.pages[state.current.activePageIndex].elements,
      );
      const deletedIds = new Set(action.elementIds);
      return {
        current: {
          ...state.current,
          pages: updateActivePage(state, (p) => ({
            ...p,
            elements: p.elements.filter((el) => !deletedIds.has(el.id)),
          })),
          selectedElementIds: state.current.selectedElementIds.filter(
            (id) => !deletedIds.has(id),
          ),
        },
        history: pushHistory(state.history, pageId, snapshot),
        redoStack: { ...state.redoStack, [pageId]: [] },
      };
    }

    case "SET_ACTIVE_PAGE":
      return {
        ...state,
        current: {
          ...state.current,
          activePageIndex: action.index,
          selectedElementIds: [],
        },
      };

    case "SELECT_ELEMENT":
      return {
        ...state,
        current: {
          ...state.current,
          selectedElementIds: action.addToSelection
            ? [...state.current.selectedElementIds, action.elementId]
            : [action.elementId],
        },
      };

    case "DESELECT_ALL":
      return {
        ...state,
        current: { ...state.current, selectedElementIds: [] },
      };

    case "REORDER_ELEMENTS": {
      if (!pageId) return state;
      const snapshot = structuredClone(
        state.current.pages[state.current.activePageIndex].elements,
      );
      return {
        current: {
          ...state.current,
          pages: updateActivePage(state, (p) => ({
            ...p,
            elements: reorder(p.elements, action.elementId, action.direction),
          })),
        },
        history: pushHistory(state.history, pageId, snapshot),
        redoStack: { ...state.redoStack, [pageId]: [] },
      };
    }

    case "SET_PAGE_BACKGROUND": {
      if (!pageId) return state;
      const snapshot = structuredClone(
        state.current.pages[state.current.activePageIndex].elements,
      );
      return {
        current: {
          ...state.current,
          pages: updateActivePage(state, (p) => ({
            ...p,
            background: action.background,
          })),
        },
        history: pushHistory(state.history, pageId, snapshot),
        redoStack: { ...state.redoStack, [pageId]: [] },
      };
    }

    case "UNDO": {
      if (!pageId) return state;
      const pageHistory = state.history[pageId] ?? [];
      if (pageHistory.length === 0) return state;
      const current = structuredClone(
        state.current.pages[state.current.activePageIndex].elements,
      );
      const restored = pageHistory[pageHistory.length - 1];
      return {
        current: {
          ...state.current,
          pages: updateActivePage(state, (p) => ({ ...p, elements: restored })),
        },
        history: {
          ...state.history,
          [pageId]: pageHistory.slice(0, -1),
        },
        redoStack: {
          ...state.redoStack,
          [pageId]: [...(state.redoStack[pageId] ?? []), current],
        },
      };
    }

    case "REDO": {
      if (!pageId) return state;
      const redo = state.redoStack[pageId] ?? [];
      if (redo.length === 0) return state;
      const current = structuredClone(
        state.current.pages[state.current.activePageIndex].elements,
      );
      const restored = redo[redo.length - 1];
      return {
        current: {
          ...state.current,
          pages: updateActivePage(state, (p) => ({ ...p, elements: restored })),
        },
        history: {
          ...state.history,
          [pageId]: pushHistory(state.history, pageId, current)[pageId],
        },
        redoStack: {
          ...state.redoStack,
          [pageId]: redo.slice(0, -1),
        },
      };
    }

    case "ADD_PAGE": {
      const newPages = [...state.current.pages];
      newPages.splice(action.afterIndex + 1, 0, action.page);
      return {
        ...state,
        current: {
          ...state.current,
          pages: newPages,
          activePageIndex: action.afterIndex + 1,
          selectedElementIds: [],
        },
      };
    }

    case "DELETE_PAGE": {
      if (state.current.pages.length <= 1) return state;
      const delIdx = state.current.pages.findIndex(
        (p) => p.id === action.pageId,
      );
      if (delIdx === -1) return state;
      const newPages = state.current.pages.filter(
        (p) => p.id !== action.pageId,
      );
      const newHistory = { ...state.history };
      const newRedo = { ...state.redoStack };
      delete newHistory[action.pageId];
      delete newRedo[action.pageId];
      const newActive = Math.min(
        state.current.activePageIndex,
        newPages.length - 1,
      );
      return {
        current: {
          ...state.current,
          pages: newPages,
          activePageIndex: newActive,
          selectedElementIds: [],
        },
        history: newHistory,
        redoStack: newRedo,
      };
    }

    case "DUPLICATE_PAGE": {
      const srcIdx = state.current.pages.findIndex(
        (p) => p.id === action.pageId,
      );
      if (srcIdx === -1) return state;
      const src = structuredClone(state.current.pages[srcIdx]);
      const clone: PageCanvasState = {
        id: nanoid(),
        background: src.background,
        elements: src.elements.map((el) => ({ ...el, id: nanoid() })),
      };
      const newPages = [...state.current.pages];
      newPages.splice(srcIdx + 1, 0, clone);
      return {
        ...state,
        current: {
          ...state.current,
          pages: newPages,
          activePageIndex: srcIdx + 1,
          selectedElementIds: [],
        },
      };
    }

    case "REORDER_PAGES": {
      const { fromIndex, toIndex } = action;
      if (fromIndex === toIndex) return state;
      const newPages = [...state.current.pages];
      const [moved] = newPages.splice(fromIndex, 1);
      newPages.splice(toIndex, 0, moved);
      const activeId = state.current.pages[state.current.activePageIndex]?.id;
      const newActive = activeId
        ? newPages.findIndex((p) => p.id === activeId)
        : 0;
      return {
        ...state,
        current: {
          ...state.current,
          pages: newPages,
          activePageIndex: newActive,
        },
      };
    }

    case "LOAD_PAGES":
      return {
        current: {
          pages: action.pages,
          activePageIndex: 0,
          selectedElementIds: [],
        },
        history: {},
        redoStack: {},
      };
  }
}

const initialCanvasState: CanvasStateWithHistory = {
  current: {
    pages: [],
    activePageIndex: 0,
    selectedElementIds: [],
  },
  history: {},
  redoStack: {},
};

function getActivePage(
  state: CanvasStateWithHistory,
): PageCanvasState | undefined {
  return state.current.pages[state.current.activePageIndex];
}

export type { CanvasAction, CanvasStateWithHistory };
export { canvasReducer, initialCanvasState, getActivePage };
