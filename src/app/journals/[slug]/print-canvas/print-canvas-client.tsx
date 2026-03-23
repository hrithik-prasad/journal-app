"use client";

import dynamic from "next/dynamic";
import {
  Circle,
  Ellipse,
  Group,
  Layer,
  Line,
  Rect,
  Stage,
  Text,
} from "react-konva";
import type {
  CanvasElement,
  ShapeElement,
  TextElement,
  WritingLinesElement,
} from "@/lib/canvas-types";

interface PrintPage {
  id: string;
  elements: CanvasElement[];
}

interface PrintCanvasClientProps {
  pages: PrintPage[];
  widthPx: number;
  heightPx: number;
}

function buildFontStyle(
  fontWeight: TextElement["fontWeight"],
  fontStyle: TextElement["fontStyle"],
): string {
  const parts: string[] = [];
  if (fontWeight === "bold") parts.push("bold");
  if (fontStyle === "italic") parts.push("italic");
  return parts.length > 0 ? parts.join(" ") : "normal";
}

function renderText(el: TextElement) {
  return (
    <Text
      x={0}
      y={0}
      width={el.width}
      height={el.height}
      text={el.text}
      fontFamily={el.fontFamily}
      fontSize={el.fontSize}
      fontStyle={buildFontStyle(el.fontWeight, el.fontStyle)}
      textDecoration={el.textDecoration === "underline" ? "underline" : ""}
      fill={el.fill}
      align={el.align}
      lineHeight={el.lineHeight}
      wrap="word"
    />
  );
}

function renderWritingLines(el: WritingLinesElement) {
  const dash =
    el.lineStyle === "dashed"
      ? [8, 4]
      : el.lineStyle === "dotted"
        ? [2, 4]
        : undefined;
  const lines: React.ReactElement[] = [];
  for (let i = 0; i < el.lineCount; i++) {
    const lineY = i * el.lineSpacing;
    lines.push(
      <Line
        key={i}
        points={[0, lineY, el.width, lineY]}
        stroke={el.lineColor}
        strokeWidth={el.lineThickness}
        dash={dash}
      />,
    );
  }
  return <Group>{lines}</Group>;
}

function renderShape(el: ShapeElement) {
  switch (el.shapeType) {
    case "rect":
      return (
        <Rect
          x={0}
          y={0}
          width={el.width}
          height={el.height}
          fill={el.fill}
          stroke={el.stroke}
          strokeWidth={el.strokeWidth}
          cornerRadius={el.cornerRadius}
        />
      );
    case "circle": {
      const radius = Math.min(el.width, el.height) / 2;
      return (
        <Circle
          x={el.width / 2}
          y={el.height / 2}
          radius={radius}
          fill={el.fill}
          stroke={el.stroke}
          strokeWidth={el.strokeWidth}
        />
      );
    }
    case "ellipse":
      return (
        <Ellipse
          x={el.width / 2}
          y={el.height / 2}
          radiusX={el.width / 2}
          radiusY={el.height / 2}
          fill={el.fill}
          stroke={el.stroke}
          strokeWidth={el.strokeWidth}
        />
      );
    case "line":
      return (
        <Line
          points={[0, 0, el.width, el.height]}
          stroke={el.stroke}
          strokeWidth={el.strokeWidth}
        />
      );
    case "divider":
      return (
        <Line
          points={[0, el.height / 2, el.width, el.height / 2]}
          stroke={el.stroke}
          strokeWidth={el.strokeWidth}
        />
      );
  }
}

function PrintElementRenderer({ element }: { element: CanvasElement }) {
  if (element.type === "background" || element.type === "border") {
    return null;
  }

  let inner: React.ReactNode = null;
  switch (element.type) {
    case "text":
      inner = renderText(element);
      break;
    case "writing-lines":
      inner = renderWritingLines(element);
      break;
    case "shape":
      inner = renderShape(element);
      break;
    case "image":
      inner = (
        <Rect
          x={0}
          y={0}
          width={element.width}
          height={element.height}
          fill="#f0f0f0"
        />
      );
      break;
    case "icon":
      inner = (
        <Rect
          x={0}
          y={0}
          width={element.width}
          height={element.height}
          fill="#f0f0f0"
        />
      );
      break;
  }

  if (inner == null) return null;

  return (
    <Group
      x={element.x}
      y={element.y}
      rotation={element.rotation}
      opacity={element.opacity}
    >
      {inner}
    </Group>
  );
}

function PrintStage({
  page,
  widthPx,
  heightPx,
}: {
  page: PrintPage;
  widthPx: number;
  heightPx: number;
}) {
  const sorted = [...page.elements].sort((a, b) => a.zIndex - b.zIndex);

  return (
    <Stage width={widthPx} height={heightPx}>
      <Layer>
        <Rect x={0} y={0} width={widthPx} height={heightPx} fill="#ffffff" />
        {sorted.map((el) => (
          <PrintElementRenderer key={el.id} element={el} />
        ))}
      </Layer>
    </Stage>
  );
}

const DynamicPrintStage = dynamic(() => Promise.resolve(PrintStage), {
  ssr: false,
});

export function PrintCanvasClient({
  pages,
  widthPx,
  heightPx,
}: PrintCanvasClientProps) {
  return (
    <div data-print-canvas="true">
      {pages.map((page, index) => (
        <div
          key={page.id}
          style={{
            width: widthPx,
            height: heightPx,
            overflow: "hidden",
            breakAfter: index < pages.length - 1 ? "page" : "auto",
          }}
        >
          <DynamicPrintStage
            page={page}
            widthPx={widthPx}
            heightPx={heightPx}
          />
        </div>
      ))}
    </div>
  );
}
