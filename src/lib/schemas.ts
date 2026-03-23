import { z } from "zod/v4";

export const createJournalSchema = z.object({
  name: z.string().min(1).max(100),
  presetId: z.string().optional(),
  collectionId: z.enum([
    "botanical-noir",
    "soft-serene",
    "modern-minimal",
    "vintage-soul",
  ]),
  trimSize: z.enum(["compact", "standard", "large"]),
});

export const updateCustomizationsSchema = z.object({
  pageId: z.string(),
  customizations: z.record(z.string(), z.string()),
});

export const reorderPagesSchema = z.object({
  journalId: z.string(),
  orderedPageIds: z.array(z.string()),
});

export type CreateJournalInput = z.infer<typeof createJournalSchema>;
export type UpdateCustomizationsInput = z.infer<
  typeof updateCustomizationsSchema
>;
export type ReorderPagesInput = z.infer<typeof reorderPagesSchema>;
