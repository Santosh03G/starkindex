# StarkIndex — Technical Design Specification

**Created**: 2026-08-26
**Status**: Approved

StarkIndex is a self-hosted or open-to-all link, skill, and workflow bookmarking web application featuring a Manga/Neo-Brutalist design system, automated URL metadata scraping, and a force-directed graph layout showing connections between bookmarks.

---

## 1. Core Stack
* **Framework**: Next.js 14+ (App Router)
* **Database & Client**: Supabase (PostgreSQL)
* **Styling**: Tailwind CSS
* **Animations**: Framer Motion
* **Graph View**: `react-force-graph-2d`

---

## 2. Database Schema (Supabase)

No authentication is enforced. All tables allow public anonymous reads and writes.

### Tables

#### `items`
Stores the metadata for bookmarked items.
```sql
CREATE TABLE items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type VARCHAR(50) NOT NULL, -- 'site', 'skill', 'workflow', 'github repo'
  title TEXT NOT NULL,
  summary TEXT,
  category VARCHAR(100) NOT NULL,
  tags TEXT[] DEFAULT '{}',
  source_url TEXT UNIQUE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
```

#### `item_content`
Stores type-specific structures.
```sql
CREATE TABLE item_content (
  item_id UUID PRIMARY KEY REFERENCES items(id) ON DELETE CASCADE,
  body JSONB NOT NULL
);
```
**JSON Schema payloads for `body`:**
* **`site` / `github repo`**:
  ```json
  { "url": "string", "favicon": "string", "screenshot_url": "string" }
  ```
* **`skill`**:
  ```json
  { "instructions": "string", "model_target": "string", "example_usage": "string" }
  ```
* **`workflow`**:
  ```json
  {
    "steps": [
      { "order": 1, "title": "string", "description": "string", "linked_item_id": "uuid | null" }
    ]
  }
  ```

#### `item_links`
Stores relationships between items to build the graph.
```sql
CREATE TABLE item_links (
  from_item_id UUID REFERENCES items(id) ON DELETE CASCADE,
  to_item_id UUID REFERENCES items(id) ON DELETE CASCADE,
  relationship VARCHAR(50) NOT NULL, -- e.g., 'depends_on', 'related_to'
  PRIMARY KEY (from_item_id, to_item_id)
);
```

#### `collections`
Curated groupings of items.
```sql
CREATE TABLE collections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

#### `collection_items`
Joins collections with items.
```sql
CREATE TABLE collection_items (
  collection_id UUID REFERENCES collections(id) ON DELETE CASCADE,
  item_id UUID REFERENCES items(id) ON DELETE CASCADE,
  PRIMARY KEY (collection_id, item_id)
);
```

---

## 3. Configuration & Taxonomy (`config/taxonomy.ts`)

Centralized taxonomy configuration to avoid hardcoded domain strings in UI:
```typescript
export const ITEM_TYPES = ['site', 'skill', 'workflow', 'github repo'] as const;
export const CATEGORIES = ['Development', 'Design', 'Productivity', 'Writing'] as const;
export const RELATIONSHIPS = ['depends_on', 'related_to', 'implements', 'uses'] as const;
```

---

## 4. Next.js Routing
* `/dashboard` — Main overview. Recent items, counts/stats, quick-add action.
* `/library` — Search dashboard. Filterable grid (by type, category, tag), search bar.
* `/library/[id]` — Detailed view. Renders specific fields, linked items, and actions.
* `/graph` — Force-directed graph view representing connections between items.
* `/collections` — Multi-collection catalog view.
* `/collections/[id]` — Unique list of bookmarks grouped in the collection.
* `/import` — Scrapes/inserts manual forms and scraped URLs.
* `/settings` — Import/Export configurations.

---

## 5. API / Scraper Integration (`/api/scrape`)

Next.js Server Action or API Handler:
1. Receives input URL.
2. Performs `fetch` with header `User-Agent`.
3. Parses output text for `<title>` and `<meta name="description">` or `<meta property="og:description">`.
4. Attempts favicon extraction.
5. Returns JSON payload with title, description, and favicon.

---

## 6. Theme Tokens (Tailwind)

```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        'comic-bg': '#F4EFEA',
        'comic-surface': '#FFFFFF',
        'comic-ink': '#111111',
        'comic-red': '#D32F2F',
        'comic-tone': '#E5DFD6',
      },
      boxShadow: {
        'neo-sm': '2px 2px 0px #111111',
        'neo-md': '4px 4px 0px #111111',
        'neo-lg': '6px 6px 0px #111111',
      },
      borderWidth: {
        '3': '3px',
      }
    }
  }
}
```

### Aesthetic Constraints
1. **Zero Border Radius**: Flat 90-degree corners on all elements.
2. **Zero Blur**: No shadows with blur or transparent dropouts. Use hard offsets only.
3. **Typography**: Uppercase headings (using Bebas Neue/Anton) and JetBrains Mono metadata chips. Sentence-case body copy.

---

## 7. Motion Layer & Graph Physics
* **Framer Motion**: Snappy slide-in/slide-out page transitions (150ms). Hover/active spring translation animations.
* **Force-Directed Link Graph**: Nodes render as rectangles mimicking mini manga-cards. Active lines and nodes highlight in `comic-red`.
