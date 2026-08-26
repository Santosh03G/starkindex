'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { Loader2, Download, Trash2, ShieldAlert } from 'lucide-react';

export default function SettingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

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

  const handleExportData = async () => {
    setExporting(true);
    try {
      // Fetch all database tables
      const [itemsRes, contentRes, linksRes, collectionsRes, collectionItemsRes] = await Promise.all([
        supabase.from('items').select('*'),
        supabase.from('item_content').select('*'),
        supabase.from('item_links').select('*'),
        supabase.from('collections').select('*'),
        supabase.from('collection_items').select('*'),
      ]);

      const backupData = {
        items: itemsRes.data || [],
        item_content: contentRes.data || [],
        item_links: linksRes.data || [],
        collections: collectionsRes.data || [],
        collection_items: collectionItemsRes.data || [],
        exported_at: new Date().toISOString(),
      };

      // Create a download link for JSON file
      const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
        JSON.stringify(backupData, null, 2)
      )}`;
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', jsonString);
      downloadAnchor.setAttribute('download', `starkindex_backup_${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (err: any) {
      alert(err.message || 'Error occurred while exporting data');
    } finally {
      setExporting(false);
    }
  };

  const handleClearDatabase = async () => {
    const confirmation1 = confirm('WARNING: You are about to delete ALL items, connections, and collections. This cannot be undone. Do you wish to continue?');
    if (!confirmation1) return;

    const confirmation2 = prompt('Type "RESET" to confirm data destruction:');
    if (confirmation2 !== 'RESET') {
      alert('Reset cancelled.');
      return;
    }

    setLoading(true);
    try {
      // Delete all collections (cascade will handle collection items)
      const { error: colError } = await supabase.from('collections').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      
      // Delete all items (cascade will handle content and links)
      const { error: itemError } = await supabase.from('items').delete().neq('id', '00000000-0000-0000-0000-000000000000');

      if (colError || itemError) {
        throw new Error(colError?.message || itemError?.message || 'Database error occurred during reset.');
      }

      alert('Database cleared successfully.');
    } catch (err: any) {
      alert(err.message || 'Error occurred during reset.');
    } finally {
      setLoading(false);
    }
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
    <div className="flex flex-col gap-8 max-w-2xl mx-auto w-full">
      <div className="flex flex-col gap-2">
        <h1 className="font-header text-5xl tracking-wide uppercase text-comic-ink">
          Index Settings
        </h1>
        <p className="text-comic-ink/80 text-sm">
          Manage StarkIndex configuration, export backup configurations, or reset content.
        </p>
      </div>

      {/* Export Card */}
      <div className="manga-card p-6 bg-white flex flex-col gap-4 relative">
        <h2 className="font-title text-xl uppercase tracking-wider text-comic-ink">
          Data Portability
        </h2>
        <p className="text-xs text-comic-ink/80 leading-relaxed">
          StarkIndex is open to all. You can export a full snapshot of the database (items, categories, tags, relational links, and collections) as a structured JSON backup.
        </p>
        <button
          onClick={handleExportData}
          disabled={exporting}
          className="bg-white border-2 border-comic-ink p-3 hover:bg-comic-red hover:text-white font-mono text-xs font-bold uppercase tracking-wider shadow-neo-sm transition-all duration-100 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {exporting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Download className="w-4 h-4" />
          )}
          Download JSON Backup
        </button>
      </div>

      {/* Danger Zone */}
      <div className="manga-card p-6 bg-white border-comic-red border-3 flex flex-col gap-4 relative">
        <div className="absolute right-0 top-0 w-24 h-24 manga-screentone opacity-5 pointer-events-none" />
        <h2 className="font-title text-xl uppercase tracking-wider text-comic-red flex items-center gap-2">
          <ShieldAlert className="w-5 h-5" /> Danger Zone
        </h2>
        <p className="text-xs text-comic-ink/80 leading-relaxed">
          Destructive actions that cannot be reverted. This clears all active items, links, and collections inside the Postgres database.
        </p>
        <button
          onClick={handleClearDatabase}
          disabled={loading}
          className="bg-white border-2 border-comic-red text-comic-red p-3 hover:bg-comic-red hover:text-white font-mono text-xs font-bold uppercase tracking-wider shadow-neo-sm transition-all duration-100 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Trash2 className="w-4 h-4" />
          )}
          Clear Database
        </button>
      </div>
    </div>
  );
}
