'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { Collection, Item } from '@/lib/types';
import { Loader2, ArrowLeft, Trash2, Globe, Code, Repeat, GitFork, BookOpen, Plus, FolderMinus, Terminal } from 'lucide-react';

const TYPE_ICONS: Record<string, any> = {
  site: Globe,
  skill: Code,
  workflow: Repeat,
  'github repo': GitFork,
};

export default function CollectionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const collectionId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [collection, setCollection] = useState<Collection | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [allItems, setAllItems] = useState<Item[]>([]);
  const [selectedItemId, setSelectedItemId] = useState('');
  const [addLoading, setAddLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsAdmin(!!session);
    });
  }, []);

  useEffect(() => {
    async function loadCollectionData() {
      if (!collectionId) return;
      try {
        setLoading(true);

        const [colRes, itemsRes, allItemsRes] = await Promise.all([
          supabase.from('collections').select('*').eq('id', collectionId).single(),
          supabase.from('collection_items').select('item_id').eq('collection_id', collectionId),
          supabase.from('items').select('id, title, type'),
        ]);

        if (colRes.error) throw colRes.error;
        setCollection(colRes.data as Collection);
        setAllItems((allItemsRes.data as Item[]) || []);

        const mappedItemIds = (itemsRes.data as any[] || []).map((x) => x.item_id);
        if (mappedItemIds.length > 0) {
          const { data: realItems, error: realItemsError } = await supabase
            .from('items')
            .select('*')
            .in('id', mappedItemIds);

          if (realItemsError) throw realItemsError;
          setItems((realItems as Item[]) || []);
        } else {
          setItems([]);
        }
      } catch (err) {
        console.error('Error loading collection details:', err);
      } finally {
        setLoading(false);
      }
    }

    loadCollectionData();
  }, [collectionId]);

  const handleDeleteCollection = async () => {
    if (!confirm('Are you sure you want to delete this collection? Bookmarked items will not be deleted.')) return;

    try {
      setLoading(true);
      const { error } = await supabase.from('collections').delete().eq('id', collectionId);
      if (error) throw error;
      router.push('/collections');
    } catch (err: any) {
      alert(err.message || 'Failed to delete collection');
      setLoading(false);
    }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemId) return;

    setAddLoading(true);
    try {
      const { error } = await supabase.from('collection_items').insert([
        {
          collection_id: collectionId,
          item_id: selectedItemId,
        },
      ]);

      if (error) throw error;

      // Add item to local view
      const itemToAdd = allItems.find((i) => i.id === selectedItemId);
      if (itemToAdd) {
        // Fetch full item data for layout
        const { data: fullItem } = await supabase.from('items').select('*').eq('id', selectedItemId).single();
        if (fullItem) {
          setItems([...items, fullItem as Item]);
        }
      }
      setSelectedItemId('');
    } catch (err: any) {
      alert(err.message || 'Failed to add item to collection');
    } finally {
      setAddLoading(false);
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    try {
      const { error } = await supabase
        .from('collection_items')
        .delete()
        .eq('collection_id', collectionId)
        .eq('item_id', itemId);

      if (error) throw error;
      setItems(items.filter((item) => item.id !== itemId));
    } catch (err: any) {
      alert(err.message || 'Failed to remove item');
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[50vh]">
        <Loader2 className="w-12 h-12 animate-spin text-comic-ink" />
        <span className="font-mono text-xs font-bold uppercase mt-4">Loading collection...</span>
      </div>
    );
  }

  if (!collection) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <h2 className="font-title text-2xl uppercase">Collection Not Found</h2>
        <Link href="/collections" className="manga-chip active">
          <span>Back to Collections</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto w-full">
      {/* Header action bar */}
      <div className="flex justify-between items-center">
        <Link
          href="/collections"
          className="manga-chip cursor-pointer text-xs font-bold uppercase hover:bg-comic-bg transition-all flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" /> <span>Back to Collections</span>
        </Link>
        {isAdmin && (
          <button
            onClick={handleDeleteCollection}
            className="px-3 py-1 border-2 border-comic-ink bg-white text-comic-red font-mono text-xs font-bold uppercase hover:bg-comic-red hover:text-white transition-all flex items-center gap-1.5 cursor-pointer shadow-neo-sm hover:translate-x-[-1px] hover:translate-y-[-1px]"
          >
            <Trash2 className="w-4 h-4" /> Delete Collection
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left main content col */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="manga-card p-6 md:p-8 bg-white relative animate-manga-slam shadow-[4px_4px_0px_var(--comic-ink)]">
            <div className="absolute right-0 top-0 w-24 h-24 manga-screentone opacity-10 pointer-events-none" />
            <h1 className="font-header text-4xl md:text-5xl uppercase tracking-wider text-comic-ink mt-2 leading-none">
              {collection.name}
            </h1>
            {collection.description && (
              <p className="text-sm text-comic-ink/80 leading-relaxed mt-4 border-t border-comic-ink/10 pt-4 font-medium">
                {collection.description}
              </p>
            )}
          </div>

          {/* Grouped items grid */}
          <div className="flex flex-col gap-4">
            <h2 className="font-title text-xl uppercase tracking-wider text-comic-ink">
              Grouped Bookmarks ({items.length})
            </h2>

            {items.length === 0 ? (
              <div className="manga-card p-8 text-center flex flex-col items-center justify-center bg-white relative border-dashed">
                <p className="font-mono text-xs font-bold uppercase text-comic-ink/50">
                  No items grouped in this collection yet. Use the sidebar to add.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {items.map((item, index) => {
                  const Icon = TYPE_ICONS[item.type] || BookOpen;
                  return (
                    <div
                      key={item.id}
                      style={{
                        animationDelay: `${index * 50}ms`,
                        animationFillMode: 'forwards',
                      }}
                      className="manga-card p-5 flex items-center justify-between gap-4 bg-white relative transition-all duration-300 hover:-translate-x-1 hover:-translate-y-1 shadow-[3px_3px_0px_var(--comic-ink)] hover:shadow-[7px_7px_0px_var(--comic-ink)] animate-manga-slam opacity-0"
                    >
                      <div className="flex items-center gap-4">
                        <div className="p-3 border-2 border-comic-ink bg-comic-tone shadow-[1px_1px_0px_var(--comic-ink)] flex-shrink-0">
                          <Icon className="w-4 h-4 text-comic-ink" />
                        </div>
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Link
                              href={`/library/${item.id}`}
                              className="font-title text-base uppercase hover:text-comic-red transition-colors line-clamp-1"
                            >
                              {item.title}
                            </Link>
                            <span className="font-mono text-[9px] border border-comic-ink bg-comic-bg px-1 uppercase font-bold text-comic-ink">
                              {item.type}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 flex-shrink-0">
                        <Link
                          href={`/library/${item.id}`}
                          className="font-mono text-[10px] font-bold uppercase hover:underline text-comic-ink flex items-center gap-1"
                        >
                          Inspect <Terminal className="w-3.5 h-3.5" />
                        </Link>
                        {isAdmin && (
                          <button
                            onClick={() => handleRemoveItem(item.id)}
                            className="p-1.5 border-2 border-comic-ink bg-white text-comic-red hover:bg-comic-red hover:text-white transition-all cursor-pointer"
                            title="Remove from Collection"
                          >
                            <FolderMinus className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
 
        {/* Right curation sidebar col */}
        {isAdmin && (
          <div className="flex flex-col gap-6">
            <div className="manga-card p-5 bg-white flex flex-col gap-4">
              <h3 className="font-title text-base uppercase tracking-wider text-comic-ink border-b-2 border-comic-ink pb-2 flex items-center gap-1.5">
                <Plus className="w-4 h-4" /> Add Item
              </h3>
              <form onSubmit={handleAddItem} className="flex flex-col gap-3">
                <div className="flex flex-col gap-1">
                  <label className="font-mono text-[9px] font-bold uppercase">Search & Choose</label>
                  <select
                    value={selectedItemId}
                    onChange={(e) => setSelectedItemId(e.target.value)}
                    required
                    className="bg-white border-2 border-comic-ink p-2 text-xs font-semibold focus:outline-none appearance-none cursor-pointer"
                  >
                    <option value="">Choose item...</option>
                    {allItems
                      // Exclude items already in collection
                      .filter((item) => !items.some((i) => i.id === item.id))
                      .map((item) => (
                        <option key={item.id} value={item.id}>
                          [{item.type}] {item.title}
                        </option>
                      ))}
                  </select>
                </div>
 
                <button
                  type="submit"
                  disabled={addLoading || !selectedItemId}
                  className="bg-white border-2 border-comic-ink p-2 hover:bg-comic-red hover:text-white font-mono text-[10px] font-bold uppercase tracking-wider shadow-neo-sm transition-all duration-100 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Plus className="w-3.5 h-3.5" /> Link Item
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
