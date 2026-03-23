import { nanoid } from "nanoid";

interface PageBackground {
  type: "solid" | "gradient" | "pattern";
  color: string;
  gradientAngle?: number;
  gradientColors?: [string, string];
  patternType?: "dots" | "grid" | "lines";
  patternColor?: string;
}

interface CanvasElementBase {
  id: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
  locked: boolean;
  opacity: number;
  groupId: string | null;
}

interface TextElement extends CanvasElementBase {
  type: "text";
  text: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: "normal" | "bold";
  fontStyle: "normal" | "italic";
  textDecoration: "none" | "underline";
  fill: string;
  align: "left" | "center" | "right";
  lineHeight: number;
}

interface WritingLinesElement extends CanvasElementBase {
  type: "writing-lines";
  lineCount: number;
  lineSpacing: number;
  lineColor: string;
  lineStyle: "solid" | "dashed" | "dotted";
  lineThickness: number;
}

interface ShapeElement extends CanvasElementBase {
  type: "shape";
  shapeType: "rect" | "circle" | "ellipse" | "line" | "divider";
  fill: string;
  stroke: string;
  strokeWidth: number;
  cornerRadius: number;
}

interface ImageElement extends CanvasElementBase {
  type: "image";
  src: string;
  cropX: number;
  cropY: number;
  cropWidth: number;
  cropHeight: number;
  borderRadius: number;
  shadow: boolean;
}

interface IconElement extends CanvasElementBase {
  type: "icon";
  iconId: string;
  iconName: string;
  fill: string;
}

interface BackgroundElement extends CanvasElementBase {
  type: "background";
  bgType: "solid" | "gradient" | "pattern";
  bgColor: string;
  gradientColors: [string, string];
  patternType: "dots" | "grid" | "lines" | "none";
}

interface BorderElement extends CanvasElementBase {
  type: "border";
  borderStyle: "solid" | "double" | "dashed" | "ornamental";
  borderColor: string;
  borderWidth: number;
  margin: number;
}

type CanvasElement =
  | TextElement
  | WritingLinesElement
  | ShapeElement
  | ImageElement
  | IconElement
  | BackgroundElement
  | BorderElement;

interface PageCanvasState {
  id: string;
  elements: CanvasElement[];
  background: string | null;
}

interface JournalCanvasState {
  pages: PageCanvasState[];
  activePageIndex: number;
  selectedElementIds: string[];
}

function createDefaultElement(type: CanvasElement["type"]): CanvasElement {
  const base: CanvasElementBase = {
    id: nanoid(),
    type,
    x: 0,
    y: 0,
    width: 200,
    height: 100,
    rotation: 0,
    zIndex: 0,
    locked: false,
    opacity: 1,
    groupId: null,
  };

  switch (type) {
    case "text":
      return {
        ...base,
        type: "text",
        text: "Text",
        fontFamily: "Georgia",
        fontSize: 16,
        fontWeight: "normal",
        fontStyle: "normal",
        textDecoration: "none",
        fill: "#000000",
        align: "left",
        lineHeight: 1.5,
      };
    case "writing-lines":
      return {
        ...base,
        type: "writing-lines",
        lineCount: 10,
        lineSpacing: 32,
        lineColor: "#cccccc",
        lineStyle: "solid",
        lineThickness: 1,
      };
    case "shape":
      return {
        ...base,
        type: "shape",
        shapeType: "rect",
        fill: "#e5e5e5",
        stroke: "#000000",
        strokeWidth: 1,
        cornerRadius: 0,
      };
    case "image":
      return {
        ...base,
        type: "image",
        src: "",
        cropX: 0,
        cropY: 0,
        cropWidth: 200,
        cropHeight: 100,
        borderRadius: 0,
        shadow: false,
      };
    case "icon":
      return {
        ...base,
        type: "icon",
        width: 48,
        height: 48,
        iconId: "",
        iconName: "",
        fill: "#000000",
      };
    case "background":
      return {
        ...base,
        type: "background",
        width: 600,
        height: 900,
        bgType: "solid",
        bgColor: "#ffffff",
        gradientColors: ["#ffffff", "#000000"],
        patternType: "none",
      };
    case "border":
      return {
        ...base,
        type: "border",
        width: 600,
        height: 900,
        borderStyle: "solid",
        borderColor: "#000000",
        borderWidth: 2,
        margin: 16,
      };
  }
}

export type {
  CanvasElementBase,
  TextElement,
  WritingLinesElement,
  ShapeElement,
  ImageElement,
  IconElement,
  BackgroundElement,
  BorderElement,
  CanvasElement,
  PageCanvasState,
  JournalCanvasState,
  PageBackground,
};
export { createDefaultElement };
