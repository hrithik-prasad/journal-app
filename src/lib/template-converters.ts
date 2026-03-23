import { type CanvasElement, createDefaultElement } from "@/lib/canvas-types";

type Cust = Record<string, string>;

function txt(
  overrides: Partial<CanvasElement> & { text: string },
  z: number,
): CanvasElement {
  return {
    ...createDefaultElement("text"),
    zIndex: z,
    ...overrides,
  } as CanvasElement;
}

function lines(overrides: Partial<CanvasElement>, z: number): CanvasElement {
  return {
    ...createDefaultElement("writing-lines"),
    zIndex: z,
    ...overrides,
  } as CanvasElement;
}

function shape(overrides: Partial<CanvasElement>, z: number): CanvasElement {
  return {
    ...createDefaultElement("shape"),
    zIndex: z,
    ...overrides,
  } as CanvasElement;
}

function c(cust: Cust, key: string, fallback: string): string {
  return cust[key] ?? fallback;
}

export function templateToElements(
  templateId: string,
  customizations: Cust,
  trimWidth: number,
  trimHeight: number,
): CanvasElement[] {
  const margin = trimWidth * 0.08;
  const cw = trimWidth - margin * 2;

  switch (templateId) {
    case "t-cover-front": {
      const font = c(customizations, "fontFamily", "Georgia");
      const fill = c(customizations, "titleColor", "#1a1a1a");
      return [
        txt(
          {
            text: c(customizations, "title", "My Journal"),
            x: margin,
            y: trimHeight * 0.38,
            width: cw,
            height: trimHeight * 0.1,
            fontFamily: font,
            fontSize: trimWidth * 0.04,
            fontWeight: "bold",
            fill,
            align: "center",
          },
          0,
        ),
        txt(
          {
            text: c(customizations, "subtitle", "A Year of Reflection"),
            x: margin,
            y: trimHeight * 0.5,
            width: cw,
            height: trimHeight * 0.06,
            fontFamily: font,
            fontSize: trimWidth * 0.022,
            fill: c(customizations, "accentColor", "#555555"),
            align: "center",
          },
          1,
        ),
        txt(
          {
            text: c(customizations, "year", "2026"),
            x: margin,
            y: trimHeight * 0.58,
            width: cw,
            height: trimHeight * 0.05,
            fontFamily: font,
            fontSize: trimWidth * 0.018,
            fill: c(customizations, "accentColor", "#555555"),
            align: "center",
          },
          2,
        ),
      ];
    }

    case "t-cover-back": {
      const font = c(customizations, "fontFamily", "Georgia");
      return [
        txt(
          {
            text: c(customizations, "brand", "Musk Journal"),
            x: margin,
            y: trimHeight * 0.1,
            width: cw,
            height: trimHeight * 0.08,
            fontFamily: font,
            fontSize: trimWidth * 0.032,
            fontWeight: "bold",
            align: "center",
          },
          0,
        ),
        txt(
          {
            text: c(customizations, "tagline", "Crafted for mindful living"),
            x: margin,
            y: trimHeight * 0.2,
            width: cw,
            height: trimHeight * 0.05,
            fontFamily: font,
            fontSize: trimWidth * 0.02,
            fill: "#555555",
            align: "center",
          },
          1,
        ),
        shape(
          {
            x: margin,
            y: trimHeight * 0.78,
            width: cw * 0.4,
            height: trimHeight * 0.12,
            shapeType: "rect",
            fill: "#eeeeee",
            stroke: "#cccccc",
          } as Partial<CanvasElement>,
          2,
        ),
        txt(
          {
            text: "ISBN / Barcode",
            x: margin,
            y: trimHeight * 0.78,
            width: cw * 0.4,
            height: trimHeight * 0.12,
            fontSize: trimWidth * 0.016,
            fill: "#aaaaaa",
            align: "center",
          },
          3,
        ),
      ];
    }

    case "t-belongs-to": {
      const font = c(customizations, "fontFamily", "Georgia");
      return [
        txt(
          {
            text: c(customizations, "heading", "This Book Belongs To"),
            x: margin,
            y: trimHeight * 0.33,
            width: cw,
            height: trimHeight * 0.08,
            fontFamily: font,
            fontSize: trimWidth * 0.03,
            fontWeight: "bold",
            align: "center",
          },
          0,
        ),
        lines(
          {
            x: margin,
            y: trimHeight * 0.44,
            width: cw,
            height: trimHeight * 0.06,
            lineCount: 1,
            lineSpacing: trimHeight * 0.06,
          },
          1,
        ),
        txt(
          {
            text: "Name",
            x: margin,
            y: trimHeight * 0.51,
            width: cw * 0.3,
            height: trimHeight * 0.04,
            fontSize: trimWidth * 0.016,
            fill: "#888888",
          },
          2,
        ),
        lines(
          {
            x: margin,
            y: trimHeight * 0.58,
            width: cw,
            height: trimHeight * 0.06,
            lineCount: 1,
            lineSpacing: trimHeight * 0.06,
          },
          3,
        ),
        txt(
          {
            text: "If found, please return to:",
            x: margin,
            y: trimHeight * 0.65,
            width: cw,
            height: trimHeight * 0.04,
            fontSize: trimWidth * 0.016,
            fill: "#888888",
          },
          4,
        ),
      ];
    }

    case "t-table-of-contents": {
      const font = c(customizations, "fontFamily", "Georgia");
      const elements: CanvasElement[] = [
        txt(
          {
            text: c(customizations, "title", "Contents"),
            x: margin,
            y: margin,
            width: cw,
            height: trimHeight * 0.08,
            fontFamily: font,
            fontSize: trimWidth * 0.035,
            fontWeight: "bold",
            align: "center",
          },
          0,
        ),
        shape(
          {
            x: margin,
            y: margin + trimHeight * 0.09,
            width: cw,
            height: 2,
            shapeType: "divider",
            fill: "#000000",
            stroke: "#000000",
          } as Partial<CanvasElement>,
          1,
        ),
      ];
      const rowHeight = trimHeight * 0.055;
      const startY = margin + trimHeight * 0.12;
      const sections = [
        "Introduction",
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
      sections.forEach((sec, i) => {
        elements.push(
          txt(
            {
              text: sec,
              x: margin,
              y: startY + i * rowHeight,
              width: cw * 0.7,
              height: rowHeight,
              fontSize: trimWidth * 0.018,
            },
            2 + i,
          ),
          txt(
            {
              text: "...",
              x: margin + cw * 0.7,
              y: startY + i * rowHeight,
              width: cw * 0.3,
              height: rowHeight,
              fontSize: trimWidth * 0.018,
              align: "right",
            },
            2 + i,
          ),
        );
      });
      return elements;
    }

    case "t-section-divider": {
      const font = c(customizations, "fontFamily", "Georgia");
      const fill = c(customizations, "titleColor", "#1a1a1a");
      return [
        shape(
          {
            x: margin,
            y: trimHeight * 0.42,
            width: cw,
            height: 2,
            shapeType: "divider",
            fill: "#000000",
            stroke: "#000000",
          } as Partial<CanvasElement>,
          0,
        ),
        txt(
          {
            text: c(customizations, "title", "January"),
            x: margin,
            y: trimHeight * 0.44,
            width: cw,
            height: trimHeight * 0.1,
            fontFamily: font,
            fontSize: trimWidth * 0.05,
            fontWeight: "bold",
            fill,
            align: "center",
          },
          1,
        ),
        txt(
          {
            text: c(customizations, "subtitle", "2026"),
            x: margin,
            y: trimHeight * 0.55,
            width: cw,
            height: trimHeight * 0.05,
            fontFamily: font,
            fontSize: trimWidth * 0.022,
            fill: "#555555",
            align: "center",
          },
          2,
        ),
        shape(
          {
            x: margin,
            y: trimHeight * 0.62,
            width: cw,
            height: 2,
            shapeType: "divider",
            fill: "#000000",
            stroke: "#000000",
          } as Partial<CanvasElement>,
          3,
        ),
      ];
    }

    case "t-gratitude": {
      const font = c(customizations, "fontFamily", "Georgia");
      const prompts = [
        c(customizations, "prompt1", "Three things I'm grateful for today:"),
        c(customizations, "prompt2", "Today's affirmation:"),
        c(customizations, "prompt3", "Evening reflection:"),
      ];
      const linesPerSection = 4;
      const lineSpacing = trimHeight * 0.028;
      const sectionHeight = linesPerSection * lineSpacing;
      const promptHeight = trimHeight * 0.05;
      const blockHeight = promptHeight + sectionHeight + trimHeight * 0.02;
      const startY = margin + trimHeight * 0.12;
      const elements: CanvasElement[] = [
        txt(
          {
            text: c(customizations, "title", "Today I Am Grateful For"),
            x: margin,
            y: margin,
            width: cw,
            height: trimHeight * 0.08,
            fontFamily: font,
            fontSize: trimWidth * 0.03,
            fontWeight: "bold",
            align: "center",
          },
          0,
        ),
        txt(
          {
            text: "Date: _______________",
            x: margin,
            y: margin + trimHeight * 0.09,
            width: cw,
            height: trimHeight * 0.04,
            fontSize: trimWidth * 0.016,
            fill: "#888888",
          },
          1,
        ),
      ];
      prompts.forEach((prompt, i) => {
        const y = startY + i * blockHeight;
        elements.push(
          txt(
            {
              text: prompt,
              x: margin,
              y,
              width: cw,
              height: promptHeight,
              fontFamily: font,
              fontSize: trimWidth * 0.018,
              fontWeight: "bold",
            },
            2 + i * 2,
          ),
          lines(
            {
              x: margin,
              y: y + promptHeight,
              width: cw,
              height: sectionHeight,
              lineCount: linesPerSection,
              lineSpacing,
            },
            3 + i * 2,
          ),
        );
      });
      return elements;
    }

    case "t-daily-combined": {
      const font = c(customizations, "fontFamily", "Georgia");
      const sections = [
        {
          label: "Morning",
          prompt: c(customizations, "morningPrompt", "Today's top priorities:"),
        },
        { label: "Afternoon", prompt: "Schedule & tasks:" },
        {
          label: "Evening",
          prompt: c(customizations, "eveningPrompt", "What went well today:"),
        },
      ];
      const lineSpacing = trimHeight * 0.026;
      const linesPerSection = 5;
      const sectionH = linesPerSection * lineSpacing;
      const headerH = trimHeight * 0.045;
      const promptH = trimHeight * 0.04;
      const blockH = headerH + promptH + sectionH + trimHeight * 0.02;
      const startY = margin + trimHeight * 0.12;
      const elements: CanvasElement[] = [
        txt(
          {
            text: "Daily Journal",
            x: margin,
            y: margin,
            width: cw,
            height: trimHeight * 0.08,
            fontFamily: font,
            fontSize: trimWidth * 0.03,
            fontWeight: "bold",
            align: "center",
          },
          0,
        ),
        txt(
          {
            text: "Date: _______________",
            x: margin,
            y: margin + trimHeight * 0.09,
            width: cw,
            height: trimHeight * 0.04,
            fontSize: trimWidth * 0.016,
            fill: "#888888",
          },
          1,
        ),
      ];
      sections.forEach((sec, i) => {
        const y = startY + i * blockH;
        elements.push(
          txt(
            {
              text: sec.label,
              x: margin,
              y,
              width: cw,
              height: headerH,
              fontFamily: font,
              fontSize: trimWidth * 0.022,
              fontWeight: "bold",
            },
            2 + i * 3,
          ),
          txt(
            {
              text: sec.prompt,
              x: margin,
              y: y + headerH,
              width: cw,
              height: promptH,
              fontSize: trimWidth * 0.016,
              fill: "#555555",
            },
            3 + i * 3,
          ),
          lines(
            {
              x: margin,
              y: y + headerH + promptH,
              width: cw,
              height: sectionH,
              lineCount: linesPerSection,
              lineSpacing,
            },
            4 + i * 3,
          ),
        );
      });
      return elements;
    }

    case "t-intentions": {
      const font = c(customizations, "fontFamily", "Georgia");
      const lineSpacing = trimHeight * 0.03;
      const linesCount = 8;
      const linesH = linesCount * lineSpacing;
      return [
        txt(
          {
            text: c(customizations, "title", "My Intentions"),
            x: margin,
            y: margin,
            width: cw,
            height: trimHeight * 0.08,
            fontFamily: font,
            fontSize: trimWidth * 0.03,
            fontWeight: "bold",
            align: "center",
          },
          0,
        ),
        txt(
          {
            text: "Date: _______________",
            x: margin,
            y: margin + trimHeight * 0.09,
            width: cw,
            height: trimHeight * 0.04,
            fontSize: trimWidth * 0.016,
            fill: "#888888",
          },
          1,
        ),
        txt(
          {
            text: c(customizations, "prompt", "This year, I intend to..."),
            x: margin,
            y: margin + trimHeight * 0.15,
            width: cw,
            height: trimHeight * 0.05,
            fontFamily: font,
            fontSize: trimWidth * 0.02,
            fontWeight: "bold",
          },
          2,
        ),
        lines(
          {
            x: margin,
            y: margin + trimHeight * 0.21,
            width: cw,
            height: linesH,
            lineCount: linesCount,
            lineSpacing,
          },
          3,
        ),
        txt(
          {
            text: "I commit to these intentions by:",
            x: margin,
            y: margin + trimHeight * 0.21 + linesH + trimHeight * 0.04,
            width: cw,
            height: trimHeight * 0.05,
            fontFamily: font,
            fontSize: trimWidth * 0.018,
            fontWeight: "bold",
          },
          4,
        ),
        lines(
          {
            x: margin,
            y: margin + trimHeight * 0.21 + linesH + trimHeight * 0.1,
            width: cw,
            height: linesCount * lineSpacing,
            lineCount: linesCount,
            lineSpacing,
          },
          5,
        ),
      ];
    }

    case "t-reflection": {
      const font = c(customizations, "fontFamily", "Georgia");
      const lineSpacing = trimHeight * 0.028;
      const linesCount = 18;
      return [
        txt(
          {
            text: "Reflection",
            x: margin,
            y: margin,
            width: cw,
            height: trimHeight * 0.08,
            fontFamily: font,
            fontSize: trimWidth * 0.03,
            fontWeight: "bold",
            align: "center",
          },
          0,
        ),
        txt(
          {
            text: "Date: _______________",
            x: margin,
            y: margin + trimHeight * 0.09,
            width: cw,
            height: trimHeight * 0.04,
            fontSize: trimWidth * 0.016,
            fill: "#888888",
          },
          1,
        ),
        txt(
          {
            text: c(customizations, "prompt", "What's on my mind today..."),
            x: margin,
            y: margin + trimHeight * 0.15,
            width: cw,
            height: trimHeight * 0.05,
            fontFamily: font,
            fontSize: trimWidth * 0.02,
            fontWeight: "bold",
          },
          2,
        ),
        lines(
          {
            x: margin,
            y: margin + trimHeight * 0.21,
            width: cw,
            height: linesCount * lineSpacing,
            lineCount: linesCount,
            lineSpacing,
          },
          3,
        ),
      ];
    }

    case "t-weekly-planner": {
      const font = c(customizations, "fontFamily", "Georgia");
      const days = [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ];
      const headerH = trimHeight * 0.08;
      const goalH = trimHeight * 0.06;
      const usableH = trimHeight - margin * 2 - headerH - goalH;
      const dayH = usableH / 7;
      const labelH = trimHeight * 0.035;
      const linesH = dayH - labelH - trimHeight * 0.01;
      const lineSpacing = linesH / 3;
      const elements: CanvasElement[] = [
        txt(
          {
            text: c(customizations, "title", "Weekly Plan"),
            x: margin,
            y: margin,
            width: cw,
            height: headerH,
            fontFamily: font,
            fontSize: trimWidth * 0.03,
            fontWeight: "bold",
            align: "center",
          },
          0,
        ),
        txt(
          {
            text: c(customizations, "goalPrompt", "This week's focus:"),
            x: margin,
            y: margin + headerH,
            width: cw,
            height: goalH * 0.4,
            fontFamily: font,
            fontSize: trimWidth * 0.018,
            fontWeight: "bold",
          },
          1,
        ),
        lines(
          {
            x: margin,
            y: margin + headerH + goalH * 0.4,
            width: cw,
            height: goalH * 0.6,
            lineCount: 1,
            lineSpacing: goalH * 0.6,
          },
          2,
        ),
      ];
      const startY = margin + headerH + goalH;
      days.forEach((day, i) => {
        const y = startY + i * dayH;
        elements.push(
          txt(
            {
              text: day,
              x: margin,
              y,
              width: cw,
              height: labelH,
              fontFamily: font,
              fontSize: trimWidth * 0.018,
              fontWeight: "bold",
            },
            3 + i * 2,
          ),
          lines(
            {
              x: margin,
              y: y + labelH,
              width: cw,
              height: linesH,
              lineCount: 3,
              lineSpacing,
            },
            4 + i * 2,
          ),
        );
      });
      return elements;
    }

    case "t-monthly-tracker": {
      const font = c(customizations, "fontFamily", "Georgia");
      const cols = 5;
      const rows = 6;
      const cellW = cw / cols;
      const gridStartY = margin + trimHeight * 0.14;
      const gridH = trimHeight - gridStartY - margin;
      const cellH = gridH / rows;
      const elements: CanvasElement[] = [
        txt(
          {
            text: c(customizations, "title", "Monthly Habits"),
            x: margin,
            y: margin,
            width: cw,
            height: trimHeight * 0.08,
            fontFamily: font,
            fontSize: trimWidth * 0.03,
            fontWeight: "bold",
            align: "center",
          },
          0,
        ),
        txt(
          {
            text: "Month: _______________",
            x: margin,
            y: margin + trimHeight * 0.09,
            width: cw,
            height: trimHeight * 0.04,
            fontSize: trimWidth * 0.016,
            fill: "#888888",
          },
          1,
        ),
      ];
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const day = row * cols + col + 1;
          if (day > 31) break;
          elements.push(
            shape(
              {
                x: margin + col * cellW + 4,
                y: gridStartY + row * cellH + 4,
                width: cellW - 8,
                height: cellH - 8,
                shapeType: "rect",
                fill: "#f9f9f9",
                stroke: "#dddddd",
                strokeWidth: 1,
              } as Partial<CanvasElement>,
              2,
            ),
            txt(
              {
                text: String(day),
                x: margin + col * cellW + 4,
                y: gridStartY + row * cellH + 4,
                width: cellW * 0.4,
                height: cellH * 0.35,
                fontSize: trimWidth * 0.014,
                fill: "#aaaaaa",
              },
              3,
            ),
          );
        }
      }
      return elements;
    }

    case "t-monthly-review": {
      const font = c(customizations, "fontFamily", "Georgia");
      const prompts = [
        c(customizations, "winsPrompt", "This month's wins:"),
        c(customizations, "lessonsPrompt", "Lessons learned:"),
        c(customizations, "goalsPrompt", "Goals for next month:"),
      ];
      const lineSpacing = trimHeight * 0.028;
      const linesPerSection = 5;
      const sectionH = linesPerSection * lineSpacing;
      const promptH = trimHeight * 0.05;
      const blockH = promptH + sectionH + trimHeight * 0.03;
      const startY = margin + trimHeight * 0.12;
      const elements: CanvasElement[] = [
        txt(
          {
            text: "Monthly Review",
            x: margin,
            y: margin,
            width: cw,
            height: trimHeight * 0.08,
            fontFamily: font,
            fontSize: trimWidth * 0.03,
            fontWeight: "bold",
            align: "center",
          },
          0,
        ),
        txt(
          {
            text: "Month: _______________",
            x: margin,
            y: margin + trimHeight * 0.09,
            width: cw,
            height: trimHeight * 0.04,
            fontSize: trimWidth * 0.016,
            fill: "#888888",
          },
          1,
        ),
      ];
      prompts.forEach((prompt, i) => {
        const y = startY + i * blockH;
        elements.push(
          txt(
            {
              text: prompt,
              x: margin,
              y,
              width: cw,
              height: promptH,
              fontFamily: font,
              fontSize: trimWidth * 0.018,
              fontWeight: "bold",
            },
            2 + i * 2,
          ),
          lines(
            {
              x: margin,
              y: y + promptH,
              width: cw,
              height: sectionH,
              lineCount: linesPerSection,
              lineSpacing,
            },
            3 + i * 2,
          ),
        );
      });
      return elements;
    }

    case "t-quote-page": {
      const font = c(customizations, "fontFamily", "Georgia");
      return [
        shape(
          {
            x: margin,
            y: trimHeight * 0.28,
            width: trimWidth * 0.012,
            height: trimHeight * 0.25,
            shapeType: "rect",
            fill: c(customizations, "accentColor", "#888888"),
            stroke: "transparent",
          } as Partial<CanvasElement>,
          0,
        ),
        txt(
          {
            text: `"${c(customizations, "quote", "The only way to do great work is to love what you do.")}"`,
            x: margin + trimWidth * 0.04,
            y: trimHeight * 0.28,
            width: cw - trimWidth * 0.04,
            height: trimHeight * 0.28,
            fontFamily: font,
            fontSize: trimWidth * 0.028,
            fontStyle: "italic",
            align: "left",
            lineHeight: 1.6,
          },
          1,
        ),
        txt(
          {
            text: `— ${c(customizations, "author", "Steve Jobs")}`,
            x: margin + trimWidth * 0.04,
            y: trimHeight * 0.58,
            width: cw - trimWidth * 0.04,
            height: trimHeight * 0.06,
            fontFamily: font,
            fontSize: trimWidth * 0.02,
            fill: "#555555",
            align: "right",
          },
          2,
        ),
      ];
    }

    case "t-notes-themed": {
      const lineSpacing = trimHeight * 0.028;
      const linesCount = 22;
      return [
        txt(
          {
            text: c(customizations, "title", "Notes"),
            x: margin,
            y: margin,
            width: cw,
            height: trimHeight * 0.08,
            fontSize: trimWidth * 0.03,
            fontWeight: "bold",
            align: "center",
          },
          0,
        ),
        shape(
          {
            x: margin,
            y: margin + trimHeight * 0.09,
            width: cw,
            height: 2,
            shapeType: "divider",
            fill: "#000000",
            stroke: "#000000",
          } as Partial<CanvasElement>,
          1,
        ),
        lines(
          {
            x: margin,
            y: margin + trimHeight * 0.12,
            width: cw,
            height: linesCount * lineSpacing,
            lineCount: linesCount,
            lineSpacing,
          },
          2,
        ),
      ];
    }

    case "t-how-to-use": {
      const paragraphs = c(
        customizations,
        "content",
        "Welcome to your journal. Take a few minutes each day to reflect, write, and grow.",
      )
        .split(". ")
        .filter(Boolean);
      const elements: CanvasElement[] = [
        txt(
          {
            text: "How to Use This Journal",
            x: margin,
            y: margin,
            width: cw,
            height: trimHeight * 0.08,
            fontSize: trimWidth * 0.03,
            fontWeight: "bold",
            align: "center",
          },
          0,
        ),
        shape(
          {
            x: margin,
            y: margin + trimHeight * 0.09,
            width: cw,
            height: 2,
            shapeType: "divider",
            fill: "#000000",
            stroke: "#000000",
          } as Partial<CanvasElement>,
          1,
        ),
      ];
      const paraH = trimHeight * 0.07;
      paragraphs.forEach((para, i) => {
        elements.push(
          txt(
            {
              text: para.endsWith(".") ? para : `${para}.`,
              x: margin,
              y: margin + trimHeight * 0.12 + i * paraH,
              width: cw,
              height: paraH,
              fontSize: trimWidth * 0.018,
              lineHeight: 1.6,
            },
            2 + i,
          ),
        );
      });
      return elements;
    }

    case "t-year-review": {
      const font = c(customizations, "fontFamily", "Georgia");
      const months = [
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
      const headerH = trimHeight * 0.08;
      const promptH = trimHeight * 0.05;
      const linesH = trimHeight * 0.04;
      const rowH =
        (trimHeight - margin * 2 - headerH - promptH * 2 - linesH * 2) / 12;
      const monthLabelH = rowH * 0.45;
      const monthLineH = rowH * 0.45;
      const monthLineSpacing = monthLineH;
      const startY = margin + headerH + promptH + linesH + trimHeight * 0.02;
      const elements: CanvasElement[] = [
        txt(
          {
            text: c(customizations, "title", "Year in Review"),
            x: margin,
            y: margin,
            width: cw,
            height: headerH,
            fontFamily: font,
            fontSize: trimWidth * 0.03,
            fontWeight: "bold",
            align: "center",
          },
          0,
        ),
        txt(
          {
            text: c(
              customizations,
              "highlightsPrompt",
              "My biggest highlights:",
            ),
            x: margin,
            y: margin + headerH,
            width: cw,
            height: promptH,
            fontFamily: font,
            fontSize: trimWidth * 0.018,
            fontWeight: "bold",
          },
          1,
        ),
        lines(
          {
            x: margin,
            y: margin + headerH + promptH,
            width: cw,
            height: linesH,
            lineCount: 1,
            lineSpacing: linesH,
          },
          2,
        ),
        txt(
          {
            text: c(customizations, "growthPrompt", "How I've grown:"),
            x: margin,
            y: margin + headerH + promptH + linesH + trimHeight * 0.01,
            width: cw,
            height: promptH,
            fontFamily: font,
            fontSize: trimWidth * 0.018,
            fontWeight: "bold",
          },
          3,
        ),
        lines(
          {
            x: margin,
            y: margin + headerH + promptH * 2 + linesH + trimHeight * 0.01,
            width: cw,
            height: linesH,
            lineCount: 1,
            lineSpacing: linesH,
          },
          4,
        ),
      ];
      months.forEach((month, i) => {
        const y = startY + i * rowH;
        elements.push(
          txt(
            {
              text: month,
              x: margin,
              y,
              width: cw * 0.22,
              height: monthLabelH,
              fontFamily: font,
              fontSize: trimWidth * 0.016,
              fontWeight: "bold",
            },
            5 + i * 2,
          ),
          lines(
            {
              x: margin + cw * 0.24,
              y,
              width: cw * 0.76,
              height: monthLineH,
              lineCount: 1,
              lineSpacing: monthLineSpacing,
            },
            6 + i * 2,
          ),
        );
      });
      return elements;
    }

    default:
      return [];
  }
}
