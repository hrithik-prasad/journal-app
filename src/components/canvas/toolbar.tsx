"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { CanvasElement } from "@/lib/canvas-types";

interface ToolbarProps {
  activeTool: string;
  onToolChange: (tool: string) => void;
  onAddElement: (type: CanvasElement["type"]) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  zoom: number;
  onZoomChange: (zoom: number) => void;
  saveStatus: "saved" | "saving" | "unsaved";
  onExport: () => void;
  onOpenIconBrowser: () => void;
  onImageUpload: (file: File) => void;
  snapEnabled: boolean;
  onToggleSnap: () => void;
}

const SAVE_LABEL: Record<ToolbarProps["saveStatus"], string> = {
  saved: "Saved",
  saving: "Saving…",
  unsaved: "Unsaved",
};

const SAVE_CLASSES: Record<ToolbarProps["saveStatus"], string> = {
  saved: "text-green-600",
  saving: "text-yellow-600",
  unsaved: "text-red-500",
};

export function Toolbar({
  activeTool,
  onToolChange,
  onAddElement,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  zoom,
  onZoomChange,
  saveStatus,
  onExport,
  onOpenIconBrowser,
  onImageUpload,
  snapEnabled,
  onToggleSnap,
}: ToolbarProps) {
  const [shapesOpen, setShapesOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleZoomOut = () =>
    onZoomChange(Math.max(0.5, Math.round((zoom - 0.1) * 10) / 10));
  const handleZoomIn = () =>
    onZoomChange(Math.min(1.5, Math.round((zoom + 0.1) * 10) / 10));

  return (
    <div className="h-12 border-b flex items-center px-3 gap-1 shrink-0 bg-background">
      {/* Undo / Redo */}
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={onUndo}
        disabled={!canUndo}
        aria-label="Undo"
        title="Undo"
      >
        ←
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={onRedo}
        disabled={!canRedo}
        aria-label="Redo"
        title="Redo"
      >
        →
      </Button>

      <div className="w-px h-6 bg-border mx-1" />

      {/* Select tool */}
      <Button
        variant={activeTool === "select" ? "default" : "ghost"}
        size="sm"
        onClick={() => onToolChange("select")}
        aria-label="Select"
        title="Select"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 16 16"
          fill="currentColor"
          className="size-4"
          aria-hidden="true"
        >
          <title>Select</title>
          <path d="M3 1l10 6-5.5 1.5L6 14 3 1z" />
        </svg>
      </Button>

      {/* Text tool */}
      <Button
        variant={activeTool === "text" ? "default" : "ghost"}
        size="sm"
        onClick={() => {
          onToolChange("text");
          onAddElement("text");
        }}
        aria-label="Add text"
        title="Add text"
      >
        T
      </Button>

      {/* Writing lines tool */}
      <Button
        variant={activeTool === "writing-lines" ? "default" : "ghost"}
        size="sm"
        onClick={() => {
          onToolChange("writing-lines");
          onAddElement("writing-lines");
        }}
        aria-label="Add writing lines"
        title="Add writing lines"
      >
        ≡
      </Button>

      {/* Shapes dropdown */}
      <div className="relative">
        <Button
          variant={activeTool === "shape" ? "default" : "ghost"}
          size="sm"
          onClick={() => setShapesOpen((o) => !o)}
          aria-label="Shapes"
          title="Shapes"
        >
          <span>&#9632;</span>
          <span className="text-xs">▾</span>
        </Button>
        {shapesOpen && (
          <div className="absolute top-full left-0 mt-1 z-50 bg-popover border rounded-md shadow-md py-1 min-w-32">
            {(
              [
                { label: "Rectangle", shapeType: "rect" },
                { label: "Circle", shapeType: "circle" },
                { label: "Line", shapeType: "line" },
                { label: "Divider", shapeType: "divider" },
              ] as const
            ).map(({ label }) => (
              <button
                key={label}
                type="button"
                className="w-full text-left px-3 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground transition-colors"
                onClick={() => {
                  onToolChange("shape");
                  onAddElement("shape");
                  setShapesOpen(false);
                }}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Image upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/svg+xml,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            onImageUpload(file);
            e.target.value = "";
          }
        }}
      />
      <Button
        variant={activeTool === "image" ? "default" : "ghost"}
        size="sm"
        onClick={() => fileInputRef.current?.click()}
        aria-label="Add image"
        title="Add image"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 16 16"
          fill="currentColor"
          className="size-4"
          aria-hidden="true"
        >
          <title>Image</title>
          <path d="M1 3a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V3zm2-1a1 1 0 0 0-1 1v7.586l3-3a1 1 0 0 1 1.414 0L8 9l2.293-2.293a1 1 0 0 1 1.414 0L14 9.086V3a1 1 0 0 0-1-1H3zm10 9.914-2.293-2.293a1 1 0 0 0-1.414 0L8 11l-1.793-1.793a1 1 0 0 0-1.414 0L3 11.586V13a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-.086z" />
        </svg>
      </Button>

      {/* Icons browser */}
      <Button
        variant={activeTool === "icon" ? "default" : "ghost"}
        size="sm"
        onClick={onOpenIconBrowser}
        aria-label="Icons"
        title="Icons & Stickers"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="size-4"
          aria-hidden="true"
        >
          <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
        </svg>
        <span className="ml-1 text-xs">Icons</span>
      </Button>

      {/* Snap toggle */}
      <Button
        variant={snapEnabled ? "default" : "ghost"}
        size="sm"
        onClick={onToggleSnap}
        aria-label={snapEnabled ? "Disable snap" : "Enable snap"}
        title={snapEnabled ? "Snap on" : "Snap off"}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4"
          aria-hidden="true"
        >
          <title>Snap</title>
          <path d="M6 15h-.5a2 2 0 0 1 0-4H6" />
          <path d="M18 15h.5a2 2 0 0 0 0-4H18" />
          <path d="M8 11v2" />
          <path d="M12 11v2" />
          <path d="M16 11v2" />
        </svg>
        <span className="ml-1 text-xs">Snap</span>
      </Button>

      <div className="flex-1" />

      {/* Zoom controls */}
      <div className="flex items-center gap-1 bg-muted rounded-md px-2 py-1">
        <button
          type="button"
          onClick={handleZoomOut}
          disabled={zoom <= 0.5}
          className="text-sm font-medium text-muted-foreground hover:text-foreground disabled:opacity-40 disabled:cursor-not-allowed px-1"
          aria-label="Zoom out"
        >
          −
        </button>
        <span className="text-xs font-medium w-10 text-center select-none">
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          onClick={handleZoomIn}
          disabled={zoom >= 1.5}
          className="text-sm font-medium text-muted-foreground hover:text-foreground disabled:opacity-40 disabled:cursor-not-allowed px-1"
          aria-label="Zoom in"
        >
          +
        </button>
      </div>

      <div className="w-px h-6 bg-border mx-1" />

      {/* Export */}
      <Button
        variant="outline"
        size="sm"
        onClick={onExport}
        aria-label="Export PDF"
        title="Export PDF (Cmd+E)"
      >
        Export PDF
      </Button>

      <div className="w-px h-6 bg-border mx-1" />

      {/* Save status */}
      <span className={`text-xs font-medium ${SAVE_CLASSES[saveStatus]}`}>
        {SAVE_LABEL[saveStatus]}
      </span>
    </div>
  );
}
