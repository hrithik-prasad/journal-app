"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { JOURNAL_FONTS } from "@/config/templates";
import type {
  CanvasElement,
  IconElement,
  ImageElement,
  PageBackground,
  ShapeElement,
  TextElement,
  WritingLinesElement,
} from "@/lib/canvas-types";
import { loadImage } from "@/lib/image-store";

const BG_PRESETS = [
  { label: "White", value: "#ffffff" },
  { label: "Cream", value: "#fdf8f0" },
  { label: "Light Gray", value: "#f5f5f5" },
  { label: "Light Blue", value: "#eff6ff" },
  { label: "Light Pink", value: "#fdf2f8" },
  { label: "Light Green", value: "#f0fdf4" },
  { label: "Warm Yellow", value: "#fefce8" },
  { label: "Lavender", value: "#f5f3ff" },
] as const;

const EXTRA_FONTS = [
  "Arial",
  "Georgia",
  "Times New Roman",
  "Courier New",
  "Verdana",
] as const;
const ALL_FONTS = [...JOURNAL_FONTS, ...EXTRA_FONTS] as const;

interface PropertiesPanelProps {
  selectedElements: CanvasElement[];
  onUpdateElement: (elementId: string, updates: Partial<CanvasElement>) => void;
  pageBackground: string | null;
  onSetPageBackground: (bg: string | null) => void;
}

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
      {children}
    </p>
  );
}

interface NumberFieldProps {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (value: number) => void;
}

function NumberField({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
}: NumberFieldProps) {
  return (
    <div className="space-y-1">
      <Label className="text-xs font-medium text-muted-foreground">
        {label}
      </Label>
      <Input
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-8 text-xs"
      />
    </div>
  );
}

interface ColorFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

function ColorField({ label, value, onChange }: ColorFieldProps) {
  return (
    <div className="space-y-1">
      <Label className="text-xs font-medium text-muted-foreground">
        {label}
      </Label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-8 w-10 cursor-pointer rounded border border-input p-0.5"
        />
        <Input
          type="text"
          value={value}
          maxLength={7}
          onChange={(e) => onChange(e.target.value)}
          className="h-8 text-xs flex-1"
        />
      </div>
    </div>
  );
}

function TextControls({
  el,
  onUpdate,
}: {
  el: TextElement;
  onUpdate: (updates: Partial<CanvasElement>) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <Label className="text-xs font-medium text-muted-foreground">
          Font Family
        </Label>
        <select
          value={el.fontFamily}
          onChange={(e) => onUpdate({ fontFamily: e.target.value })}
          className="w-full h-8 rounded-md border border-input bg-transparent px-2 text-xs outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          {ALL_FONTS.map((font) => (
            <option key={font} value={font}>
              {font}
            </option>
          ))}
        </select>
      </div>

      <NumberField
        label="Font Size"
        value={el.fontSize}
        min={8}
        max={200}
        step={1}
        onChange={(v) => onUpdate({ fontSize: v })}
      />

      <div className="space-y-1">
        <Label className="text-xs font-medium text-muted-foreground">
          Style
        </Label>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant={el.fontWeight === "bold" ? "default" : "ghost"}
            onClick={() =>
              onUpdate({
                fontWeight: el.fontWeight === "bold" ? "normal" : "bold",
              })
            }
            className="w-8 font-bold"
          >
            B
          </Button>
          <Button
            type="button"
            size="sm"
            variant={el.fontStyle === "italic" ? "default" : "ghost"}
            onClick={() =>
              onUpdate({
                fontStyle: el.fontStyle === "italic" ? "normal" : "italic",
              })
            }
            className="w-8 italic"
          >
            I
          </Button>
        </div>
      </div>

      <ColorField
        label="Text Color"
        value={el.fill}
        onChange={(v) => onUpdate({ fill: v })}
      />

      <div className="space-y-1">
        <Label className="text-xs font-medium text-muted-foreground">
          Alignment
        </Label>
        <div className="flex items-center gap-1">
          {(["left", "center", "right"] as const).map((align) => (
            <Button
              key={align}
              type="button"
              size="sm"
              variant={el.align === align ? "default" : "ghost"}
              onClick={() => onUpdate({ align })}
              className="flex-1 capitalize text-xs"
            >
              {align === "left" ? "L" : align === "center" ? "C" : "R"}
            </Button>
          ))}
        </div>
      </div>

      <NumberField
        label="Line Height"
        value={el.lineHeight}
        min={0.8}
        max={3}
        step={0.1}
        onChange={(v) => onUpdate({ lineHeight: v })}
      />
    </div>
  );
}

function WritingLinesControls({
  el,
  onUpdate,
}: {
  el: WritingLinesElement;
  onUpdate: (updates: Partial<CanvasElement>) => void;
}) {
  return (
    <div className="space-y-3">
      <NumberField
        label="Line Count"
        value={el.lineCount}
        min={1}
        max={50}
        step={1}
        onChange={(v) => onUpdate({ lineCount: v })}
      />
      <NumberField
        label="Line Spacing"
        value={el.lineSpacing}
        min={16}
        max={72}
        step={2}
        onChange={(v) => onUpdate({ lineSpacing: v })}
      />
      <ColorField
        label="Line Color"
        value={el.lineColor}
        onChange={(v) => onUpdate({ lineColor: v })}
      />
      <div className="space-y-1">
        <Label className="text-xs font-medium text-muted-foreground">
          Line Style
        </Label>
        <select
          value={el.lineStyle}
          onChange={(e) =>
            onUpdate({
              lineStyle: e.target.value as WritingLinesElement["lineStyle"],
            })
          }
          className="w-full h-8 rounded-md border border-input bg-transparent px-2 text-xs outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <option value="solid">Solid</option>
          <option value="dashed">Dashed</option>
          <option value="dotted">Dotted</option>
        </select>
      </div>
      <NumberField
        label="Line Thickness"
        value={el.lineThickness}
        min={0.5}
        max={4}
        step={0.5}
        onChange={(v) => onUpdate({ lineThickness: v })}
      />
    </div>
  );
}

function ShapeControls({
  el,
  onUpdate,
}: {
  el: ShapeElement;
  onUpdate: (updates: Partial<CanvasElement>) => void;
}) {
  return (
    <div className="space-y-3">
      <ColorField
        label="Fill Color"
        value={el.fill}
        onChange={(v) => onUpdate({ fill: v })}
      />
      <ColorField
        label="Stroke Color"
        value={el.stroke}
        onChange={(v) => onUpdate({ stroke: v })}
      />
      <NumberField
        label="Stroke Width"
        value={el.strokeWidth}
        min={0}
        max={20}
        step={1}
        onChange={(v) => onUpdate({ strokeWidth: v })}
      />
      {el.shapeType === "rect" && (
        <NumberField
          label="Corner Radius"
          value={el.cornerRadius}
          min={0}
          max={100}
          step={1}
          onChange={(v) => onUpdate({ cornerRadius: v })}
        />
      )}
      <div className="space-y-1">
        <Label className="text-xs font-medium text-muted-foreground">
          Opacity ({Math.round(el.opacity * 100)}%)
        </Label>
        <input
          type="range"
          value={el.opacity}
          min={0}
          max={1}
          step={0.05}
          onChange={(e) => onUpdate({ opacity: Number(e.target.value) })}
          className="w-full accent-primary"
        />
      </div>
    </div>
  );
}

function useImageDpiWarning(el: ImageElement): boolean {
  const [lowDpi, setLowDpi] = useState(false);

  useEffect(() => {
    if (!el.src || el.width <= 0) {
      setLowDpi(false);
      return;
    }
    let cancelled = false;
    let blobUrl: string | null = null;

    loadImage(el.src)
      .then((url) => {
        if (cancelled || !url) return;
        blobUrl = url;
        const img = new window.Image();
        img.onload = () => {
          if (cancelled) return;
          // placed width in inches at 300 DPI = el.width / 300
          // effective DPI = naturalWidth / (el.width / 300)
          const effectiveDpi = (img.naturalWidth / el.width) * 300;
          setLowDpi(effectiveDpi < 150);
          if (blobUrl) URL.revokeObjectURL(blobUrl);
        };
        img.onerror = () => {
          if (blobUrl) URL.revokeObjectURL(blobUrl);
        };
        img.src = url;
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    };
  }, [el.src, el.width]);

  return lowDpi;
}

function ImageControls({
  el,
  onUpdate,
}: {
  el: ImageElement;
  onUpdate: (updates: Partial<CanvasElement>) => void;
}) {
  const lowDpi = useImageDpiWarning(el);

  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <Label className="text-xs font-medium text-muted-foreground">
          Opacity ({Math.round(el.opacity * 100)}%)
        </Label>
        <input
          type="range"
          value={el.opacity}
          min={0}
          max={1}
          step={0.05}
          onChange={(e) => onUpdate({ opacity: Number(e.target.value) })}
          className="w-full accent-primary"
        />
      </div>
      <NumberField
        label="Border Radius"
        value={el.borderRadius}
        min={0}
        max={100}
        step={1}
        onChange={(v) => onUpdate({ borderRadius: v })}
      />
      {lowDpi && (
        <p className="text-xs text-orange-500">Low resolution for print</p>
      )}
    </div>
  );
}

function IconControls({
  el,
  onUpdate,
}: {
  el: IconElement;
  onUpdate: (updates: Partial<CanvasElement>) => void;
}) {
  return (
    <div className="space-y-3">
      <ColorField
        label="Color"
        value={el.fill}
        onChange={(v) => onUpdate({ fill: v })}
      />
      <div className="space-y-1">
        <Label className="text-xs font-medium text-muted-foreground">
          Opacity ({Math.round(el.opacity * 100)}%)
        </Label>
        <input
          type="range"
          value={el.opacity}
          min={0}
          max={1}
          step={0.05}
          onChange={(e) => onUpdate({ opacity: Number(e.target.value) })}
          className="w-full accent-primary"
        />
      </div>
    </div>
  );
}

function MultipleControls({
  elements,
  onUpdateAll,
}: {
  elements: CanvasElement[];
  onUpdateAll: (updates: Partial<CanvasElement>) => void;
}) {
  const avgOpacity =
    elements.reduce((sum, el) => sum + el.opacity, 0) / elements.length;
  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <Label className="text-xs font-medium text-muted-foreground">
          Opacity ({Math.round(avgOpacity * 100)}%)
        </Label>
        <input
          type="range"
          value={avgOpacity}
          min={0}
          max={1}
          step={0.05}
          onChange={(e) => onUpdateAll({ opacity: Number(e.target.value) })}
          className="w-full accent-primary"
        />
      </div>
    </div>
  );
}

function PositionControls({
  element,
  onUpdate,
}: {
  element: CanvasElement;
  onUpdate: (updates: Partial<CanvasElement>) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <NumberField
          label="X"
          value={Math.round(element.x)}
          step={1}
          onChange={(v) => onUpdate({ x: v })}
        />
        <NumberField
          label="Y"
          value={Math.round(element.y)}
          step={1}
          onChange={(v) => onUpdate({ y: v })}
        />
        <NumberField
          label="W"
          value={Math.round(element.width)}
          min={1}
          step={1}
          onChange={(v) => onUpdate({ width: v })}
        />
        <NumberField
          label="H"
          value={Math.round(element.height)}
          min={1}
          step={1}
          onChange={(v) => onUpdate({ height: v })}
        />
      </div>
      <NumberField
        label="Rotation"
        value={Math.round(element.rotation)}
        min={0}
        max={360}
        step={1}
        onChange={(v) => onUpdate({ rotation: v })}
      />
    </div>
  );
}

function parseBg(raw: string | null): PageBackground {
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
    // plain color string
  }
  return { type: "solid", color: raw };
}

function PageBackgroundControls({
  pageBackground,
  onSetPageBackground,
}: {
  pageBackground: string | null;
  onSetPageBackground: (bg: string | null) => void;
}) {
  const bg = parseBg(pageBackground);
  const [tab, setTab] = useState<"solid" | "gradient" | "pattern">(bg.type);

  const commit = (updates: Partial<PageBackground>) => {
    const next = { ...bg, ...updates, type: tab } as PageBackground;
    onSetPageBackground(JSON.stringify(next));
  };

  const switchTab = (t: "solid" | "gradient" | "pattern") => {
    setTab(t);
    const next: PageBackground = { ...bg, type: t };
    onSetPageBackground(JSON.stringify(next));
  };

  const solidColor = bg.type === "solid" ? bg.color : "#ffffff";
  const grad0 = bg.gradientColors?.[0] ?? "#ffffff";
  const grad1 = bg.gradientColors?.[1] ?? "#000000";
  const gradAngle = bg.gradientAngle ?? 180;
  const patType = bg.patternType ?? "dots";
  const patColor = bg.patternColor ?? "#cccccc";

  return (
    <div className="space-y-3">
      {/* Tab row */}
      <div className="flex rounded-md border overflow-hidden">
        {(["solid", "gradient", "pattern"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => switchTab(t)}
            className={`flex-1 py-1 text-xs font-medium transition-colors ${
              tab === t
                ? "bg-primary text-primary-foreground"
                : "bg-background text-muted-foreground hover:bg-muted"
            }`}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tab === "solid" && (
        <>
          <div className="flex flex-wrap gap-1.5">
            {BG_PRESETS.map((preset) => (
              <button
                key={preset.value}
                type="button"
                title={preset.label}
                onClick={() =>
                  onSetPageBackground(
                    JSON.stringify({ type: "solid", color: preset.value }),
                  )
                }
                className={`size-7 rounded border-2 transition-all hover:scale-110 ${
                  bg.type === "solid" && bg.color === preset.value
                    ? "border-primary shadow-sm"
                    : "border-border hover:border-muted-foreground"
                }`}
                style={{ backgroundColor: preset.value }}
                aria-label={preset.label}
              />
            ))}
          </div>
          <ColorField
            label="Custom Color"
            value={solidColor}
            onChange={(v) =>
              onSetPageBackground(JSON.stringify({ type: "solid", color: v }))
            }
          />
        </>
      )}

      {tab === "gradient" && (
        <>
          <ColorField
            label="Color 1"
            value={grad0}
            onChange={(v) => commit({ gradientColors: [v, grad1] })}
          />
          <ColorField
            label="Color 2"
            value={grad1}
            onChange={(v) => commit({ gradientColors: [grad0, v] })}
          />
          <div className="space-y-1">
            <Label className="text-xs font-medium text-muted-foreground">
              Angle ({gradAngle}°)
            </Label>
            <input
              type="range"
              value={gradAngle}
              min={0}
              max={360}
              step={1}
              onChange={(e) =>
                commit({ gradientAngle: Number(e.target.value) })
              }
              className="w-full accent-primary"
            />
          </div>
        </>
      )}

      {tab === "pattern" && (
        <>
          <div className="space-y-1">
            <Label className="text-xs font-medium text-muted-foreground">
              Pattern
            </Label>
            <select
              value={patType}
              onChange={(e) =>
                commit({
                  patternType: e.target.value as PageBackground["patternType"],
                })
              }
              className="w-full h-8 rounded-md border border-input bg-transparent px-2 text-xs outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              <option value="dots">Dots</option>
              <option value="grid">Grid</option>
              <option value="lines">Lines</option>
            </select>
          </div>
          <ColorField
            label="Background Color"
            value={bg.color}
            onChange={(v) => commit({ color: v })}
          />
          <ColorField
            label="Pattern Color"
            value={patColor}
            onChange={(v) => commit({ patternColor: v })}
          />
        </>
      )}
    </div>
  );
}

export function PropertiesPanel({
  selectedElements,
  onUpdateElement,
  pageBackground,
  onSetPageBackground,
}: PropertiesPanelProps) {
  if (selectedElements.length === 0) {
    return (
      <div className="space-y-3 p-3">
        <SectionHeader>Page</SectionHeader>
        <PageBackgroundControls
          pageBackground={pageBackground}
          onSetPageBackground={onSetPageBackground}
        />
      </div>
    );
  }

  if (selectedElements.length > 1) {
    const onUpdateAll = (updates: Partial<CanvasElement>) => {
      for (const el of selectedElements) {
        onUpdateElement(el.id, updates);
      }
    };
    return (
      <div className="space-y-4 p-3">
        <SectionHeader>Multiple ({selectedElements.length})</SectionHeader>
        <MultipleControls
          elements={selectedElements}
          onUpdateAll={onUpdateAll}
        />
      </div>
    );
  }

  const element = selectedElements[0];
  const onUpdate = (updates: Partial<CanvasElement>) =>
    onUpdateElement(element.id, updates);

  return (
    <div className="space-y-4 p-3">
      {element.type === "text" && (
        <>
          <SectionHeader>Text</SectionHeader>
          <TextControls el={element} onUpdate={onUpdate} />
        </>
      )}

      {element.type === "writing-lines" && (
        <>
          <SectionHeader>Writing Lines</SectionHeader>
          <WritingLinesControls el={element} onUpdate={onUpdate} />
        </>
      )}

      {element.type === "shape" && (
        <>
          <SectionHeader>Shape</SectionHeader>
          <ShapeControls el={element} onUpdate={onUpdate} />
        </>
      )}

      {element.type === "image" && (
        <>
          <SectionHeader>Image</SectionHeader>
          <ImageControls el={element} onUpdate={onUpdate} />
        </>
      )}

      {element.type === "icon" && (
        <>
          <SectionHeader>Icon</SectionHeader>
          <IconControls el={element} onUpdate={onUpdate} />
        </>
      )}

      {element.type !== "text" &&
        element.type !== "writing-lines" &&
        element.type !== "shape" &&
        element.type !== "image" &&
        element.type !== "icon" && (
          <SectionHeader>
            {element.type.charAt(0).toUpperCase() + element.type.slice(1)}
          </SectionHeader>
        )}

      <div className="space-y-3 border-t pt-3">
        <SectionHeader>Position</SectionHeader>
        <PositionControls element={element} onUpdate={onUpdate} />
      </div>
    </div>
  );
}
