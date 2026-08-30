# Community Labeling

Graphify is running in assistant/skill mode (no API key). You are the host
assistant (Claude Code / Codex / Gemini CLI). Read the community listing below
and write 2-5 word plain-language names for each.

## Language

Write every name in English (en). Do not switch languages.

## Communities

Community 0: page.tsx, AboutPage(, ComicPanelData, Home(, 3874c2b feat: complete manga-dossier catalog, dark mode reve, d08f535 Initial commit from Create Next App, WarpLoader.tsx, SpeedLine, WarpLoader(, eslint.config.mjs, eslintConfig, next.config.ts
Community 1: Relationship, Collection, page.tsx, CollectionsPage(, RELATIONSHIPS, CollectionDetailPage(, ItemDetailPage(, TYPE_ICONS, types.ts, CollectionItem, GitHubRepoContent, ItemContent
Community 2: layout.tsx, archivoBlack, bebasNeue, jetbrainsMono, metadata, plusJakartaSans, RootLayout(, ClientLayout.tsx, ClickPopup, ClientLayout(, MANGA_SOUNDS, POPUP_COLORS
Community 3: CATEGORIES, Category, ITEM_TYPES, ItemType, Item, taxonomy.ts, page.tsx, DashboardPage(, TYPE_ICONS, BulkTask, ImportPage(, LibraryPage(
Community 4: supabase, CommandMenu.tsx, CommandMenu(, Navbar.tsx, LogoPopup, Navbar(, supabase.ts, page.tsx, LoginPage(, SettingsPage(
Community 5: main, 18132c1 docs: add design spec for StarkIndex immersive featu, 4e3afe9 docs: add immersive manga-themed README with full fe, 59f0140 feat: add comic panel mode with step-by-step slider , 774db28 feat: implement JSON jutsu scroll import and export , cb36314 feat: add alternate 3d flip card deck view on librar, e87c2ca feat: add manga lightning bolt logo as favicon and O, ebe8396 docs: add implementation plan for StarkIndex immersi, f8a70c4 feat: add global cmd.k jutsu command menu invoker
Community 6: ItemLink, page.tsx, ForceGraph2D, GraphLink, GraphNode, GraphPage(
Community 7: items, 20260826000000_init.sql, collection_items, collections, item_content, item_links

## Instructions

Write a single JSON object mapping each community id (as a string) to its
2-5 word name to: C:\Santosh\Development\StarkIndex\.graphify\label-instructions\communities.json

Example:
```json
{
  "0": "Authentication Flow",
  "1": "Authentication Flow",
  "2": "Authentication Flow"
}
```

Then re-run `graphify update` (or `graphify label`) to ingest the names.
