'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { Item, ItemContent, ItemLink } from '@/lib/types';
import { RELATIONSHIPS, Relationship } from '@/config/taxonomy';
import { TreeNode, TreeLink, partitionTreeNodes, calculateBezierPath, extractPromptVariables, compilePromptTemplate } from '@/lib/tree-layout';
import { Loader2, ArrowLeft, ArrowRight, Trash2, Globe, Code, Repeat, GitFork, Link as LinkIcon, Copy, Check, Plus, ExternalLink, Library, Sparkles, Download } from 'lucide-react';

export default function ItemDetailPage() {
  const params = useParams();
  const router = useRouter();
  const itemId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [item, setItem] = useState<Item | null>(null);
  const [content, setContent] = useState<ItemContent | null>(null);
  const [links, setLinks] = useState<(ItemLink & { linked_item: Item })[]>([]);
  const [copied, setCopied] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  // Tree building blocks states
  const [treeNodes, setTreeNodes] = useState<TreeNode[]>([]);
  const [treeLinks, setTreeLinks] = useState<TreeLink[]>([]);
  const [loadingTree, setLoadingTree] = useState(false);
  const [activeNode, setActiveNode] = useState<TreeNode | null>(null);

  // Speech-Bubble Sandbox Dialog states
  const [variables, setVariables] = useState<Record<string, string>>({});
  const [compiledPrompt, setCompiledPrompt] = useState('');

  // Admin Direct Node Creation states
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSummary, setNewSummary] = useState('');
  const [newPromptText, setNewPromptText] = useState('');
  const [creatingChild, setCreatingChild] = useState(false);

  useEffect(() => {
    if (!activeNode?.body) {
      setVariables({});
      setCompiledPrompt('');
      return;
    }
    const promptText = (activeNode.body as any).instructions || '';
    const foundVars = extractPromptVariables(promptText);
    const initVars: Record<string, string> = {};
    foundVars.forEach((v) => {
      initVars[v] = '';
    });
    setVariables(initVars);
    setCompiledPrompt(promptText);
  }, [activeNode]);

  const handleCompile = () => {
    const promptText = (activeNode?.body as any)?.instructions || '';
    setCompiledPrompt(compilePromptTemplate(promptText, variables));
  };

  const handleCreateChildNode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newPromptText || !item) return;

    try {
      setCreatingChild(true);
      // 1. Insert new prompt item
      const { data: itemData, error: itemErr } = await supabase
        .from('items')
        .insert({
          title: newTitle,
          type: 'skill',
          category: 'Prompts',
          summary: newSummary || null,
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
            model_target: 'Universal',
          },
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
          relationship: 'uses',
        });

      if (linkErr) throw linkErr;

      // 4. Reset state and refresh visualizer tree
      setNewTitle('');
      setNewSummary('');
      setNewPromptText('');
      setShowAddForm(false);
      await fetchPromptTree(item.id);
    } catch (err) {
      console.error('Error creating child prompt block:', err);
    } finally {
      setCreatingChild(false);
    }
  };



  const fetchPromptTree = async (rootId: string) => {
    setLoadingTree(true);
    setTreeNodes([]);
    setTreeLinks([]);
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
        new Set([rootId, ...links.map((l) => l.from_item_id), ...links.map((l) => l.to_item_id)])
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

        const nodesWithBody = (nodesData || []).map((node) => {
          const bodyObj = contentData?.find((c) => c.item_id === node.id);
          return {
            ...node,
            body: bodyObj ? bodyObj.body : null,
          };
        });

        setTreeNodes(nodesWithBody as TreeNode[]);
      }
    } catch (err) {
      console.error('Error loading prompt tree:', err);
    } finally {
      setLoadingTree(false);
    }
  };

  // Link creation states
  const [allItems, setAllItems] = useState<Item[]>([]);
  const [linkTargetId, setLinkTargetId] = useState('');
  const [linkRelationship, setLinkRelationship] = useState<Relationship>('related_to');
  const [linkLoading, setLinkLoading] = useState(false);

  // Sandbox prompt playground states
  const [sandboxVariables, setSandboxVariables] = useState<Record<string, string>>({});
  const [sandboxOutput, setSandboxOutput] = useState('');
  const [sandboxActive, setSandboxActive] = useState(false);

  // Workflow Manga slider states
  const [workflowViewMode, setWorkflowViewMode] = useState<'list' | 'comic'>('list');
  const [currentPanel, setCurrentPanel] = useState(0);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsAdmin(!!session);
    });
  }, []);

  // Sandbox parser hook
  useEffect(() => {
    if (content?.body && item?.type === 'skill') {
      const instructions = (content.body as any).instructions || '';
      const doubleRegex = /\{\{\s*([a-zA-Z0-9_-]+)\s*\}\}/g;
      const vars = new Set<string>();
      let match;
      while ((match = doubleRegex.exec(instructions)) !== null) {
        vars.add(match[1]);
      }
      if (vars.size === 0) {
        const singleRegex = /\{\s*([a-zA-Z0-9_-]+)\s*\}/g;
        while ((match = singleRegex.exec(instructions)) !== null) {
          vars.add(match[1]);
        }
      }
      const initialVars: Record<string, string> = {};
      vars.forEach((v) => {
        initialVars[v] = '';
      });
      setSandboxVariables(initialVars);
      setSandboxOutput('');
      setSandboxActive(vars.size > 0);
    }
  }, [content, item]);

  // Keyboard navigation for workflow comic mode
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

  useEffect(() => {
    async function loadItemData() {
      if (!itemId) return;
      try {
        setLoading(true);

        // Load item, its type-specific content, and its existing links
        const [itemRes, contentRes, linksRes, allItemsRes] = await Promise.all([
          supabase.from('items').select('*').eq('id', itemId).single(),
          supabase.from('item_content').select('*').eq('item_id', itemId).maybeSingle(),
          supabase.from('item_links').select('*').or(`from_item_id.eq.${itemId},to_item_id.eq.${itemId}`),
          supabase.from('items').select('id, title, type').neq('id', itemId),
        ]);

        if (itemRes.error) throw itemRes.error;
        setItem(itemRes.data as Item);
        setContent(contentRes.data as ItemContent);
        setAllItems((allItemsRes.data as Item[]) || []);

        // Resolve link references (either outbound from_item_id or inbound to_item_id)
        const rawLinks = (linksRes.data as ItemLink[]) || [];
        const resolvedLinks = await Promise.all(
          rawLinks.map(async (lnk) => {
            const targetId = lnk.from_item_id === itemId ? lnk.to_item_id : lnk.from_item_id;
            const { data } = await supabase.from('items').select('*').eq('id', targetId).single();
            return {
              ...lnk,
              linked_item: data as Item,
            };
          })
        );
        setLinks(resolvedLinks.filter((l) => l.linked_item !== null));

        // Load prompt tree hierarchy
        await fetchPromptTree(itemId);
      } catch (err) {
        console.error('Error loading item details:', err);
      } finally {
        setLoading(false);
      }
    }

    loadItemData();
  }, [itemId]);

  // Dynamic line path positioning calculations for prompt nodal tree
  useEffect(() => {
    if (treeNodes.length === 0 || treeLinks.length === 0 || !item) return;

    const updateLines = () => {
      const rootEl = document.getElementById(`node-${item.id}`);
      const containerEl = document.getElementById('prompt-tree-container');
      if (!rootEl || !containerEl) return;

      const rootRect = rootEl.getBoundingClientRect();
      const containerRect = containerEl.getBoundingClientRect();

      // Center-right of Root Node relative to container
      const x1 = rootRect.right - containerRect.left;
      const y1 = rootRect.top + rootRect.height / 2 - containerRect.top;

      const childLinks = treeLinks.filter((l) => l.from_item_id === item.id);
      const childNodes = treeNodes.filter((n) => childLinks.some((l) => l.to_item_id === n.id));

      childNodes.forEach((child) => {
        const childEl = document.getElementById(`node-${child.id}`);
        const childPath = document.getElementById(`link-${item.id}-${child.id}`);
        if (!childEl || !childPath) return;

        const childRect = childEl.getBoundingClientRect();
        // Center-left of Child Node relative to container
        const x2 = childRect.left - containerRect.left;
        const y2 = childRect.top + childRect.height / 2 - containerRect.top;

        // Draw cubic bezier curve
        const pathData = calculateBezierPath(x1, y1, x2, y2);
        childPath.setAttribute('d', pathData);
      });
    };

    const reqId = requestAnimationFrame(updateLines);
    window.addEventListener('resize', updateLines);
    return () => {
      cancelAnimationFrame(reqId);
      window.removeEventListener('resize', updateLines);
    };
  }, [treeNodes, treeLinks, item]);

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this item? This action is permanent.')) return;

    try {
      setLoading(true);
      const { error } = await supabase.from('items').delete().eq('id', itemId);
      if (error) throw error;
      router.push('/library');
    } catch (err: any) {
      alert(err.message || 'Error deleting item');
      setLoading(false);
    }
  };

  const handleCopyInstructions = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCreateLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkTargetId || !linkRelationship) return;

    setLinkLoading(true);
    try {
      const { error } = await supabase.from('item_links').insert([
        {
          from_item_id: itemId,
          to_item_id: linkTargetId,
          relationship: linkRelationship,
        },
      ]);

      if (error) throw error;

      // Refresh links
      const { data: targetItem } = await supabase
        .from('items')
        .select('*')
        .eq('id', linkTargetId)
        .single();

      if (targetItem) {
        setLinks([
          ...links,
          {
            from_item_id: itemId,
            to_item_id: linkTargetId,
            relationship: linkRelationship,
            linked_item: targetItem as Item,
          },
        ]);
      }
      setLinkTargetId('');
    } catch (err: any) {
      alert(err.message || 'Failed to create link');
    } finally {
      setLinkLoading(false);
    }
  };

  const handleDeleteLink = async (toId: string) => {
    try {
      const { error } = await supabase
        .from('item_links')
        .delete()
        .or(`and(from_item_id.eq.${itemId},to_item_id.eq.${toId}),and(from_item_id.eq.${toId},to_item_id.eq.${itemId})`);

      if (error) throw error;
      setLinks(links.filter((l) => l.linked_item.id !== toId));
    } catch (err: any) {
      alert(err.message || 'Failed to delete relationship');
    }
  };

  const handleCompilePrompt = () => {
    let result = (content?.body as any).instructions || '';
    Object.entries(sandboxVariables).forEach(([key, value]) => {
      const doubleEscaped = key.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
      const doubleRegex = new RegExp(`\\{\\{\\s*${doubleEscaped}\\s*\\}\\}`, 'g');
      const singleRegex = new RegExp(`\\{\\s*${doubleEscaped}\\s*\\}`, 'g');
      result = result.replace(doubleRegex, value).replace(singleRegex, value);
    });
    setSandboxOutput(result);
  };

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

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[50vh]">
        <Loader2 className="w-12 h-12 animate-spin text-comic-ink" />
        <span className="font-mono text-xs font-bold uppercase mt-4">Loading details...</span>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <h2 className="font-title text-2xl uppercase">Item Not Found</h2>
        <Link href="/library" className="manga-chip active">
          <span>Back to Library</span>
        </Link>
      </div>
    );
  }

  const TypeIcon = item.type === 'site' ? Globe : item.type === 'skill' ? Code : item.type === 'workflow' ? Repeat : GitFork;

  const { rootNode, childNodes } = partitionTreeNodes(item.id, treeNodes, treeLinks);
  const effectiveRootNode = rootNode || {
    id: item.id,
    title: item.title,
    summary: item.summary || '',
    category: item.category,
    type: item.type,
    body: content?.body,
  };

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto w-full">
      {/* Back to library & Actions */}
      <div className="flex justify-between items-center">
        <Link
          href="/library"
          className="manga-chip cursor-pointer text-xs font-bold uppercase hover:bg-comic-bg transition-all flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" /> <span>Back to Catalog</span>
        </Link>
        {isAdmin && (
          <button
            onClick={handleDelete}
            className="px-3 py-1 border-2 border-comic-ink bg-white text-comic-red font-mono text-xs font-bold uppercase hover:bg-comic-red hover:text-white transition-all flex items-center gap-1.5 cursor-pointer shadow-neo-sm hover:translate-x-[-1px] hover:translate-y-[-1px]"
          >
            <Trash2 className="w-4 h-4" /> Delete Item
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content Info Column */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="manga-card p-6 md:p-8 bg-white relative animate-manga-slam shadow-[4px_4px_0px_var(--comic-ink)]">
            <div className="absolute right-0 top-0 w-24 h-24 manga-screentone opacity-10 pointer-events-none" />
            <div className="flex items-center gap-3">
              <span className="manga-chip active !text-[10px] !py-0.5 !px-2.5 uppercase">
                <span>{item.category}</span>
              </span>
              <span className="font-mono text-[10px] border border-comic-ink bg-comic-bg px-2 uppercase font-bold text-comic-ink">
                {item.type}
              </span>
            </div>

            <h1 className="font-header text-4xl md:text-5xl uppercase tracking-wider text-comic-ink mt-4 leading-none">
              {item.title}
            </h1>

            {item.summary && (
              <p className="text-sm text-comic-ink/80 leading-relaxed mt-4 border-t border-comic-ink/10 pt-4 font-medium">
                {item.summary}
              </p>
            )}

            {/* Tag List */}
            {item.tags && item.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-4">
                {item.tags.map((tag) => (
                  <span
                    key={tag}
                    className="font-mono text-[10px] bg-comic-bg px-2 py-0.5 border border-comic-ink shadow-[1px_1px_0px_#111111] font-bold uppercase text-comic-ink"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Type Specific Payloads */}
          {content?.body && (
            <div className="manga-card p-6 bg-white relative overflow-hidden animate-manga-slam shadow-[4px_4px_0px_var(--comic-ink)]">
              <div className="absolute inset-0 manga-screentone opacity-5 pointer-events-none" />
              {/* Retro distressed ink stamp */}
              <div className="absolute right-2 top-2.5 pointer-events-none select-none z-10">
                <div className="manga-stamp">
                  SECURE SPEC
                </div>
              </div>
              <h2 className="font-title text-xl uppercase tracking-wider text-comic-ink border-b-2 border-comic-ink pb-3 mb-4 flex items-center gap-2 relative z-10">
                <TypeIcon className="w-5 h-5" /> Detailed Specifications
              </h2>

              {/* Site or GitHub Repo payload */}
              {(item.type === 'site' || item.type === 'github repo') && (
                <div className="flex flex-col gap-4">
                  {/* Screenshot fallback / display */}
                  {(content.body as any).screenshot_url ? (
                    <div className="border-3 border-comic-ink max-h-60 overflow-hidden shadow-neo-sm relative">
                      <img
                        src={(content.body as any).screenshot_url}
                        alt={item.title}
                        className="w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="border-3 border-comic-ink h-32 manga-screentone opacity-20 flex items-center justify-center font-mono text-xs uppercase font-bold text-comic-ink" />
                  )}

                  <div className="flex items-center justify-between gap-4 mt-2">
                    <div className="flex items-center gap-3">
                      {(content.body as any).favicon && (
                        <img
                          src={(content.body as any).favicon}
                          alt="favicon"
                          className="w-5 h-5 object-contain"
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = 'none';
                          }}
                        />
                      )}
                      <span className="font-mono text-xs font-bold truncate max-w-sm">
                        {(content.body as any).url}
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText((content.body as any).url);
                          setCopied(true);
                          setTimeout(() => setCopied(false), 2000);
                        }}
                        className="manga-chip flex items-center gap-1.5 text-xs cursor-pointer bg-white text-comic-ink hover:bg-comic-red hover:text-comic-surface transition-all"
                      >
                        {copied ? (
                          <>
                            <span>Copied!</span> <Check className="w-3.5 h-3.5" />
                          </>
                        ) : (
                          <>
                            <span>Copy Link</span> <Copy className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>
                      <a
                        href={(content.body as any).url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="manga-chip active flex items-center gap-1.5 text-xs cursor-pointer"
                      >
                        <span>Visit Site</span> <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>

                  {(content.body as any).description && (
                    <div className="border-2 border-comic-ink bg-comic-bg p-4 font-mono text-xs leading-relaxed text-comic-ink mt-2">
                      <div className="font-bold border-b border-comic-ink/20 pb-1 mb-2 uppercase text-[10px] text-comic-ink/65">
                        Overview / Description
                      </div>
                      {(content.body as any).description}
                    </div>
                  )}

                  {item.type === 'github repo' && ((content.body as any).stars !== undefined || (content.body as any).forks !== undefined) && (
                    <div className="grid grid-cols-2 gap-4 border-t border-comic-ink/20 pt-4 mt-2">
                      <div className="p-3 bg-comic-bg border-2 border-comic-ink font-mono text-xs font-bold manga-speedlines-bg relative overflow-hidden flex items-center justify-center">
                        <span className="relative z-10">STARS: {(content.body as any).stars || 0}</span>
                      </div>
                      <div className="p-3 bg-comic-bg border-2 border-comic-ink font-mono text-xs font-bold manga-speedlines-bg relative overflow-hidden flex items-center justify-center">
                        <span className="relative z-10">FORKS: {(content.body as any).forks || 0}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Skill Instructions payload */}
              {item.type === 'skill' && (
                <div className="flex flex-col gap-4">
                  {(content.body as any).model_target && (
                    <div className="font-mono text-xs font-bold uppercase bg-comic-bg p-3 border-2 border-comic-ink">
                      Target LLM Model: {(content.body as any).model_target}
                    </div>
                  )}

                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                      <label className="font-mono text-xs font-bold uppercase">Prompt Instructions</label>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={handleExportScroll}
                          className="font-mono text-xs font-bold uppercase text-comic-ink hover:text-comic-red flex items-center gap-1 cursor-pointer transition-colors"
                          title="Export Jutsu Scroll JSON"
                        >
                          <Download className="w-3.5 h-3.5" /> Export Scroll (.json)
                        </button>
                        <button
                          onClick={() => handleCopyInstructions((content.body as any).instructions)}
                          className="font-mono text-xs font-bold uppercase text-comic-red hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          {copied ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                    </div>
                    <pre className="bg-comic-ink text-white p-4 font-mono text-xs overflow-x-auto border-3 border-comic-ink max-h-72 whitespace-pre-wrap select-all">
                      {(content.body as any).instructions}
                    </pre>
                  </div>

                  {(content.body as any).example_usage && (
                    <div className="flex flex-col gap-2 border-t border-comic-ink/10 pt-4">
                      <label className="font-mono text-xs font-bold uppercase">Example Usage</label>
                      <code className="bg-comic-bg p-3 border-2 border-comic-ink text-xs font-mono font-medium block">
                        {(content.body as any).example_usage}
                      </code>
                    </div>
                  )}

                  {/* Prompt variables compiler sandbox */}
                  {sandboxActive && (
                    <div className="flex flex-col gap-4 border-t-2 border-comic-ink/20 pt-4 mt-2">
                      <div className="flex justify-between items-center">
                        <label className="font-title text-base uppercase text-comic-ink flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 text-comic-red" /> Jutsu Playground (Sandbox)
                        </label>
                        <button
                          onClick={handleExportScroll}
                          className="manga-chip active flex items-center gap-1.5 text-xs font-mono font-bold uppercase cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" /> <span>Export Scroll</span>
                        </button>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-comic-bg p-4 border-2 border-comic-ink">
                        <div className="flex flex-col gap-3">
                          <span className="font-mono text-[10px] font-bold text-comic-ink/65 uppercase border-b border-comic-ink/15 pb-1">
                            Input Variables:
                          </span>
                          {Object.keys(sandboxVariables).map((key) => (
                            <div key={key} className="flex flex-col gap-1">
                              <label className="font-mono text-[10px] font-bold uppercase text-comic-ink">
                                {key}
                              </label>
                              <input
                                type="text"
                                value={sandboxVariables[key]}
                                onChange={(e) => {
                                  setSandboxVariables((prev) => ({
                                    ...prev,
                                    [key]: e.target.value,
                                  }));
                                }}
                                placeholder={`Enter value for {{${key}}}`}
                                className="bg-white border-2 border-comic-ink p-1.5 text-xs font-medium focus:outline-none"
                              />
                            </div>
                          ))}
                          <button
                            onClick={handleCompilePrompt}
                            className="manga-chip active cursor-pointer w-full text-center py-2 font-mono text-xs font-bold uppercase mt-2"
                          >
                            <span>Compile Prompt</span>
                          </button>
                        </div>
                        
                        <div className="flex flex-col gap-2 relative">
                          <span className="font-mono text-[10px] font-bold text-comic-ink/65 uppercase border-b border-comic-ink/15 pb-1">
                            Compiled Output:
                          </span>
                          {sandboxOutput ? (
                            <div className="flex-1 min-h-[140px] bg-white border-2 border-comic-ink p-3 relative flex flex-col justify-between overflow-hidden shadow-[2px_2px_0px_var(--comic-ink)]">
                              {/* Decryption stamp */}
                              <div className="absolute right-2 top-2 rotate-12 opacity-30 pointer-events-none select-none scale-75 z-0">
                                <div className="manga-stamp">COMPILED</div>
                              </div>
                              <pre className="font-mono text-xs text-comic-ink whitespace-pre-wrap select-all max-h-[140px] overflow-y-auto relative z-10">
                                {sandboxOutput}
                              </pre>
                              <div className="flex justify-end mt-2 pt-2 border-t border-comic-ink/10 relative z-10">
                                <button
                                  onClick={() => {
                                    navigator.clipboard.writeText(sandboxOutput);
                                    alert('Compiled prompt copied!');
                                  }}
                                  className="font-mono text-[9px] font-bold text-comic-red uppercase hover:underline"
                                >
                                  Copy Compiled
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex-1 min-h-[140px] bg-white/50 border-2 border-dashed border-comic-ink/30 flex items-center justify-center p-4 text-center font-mono text-xs text-comic-ink/40">
                              Enter values and click Compile Prompt to run!
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Workflow Steps payload */}
              {item.type === 'workflow' && (content.body as any).steps && (
                <div className="flex flex-col gap-4">
                  <div className="flex justify-between items-center border-b border-comic-ink/25 pb-2">
                    <label className="font-mono text-xs font-bold uppercase">Workflow Progression Steps</label>
                    <div className="flex border-2 border-comic-ink bg-white p-1">
                      <button
                        onClick={() => setWorkflowViewMode('list')}
                        className={`px-3 py-1 font-mono text-[10px] font-bold uppercase transition-all cursor-pointer ${
                          workflowViewMode === 'list' ? 'bg-comic-ink text-white' : 'text-comic-ink hover:bg-comic-bg'
                        }`}
                      >
                        List View
                      </button>
                      <button
                        onClick={() => setWorkflowViewMode('comic')}
                        className={`px-3 py-1 font-mono text-[10px] font-bold uppercase transition-all cursor-pointer ${
                          workflowViewMode === 'comic' ? 'bg-comic-ink text-white' : 'text-comic-ink hover:bg-comic-bg'
                        }`}
                      >
                        Comic Mode
                      </button>
                    </div>
                  </div>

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
                    <div className="flex flex-col gap-4">
                      {(content.body as any).steps.map((step: any, index: number) => (
                        <div
                          key={index}
                          className="border-2 border-comic-ink p-4 bg-comic-bg flex gap-4 relative"
                        >
                          <div className="font-title text-2xl text-comic-red select-none">
                            {String(step.order).padStart(2, '0')}
                          </div>
                          <div className="flex flex-col gap-1">
                            <span className="font-bold text-sm uppercase text-comic-ink">
                              {step.title}
                            </span>
                            <p className="text-xs text-comic-ink/80 leading-relaxed">
                              {step.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Prompt Building Blocks (Jutsu Tree) Visualizer */}
          {item.category === 'Prompts' && (
            <div
              id="prompt-tree-container"
              className="relative w-full border-4 border-comic-ink bg-white p-6 md:p-8 overflow-hidden min-h-[500px] shadow-[8px_8px_0px_var(--comic-ink)] select-none animate-manga-slam"
            >
              <div className="absolute inset-0 manga-screentone opacity-5 pointer-events-none" />
              <h3 className="font-header text-2xl md:text-3xl mb-6 border-b-2 border-comic-ink pb-2 uppercase tracking-wide">
                Prompt Building Blocks (Jutsu Tree)
              </h3>

              {/* SVG Links Canvas */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
                {childNodes.map((child) => (
                  <path
                    key={child.id}
                    id={`link-${item.id}-${child.id}`}
                    stroke="var(--comic-ink)"
                    strokeWidth="3"
                    strokeDasharray="6,6"
                    fill="none"
                  />
                ))}
              </svg>

              <div className="relative z-10 flex flex-col md:flex-row justify-center items-center gap-10 md:gap-14 min-h-[300px]">
                {/* Root Node */}
                {effectiveRootNode && (
                  <div
                    id={`node-${effectiveRootNode.id}`}
                    className="manga-card bg-comic-bg border-3 border-comic-ink p-4 w-48 md:w-52 shadow-[4px_4px_0px_var(--comic-ink)] hover:-translate-y-1 transition-transform relative cursor-pointer"
                    onClick={() => setActiveNode(effectiveRootNode)}
                  >
                    <span className="font-mono text-[8px] font-bold text-comic-red uppercase">ROOT OPERATION</span>
                    <h4 className="font-title text-base uppercase mt-1 line-clamp-2">{effectiveRootNode.title}</h4>
                  </div>
                )}

                {/* Connecting Flow Arrow Indicator */}
                {childNodes.length > 0 && (
                  <ArrowRight className="hidden md:block w-8 h-8 text-comic-ink stroke-[3] select-none shrink-0" />
                )}

                {/* Child Nodes Column */}
                <div className="flex flex-col gap-6">
                  {childNodes.length === 0 ? (
                    <div className="border-2 border-dashed border-comic-ink/30 p-6 text-center">
                      <span className="font-mono text-xs text-comic-ink/50 uppercase font-bold">
                        No child blocks linked yet
                      </span>
                    </div>
                  ) : (
                    childNodes.map((child) => (
                      <div
                        key={child.id}
                        id={`node-${child.id}`}
                        className="manga-card bg-white border-3 border-comic-ink p-4 w-48 md:w-52 shadow-[4px_4px_0px_var(--comic-ink)] hover:-translate-y-1 transition-transform cursor-pointer"
                        onClick={() => setActiveNode(child)}
                      >
                        <span className="font-mono text-[8px] font-bold text-comic-ink/50 uppercase">
                          BUILDING BLOCK
                        </span>
                        <h4 className="font-title text-sm uppercase mt-1 line-clamp-2">{child.title}</h4>
                        <div className="mt-2 flex justify-between items-center text-[10px] font-mono border-t border-dashed border-comic-ink/20 pt-2 text-comic-red font-bold">
                          <span>UNLEASH JUTSU</span>
                        </div>
                      </div>
                    ))
                  )}

                  {/* Admin Direct Node Creation */}
                  {isAdmin && (
                    <div className="w-48 md:w-52">
                      {!showAddForm ? (
                        <button
                          type="button"
                          onClick={() => setShowAddForm(true)}
                          className="w-full border-2 border-dashed border-comic-red bg-white hover:bg-comic-bg text-comic-red font-mono text-xs font-bold uppercase p-3 transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-neo-sm"
                        >
                          <Plus className="w-4 h-4" /> [+] ADD BUILDING BLOCK
                        </button>
                      ) : (
                        <form
                          onSubmit={handleCreateChildNode}
                          className="border-2 border-dashed border-comic-red bg-white p-4 flex flex-col gap-3 shadow-neo-sm w-full"
                        >
                          <div className="flex justify-between items-center border-b border-comic-ink/20 pb-1">
                            <span className="font-mono text-[9px] font-bold text-comic-red uppercase">
                              Add Building Block
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setShowAddForm(false);
                                setNewTitle('');
                                setNewSummary('');
                                setNewPromptText('');
                              }}
                              className="font-mono text-xs font-bold text-comic-ink/50 hover:text-comic-red cursor-pointer"
                            >
                              ✕
                            </button>
                          </div>

                          <div className="flex flex-col gap-1">
                            <label className="font-mono text-[9px] font-bold uppercase text-comic-ink">Title</label>
                            <input
                              type="text"
                              value={newTitle}
                              onChange={(e) => setNewTitle(e.target.value)}
                              placeholder="Prompt title..."
                              required
                              className="border-2 border-comic-ink p-1.5 font-mono text-xs focus:outline-none bg-comic-bg/20"
                            />
                          </div>

                          <div className="flex flex-col gap-1">
                            <label className="font-mono text-[9px] font-bold uppercase text-comic-ink">Summary</label>
                            <input
                              type="text"
                              value={newSummary}
                              onChange={(e) => setNewSummary(e.target.value)}
                              placeholder="Brief summary..."
                              className="border-2 border-comic-ink p-1.5 font-mono text-xs focus:outline-none bg-comic-bg/20"
                            />
                          </div>

                          <div className="flex flex-col gap-1">
                            <label className="font-mono text-[9px] font-bold uppercase text-comic-ink">Instructions</label>
                            <textarea
                              value={newPromptText}
                              onChange={(e) => setNewPromptText(e.target.value)}
                              placeholder="Instructions (e.g. {{variable}})..."
                              required
                              rows={3}
                              className="border-2 border-comic-ink p-1.5 font-mono text-xs focus:outline-none bg-comic-bg/20 resize-none"
                            />
                          </div>

                          <div className="flex justify-end gap-2 pt-1 border-t border-comic-ink/10">
                            <button
                              type="button"
                              onClick={() => {
                                setShowAddForm(false);
                                setNewTitle('');
                                setNewSummary('');
                                setNewPromptText('');
                              }}
                              className="px-2 py-1 font-mono text-[10px] font-bold uppercase border-2 border-comic-ink bg-white text-comic-ink hover:bg-comic-bg cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              disabled={creatingChild || !newTitle || !newPromptText}
                              className="px-2 py-1 font-mono text-[10px] font-bold uppercase border-2 border-comic-ink bg-comic-red text-white hover:opacity-90 cursor-pointer shadow-neo-sm disabled:opacity-50 disabled:pointer-events-none"
                            >
                              {creatingChild ? 'Creating...' : 'Create'}
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  )}

                </div>
              </div>
            </div>
          )}
        </div>

        {/* Relations & Graph Mapping Side Column */}
        <div className="flex flex-col gap-6">
          {/* Linked nodes */}
          <div className="manga-card p-5 bg-white flex flex-col gap-4">
            <h3 className="font-title text-base uppercase tracking-wider text-comic-ink border-b-2 border-comic-ink pb-2">
              Graph Relations
            </h3>

            {links.length === 0 ? (
              <p className="font-mono text-[10px] font-bold uppercase text-comic-ink/50 py-3 text-center">
                No active relations mapped.
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {links.map((lnk) => (
                  <div
                    key={lnk.linked_item.id}
                    className="p-3 border-2 border-comic-ink bg-comic-bg flex items-center justify-between gap-2"
                  >
                    <div className="flex flex-col">
                      <span className="font-mono text-[9px] font-bold uppercase text-comic-red">
                        {lnk.relationship}
                      </span>
                      <Link
                        href={`/library/${lnk.linked_item.id}`}
                        className="font-bold text-xs uppercase hover:underline text-comic-ink line-clamp-1"
                      >
                        {lnk.linked_item.title}
                      </Link>
                    </div>
                    {isAdmin && (
                      <button
                        onClick={() => handleDeleteLink(lnk.linked_item.id)}
                        className="text-comic-ink/50 hover:text-comic-red p-1 cursor-pointer font-bold font-mono text-[10px] uppercase"
                      >
                        X
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Add a relationship form */}
          {isAdmin && allItems.length > 0 && (
            <div className="manga-card p-5 bg-white flex flex-col gap-4">
              <h3 className="font-title text-base uppercase tracking-wider text-comic-ink border-b-2 border-comic-ink pb-2 flex items-center gap-1.5">
                <LinkIcon className="w-4 h-4" /> Link to Item
              </h3>
              <form onSubmit={handleCreateLink} className="flex flex-col gap-3">
                <div className="flex flex-col gap-1">
                  <label className="font-mono text-[9px] font-bold uppercase">Relationship</label>
                  <select
                    value={linkRelationship}
                    onChange={(e) => setLinkRelationship(e.target.value as Relationship)}
                    className="bg-white border-2 border-comic-ink p-2 text-xs font-semibold focus:outline-none appearance-none cursor-pointer"
                  >
                    {RELATIONSHIPS.map((rel) => (
                      <option key={rel} value={rel}>
                        {rel.replace('_', ' ')}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-mono text-[9px] font-bold uppercase">Target Item</label>
                  <select
                    value={linkTargetId}
                    onChange={(e) => setLinkTargetId(e.target.value)}
                    required
                    className="bg-white border-2 border-comic-ink p-2 text-xs font-semibold focus:outline-none appearance-none cursor-pointer"
                  >
                    <option value="">Select target item...</option>
                    {allItems
                      // Prevent duplicate mappings
                      .filter((item) => !links.some((l) => l.linked_item.id === item.id))
                      .map((item) => (
                        <option key={item.id} value={item.id}>
                          [{item.type}] {item.title}
                        </option>
                      ))}
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={linkLoading || !linkTargetId}
                  className="bg-white border-2 border-comic-ink p-2 hover:bg-comic-red hover:text-white font-mono text-[10px] font-bold uppercase tracking-wider shadow-neo-sm transition-all duration-100 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
                >
                  <Plus className="w-3.5 h-3.5" /> Save Connection
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Manga Speech-Bubble Sandbox Overlay */}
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
    </div>
  );
}
