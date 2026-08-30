# StarkIndex Branching Prompts Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement a branching building blocks prompt tree ("T-branch") with SVG path connections, interactive speech-bubble sandbox compilers, and admin-exclusive child prompt additions.

**Architecture:** Use hierarchical flex layout columns, SVG absolute lines, stateful popup modals, and conditionally gate modifications behind active auth sessions.

**Tech Stack:** Next.js, Tailwind v4, Lucide React, Supabase.

**Spec:** [2026-08-30-branching-prompts-design.md](file:///c:/Santosh/Development/StarkIndex/docs/superpowers/specs/2026-08-30-branching-prompts-design.md)

## Global Constraints
* Ensure visual matching with manga-aesthetic style guidelines (Neo-brutalist solid borders, speedline shapes, distressed text headers).
* Check and clear active session states on mount for security checks.
* Run Next.js Turbopack build checks before completion claims.

---

### Task 1: Add Category and Load Hierarchy Queries

**Files:**
- Modify: `config/taxonomy.ts`
- Modify: `app/library/[id]/page.tsx`

**Interfaces:**
- Consumes: `item_links` and `items` tables in Supabase.
- Produces: Loaded tree state (`nodes` list, `links` list).

- [ ] **Step 1: Check category taxonomy**
Verify `config/taxonomy.ts` includes `'Prompts'` (already added in Section 1 of spec approval).

- [ ] **Step 2: Add database queries to details page**
Add hooks inside `app/library/[id]/page.tsx` to retrieve nodes and links for the family tree:
```typescript
interface TreeNode {
  id: string;
  title: string;
  summary: string;
  category: string;
  type: string;
  body?: any;
}

interface TreeLink {
  from_item_id: string;
  to_item_id: string;
}

// Inside details page component, add hooks:
const [treeNodes, setTreeNodes] = useState<TreeNode[]>([]);
const [treeLinks, setTreeLinks] = useState<TreeLink[]>([]);
const [loadingTree, setLoadingTree] = useState(false);

const fetchPromptTree = async (rootId: string) => {
  setLoadingTree(true);
  try {
    // 1. Fetch links connected to root
    const { data: linksData, error: linksErr } = await supabase
      .from('item_links')
      .select('from_item_id, to_item_id')
      .or(`from_item_id.eq.${rootId},to_item_id.eq.${rootId}`);

    if (linksErr) throw linksErr;

    const links = (linksData || []) as TreeLink[];
    setTreeLinks(links);

    // 2. Fetch all nodes in links
    const nodeIds = Array.from(
      new Set([rootId, ...links.map(l => l.from_item_id), ...links.map(l => l.to_item_id)])
    );

    if (nodeIds.length > 0) {
      const { data: nodesData, error: nodesErr } = await supabase
        .from('items')
        .select('id, title, summary, category, type')
        .in('id', nodeIds);

      if (nodesErr) throw nodesErr;

      // Fetch body content for prompt sandboxes
      const { data: contentData, error: contentErr } = await supabase
        .from('item_content')
        .select('item_id, body')
        .in('item_id', nodeIds);

      if (contentErr) throw contentErr;

      const nodesWithBody = (nodesData || []).map(node => {
        const bodyObj = contentData?.find(c => c.item_id === node.id);
        return {
          ...node,
          body: bodyObj ? bodyObj.body : null
        };
      });

      setTreeNodes(nodesWithBody);
    }
  } catch (err) {
    console.error("Error loading prompt tree:", err);
  } finally {
    setLoadingTree(false);
  }
};
```
Trigger `fetchPromptTree(id)` inside the main item loading `useEffect`.

- [ ] **Step 3: Commit changes**
```bash
git add app/library/[id]/page.tsx
git commit -m "feat: implement parent-child prompt tree queries for Details page"
```

---

### Task 2: Build SVG Nodal Tree Visualizer

**Files:**
- Modify: `app/library/[id]/page.tsx`

**Interfaces:**
- Consumes: `treeNodes` and `treeLinks` loaded records.
- Produces: SVG paths linking visual node grids.

- [ ] **Step 1: Render Nodal Tree Container Layout**
Create a visual tree canvas component directly in `/library/[id]/page.tsx` for prompts:
```typescript
const [activeNode, setActiveNode] = useState<TreeNode | null>(null);

// Layout rendering column level groups:
const rootNode = treeNodes.find(n => n.id === item?.id);
const childLinks = treeLinks.filter(l => l.from_item_id === item?.id);
const childNodes = treeNodes.filter(n => childLinks.some(l => l.to_item_id === n.id));

return (
  <div className="relative w-full border-4 border-comic-ink bg-white p-8 overflow-hidden min-h-[500px] shadow-[8px_8px_0px_var(--comic-ink)] select-none">
    <div className="absolute inset-0 manga-screentone opacity-5 pointer-events-none" />
    <h3 className="font-header text-3xl mb-6 border-b-2 border-comic-ink pb-2 uppercase tracking-wide">
      Prompt Building Blocks (Jutsu Tree)
    </h3>

    {/* SVG Links Canvas */}
    <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
      {childNodes.map((child) => {
        // SVG bezier curves path drawing dynamically calculated:
        return (
          <path
            key={child.id}
            id={`link-${item?.id}-${child.id}`}
            stroke="var(--comic-ink)"
            strokeWidth="3"
            strokeDasharray="6,6"
            fill="none"
          />
        );
      })}
    </svg>

    <div className="relative z-10 flex flex-col md:flex-row justify-center items-center gap-16 min-h-[300px]">
      {/* Root Node */}
      {rootNode && (
        <div 
          id={`node-${rootNode.id}`}
          className="manga-card bg-comic-bg border-3 border-comic-ink p-4 w-52 shadow-[4px_4px_0px_var(--comic-ink)] hover:-translate-y-1 transition-transform relative cursor-pointer"
          onClick={() => setActiveNode(rootNode)}
        >
          <span className="font-mono text-[8px] font-bold text-comic-red uppercase">ROOT OPERATION</span>
          <h4 className="font-title text-base uppercase mt-1 line-clamp-2">{rootNode.title}</h4>
        </div>
      )}

      {/* SVG Connecting Flow Arrow Indicator */}
      <div className="hidden md:block font-header text-4xl text-comic-ink">➔</div>

      {/* Child Nodes Column */}
      <div className="flex flex-col gap-6">
        {childNodes.map((child) => (
          <div
            key={child.id}
            id={`node-${child.id}`}
            className="manga-card bg-white border-3 border-comic-ink p-4 w-52 shadow-[4px_4px_0px_var(--comic-ink)] hover:-translate-y-1 transition-transform cursor-pointer"
            onClick={() => setActiveNode(child)}
          >
            <span className="font-mono text-[8px] font-bold text-comic-ink/50 uppercase">BUILDING BLOCK</span>
            <h4 className="font-title text-sm uppercase mt-1 line-clamp-2">{child.title}</h4>
            <div className="mt-2 flex justify-between items-center text-[10px] font-mono border-t border-dashed border-comic-ink/20 pt-2 text-comic-red font-bold">
              <span>UNLEASH JUTSU</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);
```

- [ ] **Step 2: Add dynamic line path positioning calculations**
Add a layout effect `useLayoutEffect` to recalculate start/end points of SVGs:
```typescript
useLayoutEffect(() => {
  if (treeNodes.length === 0 || treeLinks.length === 0) return;
  
  const updateLines = () => {
    const rootEl = document.getElementById(`node-${item?.id}`);
    if (!rootEl) return;
    
    const rootRect = rootEl.getBoundingClientRect();
    const rootParent = rootEl.parentElement?.getBoundingClientRect();
    if (!rootParent) return;

    // Center-right of Root Node relative to container
    const x1 = rootRect.right - rootParent.left;
    const y1 = (rootRect.top + rootRect.height / 2) - rootParent.top;

    childNodes.forEach((child) => {
      const childEl = document.getElementById(`node-${child.id}`);
      const childPath = document.getElementById(`link-${item?.id}-${child.id}`);
      if (!childEl || !childPath) return;

      const childRect = childEl.getBoundingClientRect();
      // Center-left of Child Node relative to container
      const x2 = childRect.left - rootParent.left;
      const y2 = (childRect.top + childRect.height / 2) - rootParent.top;

      // Draw cubic bezier curve
      const cp1_x = x1 + 50;
      const cp1_y = y1;
      const cp2_x = x2 - 50;
      const cp2_y = y2;
      
      const pathData = `M ${x1} ${y1} C ${cp1_x} ${cp1_y}, ${cp2_x} ${cp2_y}, ${x2} ${y2}`;
      childPath.setAttribute('d', pathData);
    });
  };

  updateLines();
  window.addEventListener('resize', updateLines);
  return () => window.removeEventListener('resize', updateLines);
}, [treeNodes, treeLinks, item]);
```

- [ ] **Step 3: Commit changes**
```bash
git add app/library/[id]/page.tsx
git commit -m "feat: render dynamic SVG curve path nodes connection visualizer"
```

---

### Task 3: Manga Speech-Bubble Sandbox Overlay

**Files:**
- Modify: `app/library/[id]/page.tsx`

**Interfaces:**
- Consumes: Selected node state data (`activeNode`).
- Produces: Floating speech bubble variable sandbox compiler.

- [ ] **Step 1: Implement overlay variable inputs form**
When `activeNode !== null`, render the absolute speech-bubble dialog overlay with replacement compilers:
```typescript
// Inside Speech-Bubble Sandbox Dialog component:
const [variables, setVariables] = useState<Record<string, string>>({});
const [compiledPrompt, setCompiledPrompt] = useState('');

useEffect(() => {
  if (!activeNode?.body) return;
  const promptText = activeNode.body.instructions || '';
  const regex = /\{\{([^}]+)\}\}/g;
  const foundVars: string[] = [];
  let match;
  while ((match = regex.exec(promptText)) !== null) {
    foundVars.push(match[1].strip ? match[1].strip() : match[1].trim());
  }
  const initVars: Record<string, string> = {};
  foundVars.forEach(v => {
    initVars[v] = '';
  });
  setVariables(initVars);
  setCompiledPrompt(promptText);
}, [activeNode]);

const handleCompile = () => {
  let result = activeNode?.body?.instructions || '';
  Object.entries(variables).forEach(([key, val]) => {
    result = result.replaceAll(`{{${key}}}`, val);
  });
  setCompiledPrompt(result);
};
```

- [ ] **Step 2: Render Speech-Bubble component layout**
Use CSS layout rules to display the comic bubble next to the active node:
```typescript
{activeNode && (
  <div className="fixed inset-0 bg-comic-bg/60 z-50 flex items-center justify-center p-4">
    <div className="manga-card bg-white border-4 border-comic-ink p-6 max-w-xl w-full shadow-[8px_8px_0px_var(--comic-ink)] relative animate-manga-slam">
      <div className="absolute right-4 top-4 font-mono text-[9px] font-bold bg-comic-red text-white px-2 py-0.5 uppercase">
        JUTSU SPEC
      </div>
      
      <h3 className="font-header text-2xl uppercase text-comic-ink border-b-2 border-comic-ink pb-2 mb-4 pr-16">
        {activeNode.title}
      </h3>
      
      <p className="text-xs text-comic-ink/70 font-medium mb-4">
        {activeNode.summary || 'No summary specifications registered.'}
      </p>

      {/* Variables fields */}
      <div className="flex flex-col gap-3 max-h-[200px] overflow-y-auto pr-2 mb-4">
        {Object.keys(variables).map((variableName) => (
          <div key={variableName} className="flex flex-col gap-1">
            <label className="font-mono text-[10px] font-bold uppercase text-comic-ink/65">
              Variable: {variableName}
            </label>
            <input
              type="text"
              className="border-2 border-comic-ink px-2 py-1 font-mono text-xs outline-none bg-white focus:bg-comic-bg/30"
              value={variables[variableName]}
              onChange={(e) => setVariables({ ...variables, [variableName]: e.target.value })}
              placeholder={`Enter value for ${variableName}...`}
            />
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-2 mt-4">
        <label className="font-mono text-[10px] font-bold uppercase text-comic-red">Compiled Jutsu Output</label>
        <textarea
          readOnly
          className="border-2 border-comic-ink p-3 bg-comic-bg font-mono text-xs w-full h-32 outline-none resize-none"
          value={compiledPrompt}
        />
      </div>

      <div className="flex justify-between items-center mt-6 border-t border-dashed border-comic-ink/20 pt-4">
        <button
          onClick={() => setActiveNode(null)}
          className="manga-chip text-xs font-mono font-bold uppercase cursor-pointer"
        >
          Close Block
        </button>
        <div className="flex gap-2">
          <button
            onClick={handleCompile}
            className="manga-chip active text-xs font-mono font-bold uppercase cursor-pointer bg-comic-ink text-white"
          >
            Compile Prompt
          </button>
          <button
            onClick={() => {
              navigator.clipboard.writeText(compiledPrompt);
            }}
            className="manga-chip active text-xs font-mono font-bold uppercase cursor-pointer bg-comic-red text-white"
          >
            Copy compiled code
          </button>
        </div>
      </div>
    </div>
  </div>
)}
```

- [ ] **Step 3: Commit changes**
```bash
git add app/library/[id]/page.tsx
git commit -m "feat: add speech bubble dialog popup compiler for prompt nodes"
```

---

### Task 4: Admin Authentication Gate and Direct Node Creation

**Files:**
- Modify: `app/library/[id]/page.tsx`

**Interfaces:**
- Consumes: Supabase session states.
- Produces: Conditional form to add and link a child node.

- [ ] **Step 1: Check admin session on mount**
Inside `app/library/[id]/page.tsx`, retrieve authentication profile variables:
```typescript
const [isAdmin, setIsAdmin] = useState(false);

useEffect(() => {
  supabase.auth.getSession().then(({ data: { session } }) => {
    setIsAdmin(!!session);
  });
}, []);
```

- [ ] **Step 2: Render Add Block creation triggers**
If `isAdmin === true`, show a dashed admin-exclusive node builder form under the layout columns:
```typescript
const [showAddForm, setShowAddForm] = useState(false);
const [newTitle, setNewTitle] = useState('');
const [newSummary, setNewSummary] = useState('');
const [newPromptText, setNewPromptText] = useState('');

const handleCreateChildNode = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!newTitle || !newPromptText || !item) return;

  try {
    // 1. Insert new prompt item
    const { data: itemData, error: itemErr } = await supabase
      .from('items')
      .insert({
        title: newTitle,
        type: 'skill',
        category: 'Prompts',
        summary: newSummary || null
      })
      .select('id')
      .single();

    if (itemErr) throw itemErr;

    // 2. Insert content body
    const { error: contentErr } = await supabase
      .from('item_content')
      .insert({
        item_id: itemData.id,
        body: {
          instructions: newPromptText,
          model_target: 'Universal'
        }
      });

    if (contentErr) {
      // rollback item
      await supabase.from('items').delete().eq('id', itemData.id);
      throw contentErr;
    }

    // 3. Establish relationship link in item_links
    const { error: linkErr } = await supabase
      .from('item_links')
      .insert({
        from_item_id: item.id,
        to_item_id: itemData.id,
        relationship: 'uses'
      });

    if (linkErr) throw linkErr;

    // 4. Reset state and refresh visualizer tree
    setNewTitle('');
    setNewSummary('');
    setNewPromptText('');
    setShowAddForm(false);
    await fetchPromptTree(item.id);
  } catch (err) {
    console.error("Error creating child prompt block:", err);
  }
};
```
Render a `[+] ADD BUILDING BLOCK` button only if `isAdmin === true`.

- [ ] **Step 3: Commit changes**
```bash
git add app/library/[id]/page.tsx
git commit -m "feat: add admin check and direct building block prompt child creations"
```
