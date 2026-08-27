'use client';

import { useState, useEffect } from 'react';
import { Command } from 'cmdk';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Item } from '@/lib/types';
import { Search, Sparkles, Moon, Monitor } from 'lucide-react';

export default function CommandMenu() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<Pick<Item, 'id' | 'title' | 'type'>[]>([]);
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
      const { data } = await supabase.from('items').select('id, title, type');
      setItems((data as Pick<Item, 'id' | 'title' | 'type'>[]) || []);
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
