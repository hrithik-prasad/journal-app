import type { Collection, CollectionId } from "@/lib/types";

export const COLLECTIONS: Record<CollectionId, Collection> = {
  "botanical-noir": {
    id: "botanical-noir",
    name: "Botanical Noir",
    description: "Earthy greens and warm browns on cream",
  },
  "soft-serene": {
    id: "soft-serene",
    name: "Soft Serene",
    description: "Lavender and gold on soft lilac",
  },
  "modern-minimal": {
    id: "modern-minimal",
    name: "Modern Minimal",
    description: "Clean black and grey on pure white",
  },
  "vintage-soul": {
    id: "vintage-soul",
    name: "Vintage Soul",
    description: "Sienna and peru on aged parchment",
  },
};
