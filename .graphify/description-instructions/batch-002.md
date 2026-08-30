# Node Description Batch 3 of 3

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

- "id_page_itemdetailpage": "ItemDetailPage()" | kind=code-symbol | source=app/library/[id]/page.tsx:L11 | neighbors=[page.tsx]
- "id_page_type_icons": "TYPE_ICONS" | kind=code-symbol | source=app/collections/[id]/page.tsx:L10 | neighbors=[page.tsx]
- "import_page_bulktask": "BulkTask" | kind=code-symbol | source=app/import/page.tsx:L10 | neighbors=[page.tsx]
- "import_page_importpage": "ImportPage()" | kind=code-symbol | source=app/import/page.tsx:L18 | neighbors=[page.tsx]
- "lib_types_collectionitem": "CollectionItem" | kind=code-symbol | source=lib/types.ts:L64 | neighbors=[types.ts]
- "lib_types_githubrepocontent": "GitHubRepoContent" | kind=code-symbol | source=lib/types.ts:L26 | neighbors=[types.ts]
- "lib_types_sitecontent": "SiteContent" | kind=code-symbol | source=lib/types.ts:L20 | neighbors=[types.ts]
- "lib_types_skillcontent": "SkillContent" | kind=code-symbol | source=lib/types.ts:L34 | neighbors=[types.ts]
- "lib_types_workflowcontent": "WorkflowContent" | kind=code-symbol | source=lib/types.ts:L47 | neighbors=[types.ts]
- "lib_types_workflowstep": "WorkflowStep" | kind=code-symbol | source=lib/types.ts:L40 | neighbors=[types.ts]
- "library_page_librarypage": "LibraryPage()" | kind=code-symbol | source=app/library/page.tsx:L18 | neighbors=[page.tsx]
- "library_page_type_icons": "TYPE_ICONS" | kind=code-symbol | source=app/library/page.tsx:L11 | neighbors=[page.tsx]
- "login_page_loginpage": "LoginPage()" | kind=code-symbol | source=app/login/page.tsx:L9 | neighbors=[page.tsx]
- "next_config_nextconfig": "nextConfig" | kind=code-symbol | source=next.config.ts:L3 | neighbors=[next.config.ts]
- "postcss_config_config": "config" | kind=code-symbol | source=postcss.config.mjs:L1 | neighbors=[postcss.config.mjs]
- "scrape_route_post": "POST()" | kind=code-symbol | source=app/api/scrape/route.ts:L3 | neighbors=[route.ts]
- "settings_page_settingspage": "SettingsPage()" | kind=code-symbol | source=app/settings/page.tsx:L8 | neighbors=[page.tsx]

## Instructions

Write a single JSON object mapping each node id to a one-sentence description
to: C:\Santosh\Development\StarkIndex\.graphify\description-instructions\batch-002.json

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
