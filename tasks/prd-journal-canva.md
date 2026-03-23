# PRD: Journal Canva — Full Design Suite

## Introduction

Transform Musk Journal from a form-based template editor into a full Canva-style visual design suite for creating printable journals. Users open a freeform canvas editor where they can drag, drop, resize, and style elements (text, writing lines, shapes, images, icons, backgrounds) on each journal page. Templates serve as starter layouts that pre-populate the canvas with editable elements. The final output is a high-quality, print-ready PDF suitable for services like Amazon KDP or Lulu.

**Problem:** The current editor is a form-based property panel — users fill in text fields and pick colors from dropdowns without seeing how their journal will actually look. There's no visual manipulation, no drag-drop, no spatial control. The experience feels like configuring settings, not designing a journal.

**Solution:** A visual canvas editor (like Canva, but purpose-built for journals) where users directly manipulate elements on the page. What you see is what you print.

## Goals

- Replace the existing form-based editors (`/journals/[slug]` and `/journals/[slug]/design`) with a single canvas editor
- Provide a Canva-like drag-drop design experience optimized for beginners
- Support full element suite: text boxes, writing lines, shapes, images, icons, stickers, backgrounds, borders
- Store page designs as a JSON element tree for undo/redo and future extensibility
- Export journals as high-quality print-ready PDFs at 300 DPI
- Support both "quick-start from preset" and "blank canvas" creation flows
- Maintain existing trim sizes (5.5x8.5, 6x9, 8.5x11) with correct pixel dimensions

## User Stories

### US-001: Canvas infrastructure — Konva.js setup + element model
**Description:** As a developer, I need the canvas rendering infrastructure so all subsequent features can build on it.

**Acceptance Criteria:**
- [ ] Install `konva` and `react-konva` packages
- [ ] Create `CanvasElement` TypeScript type: union of `TextElement | LineElement | ShapeElement | ImageElement | IconElement | BackgroundElement`
- [ ] Each element has: `id`, `type`, `x`, `y`, `width`, `height`, `rotation`, `zIndex`, `locked`, `opacity`, plus type-specific props
- [ ] Create `PageState` type: `{ id, elements: CanvasElement[], background }`
- [ ] Create `JournalCanvasState` type: `{ pages: PageState[], activePage: number, selectedElementId: string | null }`
- [ ] Render a Konva `Stage` + `Layer` at the correct trim-size pixel dimensions
- [ ] Canvas scales to fit viewport while maintaining aspect ratio
- [ ] Zoom controls: fit, 50%, 75%, 100%, 150% via buttons and pinch gesture
- [ ] Typecheck/lint passes

### US-002: Element selection, move, and resize
**Description:** As a user, I want to click elements to select them and drag to reposition or resize so I can lay out my journal page visually.

**Acceptance Criteria:**
- [ ] Click an element to select it — shows selection handles (8 resize handles + rotation handle)
- [ ] Drag selected element to reposition (snaps to grid at 10px increments, toggleable)
- [ ] Drag resize handles to scale element (holds aspect ratio with Shift key)
- [ ] Drag rotation handle to rotate element freely
- [ ] Click empty canvas area to deselect
- [ ] Multi-select with Shift+click — shows bounding box around group
- [ ] Delete key removes selected element(s)
- [ ] Typecheck/lint passes
- [ ] Verify in browser using dev-browser skill

### US-003: Smart alignment guides
**Description:** As a user, I want visual snap guides when moving elements so I can align things precisely without manual measurement.

**Acceptance Criteria:**
- [ ] Show horizontal/vertical guide lines when element edges or centers align with other elements
- [ ] Snap to page center (horizontal and vertical)
- [ ] Snap to page margins (configurable margin size, default 0.5 inches)
- [ ] Guide lines appear as thin magenta lines, disappear on drop
- [ ] Snapping can be toggled on/off with a toolbar button
- [ ] Typecheck/lint passes
- [ ] Verify in browser using dev-browser skill

### US-004: Text element — add, edit, style
**Description:** As a user, I want to add text boxes to my journal pages and style them with different fonts, sizes, and colors.

**Acceptance Criteria:**
- [ ] "Add Text" button in toolbar creates a new text box at page center
- [ ] Double-click text element to enter inline editing mode (editable text directly on canvas)
- [ ] Text toolbar appears when text is selected: font family, font size, bold, italic, underline, text color, alignment (L/C/R)
- [ ] Font picker shows the 8 existing JOURNAL_FONTS plus common system fonts
- [ ] Text wraps within the text box width
- [ ] Resizing the text box reflows text (not scaling text size)
- [ ] Typecheck/lint passes
- [ ] Verify in browser using dev-browser skill

### US-005: Writing lines element
**Description:** As a user, I want to add writing line groups to my journal pages for handwriting areas — this is the core journal element.

**Acceptance Criteria:**
- [ ] "Add Writing Lines" button creates a writing lines block on canvas
- [ ] Properties: line count (1-50), line spacing, line color, line style (solid/dashed/dotted), line thickness
- [ ] Writing lines element can be resized — line count adjusts to fill available height at the configured spacing
- [ ] Drag to reposition like any other element
- [ ] Typecheck/lint passes
- [ ] Verify in browser using dev-browser skill

### US-006: Shape elements — rectangles, circles, lines, dividers
**Description:** As a user, I want to add basic shapes to structure my journal pages with borders, boxes, and dividers.

**Acceptance Criteria:**
- [ ] Shape submenu in toolbar: rectangle, circle/ellipse, line, horizontal divider
- [ ] Shapes have properties: fill color, stroke color, stroke width, corner radius (rectangles), opacity
- [ ] Lines have start/end point handles for precise angle adjustment
- [ ] Shapes can be used as containers (visual grouping, no nesting logic needed)
- [ ] Typecheck/lint passes
- [ ] Verify in browser using dev-browser skill

### US-007: Image element — upload and place
**Description:** As a user, I want to upload images and place them on my journal pages for decorative elements, logos, or backgrounds.

**Acceptance Criteria:**
- [ ] "Add Image" button opens file picker (accepts PNG, JPG, SVG, WebP)
- [ ] Uploaded image appears on canvas at reasonable default size
- [ ] Images can be cropped via double-click (crop handles within element bounds)
- [ ] Image properties: opacity, border, corner radius, shadow
- [ ] Images stored locally in browser (IndexedDB or blob URLs) — not uploaded to server
- [ ] Warn if image resolution is below 150 DPI at placed size (print quality check)
- [ ] Max file size: 10MB per image
- [ ] Typecheck/lint passes
- [ ] Verify in browser using dev-browser skill

### US-008: Layer management
**Description:** As a user, I want to control which elements appear in front of or behind others.

**Acceptance Criteria:**
- [ ] Right-click context menu: "Bring to Front", "Send to Back", "Bring Forward", "Send Backward"
- [ ] Keyboard shortcuts: `]` forward, `[` backward, `Shift+]` to front, `Shift+[` to back
- [ ] Layer order persists in element `zIndex` within the JSON state
- [ ] Optional layers panel in sidebar showing element stack (toggle visibility)
- [ ] Typecheck/lint passes
- [ ] Verify in browser using dev-browser skill

### US-009: Undo/redo system
**Description:** As a user, I want to undo and redo changes so I can experiment freely without fear of losing work.

**Acceptance Criteria:**
- [ ] `Cmd+Z` to undo, `Cmd+Shift+Z` to redo
- [ ] Undo/redo buttons in toolbar with disabled state when at history boundary
- [ ] History stores snapshots of page element state (not full journal state)
- [ ] Supports at least 50 undo steps per page
- [ ] Actions that create history entries: move, resize, rotate, add, delete, edit text, change property
- [ ] Typecheck/lint passes

### US-010: Page management in canvas editor
**Description:** As a user, I want to navigate between pages, add new pages, reorder pages, and delete pages — all within the canvas editor.

**Acceptance Criteria:**
- [ ] Left sidebar shows vertical page thumbnail strip (scaled-down Konva renders)
- [ ] Click thumbnail to switch active page on canvas
- [ ] Drag thumbnails to reorder pages
- [ ] "+" button to add new page (blank or from template)
- [ ] Right-click thumbnail → "Duplicate Page", "Delete Page"
- [ ] Delete shows confirmation dialog
- [ ] Page count displayed in status bar
- [ ] Typecheck/lint passes
- [ ] Verify in browser using dev-browser skill

### US-011: Template-to-canvas conversion
**Description:** As a developer, I need to convert existing template definitions into canvas element trees so presets populate the canvas with editable elements.

**Acceptance Criteria:**
- [ ] Each existing template (17 templates) has a converter function: `templateToElements(templateId, customizations) → CanvasElement[]`
- [ ] Converter maps template atoms to canvas elements: `PageHeader` → text element, `WritingLines` → writing-lines element, `MoodSelector` → shape group, etc.
- [ ] Converted elements are fully editable — no locked/special behavior
- [ ] Elements are positioned to match the original template layout
- [ ] Presets expand pages and convert each to canvas element arrays
- [ ] Typecheck/lint passes

### US-012: Canvas editor route + layout
**Description:** As a user, I want to open my journal in the canvas editor from the dashboard.

**Acceptance Criteria:**
- [ ] New route: `/journals/[slug]/canvas` — the primary editor
- [ ] Dashboard "Open" button navigates to `/journals/[slug]/canvas` (not the old editor)
- [ ] Editor layout: left sidebar (pages), center (canvas), right sidebar (properties), top (toolbar)
- [ ] Responsive — minimum supported width 1024px, shows "use desktop" message below that
- [ ] Old routes (`/journals/[slug]` and `/journals/[slug]/design`) redirect to `/journals/[slug]/canvas`
- [ ] Typecheck/lint passes
- [ ] Verify in browser using dev-browser skill

### US-013: Properties panel — context-sensitive
**Description:** As a user, I want a right sidebar that shows editable properties for whatever I have selected.

**Acceptance Criteria:**
- [ ] No selection → shows page properties (background color, page margins, grid toggle)
- [ ] Text selected → shows text properties (font, size, color, alignment, line height, letter spacing)
- [ ] Shape selected → shows shape properties (fill, stroke, corner radius, opacity)
- [ ] Image selected → shows image properties (opacity, border, shadow, crop)
- [ ] Writing lines selected → shows line properties (count, spacing, color, style)
- [ ] Multiple selected → shows only shared properties (position, opacity)
- [ ] Changes apply immediately with live preview on canvas
- [ ] Typecheck/lint passes
- [ ] Verify in browser using dev-browser skill

### US-014: Toolbar
**Description:** As a user, I want a top toolbar with quick access to common actions and element creation.

**Acceptance Criteria:**
- [ ] Left section: Undo, Redo, Zoom controls
- [ ] Center section: element tools — Select (pointer), Text, Writing Lines, Shapes (dropdown), Image Upload
- [ ] Right section: Preview, Export PDF, Save status indicator
- [ ] Active tool highlighted
- [ ] Keyboard shortcuts for tools: V=select, T=text, L=lines, S=shape, I=image
- [ ] Typecheck/lint passes
- [ ] Verify in browser using dev-browser skill

### US-015: Auto-save
**Description:** As a user, I want my work saved automatically so I never lose progress.

**Acceptance Criteria:**
- [ ] Auto-save triggers 2 seconds after last change (debounced)
- [ ] Save indicator in toolbar: "Saved" / "Saving..." / "Unsaved changes"
- [ ] Saves full journal canvas state to database (JSON element tree per page)
- [ ] On page load, restores full canvas state from database
- [ ] Handles concurrent saves gracefully (last-write-wins, no corruption)
- [ ] Typecheck/lint passes

### US-016: Database schema update for canvas data
**Description:** As a developer, I need to update the database schema to store canvas element trees instead of simple customization JSON.

**Acceptance Criteria:**
- [ ] Add `canvas_data` TEXT column to `journal_pages` table (JSON string of `CanvasElement[]`)
- [ ] Migration preserves existing data — old `customizations` column remains for backward compat during transition
- [ ] New journals use `canvas_data`; old journals still render via legacy templates
- [ ] Generate and apply migration via `npx drizzle-kit generate`
- [ ] Typecheck/lint passes

### US-017: PDF export from canvas
**Description:** As a user, I want to export my journal as a high-quality print-ready PDF.

**Acceptance Criteria:**
- [ ] "Export PDF" button in toolbar opens export dialog
- [ ] Export dialog shows: page count, estimated file size, trim size, bleed toggle
- [ ] PDF renders each page from Konva canvas at 300 DPI (trim-size pixel dimensions)
- [ ] Text renders as vectors (not rasterized) for sharp printing
- [ ] Images embedded at original resolution (with DPI warning if too low)
- [ ] PDF page order matches editor page order
- [ ] Export shows progress bar for multi-page journals
- [ ] Resulting PDF file downloads to user's machine
- [ ] Typecheck/lint passes
- [ ] Verify in browser using dev-browser skill

### US-018: Quick-start from preset
**Description:** As a user, I want to quickly start a journal from a preset template so I don't have to design from scratch.

**Acceptance Criteria:**
- [ ] Create flow option 1: "Start from template" — shows preset grid (gratitude, daily planner, reflection, etc.)
- [ ] Selecting a preset creates journal, expands preset pages, converts each to canvas elements, opens canvas editor
- [ ] All preset elements are fully editable on the canvas (no locked elements)
- [ ] Existing presets (gratitude, daily planner, reflection) all convert correctly
- [ ] Typecheck/lint passes
- [ ] Verify in browser using dev-browser skill

### US-019: Blank canvas start
**Description:** As a user, I want to start with a blank journal and build pages from scratch using the template sidebar.

**Acceptance Criteria:**
- [ ] Create flow option 2: "Start blank" — pick trim size and collection → opens canvas editor with 1 blank page
- [ ] Template sidebar panel (toggleable) shows template categories: Covers, Daily, Weekly, Monthly, Content, Structural
- [ ] Clicking a template in sidebar adds a new page with that template's elements to the journal
- [ ] Can also add fully blank pages
- [ ] Typecheck/lint passes
- [ ] Verify in browser using dev-browser skill

### US-020: Keyboard shortcuts
**Description:** As a user, I want keyboard shortcuts for common actions so I can work efficiently.

**Acceptance Criteria:**
- [ ] `Cmd+Z` / `Cmd+Shift+Z` — undo/redo
- [ ] `Cmd+C` / `Cmd+V` — copy/paste elements (within page and across pages)
- [ ] `Cmd+D` — duplicate selected element
- [ ] `Delete` / `Backspace` — delete selected element
- [ ] `Cmd+A` — select all elements on current page
- [ ] Arrow keys — nudge selected element 1px (10px with Shift)
- [ ] `Cmd+G` — group selected elements / `Cmd+Shift+G` — ungroup
- [ ] `Cmd+S` — force save (even though auto-save is on)
- [ ] `Cmd+E` — export PDF
- [ ] Typecheck/lint passes

### US-021: Icons and stickers library
**Description:** As a user, I want access to a library of journal-relevant icons and stickers to decorate my pages.

**Acceptance Criteria:**
- [ ] "Icons" button in toolbar opens icon browser panel
- [ ] Icon categories: journaling (pen, book, heart, star, etc.), weather, mood, nature, decorative
- [ ] Search functionality within icon browser
- [ ] Click icon to place it on canvas as a vector element
- [ ] Icon properties: size, color (for single-color icons), opacity
- [ ] Use better-icons MCP for icon sourcing
- [ ] Typecheck/lint passes
- [ ] Verify in browser using dev-browser skill

### US-022: Background and border elements
**Description:** As a user, I want to set page backgrounds and add decorative borders to my journal pages.

**Acceptance Criteria:**
- [ ] Page background options: solid color, gradient (2-color linear), pattern (dots, grid, lines), uploaded image
- [ ] Background set via page properties panel (no selection needed)
- [ ] Border element: decorative rectangle that hugs page edges with configurable margin
- [ ] Border styles: solid, double, dashed, ornamental (4-5 pre-made decorative borders)
- [ ] Border properties: color, thickness, corner style, margin from page edge
- [ ] Typecheck/lint passes
- [ ] Verify in browser using dev-browser skill

### US-023: Element copy/paste across pages
**Description:** As a user, I want to copy elements from one page and paste them onto another to maintain consistent design.

**Acceptance Criteria:**
- [ ] `Cmd+C` copies selected element(s) to clipboard state
- [ ] Switch to another page, `Cmd+V` pastes elements at same position
- [ ] Pasted elements get new unique IDs
- [ ] "Paste to all pages" option in right-click menu (for headers, footers, page numbers)
- [ ] Typecheck/lint passes

### US-024: Cleanup legacy editors
**Description:** As a developer, I need to remove the old form-based editors and redirect their routes to the canvas editor.

**Acceptance Criteria:**
- [ ] `/journals/[slug]` redirects to `/journals/[slug]/canvas`
- [ ] `/journals/[slug]/design` redirects to `/journals/[slug]/canvas`
- [ ] Remove `journal-editor.tsx` component
- [ ] Remove `design-editor.tsx` component
- [ ] Remove `src/components/design/` directory (properties-panel, font-picker, color-picker, spacing-control)
- [ ] Dashboard links updated to point to canvas editor
- [ ] Old preview route still works (for backward compat if needed)
- [ ] Typecheck/lint passes

## Functional Requirements

- FR-1: The canvas editor must render journal pages at exact trim-size pixel dimensions using Konva.js (react-konva)
- FR-2: Users must be able to add, select, move, resize, rotate, and delete elements on the canvas
- FR-3: The system must support these element types: text, writing lines, shapes (rect, circle, line, divider), images, icons, backgrounds, borders
- FR-4: Smart alignment guides must appear when elements are within 5px of alignment with other elements or page center/margins
- FR-5: Text elements must support inline editing with font, size, color, alignment, bold, italic, underline controls
- FR-6: Writing lines elements must be configurable: line count, spacing, color, style (solid/dashed/dotted), thickness
- FR-7: Each page's state must be stored as a JSON array of `CanvasElement` objects in the database
- FR-8: Undo/redo must support at least 50 history steps per page
- FR-9: Auto-save must trigger 2 seconds after last change, with visual save-status indicator
- FR-10: PDF export must render at 300 DPI with vector text and embedded images
- FR-11: Templates must convert to editable canvas element arrays via converter functions
- FR-12: Page management (add, delete, duplicate, reorder) must be available in the left sidebar
- FR-13: The properties panel must be context-sensitive, showing relevant controls for the selected element type
- FR-14: The toolbar must provide quick access to element creation tools and common actions
- FR-15: All keyboard shortcuts must work when canvas is focused (not when editing text inline)
- FR-16: Zoom must support fit-to-viewport, 50%, 75%, 100%, 150% via buttons and pinch/scroll gesture
- FR-17: The creation flow must support both "start from preset" and "start blank" options
- FR-18: Images must be stored client-side (IndexedDB) and embedded in PDF during export
- FR-19: Print quality warnings must appear when images are placed at sizes below 150 DPI

## Non-Goals (Out of Scope)

- **No collaboration/multiplayer** — single-user editor only
- **No cloud image storage** — images stay in browser IndexedDB, embedded in PDF on export
- **No AI-powered design suggestions** — manual design only
- **No animation or interactive elements** — print-first, static pages
- **No marketplace or template sharing** — templates are built-in only
- **No mobile/tablet editor** — desktop only (min 1024px width)
- **No custom font upload** — use the provided font library
- **No CMYK color mode** — RGB design, CMYK conversion is out of scope (printer services handle this)
- **No bleed/crop marks in PDF** — simple trim-size pages (can be added later)
- **No version history beyond undo/redo** — no named snapshots or branching

## Design Considerations

### Layout
```
┌─────────────────────────────────────────────────────────────┐
│  [Undo] [Redo]  │  [Select] [Text] [Lines] [Shape▾] [Image] [Icons]  │  [Preview] [Export] [Saved ✓]  │
├──────────┬──────────────────────────────────┬───────────────┤
│  PAGES   │         CANVAS                   │  PROPERTIES   │
│          │                                  │               │
│  ┌────┐  │    ┌──────────────────────┐      │  Font: [▾]    │
│  │ p1 │  │    │                      │      │  Size: [14]   │
│  └────┘  │    │   [Selected Text]    │      │  Color: [●]   │
│  ┌────┐  │    │                      │      │  Bold: [B]    │
│  │ p2 │  │    │   ═══════════════    │      │  Align: [L]   │
│  └────┘  │    │   ═══════════════    │      │               │
│  ┌────┐  │    │                      │      │  Position     │
│  │ p3 │  │    └──────────────────────┘      │  X: [120]     │
│  └────┘  │                                  │  Y: [340]     │
│          │    Zoom: [−] 75% [+] [Fit]       │  W: [400]     │
│  [+ Add] │                                  │  H: [48]      │
├──────────┴──────────────────────────────────┴───────────────┤
│  Pages: 12 / 365  │  Trim: 6×9"  │  Collection: Botanical  │
└─────────────────────────────────────────────────────────────┘
```

### Reusable Existing Components
- `src/components/ui/` — shadcn/ui buttons, dialogs, inputs, scroll-area, badges
- `src/config/trim-sizes.ts` — pixel dimensions for all trim sizes
- `src/config/collections.ts` — color collection data
- `src/config/templates.ts` — template definitions + editable fields (used for converters)
- `src/config/presets.ts` — preset definitions (used for quick-start flow)
- `src/lib/template-engine.ts` — `expandPreset()` still used for preset page expansion

### Design Principles
- **Beginner-first**: Smart defaults, guided tooltips on first use, minimal visible complexity
- **Direct manipulation**: Everything happens on the canvas — no modal forms for basic edits
- **Print-aware**: Always show page at real proportions, DPI warnings, accurate sizing

## Technical Considerations

### Canvas Library: Konva.js + react-konva
- `react-konva` provides React component wrappers for Konva shapes
- `Transformer` component handles selection, resize, and rotation handles natively
- Konva `Stage.toDataURL()` and `Stage.toCanvas()` for PDF export rendering
- Konva JSON serialization (`stage.toJSON()`) available as fallback but we use our own element model

### State Management
- `useReducer` for canvas state — actions: `ADD_ELEMENT`, `MOVE_ELEMENT`, `RESIZE_ELEMENT`, `UPDATE_PROPS`, `DELETE_ELEMENT`, `REORDER`, `SET_PAGE`, `UNDO`, `REDO`
- History stored as array of page snapshots (deep clone of elements array)
- Auto-save uses `useEffect` with debounce on state change → server action

### PDF Export Strategy
- Render each page's Konva stage at full DPI resolution
- Use `jsPDF` or Puppeteer (existing) to assemble pages into PDF
- Option A: Client-side with jsPDF + Konva `toDataURL('image/png', 1.0)` per page — fast but rasterizes text
- Option B: Server-side Puppeteer rendering a hidden page with full Konva stages — vector text possible
- **Recommendation: Option B** (server-side Puppeteer) for print quality — matches existing export infrastructure

### Database Changes
- Add `canvas_data TEXT` column to `journal_pages` table
- Migration: existing rows keep `customizations` field, new rows use `canvas_data`
- On load: if `canvas_data` exists, use it; else fall back to template rendering from `customizations`

### Performance
- Konva renders up to ~1000 elements per layer efficiently
- For journals with 365+ pages, page thumbnails should lazy-render (only visible pages)
- Canvas state per page kept in memory only for active page; inactive pages stored as serialized JSON
- Image data in IndexedDB with blob URLs for canvas rendering

## Success Metrics

- User can create a complete journal (cover + 30 pages) in under 15 minutes using presets
- User can create a fully custom page from scratch in under 3 minutes
- PDF export completes in under 30 seconds for a 100-page journal
- Canvas editor loads in under 2 seconds
- Zero data loss — auto-save never fails silently
- All 17 existing templates convert correctly to canvas elements

## Open Questions

1. Should we support element grouping (group multiple elements into one unit)? Adds complexity but useful for repeated header/footer combos.
2. Should we add a "master page" concept (elements that repeat on every page, like page numbers)? Very useful for journals but adds state complexity.
3. How do we handle the existing 14 unit tests that test the old server actions? Likely need updating for new schema.
4. Should icon/sticker library be bundled or fetched on-demand? Bundling increases app size; on-demand needs network.
5. For PDF text rendering — can Konva export text as vector paths, or will we always need the Puppeteer route for print-quality text?
6. Should we support dark mode in the editor UI (not the journal pages themselves)?
