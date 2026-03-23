import type { PageTemplate, TemplateId } from "@/lib/types";

export const JOURNAL_FONTS = [
  "Playfair Display",
  "Montserrat",
  "Lora",
  "Great Vibes",
  "Merriweather",
  "Open Sans",
  "Raleway",
  "Cormorant Garamond",
] as const;

export const TEMPLATES: Record<TemplateId, PageTemplate> = {
  "t-cover-front": {
    id: "t-cover-front",
    name: "Front Cover",
    category: "cover",
    description: "Title, subtitle, year badge, decorative elements",
    editableFields: [
      { key: "title", label: "Journal Title", type: "text" },
      { key: "subtitle", label: "Subtitle", type: "text" },
      { key: "year", label: "Year", type: "text" },
      {
        key: "fontFamily",
        label: "Title Font",
        type: "font",
        options: [...JOURNAL_FONTS],
      },
      { key: "titleColor", label: "Title Color", type: "color" },
      { key: "accentColor", label: "Accent Color", type: "color" },
    ],
    defaultCustomizations: {
      title: "My Journal",
      subtitle: "A Year of Reflection",
      year: "2026",
    },
  },
  "t-cover-back": {
    id: "t-cover-back",
    name: "Back Cover",
    category: "cover",
    description: "Brand, barcode area placeholder",
    editableFields: [
      { key: "brand", label: "Brand Name", type: "text" },
      { key: "tagline", label: "Tagline", type: "text" },
      {
        key: "fontFamily",
        label: "Font",
        type: "font",
        options: [...JOURNAL_FONTS],
      },
    ],
    defaultCustomizations: {
      brand: "Musk Journal",
      tagline: "Crafted for mindful living",
    },
  },
  "t-belongs-to": {
    id: "t-belongs-to",
    name: "This Book Belongs To",
    category: "structural",
    description: "Owner name and contact lines",
    editableFields: [
      { key: "heading", label: "Heading", type: "text" },
      {
        key: "fontFamily",
        label: "Font",
        type: "font",
        options: [...JOURNAL_FONTS],
      },
    ],
    defaultCustomizations: {
      heading: "This Book Belongs To",
    },
  },
  "t-section-divider": {
    id: "t-section-divider",
    name: "Section Divider",
    category: "structural",
    description: "Month name, year, and decorative lines",
    editableFields: [
      { key: "title", label: "Section Title", type: "text" },
      { key: "subtitle", label: "Section Subtitle", type: "text" },
      {
        key: "fontFamily",
        label: "Title Font",
        type: "font",
        options: [...JOURNAL_FONTS],
      },
      { key: "titleColor", label: "Title Color", type: "color" },
    ],
    defaultCustomizations: {
      title: "January",
      subtitle: "2026",
    },
  },
  "t-gratitude": {
    id: "t-gratitude",
    name: "Gratitude Page",
    category: "daily",
    description: "Numbered gratitude items, affirmation, evening reflection",
    editableFields: [
      { key: "title", label: "Page Title", type: "text" },
      { key: "prompt1", label: "Gratitude Prompt", type: "text" },
      { key: "prompt2", label: "Affirmation Prompt", type: "text" },
      { key: "prompt3", label: "Reflection Prompt", type: "text" },
      {
        key: "fontFamily",
        label: "Font",
        type: "font",
        options: [...JOURNAL_FONTS],
      },
      {
        key: "lineSpacing",
        label: "Line Spacing",
        type: "number",
        min: 16,
        max: 40,
        step: 2,
      },
    ],
    defaultCustomizations: {
      title: "Today I Am Grateful For",
      prompt1: "Three things I'm grateful for today:",
      prompt2: "Today's affirmation:",
      prompt3: "Evening reflection:",
    },
  },
  "t-daily-combined": {
    id: "t-daily-combined",
    name: "Daily Combined",
    category: "daily",
    description: "Morning intentions, schedule, evening review",
    editableFields: [
      { key: "morningPrompt", label: "Morning Prompt", type: "text" },
      { key: "eveningPrompt", label: "Evening Prompt", type: "text" },
      {
        key: "fontFamily",
        label: "Font",
        type: "font",
        options: [...JOURNAL_FONTS],
      },
      {
        key: "lineSpacing",
        label: "Line Spacing",
        type: "number",
        min: 16,
        max: 40,
        step: 2,
      },
    ],
    defaultCustomizations: {
      morningPrompt: "Today's top priorities:",
      eveningPrompt: "What went well today:",
    },
  },
  "t-weekly-planner": {
    id: "t-weekly-planner",
    name: "Weekly Planner",
    category: "weekly",
    description: "7-day layout with goals and notes",
    editableFields: [
      { key: "title", label: "Title", type: "text" },
      { key: "goalPrompt", label: "Weekly Goal Prompt", type: "text" },
      {
        key: "fontFamily",
        label: "Font",
        type: "font",
        options: [...JOURNAL_FONTS],
      },
    ],
    defaultCustomizations: {
      title: "Weekly Plan",
      goalPrompt: "This week's focus:",
    },
  },
  "t-monthly-tracker": {
    id: "t-monthly-tracker",
    name: "Monthly Habit Tracker",
    category: "monthly",
    description: "30-day habit tracking grid",
    editableFields: [
      { key: "title", label: "Title", type: "text" },
      {
        key: "fontFamily",
        label: "Font",
        type: "font",
        options: [...JOURNAL_FONTS],
      },
    ],
    defaultCustomizations: {
      title: "Monthly Habits",
    },
  },
  "t-monthly-review": {
    id: "t-monthly-review",
    name: "Monthly Review",
    category: "monthly",
    description: "Wins, lessons, goals for next month",
    editableFields: [
      { key: "winsPrompt", label: "Wins Prompt", type: "text" },
      { key: "lessonsPrompt", label: "Lessons Prompt", type: "text" },
      { key: "goalsPrompt", label: "Next Month Goals", type: "text" },
      {
        key: "fontFamily",
        label: "Font",
        type: "font",
        options: [...JOURNAL_FONTS],
      },
    ],
    defaultCustomizations: {
      winsPrompt: "This month's wins:",
      lessonsPrompt: "Lessons learned:",
      goalsPrompt: "Goals for next month:",
    },
  },
  "t-reflection": {
    id: "t-reflection",
    name: "Reflection Page",
    category: "daily",
    description: "Open-ended journaling with prompts",
    editableFields: [
      { key: "prompt", label: "Reflection Prompt", type: "textarea" },
      {
        key: "fontFamily",
        label: "Font",
        type: "font",
        options: [...JOURNAL_FONTS],
      },
      {
        key: "lineSpacing",
        label: "Line Spacing",
        type: "number",
        min: 16,
        max: 40,
        step: 2,
      },
    ],
    defaultCustomizations: {
      prompt: "What's on my mind today...",
    },
  },
  "t-quote-page": {
    id: "t-quote-page",
    name: "Quote Page",
    category: "supplemental",
    description: "Featured quote with attribution",
    editableFields: [
      { key: "quote", label: "Quote", type: "textarea" },
      { key: "author", label: "Author", type: "text" },
      {
        key: "fontFamily",
        label: "Quote Font",
        type: "font",
        options: [...JOURNAL_FONTS],
      },
      { key: "accentColor", label: "Accent Color", type: "color" },
    ],
    defaultCustomizations: {
      quote: "The only way to do great work is to love what you do.",
      author: "Steve Jobs",
    },
  },
  "t-notes-themed": {
    id: "t-notes-themed",
    name: "Themed Notes",
    category: "supplemental",
    description: "Lined notes page with themed header",
    editableFields: [
      { key: "title", label: "Notes Title", type: "text" },
      {
        key: "lineSpacing",
        label: "Line Spacing",
        type: "number",
        min: 16,
        max: 40,
        step: 2,
      },
    ],
    defaultCustomizations: {
      title: "Notes",
    },
  },
  "t-how-to-use": {
    id: "t-how-to-use",
    name: "How to Use This Journal",
    category: "structural",
    description: "Instructions and tips for the journal",
    editableFields: [
      { key: "content", label: "Instructions", type: "textarea" },
    ],
    defaultCustomizations: {
      content:
        "Welcome to your journal. Take a few minutes each day to reflect, write, and grow.",
    },
  },
  "t-table-of-contents": {
    id: "t-table-of-contents",
    name: "Table of Contents",
    category: "structural",
    description: "Auto-generated section listing",
    editableFields: [{ key: "title", label: "Title", type: "text" }],
    defaultCustomizations: {
      title: "Contents",
    },
  },
  "t-intentions": {
    id: "t-intentions",
    name: "Intentions Page",
    category: "supplemental",
    description: "Set intentions for the year or month",
    editableFields: [
      { key: "title", label: "Title", type: "text" },
      { key: "prompt", label: "Intention Prompt", type: "text" },
      {
        key: "fontFamily",
        label: "Font",
        type: "font",
        options: [...JOURNAL_FONTS],
      },
    ],
    defaultCustomizations: {
      title: "My Intentions",
      prompt: "This year, I intend to...",
    },
  },
  "t-year-review": {
    id: "t-year-review",
    name: "Year in Review",
    category: "supplemental",
    description: "Annual review with highlights and reflections",
    editableFields: [
      { key: "title", label: "Title", type: "text" },
      { key: "highlightsPrompt", label: "Highlights Prompt", type: "text" },
      { key: "growthPrompt", label: "Growth Prompt", type: "text" },
      {
        key: "fontFamily",
        label: "Font",
        type: "font",
        options: [...JOURNAL_FONTS],
      },
    ],
    defaultCustomizations: {
      title: "Year in Review",
      highlightsPrompt: "My biggest highlights:",
      growthPrompt: "How I've grown:",
    },
  },
};
