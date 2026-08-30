# Node Description Batch 2 of 3

Graphify is running in assistant/skill mode (no API key). You are the host
assistant (Claude Code / Codex / Gemini CLI). Read the prompt below and write
your JSON answer to the answer file.

## Prompt

You are documenting nodes in a knowledge graph.
For each entry below, write ONE concise factual plain-language sentence
describing what it is or does. Use only the provided context.
For a code symbol (kind=code-symbol — a function, class, or constant),
describe what the function/symbol does based on its name, source location
and neighbors — e.g. "Resolves the configured ontology profile from graphify.yaml.".
Write every description in English (en). Do not switch languages.
No marketing language.
Respond ONLY with a JSON object mapping each node id (as a string) to its
one-sentence description — no prose, no markdown fences.

- "lib_types_itemlink": "ItemLink" | kind=code-symbol | source=lib/types.ts:L51 | neighbors=[page.tsx, page.tsx, types.ts]
- "migrations_20260826000000_init_collection_items": "collection_items" | kind=code-symbol | source=supabase/migrations/20260826000000_init.sql:L33 | neighbors=[20260826000000_init.sql, collections, items]
- "config_taxonomy_relationships": "RELATIONSHIPS" | kind=code-symbol | source=config/taxonomy.ts:L7 | neighbors=[taxonomy.ts, page.tsx]
- "eslint_config": "eslint.config.mjs" | kind=code-symbol | source=eslint.config.mjs:L1 | neighbors=[d08f535 Initial commit from Create Next…, eslintConfig]
- "lib_types_itemcontent": "ItemContent" | kind=code-symbol | source=lib/types.ts:L15 | neighbors=[page.tsx, types.ts]
- "migrations_20260826000000_init_collections": "collections" | kind=code-symbol | source=supabase/migrations/20260826000000_init.sql:L26 | neighbors=[20260826000000_init.sql, collection_items]
- "migrations_20260826000000_init_item_content": "item_content" | kind=code-symbol | source=supabase/migrations/20260826000000_init.sql:L14 | neighbors=[20260826000000_init.sql, items]
- "migrations_20260826000000_init_item_links": "item_links" | kind=code-symbol | source=supabase/migrations/20260826000000_init.sql:L19 | neighbors=[20260826000000_init.sql, items]
- "next_config": "next.config.ts" | kind=code-symbol | source=next.config.ts:L1 | neighbors=[d08f535 Initial commit from Create Next…, nextConfig]
- "postcss_config": "postcss.config.mjs" | kind=code-symbol | source=postcss.config.mjs:L1 | neighbors=[d08f535 Initial commit from Create Next…, config]
- "scrape_route": "route.ts" | kind=code-symbol | source=app/api/scrape/route.ts:L1 | neighbors=[3874c2b feat: complete manga-dossier ca…, POST()]
- "about_page_aboutpage": "AboutPage()" | kind=code-symbol | source=app/about/page.tsx:L16 | neighbors=[page.tsx]
- "about_page_comicpaneldata": "ComicPanelData" | kind=code-symbol | source=app/about/page.tsx:L7 | neighbors=[page.tsx]
- "app_layout_archivoblack": "archivoBlack" | kind=code-symbol | source=app/layout.tsx:L13 | neighbors=[layout.tsx]
- "app_layout_bebasneue": "bebasNeue" | kind=code-symbol | source=app/layout.tsx:L7 | neighbors=[layout.tsx]
- "app_layout_jetbrainsmono": "jetbrainsMono" | kind=code-symbol | source=app/layout.tsx:L24 | neighbors=[layout.tsx]
- "app_layout_metadata": "metadata" | kind=code-symbol | source=app/layout.tsx:L29 | neighbors=[layout.tsx]
- "app_layout_plusjakartasans": "plusJakartaSans" | kind=code-symbol | source=app/layout.tsx:L19 | neighbors=[layout.tsx]
- "app_layout_rootlayout": "RootLayout()" | kind=code-symbol | source=app/layout.tsx:L59 | neighbors=[layout.tsx]
- "app_page_home": "Home()" | kind=code-symbol | source=app/page.tsx:L3 | neighbors=[page.tsx]
- "collections_page_collectionspage": "CollectionsPage()" | kind=code-symbol | source=app/collections/page.tsx:L9 | neighbors=[page.tsx]
- "components_clientlayout_clickpopup": "ClickPopup" | kind=code-symbol | source=components/ClientLayout.tsx:L7 | neighbors=[ClientLayout.tsx]
- "components_clientlayout_clientlayout": "ClientLayout()" | kind=code-symbol | source=components/ClientLayout.tsx:L25 | neighbors=[ClientLayout.tsx]
- "components_clientlayout_manga_sounds": "MANGA_SOUNDS" | kind=code-symbol | source=components/ClientLayout.tsx:L16 | neighbors=[ClientLayout.tsx]
- "components_clientlayout_popup_colors": "POPUP_COLORS" | kind=code-symbol | source=components/ClientLayout.tsx:L17 | neighbors=[ClientLayout.tsx]
- "components_commandmenu_commandmenu": "CommandMenu()" | kind=code-symbol | source=components/CommandMenu.tsx:L10 | neighbors=[CommandMenu.tsx]
- "components_gameloader_actionpopup": "ActionPopup" | kind=code-symbol | source=components/GameLoader.tsx:L7 | neighbors=[GameLoader.tsx]
- "components_gameloader_gameloader": "GameLoader()" | kind=code-symbol | source=components/GameLoader.tsx:L14 | neighbors=[GameLoader.tsx]
- "components_navbar_logopopup": "LogoPopup" | kind=code-symbol | source=components/Navbar.tsx:L9 | neighbors=[Navbar.tsx]
- "components_navbar_navbar": "Navbar()" | kind=code-symbol | source=components/Navbar.tsx:L16 | neighbors=[Navbar.tsx]
- "components_warploader_speedline": "SpeedLine" | kind=code-symbol | source=components/WarpLoader.tsx:L5 | neighbors=[WarpLoader.tsx]
- "components_warploader_warploader": "WarpLoader()" | kind=code-symbol | source=components/WarpLoader.tsx:L12 | neighbors=[WarpLoader.tsx]
- "dashboard_page_dashboardpage": "DashboardPage()" | kind=code-symbol | source=app/dashboard/page.tsx:L17 | neighbors=[page.tsx]
- "dashboard_page_type_icons": "TYPE_ICONS" | kind=code-symbol | source=app/dashboard/page.tsx:L10 | neighbors=[page.tsx]
- "eslint_config_eslintconfig": "eslintConfig" | kind=code-symbol | source=eslint.config.mjs:L5 | neighbors=[eslint.config.mjs]
- "graph_page_forcegraph2d": "ForceGraph2D" | kind=code-symbol | source=app/graph/page.tsx:L10 | neighbors=[page.tsx]
- "graph_page_graphlink": "GraphLink" | kind=code-symbol | source=app/graph/page.tsx:L24 | neighbors=[page.tsx]
- "graph_page_graphnode": "GraphNode" | kind=code-symbol | source=app/graph/page.tsx:L15 | neighbors=[page.tsx]
- "graph_page_graphpage": "GraphPage()" | kind=code-symbol | source=app/graph/page.tsx:L30 | neighbors=[page.tsx]
- "id_page_collectiondetailpage": "CollectionDetailPage()" | kind=code-symbol | source=app/collections/[id]/page.tsx:L17 | neighbors=[page.tsx]

## Instructions

Write a single JSON object mapping each node id to a one-sentence description
to: C:\Santosh\Development\StarkIndex\.graphify\description-instructions\batch-001.json

Keep each description factual and concise (one sentence). No markdown, no prose
outside the JSON object. It is acceptable to omit a node if context is
insufficient — but include every node you can ground confidently.

Example answer format:
```json
{
  "node_id_1": "Resolves the configured ontology profile from graphify.yaml.",
  "node_id_2": "Colonel James Barclay, an antagonist in The Crooked Man."
}
```
