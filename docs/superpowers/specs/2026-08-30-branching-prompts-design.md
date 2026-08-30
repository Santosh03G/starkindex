# Spec: StarkIndex Branching Prompts Design

- **Date**: 2026-08-30
- **Author**: Antigravity AI
- **Status**: APPROVED

---

## 1. Goal Description
Implement an interactive, visual branching prompt-chaining visualizer on `/library/[id]` for items categorized as `'Prompts'`. Prompt cards will act as building blocks ("T-branches") that can be assembled dynamically.

---

## 2. Technical Specifications

### Section 1: Taxonomy & Database Relationships
* Add `'Prompts'` to the `CATEGORIES` array in `config/taxonomy.ts`.
* Establish parent-child branching links via the Supabase `item_links` table:
  - `from_item_id`: Parent prompt UUID
  - `to_item_id`: Child prompt UUID
  - `relationship`: `'uses'` or `'implements'`

### Section 2: SVG Nodal Tree Visualizer
* Render the hierarchy of nodes on the `/library/[id]` client page:
  - A responsive column grid separating parents and child levels.
  - An absolute SVG overlay layer behind the cards.
  - Draw curved paths between nodes:
    `d="M x1 y1 C (x1+50) y1, (x2-50) y2, x2 y2"`
    with styling `stroke="var(--comic-ink)" stroke-width="3"` and dashed dashes.

### Section 3: Speech-Bubble prompt Sandbox
* Clicking a sub-prompt card node launches an interactive compilation popup.
* UI features a stylized speech bubble (`border-4 border-comic-ink rounded-none bg-white p-5 shadow-[8px_8px_0px_var(--comic-ink)]`).
* Offers text area variables replacement inputs and a Copy code compiler.

### Section 4: Admin Node Additions
* Check if an active authenticated session exists via `supabase.auth.getSession()`.
* If authenticated:
  - Show a red-dashed `[+]` button on node elements.
  - On click, displays an inline input box to enter the child prompt Title, Summary, and Instructions.
  - Submitting inserts the items, inserts the connection row in `item_links`, and updates page state.
* If unauthenticated:
  - Visualizer is read-only, hide `[+]` options.

---

## 3. Verification Plan

### Automated Checks
* Clean Next.js compilation: `npm run build`

### Manual Quality Check
* Toggle on a prompt card, click a child node and check if the speech bubble loads variables correctly.
* Inspect connecting SVG path shapes.
* Log in as admin and verify the `[+]` button appears and successfully appends new children.
