"use client";

import { nanoid } from "nanoid";
import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { saveAllCanvasData } from "@/actions/canvas-actions";
import { ExportDialog } from "@/components/canvas/export-dialog";
import { IconBrowser } from "@/components/canvas/icon-browser";
import type { StagePosition } from "@/components/canvas/journal-canvas";
import { JournalCanvas } from "@/components/canvas/journal-canvas";
import { PageSidebar } from "@/components/canvas/page-sidebar";
import { PropertiesPanel } from "@/components/canvas/properties-panel";
import { TextEditorOverlay } from "@/components/canvas/text-editor-overlay";
import { Toolbar } from "@/components/canvas/toolbar";
import type { journalPages, journals } from "@/db/schema";
import { useCanvasShortcuts } from "@/hooks/use-canvas-shortcuts";
import {
  canvasReducer,
  getActivePage,
  initialCanvasState,
} from "@/lib/canvas-reducer";
import {
  type CanvasElement,
  createDefaultElement,
  type IconElement,
  type ImageElement,
  type PageCanvasState,
  type TextElement,
} from "@/lib/canvas-types";
import { saveImage } from "@/lib/image-store";
import type { CollectionId, TrimSize } from "@/lib/types";

interface Props {
  journal: typeof journals.$inferSelect;
  pages: (typeof journalPages.$inferSelect)[];
  trimSize: TrimSize;
  collectionId: CollectionId;
}

type SaveStatus = "saved" | "saving" | "unsaved";

function serializePages(pages: PageCanvasState[]): string {
  return JSON.stringify(
    pages.map((p) => ({
      id: p.id,
      elements: p.elements,
      background: p.background,
    })),
  );
}

export function CanvasEditorShell({ journal, pages, trimSize }: Props) {
  const [state, dispatch] = useReducer(canvasReducer, initialCanvasState);
  const [zoom, setZoom] = useState(0.75);
  const [isMounted, setIsMounted] = useState(false);
  const [activeTool, setActiveTool] = useState("select");
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [stagePosition, setStagePosition] = useState<StagePosition>({
    x: 0,
    y: 0,
  });
  const [stageScale, setStageScale] = useState(1);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("saved");
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [showIconBrowser, setShowIconBrowser] = useState(false);
  const [snapEnabled, setSnapEnabled] = useState(true);
  const mainRef = useRef<HTMLElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedRef = useRef<string>("");
  const stateRef = useRef(state);
  const clipboardRef = useRef<CanvasElement[]>([]);
  stateRef.current = state;

  useEffect(() => {
    setIsMounted(true);
    const canvasPages: PageCanvasState[] = pages.map((p) => {
      let elements: CanvasElement[] = [];
      let background: string | null = null;
      if (p.canvasData) {
        try {
          const parsed = JSON.parse(p.canvasData) as {
            elements?: CanvasElement[];
            background?: string | null;
          };
          elements = parsed.elements ?? [];
          background = parsed.background ?? null;
        } catch {
          // malformed data — start empty
        }
      }
      return { id: p.id, elements, background };
    });
    dispatch({ type: "LOAD_PAGES", pages: canvasPages });
    lastSavedRef.current = serializePages(canvasPages);
  }, [pages]);

  const executeSave = useCallback(async () => {
    const current = stateRef.current.current.pages;
    const snapshot = serializePages(current);
    if (snapshot === lastSavedRef.current) {
      setSaveStatus("saved");
      return;
    }
    setSaveStatus("saving");
    const updates = current.map((p) => ({
      pageId: p.id,
      canvasData: JSON.stringify({
        elements: p.elements,
        background: p.background,
      }),
    }));
    const result = await saveAllCanvasData(updates);
    if (result.ok) {
      lastSavedRef.current = snapshot;
      setSaveStatus("saved");
    } else {
      setSaveStatus("unsaved");
    }
  }, []);

  const saveNow = useCallback(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    executeSave();
  }, [executeSave]);

  // Debounced auto-save on state changes
  useEffect(() => {
    if (!isMounted) return;
    const snapshot = serializePages(state.current.pages);
    if (snapshot === lastSavedRef.current) return;
    setSaveStatus("unsaved");
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      executeSave();
    }, 2000);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [state.current.pages, isMounted, executeSave]);

  const activePage = getActivePage(state);

  useCanvasShortcuts({
    dispatch,
    selectedElementIds: state.current.selectedElementIds,
    activePage,
    stateRef,
    editingTextId,
    setActiveTool,
    executeSave: saveNow,
    clipboardRef,
    onExport: () => setShowExportDialog(true),
  });

  const pageId = state.current.pages[state.current.activePageIndex]?.id;
  const canUndo = (state.history[pageId ?? ""] ?? []).length > 0;
  const canRedo = (state.redoStack[pageId ?? ""] ?? []).length > 0;

  const handleAddElement = (type: CanvasElement["type"]) => {
    const el = createDefaultElement(type);
    const centeredX = trimSize.widthPx / 2 - el.width / 2;
    const centeredY = trimSize.heightPx / 2 - el.height / 2;
    dispatch({
      type: "ADD_ELEMENT",
      element: { ...el, x: centeredX, y: centeredY },
    });
  };

  const handlePlaceIcon = (iconName: string, svgPath: string) => {
    const el = createDefaultElement("icon") as IconElement;
    const centeredX = trimSize.widthPx / 2 - el.width / 2;
    const centeredY = trimSize.heightPx / 2 - el.height / 2;
    dispatch({
      type: "ADD_ELEMENT",
      element: {
        ...el,
        x: centeredX,
        y: centeredY,
        iconName,
        iconId: svgPath,
      },
    });
    setActiveTool("select");
  };

  const handleImageUpload = async (file: File) => {
    const MAX_BYTES = 10 * 1024 * 1024;
    if (file.size > MAX_BYTES) {
      alert("Image must be under 10 MB.");
      return;
    }
    const { nanoid: makeId } = await import("nanoid");
    const imageId = makeId();
    await saveImage(imageId, file);

    const blobUrl = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      URL.revokeObjectURL(blobUrl);
      const maxWidth = trimSize.widthPx * 0.5;
      const scale = Math.min(1, maxWidth / img.naturalWidth);
      const w = Math.round(img.naturalWidth * scale);
      const h = Math.round(img.naturalHeight * scale);
      const el = createDefaultElement("image") as ImageElement;
      const centeredX = trimSize.widthPx / 2 - w / 2;
      const centeredY = trimSize.heightPx / 2 - h / 2;
      dispatch({
        type: "ADD_ELEMENT",
        element: {
          ...el,
          src: imageId,
          width: w,
          height: h,
          cropWidth: w,
          cropHeight: h,
          x: centeredX,
          y: centeredY,
        },
      });
      setActiveTool("select");
    };
    img.onerror = () => {
      URL.revokeObjectURL(blobUrl);
      alert("Failed to read image.");
    };
    img.src = blobUrl;
  };

  const handleStagePositionChange = (pos: StagePosition, scale: number) => {
    setStagePosition(pos);
    setStageScale(scale);
  };

  const editingElement =
    editingTextId != null
      ? (activePage?.elements.find((e) => e.id === editingTextId) ?? null)
      : null;
  const textElement =
    editingElement?.type === "text" ? (editingElement as TextElement) : null;

  if (!isMounted) return null;

  return (
    <div className="flex flex-col h-screen min-w-0" style={{ minWidth: 1024 }}>
      {/* Narrow viewport fallback */}
      <div className="hidden max-[1024px]:flex flex-1 items-center justify-center">
        <p className="text-sm text-muted-foreground">
          Please use a desktop browser
        </p>
      </div>

      <div className="flex flex-col h-full max-[1024px]:hidden">
        {/* Title bar */}
        <div className="h-10 border-b flex items-center px-4 gap-3 shrink-0">
          <span className="text-sm font-semibold truncate">{journal.name}</span>
          <span className="text-xs text-muted-foreground">Canvas Editor</span>
        </div>

        {/* Toolbar */}
        <Toolbar
          activeTool={activeTool}
          onToolChange={setActiveTool}
          onAddElement={handleAddElement}
          onUndo={() => dispatch({ type: "UNDO" })}
          onRedo={() => dispatch({ type: "REDO" })}
          canUndo={canUndo}
          canRedo={canRedo}
          zoom={zoom}
          onZoomChange={setZoom}
          saveStatus={saveStatus}
          onExport={() => setShowExportDialog(true)}
          onOpenIconBrowser={() => setShowIconBrowser(true)}
          onImageUpload={handleImageUpload}
          snapEnabled={snapEnabled}
          onToggleSnap={() => setSnapEnabled((s) => !s)}
        />

        {/* Main area */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left sidebar — pages */}
          <aside className="w-48 border-r bg-muted/50 shrink-0 flex flex-col overflow-hidden">
            <PageSidebar
              pages={state.current.pages}
              activePageIndex={state.current.activePageIndex}
              trimSize={trimSize}
              onSelectPage={(index) =>
                dispatch({ type: "SET_ACTIVE_PAGE", index })
              }
              onAddPage={(afterIndex) =>
                dispatch({
                  type: "ADD_PAGE",
                  page: { id: nanoid(), elements: [], background: null },
                  afterIndex,
                })
              }
              onDeletePage={(pageId) =>
                dispatch({ type: "DELETE_PAGE", pageId })
              }
              onDuplicatePage={(pageId) =>
                dispatch({ type: "DUPLICATE_PAGE", pageId })
              }
              onReorderPages={(fromIndex, toIndex) =>
                dispatch({ type: "REORDER_PAGES", fromIndex, toIndex })
              }
            />
          </aside>

          {/* Canvas */}
          <main
            ref={mainRef}
            className="flex-1 relative overflow-hidden bg-neutral-200"
          >
            <JournalCanvas
              trimSize={trimSize}
              elements={activePage?.elements ?? []}
              selectedElementIds={state.current.selectedElementIds}
              pageBackground={activePage?.background ?? null}
              onElementSelect={(id, addToSelection) => {
                dispatch({
                  type: "SELECT_ELEMENT",
                  elementId: id,
                  addToSelection,
                });
                // Also select all other elements sharing the same groupId
                const clicked = activePage?.elements.find((e) => e.id === id);
                if (clicked?.groupId) {
                  const siblings =
                    activePage?.elements.filter(
                      (e) => e.groupId === clicked.groupId && e.id !== id,
                    ) ?? [];
                  for (const sibling of siblings) {
                    dispatch({
                      type: "SELECT_ELEMENT",
                      elementId: sibling.id,
                      addToSelection: true,
                    });
                  }
                }
              }}
              onElementMove={(id, x, y) =>
                dispatch({ type: "MOVE_ELEMENT", elementId: id, x, y })
              }
              onElementResize={(id, width, height, x, y) =>
                dispatch({
                  type: "RESIZE_ELEMENT",
                  elementId: id,
                  width,
                  height,
                  x,
                  y,
                })
              }
              onElementRotate={(id, rotation) =>
                dispatch({
                  type: "UPDATE_ELEMENT",
                  elementId: id,
                  updates: { rotation },
                })
              }
              onDeselectAll={() => dispatch({ type: "DESELECT_ALL" })}
              onDoubleClickElement={(id) => {
                const el = activePage?.elements.find((e) => e.id === id);
                if (el?.type === "text") {
                  setEditingTextId(id);
                }
              }}
              onStagePositionChange={handleStagePositionChange}
              activeTool={activeTool}
              zoom={zoom}
              onZoomChange={setZoom}
              snapEnabled={snapEnabled}
            />

            {textElement != null && (
              <TextEditorOverlay
                element={textElement}
                scale={stageScale}
                stagePosition={stagePosition}
                onCommit={(text) => {
                  dispatch({
                    type: "UPDATE_ELEMENT",
                    elementId: textElement.id,
                    updates: { text },
                  });
                  setEditingTextId(null);
                  setActiveTool("select");
                }}
                onCancel={() => {
                  setEditingTextId(null);
                  setActiveTool("select");
                }}
              />
            )}
          </main>

          {/* Right sidebar — properties */}
          <aside className="w-72 border-l overflow-y-auto p-3 shrink-0">
            <PropertiesPanel
              selectedElements={
                activePage?.elements.filter((e) =>
                  state.current.selectedElementIds.includes(e.id),
                ) ?? []
              }
              onUpdateElement={(elementId, updates) =>
                dispatch({ type: "UPDATE_ELEMENT", elementId, updates })
              }
              pageBackground={activePage?.background ?? null}
              onSetPageBackground={(background) =>
                dispatch({ type: "SET_PAGE_BACKGROUND", background })
              }
            />
          </aside>
        </div>

        {/* Status bar */}
        <div className="h-8 border-t flex items-center px-4 text-xs text-muted-foreground shrink-0 gap-3">
          <span>{pages.length} pages</span>
          <span>·</span>
          <span>{trimSize.label}</span>
        </div>
      </div>

      <IconBrowser
        isOpen={showIconBrowser}
        onClose={() => setShowIconBrowser(false)}
        onPlaceIcon={handlePlaceIcon}
      />

      <ExportDialog
        open={showExportDialog}
        onOpenChange={setShowExportDialog}
        journalName={journal.name}
        slug={journal.slug}
        pageCount={state.current.pages.length}
        trimSize={trimSize}
      />
    </div>
  );
}
