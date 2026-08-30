# Node Description Batch 1 of 3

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
For an entity node (any other kind — e.g. a person, place, event, object),
describe what the entity is and its role, grounded in its type, its
relations (neighbors) and the provided citations/evidence — e.g.
"Lady Carfax, a wealthy heiress who disappears en route to Lausanne.".
Ground entity descriptions in the citations/evidence when present; do not
speculate beyond the context, so a node with no supporting context may be
left out of the reply.
LANGUAGE: each entry has a `lang=` marker giving the language of its source.
Write that entry's description in EXACTLY that language. Do not translate to
a single common language — match each node's source language individually.
No marketing language.
Respond ONLY with a JSON object mapping each node id (as a string) to its
one-sentence description — no prose, no markdown fences.

- "commit:repo:github.com/Santosh03G/starkindex@3874c2bcb29d44bc6e6a71e40cea7a638bed987a": "3874c2b feat: complete manga-dossier catalog, dark mode reveal transitions, int…" | kind=Commit | source=git | neighbors=[page.tsx, layout.tsx, page.tsx, main, page.tsx, 4e3afe9 docs: add immersive manga-theme…] | lang=en
- "lib_types": "types.ts" | kind=code-symbol | source=lib/types.ts:L1 | neighbors=[page.tsx, 3874c2b feat: complete manga-dossier ca…, CommandMenu.tsx, page.tsx, page.tsx, page.tsx] | lang=en
- "id_page": "page.tsx" | kind=code-symbol | source=app/library/[id]/page.tsx:L1 | neighbors=[3874c2b feat: complete manga-dossier ca…, 59f0140 feat: add comic panel mode with…, 774db28 feat: implement JSON jutsu scro…, taxonomy.ts, Relationship, RELATIONSHIPS] | lang=en
- "library_page": "page.tsx" | kind=code-symbol | source=app/library/page.tsx:L1 | neighbors=[3874c2b feat: complete manga-dossier ca…, cb36314 feat: add alternate 3d flip car…, taxonomy.ts, CATEGORIES, Category, ITEM_TYPES] | lang=en
- "config_taxonomy": "taxonomy.ts" | kind=code-symbol | source=config/taxonomy.ts:L1 | neighbors=[3874c2b feat: complete manga-dossier ca…, CATEGORIES, Category, ITEM_TYPES, ItemType, Relationship] | lang=en
- "lib_supabase": "supabase.ts" | kind=code-symbol | source=lib/supabase.ts:L1 | neighbors=[page.tsx, 3874c2b feat: complete manga-dossier ca…, CommandMenu.tsx, Navbar.tsx, page.tsx, page.tsx] | lang=en
- "app_layout": "layout.tsx" | kind=code-symbol | source=app/layout.tsx:L1 | neighbors=[archivoBlack, bebasNeue, jetbrainsMono, metadata, plusJakartaSans, RootLayout()] | lang=en
- "import_page": "page.tsx" | kind=code-symbol | source=app/import/page.tsx:L1 | neighbors=[3874c2b feat: complete manga-dossier ca…, 774db28 feat: implement JSON jutsu scro…, taxonomy.ts, CATEGORIES, Category, ITEM_TYPES] | lang=en
- "lib_supabase_supabase": "supabase" | kind=code-symbol | source=lib/supabase.ts:L14 | neighbors=[page.tsx, CommandMenu.tsx, Navbar.tsx, page.tsx, page.tsx, page.tsx] | lang=en
- "branch:repo:github.com/Santosh03G/starkindex#main": "main" | kind=Branch | source=git | neighbors=[18132c1 docs: add design spec for Stark…, 3874c2b feat: complete manga-dossier ca…, 4e3afe9 docs: add immersive manga-theme…, 59f0140 feat: add comic panel mode with…, 774db28 feat: implement JSON jutsu scro…, cb36314 feat: add alternate 3d flip car…] | lang=en
- "dashboard_page": "page.tsx" | kind=code-symbol | source=app/dashboard/page.tsx:L1 | neighbors=[3874c2b feat: complete manga-dossier ca…, taxonomy.ts, ITEM_TYPES, ItemType, DashboardPage(), TYPE_ICONS] | lang=en
- "graph_page": "page.tsx" | kind=code-symbol | source=app/graph/page.tsx:L1 | neighbors=[3874c2b feat: complete manga-dossier ca…, ForceGraph2D, GraphLink, GraphNode, GraphPage(), supabase.ts] | lang=en
- "components_clientlayout": "ClientLayout.tsx" | kind=code-symbol | source=components/ClientLayout.tsx:L1 | neighbors=[layout.tsx, 3874c2b feat: complete manga-dossier ca…, f8a70c4 feat: add global cmd.k jutsu co…, ClickPopup, ClientLayout(), MANGA_SOUNDS] | lang=en
- "commit:repo:github.com/Santosh03G/starkindex@d08f535d882a6da0fb74c8a1c3f876bc6d378f0b": "d08f535 Initial commit from Create Next App" | kind=Commit | source=git | neighbors=[layout.tsx, page.tsx, main, 3874c2b feat: complete manga-dossier ca…, eslint.config.mjs, next.config.ts] | lang=en
- "components_commandmenu": "CommandMenu.tsx" | kind=code-symbol | source=components/CommandMenu.tsx:L1 | neighbors=[f8a70c4 feat: add global cmd.k jutsu co…, ClientLayout.tsx, CommandMenu(), supabase.ts, supabase, types.ts] | lang=en
- "collections_page": "page.tsx" | kind=code-symbol | source=app/collections/page.tsx:L1 | neighbors=[CollectionsPage(), supabase.ts, supabase, types.ts, Collection, 3874c2b feat: complete manga-dossier ca…] | lang=en
- "components_navbar": "Navbar.tsx" | kind=code-symbol | source=components/Navbar.tsx:L1 | neighbors=[layout.tsx, 3874c2b feat: complete manga-dossier ca…, LogoPopup, Navbar(), supabase.ts, supabase] | lang=en
- "lib_types_item": "Item" | kind=code-symbol | source=lib/types.ts:L3 | neighbors=[CommandMenu.tsx, page.tsx, page.tsx, page.tsx, types.ts, page.tsx] | lang=en
- "migrations_20260826000000_init": "20260826000000_init.sql" | kind=code-symbol | source=supabase/migrations/20260826000000_init.sql:L1 | neighbors=[3874c2b feat: complete manga-dossier ca…, collection_items, collections, item_content, item_links, items] | lang=en
- "commit:repo:github.com/Santosh03G/starkindex@f8a70c42075c4acb03de3b7e076392d7f102ae89": "f8a70c4 feat: add global cmd.k jutsu command menu invoker" | kind=Commit | source=git | neighbors=[ebe8396 docs: add implementation plan f…, main, cb36314 feat: add alternate 3d flip car…, ClientLayout.tsx, CommandMenu.tsx] | lang=pt
- "config_taxonomy_itemtype": "ItemType" | kind=code-symbol | source=config/taxonomy.ts:L2 | neighbors=[taxonomy.ts, page.tsx, page.tsx, types.ts, page.tsx] | lang=en
- "login_page": "page.tsx" | kind=code-symbol | source=app/login/page.tsx:L1 | neighbors=[3874c2b feat: complete manga-dossier ca…, WarpLoader.tsx, supabase.ts, supabase, LoginPage()] | lang=en
- "commit:repo:github.com/Santosh03G/starkindex@59f0140ae585fd35475910ae2082d234dbf12883": "59f0140 feat: add comic panel mode with step-by-step slider on details page" | kind=Commit | source=git | neighbors=[main, 774db28 feat: implement JSON jutsu scro…, page.tsx, cb36314 feat: add alternate 3d flip car…] | lang=en
- "commit:repo:github.com/Santosh03G/starkindex@774db28cc51428b842b99213aa89097780c6ad0e": "774db28 feat: implement JSON jutsu scroll import and export functions" | kind=Commit | source=git | neighbors=[59f0140 feat: add comic panel mode with…, main, page.tsx, page.tsx] | lang=en
- "commit:repo:github.com/Santosh03G/starkindex@cb363144f50c406333ae0bc00eab4550a51ffd41": "cb36314 feat: add alternate 3d flip card deck view on library page" | kind=Commit | source=git | neighbors=[main, 59f0140 feat: add comic panel mode with…, page.tsx, f8a70c4 feat: add global cmd.k jutsu co…] | lang=en
- "commit:repo:github.com/Santosh03G/starkindex@e87c2ca2e4dbe7792871e86f3c321d706d3cd26d": "e87c2ca feat: add manga lightning bolt logo as favicon and OG image" | kind=Commit | source=git | neighbors=[4e3afe9 docs: add immersive manga-theme…, layout.tsx, main, 18132c1 docs: add design spec for Stark…] | lang=en
- "components_gameloader": "GameLoader.tsx" | kind=code-symbol | source=components/GameLoader.tsx:L1 | neighbors=[3874c2b feat: complete manga-dossier ca…, ClientLayout.tsx, ActionPopup, GameLoader()] | lang=en
- "components_warploader": "WarpLoader.tsx" | kind=code-symbol | source=components/WarpLoader.tsx:L1 | neighbors=[3874c2b feat: complete manga-dossier ca…, SpeedLine, WarpLoader(), page.tsx] | lang=en
- "config_taxonomy_category": "Category" | kind=code-symbol | source=config/taxonomy.ts:L5 | neighbors=[taxonomy.ts, page.tsx, types.ts, page.tsx] | lang=en
- "config_taxonomy_item_types": "ITEM_TYPES" | kind=code-symbol | source=config/taxonomy.ts:L1 | neighbors=[taxonomy.ts, page.tsx, page.tsx, page.tsx] | lang=en
- "migrations_20260826000000_init_items": "items" | kind=code-symbol | source=supabase/migrations/20260826000000_init.sql:L2 | neighbors=[20260826000000_init.sql, collection_items, item_content, item_links] | lang=en
- "settings_page": "page.tsx" | kind=code-symbol | source=app/settings/page.tsx:L1 | neighbors=[3874c2b feat: complete manga-dossier ca…, supabase.ts, supabase, SettingsPage()] | lang=en
- "about_page": "page.tsx" | kind=code-symbol | source=app/about/page.tsx:L1 | neighbors=[AboutPage(), ComicPanelData, 3874c2b feat: complete manga-dossier ca…] | lang=en
- "app_page": "page.tsx" | kind=code-symbol | source=app/page.tsx:L1 | neighbors=[Home(), 3874c2b feat: complete manga-dossier ca…, d08f535 Initial commit from Create Next…] | lang=en
- "commit:repo:github.com/Santosh03G/starkindex@18132c1f0b90c2479579aea4823557fcaeb85a8e": "18132c1 docs: add design spec for StarkIndex immersive features" | kind=Commit | source=git | neighbors=[main, ebe8396 docs: add implementation plan f…, e87c2ca feat: add manga lightning bolt …] | lang=en
- "commit:repo:github.com/Santosh03G/starkindex@4e3afe998268f0cba65053ced24895ce55945174": "4e3afe9 docs: add immersive manga-themed README with full feature docs" | kind=Commit | source=git | neighbors=[3874c2b feat: complete manga-dossier ca…, main, e87c2ca feat: add manga lightning bolt …] | lang=en
- "commit:repo:github.com/Santosh03G/starkindex@ebe8396b862093c6007bb0efd37ff6fc8595ab10": "ebe8396 docs: add implementation plan for StarkIndex immersive features" | kind=Commit | source=git | neighbors=[18132c1 docs: add design spec for Stark…, main, f8a70c4 feat: add global cmd.k jutsu co…] | lang=en
- "config_taxonomy_categories": "CATEGORIES" | kind=code-symbol | source=config/taxonomy.ts:L4 | neighbors=[taxonomy.ts, page.tsx, page.tsx] | lang=en
- "config_taxonomy_relationship": "Relationship" | kind=code-symbol | source=config/taxonomy.ts:L8 | neighbors=[taxonomy.ts, page.tsx, types.ts] | lang=en
- "lib_types_collection": "Collection" | kind=code-symbol | source=lib/types.ts:L57 | neighbors=[page.tsx, page.tsx, types.ts] | lang=en

## Instructions

Write a single JSON object mapping each node id to a one-sentence description
to: C:\Santosh\Development\StarkIndex\.graphify\description-instructions\batch-000.json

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
