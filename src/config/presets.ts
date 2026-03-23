import type { JournalPreset } from "@/lib/types";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const DAYS_PER_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

function buildGratitudePages(): JournalPreset["pages"] {
  const pages: JournalPreset["pages"] = [
    {
      templateId: "t-cover-front",
      customizations: {
        title: "Gratitude Journal",
        subtitle: "365 Days of Thankfulness",
        year: "2026",
      },
    },
    { templateId: "t-belongs-to" },
    {
      templateId: "t-how-to-use",
      customizations: {
        content:
          "Each day, write down three things you're grateful for. Add an affirmation and reflect on your evening. Consistency is key.",
      },
    },
  ];

  for (let m = 0; m < 12; m++) {
    pages.push({
      templateId: "t-section-divider",
      customizations: { title: MONTHS[m], subtitle: "2026" },
    });
    pages.push({
      templateId: "t-gratitude",
      repeat: DAYS_PER_MONTH[m],
    });
  }

  pages.push({ templateId: "t-year-review" });
  pages.push({ templateId: "t-cover-back" });

  return pages;
}

function buildWeeklyPlannerPages(): JournalPreset["pages"] {
  const pages: JournalPreset["pages"] = [
    {
      templateId: "t-cover-front",
      customizations: {
        title: "Weekly Planner",
        subtitle: "Plan Your Best Year",
        year: "2026",
      },
    },
    { templateId: "t-belongs-to" },
    { templateId: "t-intentions" },
  ];

  for (let m = 0; m < 12; m++) {
    pages.push({
      templateId: "t-section-divider",
      customizations: { title: MONTHS[m], subtitle: "2026" },
    });
    pages.push({ templateId: "t-monthly-tracker" });
    pages.push({ templateId: "t-weekly-planner", repeat: 4 });
    pages.push({ templateId: "t-monthly-review" });
  }

  pages.push({ templateId: "t-year-review" });
  pages.push({ templateId: "t-notes-themed", repeat: 4 });
  pages.push({ templateId: "t-cover-back" });

  return pages;
}

function buildDailyReflectionPages(): JournalPreset["pages"] {
  const pages: JournalPreset["pages"] = [
    {
      templateId: "t-cover-front",
      customizations: {
        title: "Daily Reflection",
        subtitle: "A Journey Inward",
        year: "2026",
      },
    },
    { templateId: "t-belongs-to" },
    {
      templateId: "t-how-to-use",
      customizations: {
        content:
          "Use this journal for daily reflection. Each morning, set your intentions. Each evening, review your day.",
      },
    },
  ];

  for (let m = 0; m < 12; m++) {
    pages.push({
      templateId: "t-section-divider",
      customizations: { title: MONTHS[m], subtitle: "2026" },
    });
    pages.push({
      templateId: "t-daily-combined",
      repeat: DAYS_PER_MONTH[m],
    });
    pages.push({ templateId: "t-monthly-review" });
  }

  pages.push({ templateId: "t-year-review" });
  pages.push({ templateId: "t-cover-back" });

  return pages;
}

export const PRESETS: JournalPreset[] = [
  {
    id: "gratitude",
    name: "Gratitude Journal",
    description:
      "365 days of gratitude with monthly sections, affirmations, and reflections",
    pages: buildGratitudePages(),
  },
  {
    id: "weekly-planner",
    name: "Weekly Planner",
    description: "52 weeks of planning with monthly habit trackers and reviews",
    pages: buildWeeklyPlannerPages(),
  },
  {
    id: "daily-reflection",
    name: "Daily Reflection",
    description: "365 days of morning intentions and evening reviews",
    pages: buildDailyReflectionPages(),
  },
];
