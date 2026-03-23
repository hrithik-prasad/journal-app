"use client";

import { useEffect, useRef } from "react";
import type { TextElement } from "@/lib/canvas-types";

interface TextEditorOverlayProps {
  element: TextElement;
  scale: number;
  stagePosition: { x: number; y: number };
  onCommit: (text: string) => void;
  onCancel: () => void;
}

export function TextEditorOverlay({
  element,
  scale,
  stagePosition,
  onCommit,
  onCancel,
}: TextEditorOverlayProps) {
  const divRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = divRef.current;
    if (!el) return;
    el.focus();
    // Place cursor at end
    const range = document.createRange();
    range.selectNodeContents(el);
    range.collapse(false);
    const sel = window.getSelection();
    if (sel) {
      sel.removeAllRanges();
      sel.addRange(range);
    }
  }, []);

  const commit = () => {
    const text = divRef.current?.innerText ?? "";
    onCommit(text.trim() === "" ? element.text : text);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onCancel();
    }
    // Shift+Enter = new line, Enter alone = commit
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      commit();
    }
  };

  const left = element.x * scale + stagePosition.x;
  const top = element.y * scale + stagePosition.y;
  const width = element.width * scale;
  const fontSize = element.fontSize * scale;

  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width,
        zIndex: 1000,
      }}
    >
      {/* biome-ignore lint/a11y/useSemanticElements: contentEditable div needed for rich text styling; cannot use textarea */}
      <div
        ref={divRef}
        role="textbox"
        aria-multiline
        aria-label="Edit text"
        tabIndex={0}
        contentEditable
        suppressContentEditableWarning
        onBlur={commit}
        onKeyDown={handleKeyDown}
        style={{
          fontFamily: element.fontFamily,
          fontSize,
          fontWeight: element.fontWeight,
          fontStyle: element.fontStyle,
          textDecoration:
            element.textDecoration === "underline" ? "underline" : "none",
          color: element.fill,
          textAlign: element.align,
          lineHeight: element.lineHeight,
          width: "100%",
          minHeight: fontSize * element.lineHeight,
          outline: "2px solid hsl(var(--primary))",
          outlineOffset: "2px",
          borderRadius: "2px",
          padding: "2px 4px",
          background: "rgba(255,255,255,0.92)",
          boxSizing: "border-box",
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
          cursor: "text",
        }}
        // biome-ignore lint/security/noDangerouslySetInnerHtml: controlled initial value from element text
        dangerouslySetInnerHTML={{ __html: element.text }}
      />
      <p
        style={{
          fontSize: Math.max(9, fontSize * 0.6),
          color: "rgba(0,0,0,0.45)",
          marginTop: 2,
          lineHeight: 1,
          userSelect: "none",
        }}
      >
        Enter to save · Esc to cancel
      </p>
    </div>
  );
}
