"use client";

import { nanoid } from "nanoid";
import { useEffect } from "react";
import type {
  CanvasAction,
  CanvasStateWithHistory,
} from "@/lib/canvas-reducer";
import type { CanvasElement, PageCanvasState } from "@/lib/canvas-types";

interface UseCanvasShortcutsOptions {
  dispatch: React.Dispatch<CanvasAction>;
  selectedElementIds: string[];
  activePage: PageCanvasState | undefined;
  stateRef: React.MutableRefObject<CanvasStateWithHistory>;
  editingTextId: string | null;
  setActiveTool: (tool: string) => void;
  executeSave: () => void;
  clipboardRef: React.MutableRefObject<CanvasElement[]>;
  onExport: () => void;
}

export function useCanvasShortcuts({
  dispatch,
  selectedElementIds,
  activePage,
  stateRef,
  editingTextId,
  setActiveTool,
  executeSave,
  clipboardRef,
  onExport,
}: UseCanvasShortcutsOptions) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const cmd = e.metaKey || e.ctrlKey;

      if (editingTextId !== null) {
        if (e.key === "Escape") {
          e.preventDefault();
          dispatch({ type: "DESELECT_ALL" });
        }
        return;
      }

      const nudge = e.shiftKey ? 10 : 1;
      const hasSelection = selectedElementIds.length > 0;

      if (e.key === "Escape") {
        e.preventDefault();
        dispatch({ type: "DESELECT_ALL" });
        return;
      }

      if (cmd && e.key === "s") {
        e.preventDefault();
        executeSave();
        return;
      }

      if (cmd && e.key === "z" && !e.shiftKey) {
        e.preventDefault();
        dispatch({ type: "UNDO" });
        return;
      }

      if (cmd && (e.key === "Z" || (e.key === "z" && e.shiftKey))) {
        e.preventDefault();
        dispatch({ type: "REDO" });
        return;
      }

      if (cmd && e.key === "a") {
        e.preventDefault();
        const elements = activePage?.elements ?? [];
        for (const el of elements) {
          dispatch({
            type: "SELECT_ELEMENT",
            elementId: el.id,
            addToSelection: true,
          });
        }
        return;
      }

      if ((e.key === "Delete" || e.key === "Backspace") && hasSelection) {
        e.preventDefault();
        dispatch({ type: "DELETE_ELEMENT", elementIds: selectedElementIds });
        return;
      }

      if (cmd && e.key === "c" && hasSelection) {
        e.preventDefault();
        const selected = (activePage?.elements ?? []).filter((el) =>
          selectedElementIds.includes(el.id),
        );
        clipboardRef.current = structuredClone(selected);
        return;
      }

      // Cmd+Shift+V — paste clipboard elements to ALL pages
      if (cmd && e.shiftKey && e.key === "V") {
        e.preventDefault();
        if (clipboardRef.current.length === 0) return;
        const pages = stateRef.current.current.pages;
        for (const page of pages) {
          for (const el of clipboardRef.current) {
            dispatch({
              type: "ADD_ELEMENT_TO_PAGE",
              pageId: page.id,
              element: {
                ...structuredClone(el),
                id: nanoid(),
                x: el.x + 20,
                y: el.y + 20,
              },
            });
          }
        }
        return;
      }

      if (cmd && e.key === "v") {
        e.preventDefault();
        for (const el of clipboardRef.current) {
          dispatch({
            type: "ADD_ELEMENT",
            element: {
              ...structuredClone(el),
              id: nanoid(),
              x: el.x + 20,
              y: el.y + 20,
            },
          });
        }
        return;
      }

      if (cmd && e.key === "d" && hasSelection) {
        e.preventDefault();
        const selected = (activePage?.elements ?? []).filter((el) =>
          selectedElementIds.includes(el.id),
        );
        for (const el of selected) {
          dispatch({
            type: "ADD_ELEMENT",
            element: {
              ...structuredClone(el),
              id: nanoid(),
              x: el.x + 20,
              y: el.y + 20,
            },
          });
        }
        return;
      }

      if (cmd && e.key === "e") {
        e.preventDefault();
        onExport();
        return;
      }

      // Cmd+G — group selected elements
      if (cmd && !e.shiftKey && e.key === "g" && hasSelection) {
        e.preventDefault();
        const groupId = nanoid();
        for (const id of selectedElementIds) {
          dispatch({
            type: "UPDATE_ELEMENT",
            elementId: id,
            updates: { groupId },
          });
        }
        return;
      }

      // Cmd+Shift+G — ungroup selected elements
      if (cmd && e.shiftKey && e.key === "G" && hasSelection) {
        e.preventDefault();
        for (const id of selectedElementIds) {
          dispatch({
            type: "UPDATE_ELEMENT",
            elementId: id,
            updates: { groupId: null },
          });
        }
        return;
      }

      if (e.key === "ArrowUp" && hasSelection) {
        e.preventDefault();
        for (const id of selectedElementIds) {
          const el = activePage?.elements.find((e) => e.id === id);
          if (el)
            dispatch({
              type: "MOVE_ELEMENT",
              elementId: id,
              x: el.x,
              y: el.y - nudge,
            });
        }
        return;
      }

      if (e.key === "ArrowDown" && hasSelection) {
        e.preventDefault();
        for (const id of selectedElementIds) {
          const el = activePage?.elements.find((e) => e.id === id);
          if (el)
            dispatch({
              type: "MOVE_ELEMENT",
              elementId: id,
              x: el.x,
              y: el.y + nudge,
            });
        }
        return;
      }

      if (e.key === "ArrowLeft" && hasSelection) {
        e.preventDefault();
        for (const id of selectedElementIds) {
          const el = activePage?.elements.find((e) => e.id === id);
          if (el)
            dispatch({
              type: "MOVE_ELEMENT",
              elementId: id,
              x: el.x - nudge,
              y: el.y,
            });
        }
        return;
      }

      if (e.key === "ArrowRight" && hasSelection) {
        e.preventDefault();
        for (const id of selectedElementIds) {
          const el = activePage?.elements.find((e) => e.id === id);
          if (el)
            dispatch({
              type: "MOVE_ELEMENT",
              elementId: id,
              x: el.x + nudge,
              y: el.y,
            });
        }
        return;
      }

      if (e.key === "]" && !e.shiftKey && hasSelection) {
        e.preventDefault();
        for (const id of selectedElementIds) {
          dispatch({
            type: "REORDER_ELEMENTS",
            elementId: id,
            direction: "forward",
          });
        }
        return;
      }

      if (e.key === "[" && !e.shiftKey && hasSelection) {
        e.preventDefault();
        for (const id of selectedElementIds) {
          dispatch({
            type: "REORDER_ELEMENTS",
            elementId: id,
            direction: "backward",
          });
        }
        return;
      }

      if (e.key === "]" && e.shiftKey && hasSelection) {
        e.preventDefault();
        for (const id of selectedElementIds) {
          dispatch({
            type: "REORDER_ELEMENTS",
            elementId: id,
            direction: "front",
          });
        }
        return;
      }

      if (e.key === "[" && e.shiftKey && hasSelection) {
        e.preventDefault();
        for (const id of selectedElementIds) {
          dispatch({
            type: "REORDER_ELEMENTS",
            elementId: id,
            direction: "back",
          });
        }
        return;
      }

      if (!cmd && !e.shiftKey && !e.altKey) {
        switch (e.key) {
          case "v":
            setActiveTool("select");
            break;
          case "t":
            setActiveTool("text");
            break;
          case "l":
            setActiveTool("writing-lines");
            break;
          case "r":
            setActiveTool("shape");
            break;
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    dispatch,
    selectedElementIds,
    activePage,
    stateRef,
    editingTextId,
    setActiveTool,
    executeSave,
    clipboardRef,
    onExport,
  ]);
}
