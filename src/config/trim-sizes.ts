import type { TrimSize, TrimSizeId } from "@/lib/types";

export const TRIM_SIZES: Record<TrimSizeId, TrimSize> = {
  compact: {
    id: "compact",
    label: "Compact 5.5x8.5",
    widthInches: 5.5,
    heightInches: 8.5,
    widthPx: 1650,
    heightPx: 2550,
  },
  standard: {
    id: "standard",
    label: "Standard 6x9",
    widthInches: 6,
    heightInches: 9,
    widthPx: 1800,
    heightPx: 2700,
  },
  large: {
    id: "large",
    label: "Large 8.5x11",
    widthInches: 8.5,
    heightInches: 11,
    widthPx: 2550,
    heightPx: 3300,
  },
};
