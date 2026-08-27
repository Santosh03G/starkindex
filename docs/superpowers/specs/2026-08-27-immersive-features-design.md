# Spec: StarkIndex Immersive Features Design

- **Date**: 2026-08-27
- **Author**: Antigravity AI
- **Status**: APPROVED

---

## 1. Goal Description
Implement four highly interactive, manga-themed feature additions across the StarkIndex catalog:
1. **Jutsu Invoker (`Ctrl/Cmd + K` Command Menu)**: A global search palette to jump to bookmarks, trigger theme flips, and scrape links.
2. **Trading Card Deck View**: Switch layout on `/library` showing cards with 3D flip effects on hover.
3. **Manga Panel Workflow Viewer**: Horizontal slide panel viewer for step-by-step instructions.
4. **Jutsu Scroll Sharing**: Import/export options to share custom prompt cards and bulk database archives as local JSON scrolls.

---

## 2. Technical Specifications

### Section 1: Jutsu Invoker (Command Palette)
* **Backdrop**: `fixed inset-0 bg-comic-bg/80 backdrop-blur-sm z-[100000]`
* **Framework**: React `cmdk` package.
* **Theme Styling**: Neo-brutalist white/zinc container with 3px thick borders, solid shadow offset, and red active state items.
* **Commands**:
  - Jump to Catalog Item
  - Jump to Collection
  - Toggle Theme (Light/Dark)
  - Open URL Scrape portal

### Section 2: Trading Card Deck View
* **Toggle Bar**: Two-tab layout toggle (`'grid' | 'deck'`) at the top of `/library/page.tsx`.
* **Perspective Wrap**: `perspective-1000 w-full h-[320px] cursor-pointer`
* **Card Back/Front Flip**: `transition-transform duration-500 transform-style-3d group-hover:rotate-y-180`
* **Layout details**: Front lists category and prominent type icon. Back displays description overview, primary language, stats, and a copy button.

### Section 3: Manga Panel Workflow Viewer
* **Mode Toggle**: Toggle selector (`'list' | 'comic'`) on `/library/[id]/page.tsx` for workflow items.
* **Layout**: Large card rendering a single panel step at a time with rotating speedline visual trims.
* **Navigation**: Pagination buttons (`PREV PANEL` / `NEXT PANEL`) alongside key listeners for `ArrowRight`/`ArrowLeft`.

### Section 4: Jutsu Scroll Sharing (JSON)
* **Single Skill Export**: Serializes item metadata and instructions into a download blob link.
* **Bulk Export/Import**: Imports/exports full catalog records via `/settings` dashboard.
* **Import Reader**: Checks schema validation for `type: "jutsu_scroll"`, parses parameters, and writes data directly to the active database tables.

---

## 3. Verification Plan

### Automated Checks
* Verify type safety and bundling: `npm run build`

### Manual Quality Check
* Toggle between Grid and Card layouts on `/library` and hover cards.
* Pave through workflow steps on `/library/[id]` in comic mode.
* Download a Jutsu Scroll and import it to confirm record creation.
* Press `Ctrl + K` to trigger the invoker panel.
