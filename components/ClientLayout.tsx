'use client';

import { useState, useEffect } from 'react';
import GameLoader from './GameLoader';
import CommandMenu from './CommandMenu';

interface ClickPopup {
  id: number;
  text: string;
  x: number;
  y: number;
  color: string;
  rotation: number;
}

const MANGA_SOUNDS = ['POW!', 'BAM!', 'SLAM!', 'HIT!', 'TAP!', 'CLICK!', 'BOOM!', 'ZAP!', 'WHACK!'];
const POPUP_COLORS = [
  'bg-comic-red text-white',
  'bg-yellow-400 text-black',
  'bg-blue-400 text-white',
  'bg-green-400 text-black',
  'bg-purple-500 text-white',
];

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [popups, setPopups] = useState<ClickPopup[]>([]);

  useEffect(() => {
    // Verify if splash screen already completed in this session
    const hasLoaded = sessionStorage.getItem('starkindex_loaded');
    if (hasLoaded) {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (loading) return;

    const handleGlobalClick = (e: MouseEvent) => {
      let target = e.target as HTMLElement | null;
      let isClickable = false;

      // Traverse parent tree to verify if element is clickable
      while (target && target !== document.body) {
        const tagName = target.tagName.toLowerCase();
        const classes = target.className || '';
        
        if (
          tagName === 'button' || 
          tagName === 'a' || 
          classes.includes('manga-chip') || 
          classes.includes('cursor-pointer')
        ) {
          isClickable = true;
          break;
        }
        target = target.parentElement;
      }

      if (!isClickable) return;

      const randomSound = MANGA_SOUNDS[Math.floor(Math.random() * MANGA_SOUNDS.length)];
      const randomColor = POPUP_COLORS[Math.floor(Math.random() * POPUP_COLORS.length)];
      const randomRotation = Math.floor(Math.random() * 30) - 15; // -15deg to 15deg

      const newId = Date.now() + Math.random();
      const popup: ClickPopup = {
        id: newId,
        text: randomSound,
        x: e.clientX,
        y: e.clientY - 60,
        color: randomColor,
        rotation: randomRotation,
      };

      setPopups((prev) => [...prev, popup]);
      
      setTimeout(() => {
        setPopups((prev) => prev.filter((p) => p.id !== newId));
      }, 550);
    };

    window.addEventListener('click', handleGlobalClick);
    return () => window.removeEventListener('click', handleGlobalClick);
  }, [loading]);

  const handleComplete = () => {
    sessionStorage.setItem('starkindex_loaded', 'true');
    setLoading(false);
  };

  return (
    <>
      <CommandMenu />
      {loading ? (
        <GameLoader onComplete={handleComplete} />
      ) : (
        <>
          {children}
          {popups.map((p) => (
            <div
              key={p.id}
              style={{
                left: p.x,
                top: p.y,
                transform: `translate(-50%, -50%) rotate(${p.rotation}deg)`,
              }}
              className={`fixed font-title text-xs md:text-sm uppercase tracking-wide border-3 border-comic-ink px-2.5 py-1 shadow-[3px_3px_0px_var(--comic-ink)] z-[9999] pointer-events-none select-none manga-popup-anim ${p.color}`}
            >
              {p.text}
            </div>
          ))}
        </>
      )}
    </>
  );
}
