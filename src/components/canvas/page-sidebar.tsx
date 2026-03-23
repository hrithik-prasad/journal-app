"use client";

import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { PageCanvasState } from "@/lib/canvas-types";
import type { TrimSize } from "@/lib/types";

interface PageSidebarProps {
  pages: PageCanvasState[];
  activePageIndex: number;
  trimSize: TrimSize;
  onSelectPage: (index: number) => void;
  onAddPage: (afterIndex: number) => void;
  onDeletePage: (pageId: string) => void;
  onDuplicatePage: (pageId: string) => void;
  onReorderPages: (fromIndex: number, toIndex: number) => void;
}

interface ContextMenuState {
  pageId: string;
  x: number;
  y: number;
}

interface ThumbnailProps {
  page: PageCanvasState;
  index: number;
  isActive: boolean;
  thumbHeight: number;
  onSelect: () => void;
  onContextMenu: (e: React.MouseEvent, pageId: string) => void;
}

function SortableThumbnail({
  page,
  index,
  isActive,
  thumbHeight,
  onSelect,
  onContextMenu,
}: ThumbnailProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: page.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <li ref={setNodeRef} style={style} {...attributes}>
      <button
        type="button"
        onClick={onSelect}
        onContextMenu={(e) => onContextMenu(e, page.id)}
        className={`w-full rounded overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
          isActive ? "ring-2 ring-primary" : "ring-1 ring-border"
        }`}
        {...listeners}
      >
        <div
          className="w-full bg-white shadow-sm relative flex items-center justify-center"
          style={{ height: thumbHeight }}
        >
          {page.background && (
            <div
              className="absolute inset-0"
              style={{ background: page.background }}
            />
          )}
          <span className="relative text-xs font-medium text-muted-foreground select-none">
            {index + 1}
          </span>
        </div>
      </button>
    </li>
  );
}

export function PageSidebar({
  pages,
  activePageIndex,
  trimSize,
  onSelectPage,
  onAddPage,
  onDeletePage,
  onDuplicatePage,
  onReorderPages,
}: PageSidebarProps) {
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const thumbWidth = 100;
  const thumbHeight = Math.round(
    (thumbWidth * trimSize.heightPx) / trimSize.widthPx,
  );

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  useEffect(() => {
    if (!contextMenu) return;
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setContextMenu(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [contextMenu]);

  function handleContextMenu(e: React.MouseEvent, pageId: string) {
    e.preventDefault();
    setContextMenu({ pageId, x: e.clientX, y: e.clientY });
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const fromIndex = pages.findIndex((p) => p.id === active.id);
    const toIndex = pages.findIndex((p) => p.id === over.id);
    if (fromIndex !== -1 && toIndex !== -1) {
      onReorderPages(fromIndex, toIndex);
    }
  }

  function handleDelete(pageId: string) {
    setContextMenu(null);
    if (window.confirm("Delete this page?")) {
      onDeletePage(pageId);
    }
  }

  function handleDuplicate(pageId: string) {
    setContextMenu(null);
    onDuplicatePage(pageId);
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-2 px-3 pt-3 pb-2 shrink-0">
        <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Pages
        </span>
        <span className="text-xs bg-muted text-muted-foreground rounded-full px-1.5 py-0.5 leading-none">
          {pages.length}
        </span>
      </div>

      {/* Thumbnail list */}
      <div className="flex-1 overflow-y-auto px-3">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={pages.map((p) => p.id)}
            strategy={verticalListSortingStrategy}
          >
            <ul className="space-y-2">
              {pages.map((page, i) => (
                <SortableThumbnail
                  key={page.id}
                  page={page}
                  index={i}
                  isActive={i === activePageIndex}
                  thumbHeight={thumbHeight}
                  onSelect={() => onSelectPage(i)}
                  onContextMenu={handleContextMenu}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      </div>

      {/* Add page button */}
      <div className="px-3 py-3 shrink-0 border-t">
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={() => onAddPage(activePageIndex)}
        >
          <Plus className="size-3.5 mr-1" />
          Add Page
        </Button>
      </div>

      {/* Context menu */}
      {contextMenu && (
        <div
          ref={menuRef}
          className="fixed z-50 bg-popover border rounded-md shadow-md py-1 min-w-32"
          style={{ top: contextMenu.y, left: contextMenu.x }}
        >
          <button
            type="button"
            className="w-full text-left text-sm px-3 py-1.5 hover:bg-accent transition-colors"
            onClick={() => handleDuplicate(contextMenu.pageId)}
          >
            Duplicate
          </button>
          <button
            type="button"
            className="w-full text-left text-sm px-3 py-1.5 hover:bg-accent text-destructive transition-colors"
            onClick={() => handleDelete(contextMenu.pageId)}
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );
}
