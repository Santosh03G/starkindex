'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { LayoutDashboard, Library, Network, Layers, Import, Settings, LogIn, LogOut, Sun, Moon } from 'lucide-react';

interface LogoPopup {
  id: number;
  text: string;
  x: number;
  y: number;
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [glitchActive, setGlitchActive] = useState(false);
  const [logoPopups, setLogoPopups] = useState<LogoPopup[]>([]);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const clickTimestampsRef = useRef<number[]>([]);

  // Load and apply theme on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'light';
    setTheme(savedTheme as 'light' | 'dark');
    if (savedTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleTheme = (e: React.MouseEvent<HTMLButtonElement>) => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    const isTransitionSupported = typeof document !== 'undefined' && 'startViewTransition' in document;

    if (!isTransitionSupported) {
      setTheme(nextTheme);
      localStorage.setItem('theme', nextTheme);
      if (nextTheme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      return;
    }

    const x = e.clientX;
    const y = e.clientY;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    // @ts-ignore
    const transition = document.startViewTransition(() => {
      setTheme(nextTheme);
      localStorage.setItem('theme', nextTheme);
      if (nextTheme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    });

    transition.ready.then(() => {
      const clipPath = [
        `circle(0px at ${x}px ${y}px)`,
        `circle(${endRadius}px at ${x}px ${y}px)`,
      ];
      document.documentElement.animate(
        {
          clipPath: clipPath,
        },
        {
          duration: 650,
          easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
          pseudoElement: '::view-transition-new(root)',
        }
      );
    });
  };

  const handleLogoClick = (e: React.MouseEvent) => {
    const now = Date.now();
    // Keep only clicks that occurred in the last 2.5 seconds
    clickTimestampsRef.current = [...clickTimestampsRef.current, now].filter(
      (t) => now - t < 2500
    );

    const count = clickTimestampsRef.current.length;

    // Add a popup text near the click position
    const text = count === 5 ? 'DECRYPTING!' : `TAP [${count}/5]`;
    const newPopup: LogoPopup = {
      id: now + Math.random(),
      text,
      x: e.clientX,
      y: e.clientY - 15,
    };
    setLogoPopups((prev) => [...prev, newPopup]);
    setTimeout(() => {
      setLogoPopups((prev) => prev.filter((p) => p.id !== newPopup.id));
    }, 600);

    if (count >= 5) {
      e.preventDefault(); // Stop default navigation
      clickTimestampsRef.current = [];
      setGlitchActive(true);
      setTimeout(() => {
        setGlitchActive(false);
        router.push('/about');
      }, 500);
    }
  };

  useEffect(() => {
    // Check session on mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsAdmin(!!session);
    });

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAdmin(!!session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/dashboard');
    router.refresh();
  };

  // Filter NAV items based on auth state
  const visibleNavItems = [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Library', href: '/library', icon: Library },
    { label: 'Graph', href: '/graph', icon: Network },
    { label: 'Collections', href: '/collections', icon: Layers },
    ...(isAdmin ? [
      { label: 'Import', href: '/import', icon: Import },
      { label: 'Settings', href: '/settings', icon: Settings },
    ] : []),
  ];

  return (
    <nav className="w-full bg-white border-b-3 border-comic-ink sticky top-0 z-50 px-4 md:px-8 py-3 flex items-center justify-between">
      {glitchActive && (
        <div className="fixed inset-0 z-[200] bg-comic-red bg-opacity-70 mix-blend-difference pointer-events-none animate-pulse" />
      )}
      {/* Floating click popups */}
      {logoPopups.map((popup) => (
        <div
          key={popup.id}
          style={{ left: popup.x, top: popup.y }}
          className="fixed font-mono text-[9px] font-bold uppercase text-white border-2 border-comic-ink bg-comic-red px-2 py-1 shadow-neo-sm z-[250] pointer-events-none select-none manga-popup-anim"
        >
          {popup.text}
        </div>
      ))}
      {/* Brand Logo */}
      <Link href="/dashboard" onClick={handleLogoClick} className="flex items-center gap-2 group">
        <span className="font-header text-3xl md:text-4xl tracking-wider text-comic-ink group-hover:text-comic-red transition-colors">
          STARKINDEX
        </span>
      </Link>

      {/* Nav Items (Desktop) */}
      <div className="hidden md:flex items-center gap-4">
        {visibleNavItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`manga-chip transition-all hover:bg-comic-red hover:text-white ${
                isActive ? 'active' : ''
              }`}
            >
              <span>{item.label}</span>
            </Link>
          );
        })}

        <button
          onClick={toggleTheme}
          title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          className="manga-chip cursor-pointer bg-white text-comic-ink hover:bg-comic-red hover:text-white font-mono text-xs font-bold uppercase transition-all flex items-center justify-center p-1.5"
        >
          <span className="flex items-center">
            {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
          </span>
        </button>

        {isAdmin ? (
          <button
            onClick={handleLogout}
            className="manga-chip cursor-pointer bg-white text-comic-red hover:bg-comic-red hover:text-white font-mono text-xs font-bold uppercase transition-all"
          >
            <span>Log Out</span>
          </button>
        ) : (
          <Link
            href="/login"
            className="manga-chip cursor-pointer bg-white text-comic-ink hover:bg-comic-red hover:text-white font-mono text-xs font-bold uppercase transition-all"
          >
            <span>Sign In</span>
          </Link>
        )}
      </div>

      {/* Mobile Nav Drawer Button / Bar */}
      <div className="md:hidden flex items-center gap-2">
        <button
          onClick={toggleTheme}
          title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          className="p-2 border-2 border-comic-ink bg-white text-comic-ink shadow-[1px_1px_0px_var(--comic-ink)] hover:bg-comic-red hover:text-white transition-all cursor-pointer flex items-center justify-center"
        >
          {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
        </button>

        {visibleNavItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.label}
              className={`p-2 border-2 border-comic-ink bg-white shadow-[1px_1px_0px_var(--comic-ink)] hover:bg-comic-red hover:text-white transition-all ${
                isActive ? '!bg-comic-red !text-white' : ''
              }`}
            >
              <Icon className="w-4 h-4" />
            </Link>
          );
        })}

        {isAdmin ? (
          <button
            onClick={handleLogout}
            title="Log Out"
            className="p-2 border-2 border-comic-ink bg-white text-comic-red shadow-[1px_1px_0px_var(--comic-ink)] hover:bg-comic-red hover:text-white transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        ) : (
          <Link
            href="/login"
            title="Sign In"
            className="p-2 border-2 border-comic-ink bg-white shadow-[1px_1px_0px_var(--comic-ink)] hover:bg-comic-red hover:text-white transition-all"
          >
            <LogIn className="w-4 h-4" />
          </Link>
        )}
      </div>
    </nav>
  );
}
