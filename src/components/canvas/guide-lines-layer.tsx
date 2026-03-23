"use client";

import { Layer, Line } from "react-konva";
import type { GuideLine } from "@/lib/alignment-guides";

interface GuideLinesLayerProps {
  guides: GuideLine[];
  pageWidth: number;
  pageHeight: number;
}

export function GuideLinesLayer({
  guides,
  pageWidth,
  pageHeight,
}: GuideLinesLayerProps) {
  if (guides.length === 0) return null;

  return (
    <Layer listening={false}>
      {guides.map((g, i) => {
        const points =
          g.orientation === "vertical"
            ? [g.position, 0, g.position, pageHeight]
            : [0, g.position, pageWidth, g.position];
        return (
          <Line
            key={`${g.orientation}-${g.position}-${i}`}
            points={points}
            stroke="#FF00FF"
            strokeWidth={1}
            dash={[4, 4]}
            perfectDrawEnabled={false}
          />
        );
      })}
    </Layer>
  );
}
