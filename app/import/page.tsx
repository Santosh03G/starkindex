'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { CATEGORIES, ITEM_TYPES, ItemType, Category } from '@/config/taxonomy';
import { Loader2, Plus, Sparkles, Link as LinkIcon, FileText, FileSpreadsheet, Play, CheckCircle2, AlertOctagon, Scroll, Upload, ArrowRight } from 'lucide-react';

interface BulkTask {
  id: string;
  url: string;
  title?: string;
  status: 'queued' | 'scraping' | 'saving' | 'success' | 'failed';
  error?: string;
}

export default function ImportPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'scrape' | 'manual' | 'bulk' | 'scroll'>('scrape');
  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [scrapeError, setScrapeError] = useState('');
  const [importFileError, setImportFileError] = useState('');
  const [importFileSuccess, setImportFileSuccess] = useState('');
  const [importedItemId, setImportedItemId] = useState<string | null>(null);
  const [importingFile, setImportingFile] = useState(false);

  // Validate admin auth on mount
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        router.push('/login');
      } else {
        setCheckingAuth(false);
      }
    });
  }, [router]);

  // Scraper Input State
  const [urlToScrape, setUrlToScrape] = useState('');

  // Core Item Form States
  const [type, setType] = useState<ItemType>('site');
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [category, setCategory] = useState<Category>('Web & Core Dev');
  const [tagsInput, setTagsInput] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');

  // Type-specific Form States
  // site / github repo
  const [siteFavicon, setSiteFavicon] = useState('');
  const [screenshotUrl, setScreenshotUrl] = useState('');
  const [stars, setStars] = useState<number | undefined>(undefined);
  const [forks, setForks] = useState<number | undefined>(undefined);

  // skill
  const [instructions, setInstructions] = useState('');
  const [modelTarget, setModelTarget] = useState('');
  const [exampleUsage, setExampleUsage] = useState('');

  // workflow steps
  const [steps, setSteps] = useState<{ title: string; description: string }[]>([
    { title: '', description: '' },
  ]);

  // Bulk Paste States
  const [bulkInput, setBulkInput] = useState('');
  const [bulkTasks, setBulkTasks] = useState<BulkTask[]>([]);
  const [bulkRunning, setBulkRunning] = useState(false);

  const handleScrape = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlToScrape) return;

    setLoading(true);
    setScrapeError('');

    try {
      const response = await fetch('/api/scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlToScrape }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Scraping failed');
      }

      // Pre-fill form values
      setTitle(data.title || '');
      setSummary(data.description || '');
      setSourceUrl(data.url || urlToScrape);
      setSiteFavicon(data.favicon || '');
      
      // Auto-detect type if it's a GitHub link
      if (urlToScrape.toLowerCase().includes('github.com')) {
        setType('github repo');
      } else {
        setType('site');
      }

      // Switch to manual view to confirm fields
      setActiveTab('manual');
    } catch (err: any) {
      setScrapeError(err.message || 'Error occurred while scraping');
    } finally {
      setLoading(false);
    }
  };

  const handleAddStep = () => {
    setSteps([...steps, { title: '', description: '' }]);
  };

  const handleRemoveStep = (index: number) => {
    const updated = steps.filter((_, i) => i !== index);
    setSteps(updated.length > 0 ? updated : [{ title: '', description: '' }]);
  };

  const handleStepChange = (index: number, field: 'title' | 'description', value: string) => {
    const updated = [...steps];
    updated[index][field] = value;
    setSteps(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !category || !type) return;

    setLoading(true);
    const tags = tagsInput
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t.length > 0);

    try {
      // Determine custom content body payload based on type
      let bodyContent: any = {};
      if (type === 'site' || type === 'github repo') {
        bodyContent = {
          url: sourceUrl || urlToScrape || '',
          favicon: siteFavicon || null,
          screenshot_url: screenshotUrl || null,
          ...(type === 'github repo' ? { stars, forks } : {}),
        };
      } else if (type === 'skill') {
        bodyContent = {
          instructions,
          model_target: modelTarget,
          example_usage: exampleUsage,
        };
      } else if (type === 'workflow') {
        bodyContent = {
          steps: steps
            .filter((s) => s.title.trim().length > 0)
            .map((s, idx) => ({
              order: idx + 1,
              title: s.title,
              description: s.description,
              linked_item_id: null,
            })),
        };
      }

      // Insert primary item
      const { data: itemData, error: itemError } = await supabase
        .from('items')
        .insert([
          {
            type,
            title,
            summary: summary || null,
            category,
            tags,
            source_url: sourceUrl || null,
          },
        ])
        .select('id')
        .single();

      if (itemError) throw itemError;

      // Insert detail content
      const { error: contentError } = await supabase
        .from('item_content')
        .insert([
          {
            item_id: itemData.id,
            body: bodyContent,
          },
        ]);

      if (contentError) throw contentError;

      // Redirect to newly created item or library
      router.push(`/library/${itemData.id}`);
    } catch (err: any) {
      alert(err.message || 'Error occurred while saving');
    } finally {
      setLoading(false);
    }
  };

  // Bulk Import logic
  const handleBulkImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulkInput.trim() || bulkRunning) return;

    // Parse and filter valid URLs
    const urls = bulkInput
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => {
        try {
          new URL(line);
          return true;
        } catch {
          return false;
        }
      });

    if (urls.length === 0) {
      alert('No valid URLs detected. Please make sure they start with http:// or https://');
      return;
    }

    const tasks: BulkTask[] = urls.map((url, idx) => ({
      id: `${Date.now()}-${idx}`,
      url,
      status: 'queued',
    }));

    setBulkTasks(tasks);
    setBulkRunning(true);

    const CONCURRENCY = 3;
    const taskQueue = [...tasks];
    const activeScrapes: Promise<void>[] = [];

    // Helper task processor
    const processTask = async (task: BulkTask) => {
      // 1. Scrape URL
      setBulkTasks((current) =>
        current.map((t) => (t.id === task.id ? { ...t, status: 'scraping' } : t))
      );

      try {
        // Deduplicate URL check
        const { data: duplicate } = await supabase
          .from('items')
          .select('id')
          .eq('source_url', task.url)
          .maybeSingle();

        if (duplicate) {
          throw new Error('URL already exists in catalog');
        }

        const scrapeResponse = await fetch('/api/scrape', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: task.url }),
        });

        const scrapeData = await scrapeResponse.json();
        if (!scrapeResponse.ok) {
          throw new Error(scrapeData.error || 'Scraping failed');
        }

        // 2. Save Item
        setBulkTasks((current) =>
          current.map((t) =>
            t.id === task.id ? { ...t, status: 'saving', title: scrapeData.title } : t
          )
        );

        const autoType = task.url.toLowerCase().includes('github.com') ? 'github repo' : 'site';

        const { data: itemData, error: itemError } = await supabase
          .from('items')
          .insert([
            {
              type: autoType,
              title: scrapeData.title || task.url,
              summary: scrapeData.description || null,
              category: 'Web & Core Dev',
              tags: [autoType.replace(' ', '')],
              source_url: task.url,
            },
          ])
          .select('id')
          .single();

        if (itemError) throw itemError;

        const { error: contentError } = await supabase
          .from('item_content')
          .insert([
            {
              item_id: itemData.id,
              body: {
                url: task.url,
                favicon: scrapeData.favicon || null,
                screenshot_url: null,
              },
            },
          ]);

        if (contentError) throw contentError;

        setBulkTasks((current) =>
          current.map((t) =>
            t.id === task.id ? { ...t, status: 'success', title: scrapeData.title || task.url } : t
          )
        );
      } catch (err: any) {
        console.error(`Error importing ${task.url}:`, err);
        setBulkTasks((current) =>
          current.map((t) =>
            t.id === task.id ? { ...t, status: 'failed', error: err.message || 'Scrape/Write error' } : t
          )
        );
      }
    };

    // Concurrency throttle loop
    while (taskQueue.length > 0 || activeScrapes.length > 0) {
      while (taskQueue.length > 0 && activeScrapes.length < CONCURRENCY) {
        const nextTask = taskQueue.shift()!;
        const scrapePromise = processTask(nextTask).then(() => {
          activeScrapes.splice(activeScrapes.indexOf(scrapePromise), 1);
        });
        activeScrapes.push(scrapePromise);
      }
      if (activeScrapes.length > 0) {
        await Promise.race(activeScrapes);
      }
    }

    setBulkRunning(false);
  };

  const getStatusBadge = (status: BulkTask['status']) => {
    switch (status) {
      case 'queued':
        return 'border-comic-ink bg-comic-bg text-comic-ink';
      case 'scraping':
        return 'border-comic-ink bg-comic-tone text-comic-ink animate-pulse';
      case 'saving':
        return 'border-comic-ink bg-comic-tone text-comic-ink';
      case 'success':
        return 'border-comic-ink bg-green-100 text-green-800';
      case 'failed':
        return 'border-comic-red bg-comic-red text-white';
      default:
        return 'border-comic-ink bg-white';
    }
  };

  const handleImportScrollFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportFileError('');
    setImportFileSuccess('');
    setImportedItemId(null);
    setImportingFile(true);

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const data = JSON.parse(evt.target?.result as string);
        if (data.type !== 'jutsu_scroll') {
          throw new Error('Invalid schema: file is not a valid StarkIndex Jutsu Scroll.');
        }

        if (!data.item || !data.item.title || !data.content) {
          throw new Error('Invalid Jutsu Scroll structure: missing required item or content payload.');
        }
        
        // Save item to database
        const { data: itemData, error: itemErr } = await supabase
          .from('items')
          .insert({
            title: data.item.title,
            type: data.item.type || 'skill',
            category: data.item.category || 'Web & Core Dev',
            source_url: data.item.source_url || null,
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

        if (contentErr) {
          // Delete the item if content insert fails to avoid orphaned records:
          await supabase.from('items').delete().eq('id', itemData.id);
          throw contentErr;
        }

        setImportFileSuccess(`Jutsu Scroll "${data.item.title}" successfully imported into StarkIndex database!`);
        setImportFileError('');
        setImportedItemId(itemData.id);
      } catch (err: any) {
        setImportFileError(err.message || 'Failed to parse JSON file.');
        setImportFileSuccess('');
      } finally {
        setImportingFile(false);
        e.target.value = '';
      }
    };
    reader.onerror = () => {
      setImportFileError('Failed to read the selected file.');
      setImportingFile(false);
    };
    reader.readAsText(file);
  };

  if (checkingAuth) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[50vh]">
        <Loader2 className="w-12 h-12 animate-spin text-comic-ink" />
        <span className="font-mono text-xs font-bold uppercase mt-4">Verifying Credentials...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 max-w-3xl mx-auto w-full">
      <div className="flex flex-col gap-2">
        <h1 className="font-header text-5xl tracking-wide uppercase text-comic-ink">
          Import Items
        </h1>
        <p className="text-comic-ink/80 text-sm">
          Add new websites, custom LLM instructions, workflows, or repositories to the index.
        </p>
      </div>

      {/* Tab Switcher */}
      <div className="flex flex-wrap gap-4 border-b-3 border-comic-ink pb-1">
        <button
          onClick={() => { if (!bulkRunning) setActiveTab('scrape'); }}
          className={`manga-chip cursor-pointer text-sm font-semibold transition-all ${
            activeTab === 'scrape' ? 'active' : ''
          } ${bulkRunning ? 'opacity-50 pointer-events-none' : ''}`}
        >
          <span>Scrape URL</span>
        </button>
        <button
          onClick={() => { if (!bulkRunning) setActiveTab('manual'); }}
          className={`manga-chip cursor-pointer text-sm font-semibold transition-all ${
            activeTab === 'manual' ? 'active' : ''
          } ${bulkRunning ? 'opacity-50 pointer-events-none' : ''}`}
        >
          <span>Manual Form</span>
        </button>
        <button
          onClick={() => setActiveTab('bulk')}
          className={`manga-chip cursor-pointer text-sm font-semibold transition-all ${
            activeTab === 'bulk' ? 'active' : ''
          }`}
        >
          <span>Bulk URL Paste</span>
        </button>
        <button
          onClick={() => { if (!bulkRunning) setActiveTab('scroll'); }}
          className={`manga-chip cursor-pointer text-sm font-semibold transition-all ${
            activeTab === 'scroll' ? 'active' : ''
          } ${bulkRunning ? 'opacity-50 pointer-events-none' : ''}`}
        >
          <span>Jutsu Scroll Import</span>
        </button>
      </div>

      {/* Scraper Tab View */}
      {activeTab === 'scrape' && (
        <div className="manga-card p-6 flex flex-col gap-4 relative overflow-hidden">
          <div className="absolute right-0 top-0 w-24 h-24 manga-screentone opacity-20 pointer-events-none" />
          <form onSubmit={handleScrape} className="flex flex-col gap-4 z-10">
            <div className="flex flex-col gap-2">
              <label className="font-mono text-xs font-bold uppercase tracking-wider">
                Enter URL to Autofill
              </label>
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-comic-ink/50">
                    <LinkIcon className="w-4 h-4" />
                  </span>
                  <input
                    type="url"
                    placeholder="https://github.com/facebook/react or https://nextjs.org"
                    value={urlToScrape}
                    onChange={(e) => setUrlToScrape(e.target.value)}
                    required
                    className="w-full bg-white border-2 border-comic-ink p-3 pl-10 font-medium text-sm focus:outline-none focus:bg-comic-bg"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-white border-2 border-comic-ink p-3 hover:bg-comic-red hover:text-white font-mono text-sm font-bold uppercase tracking-wider shadow-neo-sm transition-all duration-100 flex items-center gap-2 cursor-pointer"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  Scrape
                </button>
              </div>
            </div>
          </form>

          {scrapeError && (
            <div className="border-2 border-comic-ink bg-comic-red text-white p-3 font-mono text-xs font-bold">
              ERROR: {scrapeError}
            </div>
          )}

          {loading && (
            <div className="fixed inset-0 bg-comic-bg/95 z-[99999] flex flex-col items-center justify-center p-6 text-center select-none overflow-hidden animate-manga-slam">
              {/* Rotating speedlines background */}
              <div className="absolute inset-0 manga-speedlines-bg opacity-30 animate-[spin_40s_linear_infinite]" />
              <div className="absolute inset-0 manga-screentone opacity-15 pointer-events-none" />
              
              <div className="manga-card bg-white p-8 max-w-md w-full relative border-4 border-comic-ink shadow-[8px_8px_0px_var(--comic-ink)] flex flex-col gap-6 items-center">
                {/* Ink Stamp Overlay */}
                <div className="absolute right-4 top-4 rotate-12 scale-110 animate-pulse">
                  <div className="manga-stamp">SCRAPING</div>
                </div>
                
                <Loader2 className="w-12 h-12 animate-spin text-comic-red mt-4" />
                
                <div className="flex flex-col gap-2">
                  <h2 className="font-header text-3xl uppercase text-comic-ink tracking-wide">
                    DECRYPTING URL
                  </h2>
                  <div className="font-mono text-[10px] font-bold uppercase text-comic-ink/60 truncate max-w-[280px] text-center select-all">
                    {urlToScrape}
                  </div>
                </div>

                <div className="border-t-2 border-dashed border-comic-ink/20 pt-4 w-full flex flex-col gap-2 font-mono text-[9px] text-left font-bold text-comic-ink">
                  <div className="flex items-center justify-between text-green-700 animate-pulse">
                    <span>[OK] CONNECTION TERMINAL DETECTED</span>
                    <span>STATUS 200</span>
                  </div>
                  <div className="flex items-center justify-between animate-[pulse_1.5s_infinite]">
                    <span>[RUN] FETCHING HEAD METADATA</span>
                    <span className="animate-ping">...</span>
                  </div>
                  <div className="flex items-center justify-between text-comic-ink/40">
                    <span>[WAIT] PARSING FAVICON & MANIFESTS</span>
                    <span>PENDING</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Manual Form Tab View */}
      {activeTab === 'manual' && (
        <form onSubmit={handleSubmit} className="manga-card p-6 flex flex-col gap-6 relative">
          <div className="absolute right-0 top-0 w-24 h-24 manga-screentone opacity-10 pointer-events-none" />

          {/* Form Header info */}
          <div className="border-b-2 border-comic-ink pb-4 flex justify-between items-center">
            <h2 className="font-title text-xl uppercase tracking-wider text-comic-ink flex items-center gap-2">
              <FileText className="w-5 h-5" /> Item Metadata
            </h2>
            <div className="flex gap-2">
              {ITEM_TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={`px-3 py-1 border-2 border-comic-ink font-mono text-xs font-bold uppercase transition-all ${
                    type === t ? 'bg-comic-ink text-white' : 'bg-white hover:bg-comic-bg'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <label className="font-mono text-xs font-bold uppercase">Title</label>
              <input
                type="text"
                placeholder="e.g. Next.js Framework"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="bg-white border-2 border-comic-ink p-3 text-sm font-medium focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="font-mono text-xs font-bold uppercase">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="bg-white border-2 border-comic-ink p-3 text-sm font-medium focus:outline-none appearance-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="font-mono text-xs font-bold uppercase">Summary</label>
            <textarea
              placeholder="Short description of the item..."
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              rows={2}
              className="bg-white border-2 border-comic-ink p-3 text-sm font-medium focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <label className="font-mono text-xs font-bold uppercase">Source URL (Optional)</label>
              <input
                type="url"
                placeholder="https://..."
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                className="bg-white border-2 border-comic-ink p-3 text-sm font-medium focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="font-mono text-xs font-bold uppercase">Tags (comma separated)</label>
              <input
                type="text"
                placeholder="react, frontend, ssr"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                className="bg-white border-2 border-comic-ink p-3 text-sm font-medium focus:outline-none"
              />
            </div>
          </div>

          {/* Type Specific Fields */}
          {(type === 'site' || type === 'github repo') && (
            <div className="border-t-2 border-comic-ink pt-4 flex flex-col gap-4">
              <h3 className="font-title text-base uppercase tracking-wider text-comic-ink">
                {type === 'github repo' ? 'Repository Details' : 'Site Details'}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <label className="font-mono text-xs font-bold uppercase">Favicon URL</label>
                  <input
                    type="text"
                    placeholder="https://..."
                    value={siteFavicon}
                    onChange={(e) => setSiteFavicon(e.target.value)}
                    className="bg-white border-2 border-comic-ink p-3 text-sm font-medium focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="font-mono text-xs font-bold uppercase">Screenshot URL</label>
                  <input
                    type="text"
                    placeholder="https://..."
                    value={screenshotUrl}
                    onChange={(e) => setScreenshotUrl(e.target.value)}
                    className="bg-white border-2 border-comic-ink p-3 text-sm font-medium focus:outline-none"
                  />
                </div>
              </div>
              {type === 'github repo' && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <label className="font-mono text-xs font-bold uppercase">GitHub Stars</label>
                    <input
                      type="number"
                      placeholder="e.g. 52000"
                      value={stars || ''}
                      onChange={(e) => setStars(e.target.value ? Number(e.target.value) : undefined)}
                      className="bg-white border-2 border-comic-ink p-3 text-sm font-medium focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="font-mono text-xs font-bold uppercase">GitHub Forks</label>
                    <input
                      type="number"
                      placeholder="e.g. 4300"
                      value={forks || ''}
                      onChange={(e) => setForks(e.target.value ? Number(e.target.value) : undefined)}
                      className="bg-white border-2 border-comic-ink p-3 text-sm font-medium focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {type === 'skill' && (
            <div className="border-t-2 border-comic-ink pt-4 flex flex-col gap-4">
              <h3 className="font-title text-base uppercase tracking-wider text-comic-ink">
                Instruction Details
              </h3>
              <div className="flex flex-col gap-2">
                <label className="font-mono text-xs font-bold uppercase">LLM Target Model</label>
                <input
                  type="text"
                  placeholder="e.g. Claude 3.5 Sonnet, GPT-4o"
                  value={modelTarget}
                  onChange={(e) => setModelTarget(e.target.value)}
                  className="bg-white border-2 border-comic-ink p-3 text-sm font-medium focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="font-mono text-xs font-bold uppercase">Prompt Instructions</label>
                <textarea
                  placeholder="Write the exact system or prompt instruction block..."
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  rows={4}
                  className="bg-white border-2 border-comic-ink p-3 text-sm font-medium focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="font-mono text-xs font-bold uppercase">Example Usage</label>
                <textarea
                  placeholder="Provide a command or prompt input example..."
                  value={exampleUsage}
                  onChange={(e) => setExampleUsage(e.target.value)}
                  rows={2}
                  className="bg-white border-2 border-comic-ink p-3 text-sm font-medium focus:outline-none"
                />
              </div>
            </div>
          )}

          {type === 'workflow' && (
            <div className="border-t-2 border-comic-ink pt-4 flex flex-col gap-4">
              <div className="flex justify-between items-center">
                <h3 className="font-title text-base uppercase tracking-wider text-comic-ink">
                  Workflow Steps
                </h3>
                <button
                  type="button"
                  onClick={handleAddStep}
                  className="px-3 py-1 border-2 border-comic-ink bg-white font-mono text-xs font-bold uppercase hover:bg-comic-bg transition-all flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Step
                </button>
              </div>

              <div className="flex flex-col gap-4">
                {steps.map((step, index) => (
                  <div
                    key={index}
                    className="border-2 border-comic-ink p-4 bg-comic-bg relative flex flex-col gap-3"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-mono text-xs font-bold uppercase text-comic-ink">
                        Step #{index + 1}
                      </span>
                      {steps.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveStep(index)}
                          className="text-comic-red font-mono text-xs font-bold uppercase hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <div className="flex flex-col gap-2">
                      <input
                        type="text"
                        placeholder="Step Title"
                        value={step.title}
                        onChange={(e) => handleStepChange(index, 'title', e.target.value)}
                        required
                        className="bg-white border-2 border-comic-ink p-2 text-sm font-medium focus:outline-none"
                      />
                      <textarea
                        placeholder="Step description or details..."
                        value={step.description}
                        onChange={(e) => handleStepChange(index, 'description', e.target.value)}
                        rows={2}
                        className="bg-white border-2 border-comic-ink p-2 text-sm font-medium focus:outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="border-t-2 border-comic-ink pt-4">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-white border-3 border-comic-ink p-4 hover:bg-comic-red hover:text-white font-title text-lg uppercase tracking-wider shadow-neo-md active:translate-x-0.5 active:translate-y-0.5 active:shadow-neo-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Plus className="w-5 h-5" />
              )}
              Add Item to Index
            </button>
          </div>
        </form>
      )}

      {/* Bulk Import Tab View */}
      {activeTab === 'bulk' && (
        <div className="flex flex-col gap-6">
          <form onSubmit={handleBulkImport} className="manga-card p-6 bg-white flex flex-col gap-4 relative">
            <div className="absolute right-0 top-0 w-24 h-24 manga-screentone opacity-15 pointer-events-none" />
            <h2 className="font-title text-xl uppercase tracking-wider text-comic-ink flex items-center gap-2 z-10">
              <FileSpreadsheet className="w-5 h-5" /> Bulk Paste Links
            </h2>
            <div className="flex flex-col gap-2 z-10">
              <label className="font-mono text-xs font-bold uppercase tracking-wider">
                Enter URLs (one per line)
              </label>
              <textarea
                placeholder="https://nextjs.org&#10;https://github.com/facebook/react&#10;https://tailwindcss.com"
                value={bulkInput}
                onChange={(e) => setBulkInput(e.target.value)}
                disabled={bulkRunning}
                rows={6}
                required
                className="w-full bg-white border-2 border-comic-ink p-3 font-mono text-sm focus:outline-none focus:bg-comic-bg"
              />
            </div>

            <button
              type="submit"
              disabled={bulkRunning || !bulkInput.trim()}
              className="bg-white border-3 border-comic-ink p-4 hover:bg-comic-red hover:text-white font-title text-lg uppercase tracking-wider shadow-neo-md active:translate-x-0.5 active:translate-y-0.5 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {bulkRunning ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Play className="w-5 h-5" />
              )}
              Start Bulk Import
            </button>
          </form>

          {/* Bulk Import Tasks Dashboard */}
          {bulkTasks.length > 0 && (
            <div className="manga-card p-6 bg-white flex flex-col gap-4">
              <div className="flex justify-between items-center border-b-2 border-comic-ink pb-3 mb-2">
                <h3 className="font-title text-lg uppercase tracking-wider text-comic-ink">
                  Import Dashboard
                </h3>
                <span className="font-mono text-xs font-bold px-2.5 py-1 border-2 border-comic-ink bg-comic-bg uppercase">
                  {bulkTasks.filter((t) => t.status === 'success').length} / {bulkTasks.length} Done
                </span>
              </div>

              <div className="flex flex-col gap-3 max-h-72 overflow-y-auto pr-2">
                {bulkTasks.map((task) => (
                  <div
                    key={task.id}
                    className="border-2 border-comic-ink p-3.5 bg-comic-bg flex items-center justify-between gap-4 font-medium"
                  >
                    <div className="flex flex-col gap-1 truncate max-w-sm">
                      <span className="font-bold text-xs uppercase text-comic-ink truncate">
                        {task.title || task.url}
                      </span>
                      <span className="font-mono text-[9px] text-comic-ink/60 truncate">
                        {task.url}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      {task.status === 'success' && <CheckCircle2 className="w-4 h-4 text-green-700" />}
                      {task.status === 'failed' && <AlertOctagon className="w-4 h-4 text-comic-red" />}
                      <span className={`px-2 py-0.5 border border-comic-ink font-mono text-[9px] font-bold uppercase shadow-[1px_1px_0px_#111111] ${getStatusBadge(task.status)}`}>
                        {task.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Jutsu Scroll Import Tab View */}
      {activeTab === 'scroll' && (
        <div className="manga-card p-6 md:p-8 bg-white flex flex-col gap-6 relative overflow-hidden animate-manga-slam shadow-[4px_4px_0px_var(--comic-ink)]">
          <div className="absolute right-0 top-0 w-28 h-28 manga-screentone opacity-15 pointer-events-none" />
          
          <div className="flex justify-between items-center border-b-2 border-comic-ink pb-4 z-10">
            <h2 className="font-title text-xl uppercase tracking-wider text-comic-ink flex items-center gap-2">
              <Scroll className="w-5 h-5 text-comic-red" /> Jutsu Scroll Import
            </h2>
            <span className="font-mono text-[10px] uppercase font-bold border border-comic-ink bg-comic-bg px-2 py-0.5 shadow-[1px_1px_0px_#111111]">
              JSON SPEC v1.0
            </span>
          </div>

          <p className="text-sm text-comic-ink/80 leading-relaxed font-medium z-10">
            Import a serialized Jutsu Scroll JSON file to instantly reconstruct prompt templates, target LLM models, and skill variables into your StarkIndex catalog.
          </p>

          {/* File Picker Zone */}
          <div className="border-3 border-dashed border-comic-ink bg-comic-bg p-8 flex flex-col items-center justify-center gap-4 text-center relative group hover:bg-white transition-all cursor-pointer">
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleImportScrollFile}
              disabled={importingFile}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed z-20"
            />
            
            <div className="w-16 h-16 rounded-none bg-white border-2 border-comic-ink shadow-neo-sm flex items-center justify-center group-hover:scale-105 group-hover:bg-comic-red group-hover:text-white transition-all">
              {importingFile ? (
                <Loader2 className="w-8 h-8 animate-spin" />
              ) : (
                <Upload className="w-8 h-8" />
              )}
            </div>

            <div className="flex flex-col gap-1 z-10">
              <span className="font-title text-base uppercase text-comic-ink tracking-wide">
                {importingFile ? 'Unrolling Scroll Data...' : 'Choose a Jutsu Scroll (.json) or Drag & Drop'}
              </span>
              <span className="font-mono text-xs text-comic-ink/60 uppercase font-bold">
                Supported format: StarkIndex Jutsu Scroll Schema v1.0 (*.json)
              </span>
            </div>

            <span className="manga-chip active text-xs font-mono font-bold uppercase pointer-events-none mt-2">
              <span>Select JSON File</span>
            </span>
          </div>

          {/* Feedback states */}
          {importFileSuccess && (
            <div className="border-2 border-comic-ink bg-green-100 p-4 font-mono text-xs font-bold text-green-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-[2px_2px_0px_var(--comic-ink)]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-700 flex-shrink-0" />
                <span>{importFileSuccess}</span>
              </div>
              {importedItemId && (
                <Link
                  href={`/library/${importedItemId}`}
                  className="manga-chip active !text-xs !py-1 !px-3 uppercase flex items-center gap-1 flex-shrink-0"
                >
                  <span>View Scroll</span> <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          )}

          {importFileError && (
            <div className="border-2 border-comic-ink bg-comic-red text-white p-4 font-mono text-xs font-bold flex items-center gap-2 shadow-[2px_2px_0px_var(--comic-ink)]">
              <AlertOctagon className="w-5 h-5 flex-shrink-0" />
              <span>ERROR: {importFileError}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
