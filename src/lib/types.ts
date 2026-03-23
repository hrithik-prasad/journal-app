export type TrimSizeId = "compact" | "standard" | "large";

export type CollectionId =
  | "botanical-noir"
  | "soft-serene"
  | "modern-minimal"
  | "vintage-soul";

export type TemplateId =
  | "t-cover-front"
  | "t-cover-back"
  | "t-belongs-to"
  | "t-section-divider"
  | "t-gratitude"
  | "t-daily-combined"
  | "t-weekly-planner"
  | "t-monthly-tracker"
  | "t-monthly-review"
  | "t-reflection"
  | "t-quote-page"
  | "t-notes-themed"
  | "t-how-to-use"
  | "t-table-of-contents"
  | "t-intentions"
  | "t-year-review";

export type JournalStatus = "draft" | "ready" | "exported";

export interface TrimSize {
  id: TrimSizeId;
  label: string;
  widthInches: number;
  heightInches: number;
  widthPx: number;
  heightPx: number;
}

export interface Collection {
  id: CollectionId;
  name: string;
  description: string;
}

export interface EditableField {
  key: string;
  label: string;
  type: "text" | "textarea" | "font" | "color" | "number";
  options?: string[];
  min?: number;
  max?: number;
  step?: number;
}

export interface DesignCustomizations {
  fontFamily?: string;
  fontSize?: string;
  titleColor?: string;
  accentColor?: string;
  lineSpacing?: number;
  padding?: string;
}

export interface PageTemplate {
  id: TemplateId;
  name: string;
  category:
    | "cover"
    | "structural"
    | "daily"
    | "weekly"
    | "monthly"
    | "supplemental";
  description: string;
  editableFields: EditableField[];
  defaultCustomizations: Record<string, string>;
}

export interface PresetPage {
  templateId: TemplateId;
  repeat?: number;
  customizations?: Record<string, string>;
}

export interface JournalPreset {
  id: string;
  name: string;
  description: string;
  pages: PresetPage[];
}

export interface ExpandedPage {
  templateId: TemplateId;
  order: number;
  repeatCount: number;
  customizations: Record<string, string>;
}
