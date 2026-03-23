"use client";

import type Konva from "konva";
import { useEffect, useRef, useState } from "react";
import {
  Circle,
  Group,
  Layer,
  Line,
  Rect,
  Stage,
  Transformer,
} from "react-konva";
import type { GuideLine } from "@/lib/alignment-guides";
import { computeGuides } from "@/lib/alignment-guides";
import type { CanvasElement, PageBackground } from "@/lib/canvas-types";
import { ElementRenderer } from "./element-renderer";
import { GuideLinesLayer } from "./guide-lines-layer";

function parseBackground(raw: string | null): PageBackground {
  if (!raw) return { type: "solid", color: "#ffffff" };
  try {
    const parsed = JSON.parse(raw) as PageBackground;
    if (
      parsed.type === "solid" ||
      parsed.type === "gradient" ||
      parsed.type === "pattern"
    ) {
      return parsed;
    }
  } catch {
    // raw is a plain hex color string
  }
  return { type: "solid", color: raw };
}

function gradientPoints(
  angle: number,
  w: number,
  h: number,
): { x1: number; y1: number; x2: number; y2: number } {
  const rad = ((angle - 90) * Math.PI) / 180;
  const cx = w / 2;
  const cy = h / 2;
  const len = Math.sqrt(w * w + h * h) / 2;
  return {
    x1: cx - Math.cos(rad) * len,
    y1: cy - Math.sin(rad) * len,
    x2: cx + Math.cos(rad) * len,
    y2: cy + Math.sin(rad) * len,
  };
}

function PatternOverlay({
  bg,
  width,
  height,
}: {
  bg: PageBackground;
  width: number;
  height: number;
}) {
  const color = bg.patternColor ?? "#cccccc";
  const nodes: React.ReactNode[] = [];

  if (bg.patternType === "dots") {
    const spacing = 20;
    let key = 0;
    for (let x = spacing; x < width; x += spacing) {
      for (let y = spacing; y < height; y += spacing) {
        nodes.push(
          <Circle key={key++} x={x} y={y} radius={1.5} fill={color} />,
        );
      }
    }
  } else if (bg.patternType === "grid") {
    const spacing = 20;
    let key = 0;
    for (let x = spacing; x < width; x += spacing) {
      nodes.push(
        <Line
          key={`v${key++}`}
          points={[x, 0, x, height]}
          stroke={color}
          strokeWidth={0.5}
        />,
      );
    }
    for (let y = spacing; y < height; y += spacing) {
      nodes.push(
        <Line
          key={`h${key++}`}
          points={[0, y, width, y]}
          stroke={color}
          strokeWidth={0.5}
        />,
      );
    }
  } else if (bg.patternType === "lines") {
    const spacing = 20;
    let key = 0;
    for (let y = spacing; y < height; y += spacing) {
      nodes.push(
        <Line
          key={key++}
          points={[0, y, width, y]}
          stroke={color}
          strokeWidth={0.5}
        />,
      );
    }
  }

  return <Group>{nodes}</Group>;
}

interface KonvaStageProps {
  width: number;
  height: number;
  scale: number;
  elements: CanvasElement[];
  selectedElementIds: string[];
  pageBackground: string | null;
  snapEnabled: boolean;
  onDeselectAll: () => void;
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
  onDoubleClickElement: (id: string) => void;
}

export default function KonvaStage({
  width,
  height,
  scale,
  elements,
  selectedElementIds,
  pageBackground,
  snapEnabled,
  onDeselectAll,
  onElementSelect,
  onElementMove,
  onElementResize,
  onElementRotate,
  onDoubleClickElement,
}: KonvaStageProps) {
  const nodeMapRef = useRef<Map<string, Konva.Group>>(new Map());
  const transformerRef = useRef<Konva.Transformer>(null);
  const [activeGuides, setActiveGuides] = useState<GuideLine[]>([]);

  // Attach selected nodes to transformer whenever selection changes
  useEffect(() => {
    const tr = transformerRef.current;
    if (!tr) return;
    const nodes = selectedElementIds
      .map((id) => nodeMapRef.current.get(id))
      .filter((n): n is Konva.Group => n != null);
    tr.nodes(nodes);
    tr.getLayer()?.batchDraw();
  }, [selectedElementIds]);

  const handleStageClick = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (e.target === e.target.getStage()) {
      onDeselectAll();
    }
  };

  const handleTransformEnd = (e: Konva.KonvaEventObject<Event>) => {
    const node = e.target as Konva.Group;
    const id = [...nodeMapRef.current.entries()].find(
      ([, n]) => n === node,
    )?.[0];
    if (!id) return;

    const el = elements.find((x) => x.id === id);
    if (!el) return;

    const newWidth = el.width * node.scaleX();
    const newHeight = el.height * node.scaleY();
    const newX = node.x();
    const newY = node.y();
    const newRotation = node.rotation();

    // Reset scale so we store actual dimensions
    node.scaleX(1);
    node.scaleY(1);

    onElementResize(id, newWidth, newHeight, newX, newY);
    onElementRotate(id, newRotation);
  };

  const handleDragMove = (id: string, node: Konva.Group, el: CanvasElement) => {
    if (!snapEnabled) return;

    const margin = width * 0.05;
    const dragging = {
      id,
      x: node.x(),
      y: node.y(),
      width: el.width,
      height: el.height,
    };
    const others = elements
      .filter(
        (e) => e.id !== id && e.type !== "background" && e.type !== "border",
      )
      .map((e) => ({
        id: e.id,
        x: e.x,
        y: e.y,
        width: e.width,
        height: e.height,
      }));

    const { guides, snappedX, snappedY } = computeGuides(
      dragging,
      others,
      width,
      height,
      margin,
    );

    if (snappedX !== null) node.x(snappedX);
    if (snappedY !== null) node.y(snappedY);

    setActiveGuides(guides);
  };

  const handleDragEnd = (id: string, node: Konva.Group) => {
    setActiveGuides([]);
    onElementMove(id, node.x(), node.y());
  };

  const sorted = [...elements].sort((a, b) => a.zIndex - b.zIndex);

  const bg = parseBackground(pageBackground);
  const isGradient = bg.type === "gradient";
  const gradColors = bg.gradientColors ?? ["#ffffff", "#cccccc"];
  const gpts = gradientPoints(bg.gradientAngle ?? 180, width, height);

  return (
    <Stage
      width={width * scale}
      height={height * scale}
      scaleX={scale}
      scaleY={scale}
      onClick={handleStageClick}
    >
      <Layer>
        {/* Page background */}
        <Rect
          x={0}
          y={0}
          width={width}
          height={height}
          fill={isGradient ? undefined : bg.color}
          fillLinearGradientStartPoint={
            isGradient ? { x: gpts.x1, y: gpts.y1 } : undefined
          }
          fillLinearGradientEndPoint={
            isGradient ? { x: gpts.x2, y: gpts.y2 } : undefined
          }
          fillLinearGradientColorStops={
            isGradient ? [0, gradColors[0], 1, gradColors[1]] : undefined
          }
          shadowColor="rgba(0,0,0,0.15)"
          shadowBlur={12}
          shadowOffsetY={2}
        />

        {bg.type === "pattern" && (
          <PatternOverlay bg={bg} width={width} height={height} />
        )}

        {sorted.map((el) => (
          <ElementRenderer
            key={el.id}
            element={el}
            isSelected={selectedElementIds.includes(el.id)}
            onSelect={onElementSelect}
            onDragMove={(id, node) => handleDragMove(id, node, el)}
            onDragEnd={(id, node) => handleDragEnd(id, node)}
            onTransformEnd={(_id, w, h, x, y, rotation) => {
              onElementResize(_id, w, h, x, y);
              onElementRotate(_id, rotation);
            }}
            onDoubleClick={onDoubleClickElement}
            groupRef={(node) => {
              if (node) {
                nodeMapRef.current.set(el.id, node);
              } else {
                nodeMapRef.current.delete(el.id);
              }
            }}
          />
        ))}

        <Transformer
          ref={transformerRef}
          rotateEnabled
          enabledAnchors={[
            "top-left",
            "top-center",
            "top-right",
            "middle-left",
            "middle-right",
            "bottom-left",
            "bottom-center",
            "bottom-right",
          ]}
          boundBoxFunc={(oldBox, newBox) => {
            if (newBox.width < 20 || newBox.height < 20) return oldBox;
            return newBox;
          }}
          onTransformEnd={handleTransformEnd}
        />
      </Layer>

      <GuideLinesLayer
        guides={activeGuides}
        pageWidth={width}
        pageHeight={height}
      />
    </Stage>
  );
}
