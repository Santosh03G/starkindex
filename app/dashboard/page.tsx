'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { Item } from '@/lib/types';
import { ITEM_TYPES, ItemType } from '@/config/taxonomy';
import { Loader2, Plus, ArrowUpRight, Globe, Code, Repeat, GitFork, BookOpen, Layers, ShieldAlert, Terminal } from 'lucide-react';

const TYPE_ICONS: Record<ItemType, any> = {
  site: Globe,
  skill: Code,
  workflow: Repeat,
  'github repo': GitFork,
};

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    siteCount: 0,
    skillCount: 0,
    workflowCount: 0,
    repoCount: 0,
    collectionCount: 0,
    promptCount: 0,
  });

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        setError(null);

        if (!isSupabaseConfigured) {
          throw new Error('Supabase URL or Anon Key is missing. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in your .env.local file.');
        }

        // Fetch counts & items
        const [itemsRes, collectionsRes] = await Promise.all([
          supabase.from('items').select('*').order('created_at', { ascending: false }),
          supabase.from('collections').select('id'),
        ]);

        if (itemsRes.error) throw itemsRes.error;
        if (collectionsRes.error) throw collectionsRes.error;

        const allItems = (itemsRes.data as Item[]) || [];
        setItems(allItems);

        // Calculate stats
        const siteCount = allItems.filter((i) => i.type === 'site').length;
        const skillCount = allItems.filter((i) => i.type === 'skill' && i.category !== 'Prompts').length;
        const workflowCount = allItems.filter((i) => i.type === 'workflow').length;
        const repoCount = allItems.filter((i) => i.type === 'github repo').length;
        const promptCount = allItems.filter((i) => i.category === 'Prompts').length;

        setStats({
          total: allItems.length,
          siteCount,
          skillCount,
          workflowCount,
          repoCount,
          collectionCount: collectionsRes.data?.length || 0,
          promptCount,
        });
      } catch (err: any) {
        console.error('Error loading dashboard statistics:', err);
        setError(err.message || 'Failed to connect to Supabase.');
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[50vh] p-4">
        <div className="manga-card p-6 bg-white border-comic-red border-3 max-w-xl w-full flex flex-col gap-3 relative overflow-hidden">
          <div className="absolute right-0 top-0 w-24 h-24 manga-screentone opacity-10 pointer-events-none" />
          <h2 className="font-title text-xl uppercase text-comic-red flex items-center gap-2">
            <ShieldAlert className="w-5 h-5" /> Database Configuration Required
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
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[50vh]">
        <Loader2 className="w-12 h-12 animate-spin text-comic-ink" />
        <span className="font-mono text-xs font-bold uppercase mt-4">Loading Index...</span>
      </div>
    );
  }

  const statCards = [
    { label: 'Total Index', value: stats.total, color: 'bg-white', icon: BookOpen },
    { label: 'Sites', value: stats.siteCount, color: 'bg-white', icon: Globe },
    { label: 'Skills', value: stats.skillCount, color: 'bg-white', icon: Code },
    { label: 'Prompts', value: stats.promptCount, color: 'bg-white', icon: Terminal },
    { label: 'Workflows', value: stats.workflowCount, color: 'bg-white', icon: Repeat },
    { label: 'GitHub Repos', value: stats.repoCount, color: 'bg-white', icon: GitFork },
    { label: 'Collections', value: stats.collectionCount, color: 'bg-white', icon: Layers },
  ];

  return (
    <div className="flex flex-col gap-8 w-full">
      {/* Welcome Banner */}
      <div className="manga-card p-6 md:p-8 relative overflow-hidden flex flex-col gap-4">
        <div className="absolute right-0 top-0 w-32 h-full manga-screentone opacity-15 pointer-events-none" />
        <h1 className="font-header text-5xl md:text-7xl leading-none uppercase text-comic-ink z-10">
          StarkIndex Dashboard
        </h1>
        <p className="max-w-xl text-comic-ink/80 text-sm md:text-base z-10 font-medium">
          Your personal index for mapping external websites, reusable prompt instructions, structured workflows, and repositories. Everything is configuration-driven and linked.
        </p>
        <div className="flex gap-4 z-10 mt-2">
          <Link
            href="/import"
            className="manga-chip active !py-2 !px-4 hover:brightness-110 transition-all flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add to Index</span>
          </Link>
          <Link
            href="/library"
            className="manga-chip !py-2 !px-4 hover:bg-comic-ink hover:text-comic-surface transition-all flex items-center gap-2 cursor-pointer"
          >
            <span>Explore Library</span>
          </Link>
        </div>
      </div>

      {/* Grid of Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="manga-card p-4 flex flex-col justify-between gap-4">
              <div className="flex justify-between items-start">
                <span className="font-mono text-[10px] font-bold uppercase text-comic-ink/65 tracking-wider">
                  {stat.label}
                </span>
                <Icon className="w-4 h-4 text-comic-ink/40" />
              </div>
              <span className="font-title text-4xl leading-none text-comic-ink">
                {stat.value}
              </span>
            </div>
          );
        })}
      </div>

      {/* Main dashboard splits */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Recent Items */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <h2 className="font-title text-2xl uppercase tracking-wider text-comic-ink">
            Recently Added
          </h2>
          {items.length === 0 ? (
            <div className="manga-card p-8 text-center flex flex-col items-center justify-center bg-white border-dashed relative">
              <div className="absolute inset-0 manga-screentone opacity-5" />
              <p className="font-mono text-sm font-bold uppercase text-comic-ink/60">
                No items indexed yet.
              </p>
              <Link href="/import" className="manga-chip active mt-4">
                <span>Import your first item</span>
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {items.slice(0, 5).map((item) => {
                const Icon = TYPE_ICONS[item.type] || BookOpen;
                return (
                  <div
                    key={item.id}
                    className="manga-card p-5 flex items-center justify-between gap-4 bg-white relative hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all"
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-3 border-2 border-comic-ink bg-comic-tone shadow-[1px_1px_0px_#111111] flex-shrink-0">
                        <Icon className="w-5 h-5 text-comic-ink" />
                      </div>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Link
                            href={`/library/${item.id}`}
                            className="font-title text-lg leading-tight uppercase hover:text-comic-red transition-colors flex items-center gap-1 group"
                          >
                            {item.title}
                            <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                          </Link>
                          <span className="font-mono text-[9px] border border-comic-ink bg-comic-bg px-1.5 uppercase font-bold text-comic-ink">
                            {item.type}
                          </span>
                        </div>
                        <p className="text-xs text-comic-ink/75 line-clamp-1 mt-1">
                          {item.summary || 'No summary description provided.'}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      <span className="manga-chip active !text-[9px] !py-0.5 !px-2 uppercase">
                        <span>{item.category}</span>
                      </span>
                    </div>
                  </div>
                );
              })}
              {items.length > 5 && (
                <Link
                  href="/library"
                  className="font-mono text-xs font-bold uppercase text-center hover:underline mt-2 text-comic-ink/70"
                >
                  View all {items.length} items &rarr;
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Quick Tips & Info */}
        <div className="flex flex-col gap-4">
          <h2 className="font-title text-2xl uppercase tracking-wider text-comic-ink">
            Index Structure
          </h2>
          <div className="manga-card p-6 bg-white flex flex-col gap-4 relative">
            <div className="absolute right-0 top-0 w-16 h-16 manga-screentone opacity-10 pointer-events-none" />
            <div className="flex flex-col gap-2">
              <span className="font-mono text-xs font-bold uppercase text-comic-red">
                1. Config-Driven
              </span>
              <p className="text-xs text-comic-ink/80 leading-relaxed">
                Item classifications, workflows, and relation definitions live in <code>config/taxonomy.ts</code>. Simply add new entries there to expand capabilities.
              </p>
            </div>
            <div className="flex flex-col gap-2 border-t border-comic-ink/20 pt-3">
              <span className="font-mono text-xs font-bold uppercase text-comic-red">
                2. Graph Visualizations
              </span>
              <p className="text-xs text-comic-ink/80 leading-relaxed">
                Connect your items to design complex dependencies (e.g. site <em>depends_on</em> skill instructions). Open the **Graph** tab to explore links.
              </p>
            </div>
            <div className="flex flex-col gap-2 border-t border-comic-ink/20 pt-3">
              <span className="font-mono text-xs font-bold uppercase text-comic-red">
                3. Markdown Spec
              </span>
              <p className="text-xs text-comic-ink/80 leading-relaxed">
                The technical design documentation is saved under <code>docs/superpowers/specs</code>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
