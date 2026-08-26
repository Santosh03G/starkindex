'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Loader2, LogIn, ShieldAlert } from 'lucide-react';
import WarpLoader from '@/components/WarpLoader';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [introLoading, setIntroLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setIntroLoading(false);
    }, 2200); // 2.2 second speed lines intro
    return () => clearTimeout(timer);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setLoading(true);
    setErrorMsg('');

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      router.push('/dashboard');
      router.refresh();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to authenticate admin.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center py-12 px-4">
      {introLoading && <WarpLoader statusText="ACCESSING ADMIN GATEWAY..." />}
      {!introLoading && loading && <WarpLoader statusText="AUTHORIZING ADMIN CREDENTIALS..." />}
      {/* Halftone dots texture background */}
      <div className="absolute inset-0 manga-screentone opacity-10 pointer-events-none" />

      <div className="manga-card bg-white p-6 md:p-8 max-w-md w-full flex flex-col gap-6 relative shadow-[8px_8px_0px_#111111] z-20">
        <div className="flex flex-col gap-2 text-center">
          <h1 className="font-header text-4xl md:text-5xl uppercase tracking-wider text-comic-ink">
            Admin Portal
          </h1>
          <p className="font-mono text-xs font-bold uppercase text-comic-ink/60">
            Sign in to manage catalog items
          </p>
        </div>

        {errorMsg && (
          <div className="border-2 border-comic-ink bg-comic-red text-white p-3.5 flex items-start gap-2.5 font-mono text-xs font-bold shadow-[2px_2px_0px_#111111]">
            <ShieldAlert className="w-5 h-5 flex-shrink-0" />
            <span>ERROR: {errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-xs font-bold uppercase text-comic-ink">
              Email Address
            </label>
            <input
              type="email"
              placeholder="admin@starkindex.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
              className="bg-white border-2 border-comic-ink p-3 text-sm font-medium focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-xs font-bold uppercase text-comic-ink">
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
              className="bg-white border-2 border-comic-ink p-3 text-sm font-medium focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-white border-3 border-comic-ink p-4 hover:bg-comic-red hover:text-white font-title text-lg uppercase tracking-wider shadow-neo-md active:translate-x-0.5 active:translate-y-0.5 active:shadow-neo-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <LogIn className="w-5 h-5" />
            )}
            Sign In
          </button>
        </form>
      </div>
    </div>
  );
}
