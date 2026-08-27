'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { Item } from '@/lib/types';
import { CATEGORIES, ITEM_TYPES, ItemType, Category } from '@/config/taxonomy';
import { Command } from 'cmdk';
import { Loader2, Search, SlidersHorizontal, Globe, Code, Repeat, GitFork, BookOpen, X, Terminal, ShieldAlert } from 'lucide-react';

const TYPE_ICONS: Record<ItemType, any> = {
  site: Globe,
  skill: Code,
  workflow: Repeat,
  'github repo': GitFork,
};

export default function LibraryPage() {
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<Item[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<ItemType | 'all'>('all');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'all'>('all');
  const [selectedTag, setSelectedTag] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false); // Command palette open state
  const [viewMode, setViewMode] = useState<'grid' | 'deck'>('grid');

  // Load items from Supabase
  useEffect(() => {
    async function fetchItems() {
      try {
        setLoading(true);
        setError(null);

        if (!isSupabaseConfigured) {
          throw new Error('Supabase URL or Anon Key is missing. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in your .env.local file.');
        }

        const { data, error } = await supabase
          .from('items')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;
        setItems((data as Item[]) || []);
      } catch (err: any) {
        console.error('Error fetching library items:', err);
        setError(err.message || 'Error loading library items.');
      } finally {
        setLoading(false);
      }
    }
    fetchItems();
  }, []);

  // Listen for Cmd+K / Ctrl+K
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setIsOpen((open) => !open);
      }
    };

    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  // Get all unique tags from items
  const allTags = Array.from(
    new Set(items.flatMap((item) => item.tags || []))
  ).sort();

  // Filter items based on selected criteria
  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.summary && item.summary.toLowerCase().includes(searchQuery.toLowerCase())) ||
      item.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesType = selectedType === 'all' || item.type === selectedType;
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesTag = !selectedTag || item.tags.includes(selectedTag);

    return matchesSearch && matchesType && matchesCategory && matchesTag;
  });

  const clearFilters = () => {
    setSelectedType('all');
    setSelectedCategory('all');
    setSelectedTag('');
    setSearchQuery('');
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Header and command palette guide */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-header text-5xl tracking-wide uppercase text-comic-ink">
            Library Catalog
          </h1>
          <p className="text-comic-ink/80 text-sm">
            Search, filter, and discover items in the StarkIndex.
          </p>
        </div>
        <button
          onClick={() => setIsOpen(true)}
          className="manga-card bg-white hover:bg-comic-bg p-3 flex items-center gap-3 cursor-pointer justify-between md:justify-start font-mono text-xs font-bold uppercase tracking-wider text-comic-ink/70"
        >
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-comic-ink" />
            <span>Fuzzy Search</span>
          </div>
          <kbd className="border-2 border-comic-ink bg-comic-bg px-1.5 py-0.5 text-[10px] shadow-[1px_1px_0px_#111111] font-bold">
            Ctrl+K
          </kbd>
        </button>
      </div>

      {/* Filter panel */}
      <div className="manga-card p-5 bg-white flex flex-col gap-4 relative">
        <div className="absolute right-0 top-0 w-24 h-24 manga-screentone opacity-5 pointer-events-none" />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase">
              <SlidersHorizontal className="w-4 h-4" /> Filters
            </div>

            {/* Type Filter */}
            <div className="flex gap-1.5 flex-wrap">
              <button
                onClick={() => setSelectedType('all')}
                className={`px-3 py-1 border-2 border-comic-ink font-mono text-xs font-bold uppercase transition-all cursor-pointer ${
                  selectedType === 'all' ? 'bg-comic-ink text-comic-surface' : 'bg-white hover:bg-comic-bg'
                }`}
              >
                All Types
              </button>
              {ITEM_TYPES.map((type) => (
                <button
                  key={type}
                  onClick={() => setSelectedType(type)}
                  className={`px-3 py-1 border-2 border-comic-ink font-mono text-xs font-bold uppercase transition-all cursor-pointer ${
                    selectedType === type ? 'bg-comic-ink text-comic-surface' : 'bg-white hover:bg-comic-bg'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            {/* Category Filter */}
            <div className="flex gap-1.5 flex-wrap">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-3 py-1 border-2 border-comic-ink font-mono text-xs font-bold uppercase transition-all cursor-pointer ${
                  selectedCategory === 'all' ? 'bg-comic-ink text-comic-surface' : 'bg-white hover:bg-comic-bg'
                }`}
              >
                All Categories
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 border-2 border-comic-ink font-mono text-xs font-bold uppercase transition-all cursor-pointer ${
                    selectedCategory === cat ? 'bg-comic-ink text-comic-surface' : 'bg-white hover:bg-comic-bg'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Layout View Mode Switcher */}
          <div className="flex border-2 border-comic-ink bg-white p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1 font-mono text-[10px] font-bold uppercase transition-all cursor-pointer ${
                viewMode === 'grid' ? 'bg-comic-ink text-white' : 'text-comic-ink hover:bg-comic-bg'
              }`}
            >
              Grid View
            </button>
            <button
              onClick={() => setViewMode('deck')}
              className={`px-3 py-1 font-mono text-[10px] font-bold uppercase transition-all cursor-pointer ${
                viewMode === 'deck' ? 'bg-comic-ink text-white' : 'text-comic-ink hover:bg-comic-bg'
              }`}
            >
              Card Deck View
            </button>
          </div>
        </div>

        {/* Search Bar and Tag Filter */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-comic-ink/20 pt-4">
          <div className="relative md:col-span-2">
            <input
              type="text"
              placeholder="Search by title, summary, or tag..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border-2 border-comic-ink p-3 pl-10 text-sm font-medium focus:outline-none"
            />
            <Search className="w-4 h-4 text-comic-ink/50 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>

          <select
            value={selectedTag}
            onChange={(e) => setSelectedTag(e.target.value)}
            className="bg-white border-2 border-comic-ink p-3 text-sm font-medium focus:outline-none appearance-none cursor-pointer"
          >
            <option value="">Filter by Tag (All)</option>
            {allTags.map((tag) => (
              <option key={tag} value={tag}>
                #{tag}
              </option>
            ))}
          </select>
        </div>

        {(selectedType !== 'all' || selectedCategory !== 'all' || selectedTag || searchQuery) && (
          <div className="flex justify-end">
            <button
              onClick={clearFilters}
              className="text-comic-red font-mono text-xs font-bold uppercase hover:underline cursor-pointer flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" /> Clear active filters
            </button>
          </div>
        )}
      </div>

      {/* Grid of Catalog Cards */}
      {error ? (
        <div className="manga-card p-6 bg-white border-comic-red border-3 flex flex-col gap-3 relative overflow-hidden">
          <div className="absolute right-0 top-0 w-24 h-24 manga-screentone opacity-10 pointer-events-none" />
          <h2 className="font-title text-xl uppercase text-comic-red flex items-center gap-2">
            <ShieldAlert className="w-5 h-5" /> Database Connection Needed
          </h2>
          <p className="text-sm text-comic-ink/80 leading-relaxed font-medium">
            {error}
          </p>
          <div className="flex gap-4 mt-2">
            <Link href="/settings" className="manga-chip active">
              <span>Setup Environment</span>
            </Link>
          </div>
        </div>
      ) : loading ? (
        <div className="flex-1 flex flex-col items-center justify-center py-12">
          <Loader2 className="w-10 h-10 animate-spin text-comic-ink" />
          <span className="font-mono text-xs font-bold uppercase mt-2">Loading library...</span>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="manga-card p-12 text-center flex flex-col items-center justify-center bg-white relative">
          <div className="absolute inset-0 manga-screentone opacity-5" />
          <p className="font-mono text-sm font-bold uppercase text-comic-ink/60">
            No items match the current criteria.
          </p>
        </div>
      ) : viewMode === 'deck' ? (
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
                        {(item as any).description || item.summary || 'No description specs registered.'}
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item, index) => {
            const Icon = TYPE_ICONS[item.type] || BookOpen;
            return (
              <div
                key={item.id}
                style={{
                  animationDelay: `${index * 60}ms`,
                  animationFillMode: 'forwards',
                }}
                className="manga-card p-6 flex flex-col justify-between gap-4 bg-white relative transition-all duration-300 hover:-translate-x-1.5 hover:-translate-y-1.5 shadow-[4px_4px_0px_var(--comic-ink)] hover:shadow-[9px_9px_0px_var(--comic-ink)] animate-manga-slam opacity-0"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between items-start gap-2">
                    <span className="manga-chip active !text-[9px] !py-0.5 !px-2 uppercase">
                      <span>{item.category}</span>
                    </span>
                    <span className="font-mono text-[9px] border border-comic-ink bg-comic-bg px-1.5 uppercase font-bold text-comic-ink">
                      {item.type}
                    </span>
                  </div>

                  <Link
                    href={`/library/${item.id}`}
                    className="font-title text-xl uppercase text-comic-ink hover:text-comic-red transition-colors line-clamp-2 mt-1"
                  >
                    {item.title}
                  </Link>

                  <p className="text-xs text-comic-ink/80 line-clamp-3 leading-relaxed">
                    {item.summary || 'No summary description provided.'}
                  </p>
                </div>

                <div className="flex flex-col gap-3 pt-2 border-t border-comic-ink/10">
                  {/* Tag List */}
                  {item.tags && item.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          onClick={() => setSelectedTag(tag)}
                          className="font-mono text-[9px] font-bold text-comic-ink/75 hover:text-comic-red cursor-pointer transition-colors"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-1">
                    <span className="font-mono text-[9px] text-comic-ink/50">
                      {new Date(item.created_at).toLocaleDateString()}
                    </span>
                    <div className="flex items-center gap-3">
                      {item.source_url && (
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            navigator.clipboard.writeText(item.source_url!);
                            setCopiedId(item.id);
                            setTimeout(() => setCopiedId(null), 2000);
                          }}
                          className="font-mono text-[9px] font-bold uppercase text-comic-red hover:underline cursor-pointer"
                          title="Copy Resource URL"
                        >
                          {copiedId === item.id ? 'Copied!' : 'Copy Link'}
                        </button>
                      )}
                      <Link
                        href={`/library/${item.id}`}
                        className="font-mono text-xs font-bold uppercase text-comic-ink hover:text-comic-red flex items-center gap-1 group"
                      >
                        Inspect
                        <Terminal className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Command Palette Modal Dialog */}
      <Command.Dialog
        open={isOpen}
        onOpenChange={setIsOpen}
        label="Global Command Menu"
        className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-comic-ink/40 backdrop-none"
        overlayClassName="fixed inset-0 bg-comic-ink/20"
      >
        <div className="manga-card bg-white max-w-xl w-full max-h-[70vh] flex flex-col overflow-hidden relative shadow-[8px_8px_0px_#111111]">
          <div className="flex items-center border-b-3 border-comic-ink p-4">
            <Search className="w-5 h-5 mr-3 text-comic-ink/60 flex-shrink-0" />
            <Command.Input
              autoFocus
              placeholder="Type to search items fuzzy..."
              className="w-full bg-transparent font-medium focus:outline-none text-sm text-comic-ink"
            />
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 border-2 border-comic-ink hover:bg-comic-red hover:text-white font-bold ml-2 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <Command.List className="overflow-y-auto p-4 flex flex-col gap-2">
            <Command.Empty className="font-mono text-xs font-bold uppercase text-center py-6 text-comic-ink/50">
              No matching items found.
            </Command.Empty>

            <Command.Group heading="Items In Catalog" className="font-mono text-[10px] font-bold text-comic-ink/50 uppercase tracking-wide border-b border-comic-ink/10 pb-1 mb-2">
              {items.map((item) => (
                <Command.Item
                  key={item.id}
                  value={`${item.title} ${item.type} ${item.category} ${item.tags.join(' ')}`}
                  onSelect={() => {
                    setIsOpen(false);
                    window.location.href = `/library/${item.id}`;
                  }}
                  className="p-3 border-2 border-transparent hover:border-comic-ink hover:bg-comic-bg flex items-center justify-between cursor-pointer transition-all duration-75"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[9px] border border-comic-ink bg-comic-bg px-1 uppercase font-bold text-comic-ink flex-shrink-0">
                      {item.type}
                    </span>
                    <span className="font-bold text-sm uppercase text-comic-ink truncate max-w-[280px]">
                      {item.title}
                    </span>
                  </div>
                  <span className="font-mono text-[9px] font-bold text-comic-red">
                    {item.category}
                  </span>
                </Command.Item>
              ))}
            </Command.Group>
          </Command.List>
        </div>
      </Command.Dialog>
    </div>
  );
}
