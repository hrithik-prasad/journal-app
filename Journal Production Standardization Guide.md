# Journal Production Standardization Guide

*How to build a repeatable, consistent, scalable journal creation system*

---

## 1. Can You Use Figma? — The Honest Answer

**Yes, but with important caveats.**

Figma is a screen-design tool first. It was built for UI/UX, not print. That said, many designers are successfully using it for print products like journals, planners, business cards, and packaging — especially with the help of plugins. Here's the breakdown:

### What Figma Does Well for Journals

**Component system.** This is Figma's killer feature for your use case. You can build every journal page element once (header blocks, prompt boxes, lined areas, mood trackers, checkboxes, quote sections) as reusable components. Change the master component, and every instance updates across every journal. This alone makes Figma worth considering.

**Design system / style tokens.** You can define your entire brand — color palettes, typography scales, spacing values — as Figma styles and variables. When you create a new journal collection, you swap the style tokens and the whole thing re-themes instantly.

**Collaboration.** If you ever bring on another designer or work with a VA, Figma's real-time collaboration and version history is unmatched.

**Community templates.** Figma has 100+ free planner templates you can study and adapt to learn layout patterns.

### Where Figma Falls Short for Print

**No native CMYK support.** Figma works in RGB. Print requires CMYK color mode for accurate color reproduction. You'll need to convert to CMYK at export, which can shift your colors (especially warm tones, golds, and deep greens).

**No native bleed/crop marks.** Print-ready PDFs need 0.125" (3mm) bleed and trim marks. Figma doesn't generate these natively — you'll need the **PrintX** plugin or a similar tool to add them at export.

**No master pages / auto-pagination.** Unlike InDesign, Figma has no concept of "master pages" that auto-apply headers, footers, and page numbers across 120+ pages. You'd have to manually create each page or use clever component nesting.

**PDF export is basic.** Figma's native PDF export doesn't support press-quality settings, embedded fonts control, or print-specific PDF/X standards that professional printers expect.

**Verdict:** Figma is excellent for *designing* your journal system (components, styles, layouts) and good enough for *producing* digital/printable PDFs for Etsy. For Amazon KDP or professional offset printing, you'll want to do final production in a print-native tool.

---

## 2. The Right Tool for Each Job — Recommended Stack

There's no single perfect tool. The industry standard is to use different tools for different stages. Here's what I recommend:

### The Ideal 2-Tool Workflow

| Stage | Tool | Why |
|---|---|---|
| **Design system + layout design** | **Figma** | Best component system, fastest iteration, great for building your reusable library |
| **Final print production** | **Affinity Publisher 2** | One-time $70 purchase, full CMYK, master pages, bleed/crops, PDF/X export, no subscription |

This combo gives you Figma's design flexibility for creating and iterating, with Affinity's print-production power for final output. You design in Figma, then bring final assets into Affinity for print-ready production.

### Alternative Stacks (Depending on Your Situation)

**Budget-friendly:** Canva Pro ($13/month) — Canva handles both design and print export reasonably well. It has templates, brand kits, and can export print-ready PDFs with bleed. The trade-off is less control over typography and spacing, and your designs will look more "template-y" unless you're very intentional. Good for getting started quickly, but you'll outgrow it.

**Industry gold standard:** Adobe InDesign ($23/month) — This is what professional book designers and publishers use. Master pages, paragraph/character styles, auto-pagination, data merge (for personalizing journals), CMYK, spot colors, PDF/X — everything. The learning curve is steep and the subscription cost adds up, but if you're planning to produce hundreds of journal variants, it's the most powerful option.

**All-in-one KDP-focused:** Book Bolt ($10/month) — Specifically built for Amazon KDP low-content books. Has built-in cover creator with correct KDP dimensions, interior designer, and niche research tools. Less design flexibility, but removes all the guesswork around print specs.

**Figma-only (with plugins):** If you want to stay entirely in Figma, install the **PrintX** plugin for bleed, crop marks, and print-ready export. It won't match InDesign quality, but it's workable for Etsy digital products and basic KDP submissions.

### My Recommendation for You

Since you already seem comfortable with visual design tools and your current designs show strong aesthetic sense, I'd go with **Figma (for design system + layout) → Affinity Publisher 2 (for print production)**. It's the best balance of flexibility, cost, and professional output quality.

---

## 3. Building Your Journal Design System — The Core Framework

This is where standardization actually happens. A design system means you're not starting from scratch for every journal — you're assembling pre-built, pre-approved pieces.

### Step 1: Define Your Design Tokens

Design tokens are the foundational values that every journal draws from. Set these up as Figma styles/variables:

**Typography Scale**

| Token Name | Usage | Example |
|---|---|---|
| `heading-display` | Journal cover titles | Playfair Display, 48pt |
| `heading-section` | Interior section headers ("SELF REFLECTION", "MY DAILY TASK") | Montserrat Bold, 18pt |
| `heading-prompt` | Prompt labels ("I'm grateful for:", "Things To Do") | Lora Italic, 12pt |
| `body-lines` | Lined writing areas | Spacing: 28pt line height |
| `caption` | Small labels, dates, page numbers | Montserrat Light, 8pt |
| `accent-script` | Decorative script text on covers | Sacramento / Great Vibes, varies |

Pick 2–3 font families maximum across your entire brand. One serif (for elegance), one sans-serif (for clarity), and optionally one script (for cover accents). Use these everywhere — never introduce a random new font.

**Color Collections (per aesthetic)**

Define each collection as a named palette:

| Collection | Background | Primary Text | Accent 1 | Accent 2 | Lines/Borders |
|---|---|---|---|---|---|
| Botanical Noir | #0A0A0A | #FFFFFF | #C9A84C (gold) | #8B2E3B (burgundy) | #333333 |
| Soft & Serene | #FAF7F2 | #4A4A4A | #7EB5B2 (sage) | #D4A59A (blush) | #E0D5C7 |
| Modern Minimal | #F5F3EF | #1A1A1A | #8B7D6B (warm taupe) | #FFFFFF | #D1C9BE |
| Vintage Soul | #E8DDD0 | #3D3228 | #8B6F4E (brown) | #C4A882 (tan) | #B8A992 |

When you start a new journal, you pick a collection and every component inherits the right colors automatically.

**Spacing System**

Use a consistent spacing scale based on an 8pt grid:

| Token | Value | Usage |
|---|---|---|
| `space-xs` | 4px | Tight gaps (between checkbox and text) |
| `space-sm` | 8px | Inner padding in small boxes |
| `space-md` | 16px | Standard padding, gaps between sections |
| `space-lg` | 24px | Section separators |
| `space-xl` | 32px | Page margins from content edge |
| `space-2xl` | 48px | Major section breaks |

### Step 2: Build Your Component Library

Create these as Figma components with variants. Each component should work with any color collection.

**Cover Components**

| Component | Variants | Notes |
|---|---|---|
| `Cover/Title Block` | Centered, Left-aligned, Stacked | Title + subtitle + decorative divider |
| `Cover/Border Frame` | Simple line, Ornate, Rounded | Decorative border options |
| `Cover/Background` | Solid, Gradient, Textured | Accepts any color token |
| `Cover/Illustration Slot` | Top-left, Bottom-right, Full-bleed, Corner pair | Placeholder for floral/butterfly/abstract art |
| `Cover/Year Badge` | Pill, Banner, Minimal | "2026 edition" style badge |

**Interior Page Components**

| Component | Variants | Notes |
|---|---|---|
| `Page/Header` | Date only, Date + Day bubbles, Title + Date | Top section of any page |
| `Prompt/Text Block` | With label, Without label | "I'm grateful for:" + lines |
| `Prompt/List Block` | Checkboxes, Bullets, Numbered | To-do lists, gratitude lists |
| `Prompt/Grid Tracker` | 7-day, 30-day, 12-month | Habit trackers, mood grids |
| `Prompt/Rating Scale` | Stars, Emoji faces, Number scale, Fill bar | Mood/day rating systems |
| `Prompt/Free Write` | Lined, Dotted, Blank | Large open writing area |
| `Section/Quote` | Centered, Left-aligned with bar | Inspirational quote between sections |
| `Section/Divider` | Line, Decorative, Whitespace | Visual separation |
| `Page/Footer` | Page number, Branding, Quote | Bottom of every page |
| `Page/Belongs To` | Standard, Themed | "This book belongs to" with matching style |
| `Page/Section Title` | Full-page, Half-page | Monthly dividers, section starts |

**Utility Components**

| Component | Usage |
|---|---|
| `Bleed Guide` | 0.125" bleed area (toggle visibility for export) |
| `Safe Zone` | Content area inside trim + margins |
| `Spine Calculator` | Auto-sizes based on page count |

### Step 3: Create Page Templates (Master Layouts)

Assemble components into full page layouts. These become your "master pages" — pre-built templates you clone and customize.

**Essential page templates every journal needs:**

| Template | Description | Reuse Frequency |
|---|---|---|
| `T-Cover-Front` | Front cover layout | 1x per journal |
| `T-Cover-Back` | Back cover with barcode area + blurb | 1x per journal |
| `T-Belongs-To` | Ownership page | 1x per journal |
| `T-How-To-Use` | Instructions/welcome page | 1x per journal |
| `T-Intentions` | "My goals/intentions for this journal" | 1x per journal |
| `T-Table-Of-Contents` | Simple TOC for sections | 1x per journal |
| `T-Section-Divider` | Monthly or section title page | 12x for monthly journals |
| `T-Daily-AM` | Morning journal page | Repeating |
| `T-Daily-PM` | Evening reflection page | Repeating |
| `T-Daily-Combined` | All-in-one daily page | Repeating |
| `T-Weekly-Spread` | Week-at-a-glance | Repeating |
| `T-Monthly-Review` | Month reflection/review | 12x |
| `T-Tracker-Grid` | Habit/mood tracker grid | 12x |
| `T-Notes-Themed` | Themed free-write page | As needed |
| `T-Quote-Page` | Full-page inspirational quote | As needed |
| `T-Year-Review` | End-of-year reflection spread | 1x |

---

## 4. The Production Pipeline — From Idea to Sellable Product

Here's the step-by-step workflow for creating any new journal, once your design system is built:

```
STEP 1: Define the product
   ├── Purpose (gratitude, planner, reading log, etc.)
   ├── Target audience (women 25-40, students, professionals, etc.)
   ├── Page count (KDP common sizes: 120, 160, 200 pages)
   ├── Trim size (most popular: 6"x9" or 5.5"x8.5")
   └── Aesthetic collection (Botanical Noir, Soft & Serene, etc.)

STEP 2: Assemble in Figma
   ├── Duplicate your "Journal Starter" template file
   ├── Apply the chosen color collection (swap variables)
   ├── Select and arrange page templates
   ├── Customize prompts and text for this journal's theme
   ├── Add unique illustrations/artwork for cover
   └── Internal review: check every page for consistency

STEP 3: Export for production
   ├── Export cover as high-res PNG/PDF (300 DPI, with bleed)
   ├── Export interior pages as print-ready PDF
   ├── If using Affinity: import Figma exports → add CMYK + bleed + crops
   └── Run preflight check (correct dimensions, fonts embedded, bleed present)

STEP 4: Platform-specific prep
   ├── KDP: Upload cover PDF + interior PDF to KDP cover creator
   ├── Etsy (digital): Package as downloadable PDF with instructions
   ├── Etsy (print): Use print-on-demand partner (Lulu, PrintFul)
   └── Generate mockup images for listings

STEP 5: Quality check
   ├── Order a proof copy (KDP offers this)
   ├── Check: colors accurate? Text readable? Margins safe?
   ├── Check: binding side has enough gutter margin?
   └── Approve or revise
```

---

## 5. Print Specifications Cheat Sheet

Keep this reference for every journal you produce:

### Amazon KDP Specs

| Spec | Value |
|---|---|
| Interior DPI | 300 DPI minimum |
| Color mode | RGB for KDP (they convert internally) |
| Bleed | 0.125" on all sides if images touch edge |
| No bleed | No extra margin needed if content stays inside |
| Gutter (binding side) | 0.375" minimum for books < 150 pages, 0.75" for 150-400 pages, 1" for 400+ pages |
| File format | PDF (interior), PDF or PNG (cover) |
| Cover dimensions | Use KDP Cover Calculator — varies by page count + trim size |

### Common Trim Sizes for Journals

| Size | Inches | Best For |
|---|---|---|
| 5" x 8" | Compact | Pocket journals, gratitude journals |
| 5.5" x 8.5" | Half-letter | General journals, popular on KDP |
| 6" x 9" | Standard | Most popular KDP size, versatile |
| 7" x 10" | Large | Planners, workbooks with lots of writing space |
| 8.5" x 11" | Full letter | Coloring books, large planners |

### Safe Margins

| Area | Minimum |
|---|---|
| Top margin | 0.5" |
| Bottom margin | 0.5" |
| Outside edge | 0.5" |
| Inside edge (gutter) | 0.75" (accounts for binding) |
| Keep critical content within | 0.25" from any trim edge |

---

## 6. Naming Conventions & File Organization

Consistency in how you name and organize files prevents chaos as your catalog grows.

### Folder Structure

```
/Journals
  /00_Design-System
    /Components (Figma component library)
    /Color-Palettes
    /Typography
    /Icons-Illustrations
  /01_Botanical-Noir (collection)
    /Gratitude-Journal
      /figma (design files)
      /exports (print-ready PDFs)
      /mockups (listing images)
      /listing-copy.txt
    /Self-Reflection-Journal
      /...
  /02_Soft-Serene (collection)
    /...
  /03_Modern-Minimal (collection)
    /...
  /04_Vintage-Soul (collection)
    /...
  /Assets
    /Illustrations
    /Textures
    /Mockup-Templates
    /Fonts (licensed copies)
```

### File Naming Convention

```
[Collection]-[JournalType]-[Element]-[Version].[ext]

Examples:
botanical-noir-gratitude-cover-v2.pdf
soft-serene-reading-interior-v1.pdf
modern-minimal-weekly-planner-mockup-01.png
vintage-soul-travel-listing-hero.jpg
```

---

## 7. Design Consistency Checklist

Run this checklist before finalizing any journal:

**Typography**
- [ ] Only using approved font families (max 3)
- [ ] Heading sizes match the type scale
- [ ] Line spacing on writing lines is consistent (28pt recommended)
- [ ] No orphaned single words on a line in headers

**Colors**
- [ ] All colors come from the chosen collection palette
- [ ] No random grays or blacks that aren't in the system
- [ ] Accent colors used consistently (same element = same color)
- [ ] Sufficient contrast between text and background

**Layout**
- [ ] All spacing follows the 8pt grid
- [ ] Page margins are print-safe (0.5" minimum, 0.75" gutter)
- [ ] Content alignment is consistent (left-aligned stays left, centered stays centered)
- [ ] Headers are in the same position on every repeating page

**Components**
- [ ] "This Book Belongs To" matches the journal's aesthetic
- [ ] Section dividers use the same style throughout
- [ ] All checkboxes/bullets are the same size and style
- [ ] Date fields use the same format everywhere

**Brand**
- [ ] Cover has consistent title treatment (font pairing, size, position)
- [ ] Back cover includes your brand name/logo/URL
- [ ] Interior pages have subtle brand presence (small footer or watermark)

**Print Readiness**
- [ ] Exported at 300 DPI
- [ ] Bleed area included if designs touch the edge
- [ ] No text or critical elements within 0.25" of trim edge
- [ ] File dimensions match chosen trim size exactly
- [ ] Gutter margin is sufficient for page count

---

## 8. Cost Summary

| Tool | Cost | Role |
|---|---|---|
| Figma (free tier) | $0 | Design system, layout, components |
| Figma (Pro) | $15/month | If you need unlimited projects + libraries |
| Affinity Publisher 2 | $70 one-time | Print production, CMYK, PDF/X export |
| Book Bolt | $10/month | KDP research + cover calculator (optional) |
| Creative Fabrica | $4/month | Stock illustrations, fonts, textures (optional) |
| Canva Pro | $13/month | Quick mockups, social media assets (optional) |

**Minimum viable setup: Figma Free + Affinity Publisher 2 = $70 total (one-time)**

---

## 9. Summary

The single biggest thing that will transform your production is building a proper component library in Figma. Once you have 20–30 well-designed, reusable components and 4 color collections, creating a new journal goes from "start from scratch" to "assemble, customize, and export" — which can take under 2 hours instead of 2 days.

Your workflow should be: **Design once (components) → Assemble many (journals) → Export precisely (print-ready files) → List consistently (mockups + copy).**

That's how professional journal companies scale from 5 products to 50 to 500 without their quality or consistency dropping.
