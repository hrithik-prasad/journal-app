"use client";

import type Konva from "konva";
import { useEffect, useState } from "react";
import {
  Circle,
  Ellipse,
  Group,
  Image as KonvaImage,
  Line,
  Path,
  Rect,
  Text,
} from "react-konva";
import type {
  CanvasElement,
  IconElement,
  ImageElement,
  ShapeElement,
  TextElement,
  WritingLinesElement,
} from "@/lib/canvas-types";
import { loadImage } from "@/lib/image-store";

interface ElementRendererProps {
  element: CanvasElement;
  isSelected: boolean;
  onSelect: (id: string, addToSelection: boolean) => void;
  onDragMove?: (id: string, node: Konva.Group) => void;
  onDragEnd: (id: string, node: Konva.Group) => void;
  onTransformEnd: (
    id: string,
    width: number,
    height: number,
    x: number,
    y: number,
    rotation: number,
  ) => void;
  onDoubleClick: (id: string) => void;
  groupRef?: (node: Konva.Group | null) => void;
}

function buildKonvaFontStyle(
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
      fontStyle={buildKonvaFontStyle(el.fontWeight, el.fontStyle)}
      textDecoration={el.textDecoration === "underline" ? "underline" : ""}
      fill={el.fill}
      align={el.align}
      lineHeight={el.lineHeight}
      wrap="word"
      ellipsis
    />
  );
}

function renderWritingLines(el: WritingLinesElement) {
  const lines: React.ReactElement[] = [];
  const dash =
    el.lineStyle === "dashed"
      ? [8, 4]
      : el.lineStyle === "dotted"
        ? [2, 4]
        : undefined;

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

type ImageState =
  | { status: "loading" }
  | { status: "loaded"; img: HTMLImageElement }
  | { status: "error" };

function ImageRenderer({ el }: { el: ImageElement }) {
  const [imgState, setImgState] = useState<ImageState>({ status: "loading" });

  useEffect(() => {
    if (!el.src) {
      setImgState({ status: "error" });
      return;
    }
    setImgState({ status: "loading" });
    let blobUrl: string | null = null;
    let cancelled = false;

    loadImage(el.src)
      .then((url) => {
        if (cancelled) return;
        if (!url) {
          setImgState({ status: "error" });
          return;
        }
        blobUrl = url;
        const img = new window.Image();
        img.onload = () => {
          if (!cancelled) setImgState({ status: "loaded", img });
        };
        img.onerror = () => {
          if (!cancelled) setImgState({ status: "error" });
        };
        img.src = url;
      })
      .catch(() => {
        if (!cancelled) setImgState({ status: "error" });
      });

    return () => {
      cancelled = true;
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    };
  }, [el.src]);

  if (imgState.status === "loaded") {
    return (
      <KonvaImage
        x={0}
        y={0}
        width={el.width}
        height={el.height}
        image={imgState.img}
        cornerRadius={el.borderRadius}
      />
    );
  }

  const label =
    imgState.status === "loading" ? "Loading..." : "Image not found";
  return (
    <>
      <Rect
        x={0}
        y={0}
        width={el.width}
        height={el.height}
        fill="#f0f0f0"
        cornerRadius={el.borderRadius}
      />
      <Text
        x={0}
        y={el.height / 2 - 8}
        width={el.width}
        text={label}
        align="center"
        fill="#999999"
        fontSize={14}
      />
    </>
  );
}

function renderIcon(el: IconElement) {
  if (!el.iconId) {
    return (
      <>
        <Rect x={0} y={0} width={el.width} height={el.height} fill="#f0f0f0" />
        <Text
          x={0}
          y={el.height / 2 - 8}
          width={el.width}
          text="Icon"
          align="center"
          fill="#999999"
          fontSize={12}
        />
      </>
    );
  }

  // iconId stores the raw SVG path data; viewBox is always 24x24
  const viewBoxSize = 24;
  const scale = Math.min(el.width, el.height) / viewBoxSize;
  const offsetX = (el.width - viewBoxSize * scale) / 2;
  const offsetY = (el.height - viewBoxSize * scale) / 2;

  return (
    <Path
      x={offsetX}
      y={offsetY}
      data={el.iconId}
      scaleX={scale}
      scaleY={scale}
      fill={el.fill}
    />
  );
}

export function ElementRenderer({
  element,
  isSelected: _isSelected,
  onSelect,
  onDragMove,
  onDragEnd,
  onTransformEnd: _onTransformEnd,
  onDoubleClick,
  groupRef,
}: ElementRendererProps) {
  if (element.type === "background" || element.type === "border") {
    return null;
  }

  const handleClick = (e: Konva.KonvaEventObject<MouseEvent>) => {
    e.cancelBubble = true;
    onSelect(element.id, e.evt.shiftKey);
  };

  const handleDragMove = (e: Konva.KonvaEventObject<DragEvent>) => {
    onDragMove?.(element.id, e.target as Konva.Group);
  };

  const handleDragEnd = (e: Konva.KonvaEventObject<DragEvent>) => {
    onDragEnd(element.id, e.target as Konva.Group);
  };

  const handleDblClick = (e: Konva.KonvaEventObject<MouseEvent>) => {
    e.cancelBubble = true;
    onDoubleClick(element.id);
  };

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
      inner = <ImageRenderer el={element} />;
      break;
    case "icon":
      inner = renderIcon(element);
      break;
  }

  return (
    <Group
      ref={groupRef}
      x={element.x}
      y={element.y}
      rotation={element.rotation}
      opacity={element.opacity}
      draggable={!element.locked}
      onClick={handleClick}
      onDragMove={handleDragMove}
      onDragEnd={handleDragEnd}
      onDblClick={handleDblClick}
    >
      {inner}
    </Group>
  );
}
