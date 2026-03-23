"use client";

import { useEffect, useRef, useState } from "react";
import {
  ICON_CATEGORIES,
  ICON_LIBRARY,
  type IconCategory,
} from "@/config/icon-library";

interface IconBrowserProps {
  isOpen: boolean;
  onClose: () => void;
  onPlaceIcon: (iconName: string, svgPath: string) => void;
}

export function IconBrowser({
  isOpen,
  onClose,
  onPlaceIcon,
}: IconBrowserProps) {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<IconCategory | "all">(
    "all",
  );
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setSearch("");
      setActiveCategory("all");
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filtered = ICON_LIBRARY.filter((icon) => {
    const matchesCategory =
      activeCategory === "all" || icon.category === activeCategory;
    const matchesSearch =
      search.trim() === "" ||
      icon.name.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handlePlace = (name: string, svgPath: string) => {
    onPlaceIcon(name, svgPath);
    onClose();
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/20"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div className="fixed right-0 top-0 bottom-0 z-50 w-80 bg-background border-l shadow-xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b shrink-0">
          <span className="text-sm font-semibold">Icons & Stickers</span>
          <button
            type="button"
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded"
            aria-label="Close icon browser"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="size-4"
              aria-hidden="true"
            >
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
            </svg>
          </button>
        </div>

        {/* Search */}
        <div className="px-3 py-2 border-b shrink-0">
          <input
            ref={inputRef}
            type="text"
            placeholder="Search icons…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-8 rounded-md border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 placeholder:text-muted-foreground"
          />
        </div>

        {/* Category tabs */}
        <div className="flex gap-1 px-3 py-2 border-b shrink-0 flex-wrap">
          <button
            type="button"
            onClick={() => setActiveCategory("all")}
            className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
              activeCategory === "all"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            All
          </button>
          {ICON_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-2 py-1 rounded text-xs font-medium capitalize transition-colors ${
                activeCategory === cat
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="flex-1 overflow-y-auto p-3">
          {filtered.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-8">
              No icons found
            </p>
          ) : (
            <div className="grid grid-cols-5 gap-1">
              {filtered.map((icon) => (
                <button
                  key={icon.name}
                  type="button"
                  title={icon.name}
                  onClick={() => handlePlace(icon.name, icon.svg)}
                  className="flex flex-col items-center justify-center gap-1 p-2 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors aspect-square group"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox={icon.viewBox}
                    fill="currentColor"
                    className="size-6"
                    aria-hidden="true"
                  >
                    <path d={icon.svg} />
                  </svg>
                  <span className="text-[10px] text-muted-foreground group-hover:text-accent-foreground truncate w-full text-center leading-tight">
                    {icon.name}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
