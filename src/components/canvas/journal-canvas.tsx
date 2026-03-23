"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import type { CanvasElement } from "@/lib/canvas-types";

const KonvaStage = dynamic(() => import("./konva-stage"), { ssr: false });

interface TrimSize {
  widthPx: number;
  heightPx: number;
}

interface StagePosition {
  x: number;
  y: number;
}

interface JournalCanvasProps {
  trimSize: TrimSize;
  elements: CanvasElement[];
  selectedElementIds: string[];
  pageBackground: string | null;
  onElementSelect: (id: string, addToSelection: boolean) => void;
  onElementMove: (id: string, x: number, y: number) => void;
  onElementResize: (
    id: string,
    width: number,
    height: number,
    x: number,
    y: number,
  ) => void;
  onElementRotate: (id: string, rotation: number) => void;
  onDeselectAll: () => void;
  onDoubleClickElement: (id: string) => void;
  onStagePositionChange?: (pos: StagePosition, scale: number) => void;
  activeTool: string;
  zoom: number;
  onZoomChange: (zoom: number) => void;
  snapEnabled: boolean;
}

export type { StagePosition };

export function JournalCanvas({
  trimSize,
  elements,
  selectedElementIds,
  pageBackground,
  onElementSelect,
  onElementMove,
  onElementResize,
  onElementRotate,
  onDeselectAll,
  onDoubleClickElement,
  onStagePositionChange,
  activeTool: _activeTool,
  zoom,
  onZoomChange,
  snapEnabled,
}: JournalCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [fitScale, setFitScale] = useState(1);

  const computeFitScale = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const { clientWidth, clientHeight } = el;
    const scaleX = clientWidth / trimSize.widthPx;
    const scaleY = clientHeight / trimSize.heightPx;
    setFitScale(Math.min(scaleX, scaleY));
  }, [trimSize.widthPx, trimSize.heightPx]);

  useEffect(() => {
    computeFitScale();
    const observer = new ResizeObserver(computeFitScale);
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    return () => observer.disconnect();
  }, [computeFitScale]);

  const totalScale = fitScale * zoom;
  const scaledW = trimSize.widthPx * totalScale;
  const scaledH = trimSize.heightPx * totalScale;

  // Report stage frame position relative to the outer container whenever scale changes
  useEffect(() => {
    if (!onStagePositionChange) return;
    const frame = frameRef.current;
    const outer = containerRef.current;
    if (!frame || !outer) return;
    const frameRect = frame.getBoundingClientRect();
    const outerRect = outer.getBoundingClientRect();
    onStagePositionChange(
      { x: frameRect.left - outerRect.left, y: frameRect.top - outerRect.top },
      totalScale,
    );
  }, [totalScale, onStagePositionChange]);

  const handleZoomIn = () =>
    onZoomChange(Math.min(1.5, Math.round((zoom + 0.1) * 10) / 10));
  const handleZoomOut = () =>
    onZoomChange(Math.max(0.5, Math.round((zoom - 0.1) * 10) / 10));

  return (
    <div className="relative flex flex-col w-full h-full overflow-hidden bg-neutral-200">
      {/* Workspace */}
      <div
        ref={containerRef}
        className="flex flex-1 items-center justify-center overflow-hidden"
      >
        {/* Page frame — scaled via transform to avoid layout reflow */}
        <div
          ref={frameRef}
          style={{
            width: scaledW,
            height: scaledH,
            transformOrigin: "center center",
          }}
          className="relative shadow-xl"
        >
          <KonvaStage
            width={trimSize.widthPx}
            height={trimSize.heightPx}
            scale={totalScale}
            elements={elements}
            selectedElementIds={selectedElementIds}
            pageBackground={pageBackground}
            snapEnabled={snapEnabled}
            onDeselectAll={onDeselectAll}
            onElementSelect={onElementSelect}
            onElementMove={onElementMove}
            onElementResize={onElementResize}
            onElementRotate={onElementRotate}
            onDoubleClickElement={onDoubleClickElement}
          />
        </div>
      </div>

      {/* Zoom controls */}
      <div className="absolute bottom-4 right-4 flex items-center gap-2 bg-white rounded-lg shadow px-3 py-1.5">
        <button
          type="button"
          onClick={handleZoomOut}
          disabled={zoom <= 0.5}
          className="text-sm font-medium text-neutral-600 hover:text-neutral-900 disabled:opacity-40 disabled:cursor-not-allowed px-1"
          aria-label="Zoom out"
        >
          −
        </button>
        <span className="text-xs font-medium text-neutral-700 w-10 text-center select-none">
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          onClick={handleZoomIn}
          disabled={zoom >= 1.5}
          className="text-sm font-medium text-neutral-600 hover:text-neutral-900 disabled:opacity-40 disabled:cursor-not-allowed px-1"
          aria-label="Zoom in"
        >
          +
        </button>
      </div>
    </div>
  );
}
