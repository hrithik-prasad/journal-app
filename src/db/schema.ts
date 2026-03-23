import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const journals = sqliteTable("journals", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  collectionId: text("collection_id").notNull(),
  trimSize: text("trim_size").notNull(),
  pageCount: integer("page_count").notNull().default(0),
  status: text("status").notNull().default("draft"),
  createdAt: text("created_at")
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
  updatedAt: text("updated_at")
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
});

export const journalPages = sqliteTable("journal_pages", {
  id: text("id").primaryKey(),
  journalId: text("journal_id")
    .notNull()
    .references(() => journals.id, { onDelete: "cascade" }),
  templateId: text("template_id").notNull(),
  order: integer("order").notNull(),
  repeatCount: integer("repeat_count").notNull().default(1),
  customizations: text("customizations").notNull().default("{}"),
  canvasData: text("canvas_data"),
});
