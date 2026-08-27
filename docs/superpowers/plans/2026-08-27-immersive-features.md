# StarkIndex Immersive Features Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement CMD.K Command Menu, 3D flip trading card layouts on library, panel workflow views on details page, and JSON scroll import/export features.

**Architecture:** Use stateful component toggles, CSS keyframe animations, React `cmdk` hooks, and client-side FileReader blobs for imports.

**Tech Stack:** Next.js, Tailwind v4, Lucide React, CMDK.

**Spec:** [2026-08-27-immersive-features-design.md](file:///c:/Santosh/Development/StarkIndex/docs/superpowers/specs/2026-08-27-immersive-features-design.md)

## Global Constraints
* No external API keys required for prompt simulation.
* Keep manga-aesthetic styles (Neo-Brutalist thick borders, solid offsets) consistent in all custom overlays.
* Retain full light/dark theme variables compatibility.

---

### Task 1: CMD.K Jutsu Invoker (Command Menu)

**Files:**
- Create: `components/CommandMenu.tsx`
- Modify: `components/ClientLayout.tsx`

**Interfaces:**
- Consumes: Supabase database connection profiles, next router hooks
- Produces: `CommandMenu` global wrapper component

- [ ] **Step 1: Create the CommandMenu component file**
Create `components/CommandMenu.tsx` containing the base CmdK search overlay with local lists of library resources and system commands:
```typescript
'use client';

import { useState, useEffect } from 'react';
import { Command } from 'cmdk';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Item } from '@/lib/types';
import { Search, Loader2, Sparkles, Moon, Sun, Monitor } from 'lucide-react';

export default function CommandMenu() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<Item[]>([]);
  const [query, setQuery] = useState('');
  const router = useRouter();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  useEffect(() => {
    if (!open) return;
    async function fetchItems() {
      setLoading(true);
      const { data } = await supabase.from('items').select('*');
      setItems(data || []);
      setLoading(false);
    }
    fetchItems();
  }, [open]);

  const handleSelect = (url: string) => {
    setOpen(false);
    router.push(url);
  };

  const toggleTheme = () => {
    setOpen(false);
    const isDark = document.documentElement.classList.contains('dark');
    if (isDark) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-comic-bg/80 dark:bg-zinc-950/80 backdrop-blur-sm z-[100000] flex items-center justify-center p-4">
      <div className="manga-card bg-white dark:bg-zinc-900 border-4 border-comic-ink w-full max-w-lg shadow-[8px_8px_0px_var(--comic-ink)] overflow-hidden">
        <Command label="Jutsu Command Invoker">
          <div className="flex items-center border-b border-comic-ink/20 px-3">
            <Search className="w-5 h-5 text-comic-ink/40 mr-2" />
            <Command.Input
              placeholder="Type a command or search bookmarks..."
              className="w-full py-3 bg-transparent border-0 outline-none font-mono text-sm uppercase text-comic-ink"
              value={query}
              onValueChange={setQuery}
            />
          </div>

          <Command.List className="max-h-[300px] overflow-y-auto p-2 flex flex-col gap-1 font-mono text-xs">
            <Command.Empty className="p-4 text-center text-comic-ink/50">No results found.</Command.Empty>
            
            <Command.Group heading="Jumps" className="text-[10px] text-comic-ink/45 font-bold uppercase tracking-wider p-1">
              {items.map((item) => (
                <Command.Item
                  key={item.id}
                  value={item.title}
                  onSelect={() => handleSelect(`/library/${item.id}`)}
                  className="flex items-center gap-2 p-2 hover:bg-comic-red hover:text-white dark:hover:text-white cursor-pointer select-none rounded-none text-comic-ink"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{item.title}</span>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Separator className="h-px bg-comic-ink/10 my-1" />

            <Command.Group heading="System" className="text-[10px] text-comic-ink/45 font-bold uppercase tracking-wider p-1">
              <Command.Item
                value="Toggle Theme Mode Light Dark"
                onSelect={toggleTheme}
                className="flex items-center gap-2 p-2 hover:bg-comic-red hover:text-white cursor-pointer select-none text-comic-ink"
              >
                <Moon className="w-3.5 h-3.5" />
                <span>Toggle Light / Dark Mode</span>
              </Command.Item>
              <Command.Item
                value="Go to Import page"
                onSelect={() => handleSelect('/import')}
                className="flex items-center gap-2 p-2 hover:bg-comic-red hover:text-white cursor-pointer select-none text-comic-ink"
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>Open Link Scraper / Import</span>
              </Command.Item>
            </Command.Group>
          </Command.List>
        </Command>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Inject CommandMenu inside layout container**
Modify `components/ClientLayout.tsx` to mount the command menu within the global application context:
```typescript
// Import CommandMenu at the top
import CommandMenu from './CommandMenu';

// Render it inside ClientLayout return block alongside Navbar:
export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <CommandMenu />
      {/* existing children layout... */}
    </>
  );
}
```

- [ ] **Step 3: Verify execution**
Run: `npm run build`
Expected: Compile succeeds with no typings errors on cmdk parameters.

- [ ] **Step 4: Commit changes**
```bash
git add components/CommandMenu.tsx components/ClientLayout.tsx
git commit -m "feat: add global cmd.k jutsu command menu invoker"
```

---

### Task 2: Trading Card Deck View (`/library`)

**Files:**
- Modify: `app/library/page.tsx`

**Interfaces:**
- Consumes: Library items fetch list
- Produces: Alternate 3D flip card toggle deck view

- [ ] **Step 1: Add layout states to library list page**
Add a layout state selector `const [viewMode, setViewMode] = useState<'grid' | 'deck'>('grid');` inside `app/library/page.tsx`.

- [ ] **Step 2: Render toggle icons at header panel**
At the top of `/library/page.tsx`, render the selection button next to the filter items:
```typescript
<div className="flex border-2 border-comic-ink bg-white p-1">
  <button
    onClick={() => setViewMode('grid')}
    className={`px-3 py-1 font-mono text-[10px] font-bold uppercase transition-all ${
      viewMode === 'grid' ? 'bg-comic-ink text-white' : 'text-comic-ink hover:bg-comic-bg'
    }`}
  >
    Grid View
  </button>
  <button
    onClick={() => setViewMode('deck')}
    className={`px-3 py-1 font-mono text-[10px] font-bold uppercase transition-all ${
      viewMode === 'deck' ? 'bg-comic-ink text-white' : 'text-comic-ink hover:bg-comic-bg'
    }`}
  >
    Card Deck View
  </button>
</div>
```

- [ ] **Step 3: Implement 3D flip deck layout**
When `viewMode === 'deck'`, render the collectible card deck structure using perspective animation styles:
```typescript
{viewMode === 'deck' ? (
  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
    {filteredItems.map((item) => (
      <div key={item.id} className="group [perspective:1000px] w-full h-[280px]">
        <div className="relative w-full h-full transition-transform duration-500 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]">
          {/* Card Front */}
          <div className="absolute inset-0 bg-white border-3 border-comic-ink p-4 flex flex-col justify-between shadow-[4px_4px_0px_var(--comic-ink)] [backface-visibility:hidden]">
            <div>
              <span className="font-mono text-[9px] font-bold uppercase text-comic-ink/50">{item.category}</span>
              <h3 className="font-title text-xl uppercase tracking-wider text-comic-ink mt-1 truncate">{item.title}</h3>
            </div>
            <div className="flex-1 flex items-center justify-center my-2 bg-comic-bg/50 border border-comic-ink/10 relative overflow-hidden">
              <div className="absolute inset-0 manga-screentone opacity-10" />
              <span className="font-header text-5xl opacity-20 uppercase select-none">{item.type}</span>
            </div>
            <span className="font-mono text-[9px] font-bold text-comic-red uppercase tracking-widest text-center mt-2 border-t border-dashed border-comic-ink/20 pt-2">
              Hover to unlock Jutsu Specs
            </span>
          </div>

          {/* Card Back */}
          <div className="absolute inset-0 bg-comic-bg border-3 border-comic-ink p-4 flex flex-col justify-between shadow-[4px_4px_0px_var(--comic-ink)] [transform:rotateY(180deg)] [backface-visibility:hidden] overflow-hidden">
            <div className="absolute right-2 top-2 rotate-12 opacity-10 pointer-events-none select-none scale-75">
              <div className="manga-stamp">JUTSU SPEC</div>
            </div>
            <div className="z-10 flex flex-col gap-1.5 h-full justify-between">
              <div>
                <h4 className="font-mono text-[10px] font-bold uppercase text-comic-red border-b border-comic-ink/20 pb-1 mb-1">
                  Description Specs
                </h4>
                <p className="text-xs leading-normal font-medium line-clamp-4 text-comic-ink">
                  {item.description || 'No description specs registered.'}
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-dashed border-comic-ink/20 pt-2">
                <span className="font-mono text-[9px] font-bold text-comic-ink/60 uppercase">Type: {item.type}</span>
                <Link
                  href={`/library/${item.id}`}
                  className="font-mono text-[10px] font-bold uppercase text-comic-red hover:underline"
                >
                  View full Vol →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    ))}
  </div>
) : (
  /* Render original grid */
)}
```

- [ ] **Step 4: Commit changes**
```bash
git add app/library/page.tsx
git commit -m "feat: add alternate 3d flip card deck view on library page"
```

---

### Task 3: Manga Panel Workflow Slider (`/library/[id]`)

**Files:**
- Modify: `app/library/[id]/page.tsx`

**Interfaces:**
- Consumes: item content detail specifications
- Produces: Horizontal step-by-step panel navigation

- [ ] **Step 1: Add panel view state hooks to library detail page**
Inside `app/library/[id]/page.tsx`, declare:
`const [workflowViewMode, setWorkflowViewMode] = useState<'list' | 'comic'>('list');`
`const [currentPanel, setCurrentPanel] = useState(0);`

- [ ] **Step 2: Add keyboard slider listeners**
Mount slider handlers matching key strikes:
```typescript
useEffect(() => {
  if (workflowViewMode !== 'comic') return;
  const handleKeys = (e: KeyboardEvent) => {
    const steps = (content?.body as any)?.steps || [];
    if (e.key === 'ArrowRight') {
      setCurrentPanel((prev) => Math.min(prev + 1, steps.length - 1));
    } else if (e.key === 'ArrowLeft') {
      setCurrentPanel((prev) => Math.max(prev - 1, 0));
    }
  };
  window.addEventListener('keydown', handleKeys);
  return () => window.removeEventListener('keydown', handleKeys);
}, [workflowViewMode, content]);
```

- [ ] **Step 3: Render mode selector toggles**
Add selector buttons above the step container:
```typescript
<div className="flex justify-between items-center border-b border-comic-ink/25 pb-2">
  <label className="font-mono text-xs font-bold uppercase">Workflow Progression Steps</label>
  <div className="flex border-2 border-comic-ink bg-white p-1">
    <button
      onClick={() => setWorkflowViewMode('list')}
      className={`px-3 py-1 font-mono text-[10px] font-bold uppercase transition-all ${
        workflowViewMode === 'list' ? 'bg-comic-ink text-white' : 'text-comic-ink hover:bg-comic-bg'
      }`}
    >
      List View
    </button>
    <button
      onClick={() => setWorkflowViewMode('comic')}
      className={`px-3 py-1 font-mono text-[10px] font-bold uppercase transition-all ${
        workflowViewMode === 'comic' ? 'bg-comic-ink text-white' : 'text-comic-ink hover:bg-comic-bg'
      }`}
    >
      Comic Mode
    </button>
  </div>
</div>
```

- [ ] **Step 4: Implement horizontal frame rendering panel**
Render a single step panel with backward/forward controls when `workflowViewMode === 'comic'`:
```typescript
{workflowViewMode === 'comic' ? (
  (() => {
    const steps = (content.body as any).steps || [];
    const activeStep = steps[currentPanel];
    if (!activeStep) return <p className="font-mono text-xs text-comic-ink/50">No steps defined.</p>;

    return (
      <div className="manga-card bg-white p-6 border-3 border-comic-ink relative overflow-hidden flex flex-col justify-between min-h-[300px] shadow-[4px_4px_0px_var(--comic-ink)] animate-manga-slam">
        <div className="absolute right-4 top-4 font-mono text-xs font-bold bg-comic-bg border-2 border-comic-ink px-2 py-0.5">
          PANEL {String(currentPanel + 1).padStart(2, '0')} / {String(steps.length).padStart(2, '0')}
        </div>
        
        <div className="flex-1 flex flex-col justify-center gap-3 pr-20 my-4">
          <span className="font-header text-5xl text-comic-red select-none">
            {String(activeStep.order).padStart(2, '0')}
          </span>
          <h3 className="font-title text-xl uppercase tracking-wider text-comic-ink">
            {activeStep.title}
          </h3>
          <p className="text-sm text-comic-ink/80 leading-relaxed font-medium">
            {activeStep.description}
          </p>
        </div>

        <div className="flex justify-between items-center border-t border-comic-ink/20 pt-4">
          <button
            disabled={currentPanel === 0}
            onClick={() => setCurrentPanel((prev) => Math.max(prev - 1, 0))}
            className="manga-chip active disabled:opacity-40 disabled:pointer-events-none text-xs font-mono font-bold uppercase cursor-pointer"
          >
            ← Prev Panel
          </button>
          <span className="font-mono text-[9px] font-bold text-comic-ink/40 uppercase">
            Arrow keys support enabled
          </span>
          <button
            disabled={currentPanel === steps.length - 1}
            onClick={() => setCurrentPanel((prev) => Math.min(prev + 1, steps.length - 1))}
            className="manga-chip active disabled:opacity-40 disabled:pointer-events-none text-xs font-mono font-bold uppercase cursor-pointer"
          >
            Next Panel →
          </button>
        </div>
      </div>
    );
  })()
) : (
  /* Render original list mapping step */
)}
```

- [ ] **Step 5: Commit changes**
```bash
git add app/library/[id]/page.tsx
git commit -m "feat: add comic panel mode with step-by-step slider on details page"
```

---

### Task 4: Jutsu Scroll Sharing (JSON Import/Export)

**Files:**
- Modify: `app/library/[id]/page.tsx`
- Modify: `app/import/page.tsx`

**Interfaces:**
- Consumes: Item and item content raw structures
- Produces: client-side JSON downloads, and JSON scroll upload parser

- [ ] **Step 1: Add skill export button on detail page**
Add a download action button in `app/library/[id]/page.tsx` for skill records:
```typescript
const handleExportScroll = () => {
  if (!item || !content) return;
  const scrollData = {
    type: 'jutsu_scroll',
    version: '1.0',
    item: {
      title: item.title,
      type: item.type,
      category: item.category,
      source_url: item.source_url,
    },
    content: content.body,
  };
  const jsonBlob = new Blob([JSON.stringify(scrollData, null, 2)], { type: 'application/json' });
  const downloadUrl = URL.createObjectURL(jsonBlob);
  const anchor = document.createElement('a');
  anchor.href = downloadUrl;
  anchor.download = `jutsu_scroll_${item.title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(downloadUrl);
};
```
Render this button right inside the skill instructions playground wrapper.

- [ ] **Step 2: Add scroll import tab to import portal**
Modify `app/import/page.tsx` to add an additional tab selector `"Jutsu Scroll Import"` and render a file drop interface:
```typescript
const [importFileError, setImportFileError] = useState('');
const [importFileSuccess, setImportFileSuccess] = useState('');

const handleImportScrollFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = async (evt) => {
    try {
      const data = JSON.parse(evt.target?.result as string);
      if (data.type !== 'jutsu_scroll') {
        throw new Error('Invalid schema: file is not a valid StarkIndex Jutsu Scroll.');
      }
      
      // Save item to database
      const { data: itemData, error: itemErr } = await supabase
        .from('items')
        .insert({
          title: data.item.title,
          type: data.item.type,
          category: data.item.category,
          source_url: data.item.source_url,
        })
        .select()
        .single();
      
      if (itemErr) throw itemErr;

      // Save item content
      const { error: contentErr } = await supabase
        .from('item_content')
        .insert({
          item_id: itemData.id,
          body: data.content,
        });

      if (contentErr) throw contentErr;

      setImportFileSuccess('Jutsu Scroll successfully imported into StarkIndex database!');
      setImportFileError('');
    } catch (err: any) {
      setImportFileError(err.message || 'Failed to parse JSON file.');
      setImportFileSuccess('');
    }
  };
  reader.readAsText(file);
};
```

- [ ] **Step 3: Commit changes**
```bash
git add app/library/[id]/page.tsx app/import/page.tsx
git commit -m "feat: implement JSON jutsu scroll import and export functions"
```
