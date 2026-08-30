# Graph Report - .  (2026-08-27)

## Corpus Check
- Corpus is ~46,542 words - fits in a single context window. You may not need a graph.

## Summary
- 97 nodes · 178 edges · 8 communities detected
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output
- Edge kinds: contains: 62 · imports: 35 · MODIFIES: 32 · imports_from: 26 · ON_BRANCH: 10 · PARENT_OF: 9 · references: 4


## Input Scope
- Requested: auto
- Resolved: committed (source: default-auto)
- Included files: 41 · Candidates: 48
- Excluded: 39 untracked · 30236 ignored · 0 sensitive · 0 missing committed
- Recommendation: Use --scope all or graphify.yaml inputs.corpus for a knowledge-base folder.

## Graph Freshness
- Built from Git commit: `774db28`
- Compare this hash to `git rev-parse HEAD` before trusting freshness-sensitive graph output.
## God Nodes (most connected - your core abstractions)
1. `supabase` - 11 edges
2. `Item` - 6 edges
3. `ItemType` - 5 edges
4. `ITEM_TYPES` - 4 edges
5. `Category` - 4 edges
6. `items` - 4 edges
7. `CATEGORIES` - 3 edges
8. `Relationship` - 3 edges
9. `ItemLink` - 3 edges
10. `Collection` - 3 edges

## Surprising Connections (you probably didn't know these)
- `3874c2b feat: complete manga-dossier catalog, dark mode reveal transitions, interactive bookshelves, sandboxes and metadata imports` --ON_BRANCH--> `main`  [EXTRACTED]
  git → git  _Bridges community 0 → community 5_

## Communities

### Community 0 - "Community 0"
Cohesion: 0.12
Nodes (7): ComicPanelData, 3874c2b feat: complete manga-dossier catalog, dark mode reveal transitions, interactive bookshelves, sandboxes and metadata imports, d08f535 Initial commit from Create Next App, SpeedLine, eslintConfig, nextConfig, config

### Community 1 - "Community 1"
Cohesion: 0.15
Nodes (11): Relationship, RELATIONSHIPS, TYPE_ICONS, Collection, CollectionItem, GitHubRepoContent, ItemContent, SiteContent (+3 more)

### Community 2 - "Community 2"
Cohesion: 0.13
Nodes (9): archivoBlack, bebasNeue, jetbrainsMono, metadata, plusJakartaSans, ClickPopup, MANGA_SOUNDS, POPUP_COLORS (+1 more)

### Community 3 - "Community 3"
Cohesion: 0.24
Nodes (8): CATEGORIES, Category, ITEM_TYPES, ItemType, TYPE_ICONS, BulkTask, Item, TYPE_ICONS

### Community 4 - "Community 4"
Cohesion: 0.25
Nodes (2): LogoPopup, supabase

### Community 5 - "Community 5"
Cohesion: 0.42
Nodes (9): main, 18132c1 docs: add design spec for StarkIndex immersive features, 4e3afe9 docs: add immersive manga-themed README with full feature docs, 59f0140 feat: add comic panel mode with step-by-step slider on details page, 774db28 feat: implement JSON jutsu scroll import and export functions, cb36314 feat: add alternate 3d flip card deck view on library page, e87c2ca feat: add manga lightning bolt logo as favicon and OG image, ebe8396 docs: add implementation plan for StarkIndex immersive features (+1 more)

### Community 6 - "Community 6"
Cohesion: 0.33
Nodes (4): ForceGraph2D, GraphLink, GraphNode, ItemLink

### Community 7 - "Community 7"
Cohesion: 0.60
Nodes (5): collection_items, collections, item_content, item_links, items

## Knowledge Gaps
- **28 isolated node(s):** `ComicPanelData`, `TYPE_ICONS`, `TYPE_ICONS`, `ForceGraph2D`, `GraphNode` (+23 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **Thin community `Community 4`** (2 nodes): `LogoPopup`, `supabase`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `supabase` connect `Community 4` to `Community 1`, `Community 3`, `Community 6`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Why does `Item` connect `Community 3` to `Community 4`, `Community 6`, `Community 1`?**
  _High betweenness centrality (0.007) - this node is a cross-community bridge._
- **Why does `ItemType` connect `Community 3` to `Community 1`?**
  _High betweenness centrality (0.002) - this node is a cross-community bridge._
- **What connects `ComicPanelData`, `TYPE_ICONS`, `TYPE_ICONS` to the rest of the system?**
  _28 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.11764705882352941 - nodes in this community are weakly interconnected._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.14705882352941177 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._