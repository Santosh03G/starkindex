'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { Collection } from '@/lib/types';
import { Loader2, Plus, Layers, ArrowUpRight, FolderPlus } from 'lucide-react';

export default function CollectionsPage() {
  const [loading, setLoading] = useState(true);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [newCollectionName, setNewCollectionName] = useState('');
  const [newCollectionDesc, setNewCollectionDesc] = useState('');
  const [createLoading, setCreateLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsAdmin(!!session);
    });
  }, []);

  useEffect(() => {
    async function fetchCollections() {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('collections')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;
        setCollections((data as Collection[]) || []);
      } catch (err) {
        console.error('Error fetching collections:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchCollections();
  }, []);

  const handleCreateCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCollectionName.trim()) return;

    setCreateLoading(true);
    try {
      const { data, error } = await supabase
        .from('collections')
        .insert([
          {
            name: newCollectionName.trim(),
            description: newCollectionDesc.trim() || null,
          },
        ])
        .select('*')
        .single();

      if (error) throw error;

      setCollections([data as Collection, ...collections]);
      setNewCollectionName('');
      setNewCollectionDesc('');
    } catch (err: any) {
      alert(err.message || 'Failed to create collection');
    } finally {
      setCreateLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-8 w-full max-w-5xl mx-auto">
      <div className="flex flex-col gap-2">
        <h1 className="font-header text-5xl tracking-wide uppercase text-comic-ink">
          Curated Collections
        </h1>
        <p className="text-comic-ink/80 text-sm">
          Group related sites, skills, and workflows into distinct project lists.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Column: Create Form */}
        {isAdmin && (
          <div className="md:col-span-1">
            <form
              onSubmit={handleCreateCollection}
              className="manga-card p-6 bg-white flex flex-col gap-4 sticky top-24"
            >
              <h2 className="font-title text-lg uppercase tracking-wider text-comic-ink flex items-center gap-2">
                <FolderPlus className="w-5 h-5" /> New Collection
              </h2>

              <div className="flex flex-col gap-2">
                <label className="font-mono text-xs font-bold uppercase text-comic-ink">Name</label>
                <input
                  type="text"
                  placeholder="e.g. Frontend Stack"
                  value={newCollectionName}
                  onChange={(e) => setNewCollectionName(e.target.value)}
                  required
                  className="bg-white border-2 border-comic-ink p-3 text-sm font-medium focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="font-mono text-xs font-bold uppercase text-comic-ink">Description</label>
                <textarea
                  placeholder="Briefly state this grouping's purpose..."
                  value={newCollectionDesc}
                  onChange={(e) => setNewCollectionDesc(e.target.value)}
                  rows={3}
                  className="bg-white border-2 border-comic-ink p-3 text-sm font-medium focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={createLoading}
                className="bg-white border-2 border-comic-ink p-3 hover:bg-comic-red hover:text-white font-mono text-xs font-bold uppercase tracking-wider shadow-neo-sm transition-all duration-100 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {createLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
                Create Collection
              </button>
            </form>
          </div>
        )}

        {/* Right Column: Collection Catalog Grid */}
        <div className={isAdmin ? "md:col-span-2" : "md:col-span-3"}>
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="w-10 h-10 animate-spin text-comic-ink" />
              <span className="font-mono text-xs font-bold uppercase mt-2">Loading catalog...</span>
            </div>
          ) : collections.length === 0 ? (
            <div className="manga-card p-12 text-center flex flex-col items-center justify-center bg-white relative border-dashed">
              <div className="absolute inset-0 manga-screentone opacity-5" />
              <Layers className="w-8 h-8 text-comic-ink/30 mb-2" />
              <p className="font-mono text-xs font-bold uppercase text-comic-ink/50">
                No collections defined yet.
              </p>
            </div>
          ) : (
            <div className="border-b-8 border-comic-ink bg-white/10 p-6 flex flex-wrap gap-4 items-end relative overflow-hidden min-h-[360px] shadow-[inset_0px_2px_4px_rgba(0,0,0,0.1)]">
              <div className="absolute inset-0 manga-screentone opacity-5 pointer-events-none" />
              {collections.map((col, index) => {
                const colors = [
                  'bg-comic-red text-white border-comic-ink',
                  'bg-yellow-400 text-black border-comic-ink',
                  'bg-blue-400 text-white border-comic-ink',
                  'bg-green-400 text-black border-comic-ink',
                  'bg-purple-500 text-white border-comic-ink',
                ];
                const spineColor = colors[index % colors.length];
                
                return (
                  <div
                    key={col.id}
                    className={`group border-3 h-72 flex flex-col justify-between p-4 cursor-pointer transition-all duration-500 hover:-translate-y-4 shadow-[3px_3px_0px_var(--comic-ink)] hover:shadow-[6px_6px_0px_var(--comic-ink)] w-16 hover:w-64 relative overflow-hidden animate-manga-slam ${spineColor}`}
                    style={{
                      animationDelay: `${index * 60}ms`,
                      animationFillMode: 'forwards'
                    }}
                  >
                    {/* Vertical Title (Shown when not hovered) */}
                    <div className="absolute inset-0 flex items-center justify-center p-2 group-hover:opacity-0 transition-opacity duration-300 pointer-events-none">
                      <h3
                        style={{ writingMode: 'vertical-rl' }}
                        className="font-header text-xl uppercase tracking-wider select-none whitespace-nowrap rotate-180 truncate"
                      >
                        VOL.{index + 1} — {col.name}
                      </h3>
                    </div>

                    {/* Horizontal Details (Shown when hovered) */}
                    <div className="opacity-0 group-hover:opacity-100 flex flex-col justify-between h-full w-full transition-opacity duration-300 delay-100 overflow-hidden">
                      <div className="flex flex-col gap-2">
                        <span className="font-mono text-[9px] font-bold uppercase border-b border-current/25 pb-1">
                          VOLUME {index + 1}
                        </span>
                        <h3 className="font-title text-xl uppercase tracking-wider line-clamp-1">
                          {col.name}
                        </h3>
                        <p className="text-xs line-clamp-4 leading-relaxed font-medium">
                          {col.description || 'No description provided.'}
                        </p>
                      </div>

                      <div className="flex items-center justify-between border-t border-current/25 pt-2 mt-2">
                        <span className="font-mono text-[9px]">
                          {new Date(col.created_at).toLocaleDateString()}
                        </span>
                        <Link
                          href={`/collections/${col.id}`}
                          className="font-mono text-xs font-bold uppercase flex items-center gap-1 hover:underline"
                        >
                          Open Vol
                          <ArrowUpRight className="w-3.5 h-3.5 animate-pulse" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
