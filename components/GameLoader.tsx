'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Trophy } from 'lucide-react';

interface ActionPopup {
  id: number;
  text: string;
  x: number;
  y: number;
}

export default function GameLoader({ onComplete }: { onComplete: () => void }) {
  const [progress, setProgress] = useState(0);
  const [sliderPos, setSliderPos] = useState(0);
  const [direction, setDirection] = useState(1);
  const [popups, setPopups] = useState<ActionPopup[]>([]);
  const [combo, setCombo] = useState(0);
  const [screenShake, setScreenShake] = useState(false);

  const loopRef = useRef<number | null>(null);
  const sliderPosRef = useRef(0);
  const directionRef = useRef(1);

  // Constants
  const TARGET_START = 42;
  const TARGET_END = 58;
  const SLIDER_SPEED = 2.2; // Speed multiplier for sweeping

  // Keep ref sync for event listener closures
  useEffect(() => {
    sliderPosRef.current = sliderPos;
  }, [sliderPos]);

  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  // Main slider animation loop
  useEffect(() => {
    const updateSlider = () => {
      let nextPos = sliderPosRef.current + directionRef.current * SLIDER_SPEED;

      if (nextPos >= 100) {
        nextPos = 100;
        setDirection(-1);
      } else if (nextPos <= 0) {
        nextPos = 0;
        setDirection(1);
      }

      setSliderPos(nextPos);
      loopRef.current = requestAnimationFrame(updateSlider);
    };

    loopRef.current = requestAnimationFrame(updateSlider);
    return () => {
      if (loopRef.current) cancelAnimationFrame(loopRef.current);
    };
  }, []);

  const triggerStrike = () => {
    const pos = sliderPosRef.current;
    const isCritical = pos >= TARGET_START && pos <= TARGET_END;
    
    // Calculate new stats
    const gain = isCritical ? 35 : 10;
    const nextProgress = Math.min(100, progress + gain);
    setProgress(nextProgress);

    const newCombo = isCritical ? combo + 1 : 0;
    setCombo(newCombo);

    // Shake screen for critical hits
    if (isCritical) {
      setScreenShake(true);
      setTimeout(() => setScreenShake(false), 200);
    }

    // Add action text popup
    const popupText = isCritical 
      ? newCombo > 1 ? `COMBO x${newCombo}! POW!` : 'CRITICAL HIT! BAM!' 
      : 'HIT! CLANK!';
    
    const newPopup: ActionPopup = {
      id: Date.now(),
      text: popupText,
      x: Math.random() * 60 + 20, // percentage offset
      y: Math.random() * 40 + 20,
    };
    
    setPopups((prev) => [...prev, newPopup]);
    setTimeout(() => {
      setPopups((prev) => prev.filter((p) => p.id !== newPopup.id));
    }, 800);

    // End loader if progress complete
    if (nextProgress >= 100) {
      setTimeout(() => {
        onComplete();
      }, 600);
    }
  };

  // Keyboard Spacebar input listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        triggerStrike();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [progress, combo]);

  return (
    <div
      className={`fixed inset-0 z-[100] bg-comic-bg flex items-center justify-center p-4 transition-transform duration-100 ${
        screenShake ? 'translate-x-1 translate-y-1' : ''
      }`}
    >
      {/* Halftone dots texture background */}
      <div className="absolute inset-0 manga-screentone opacity-15 pointer-events-none" />

      {/* Floating Popups */}
      <AnimatePresence>
        {popups.map((popup) => (
          <motion.div
            key={popup.id}
            initial={{ scale: 0.3, opacity: 0, y: 20 }}
            animate={{ scale: 1.1, opacity: 1, y: 0 }}
            exit={{ scale: 1.5, opacity: 0, y: -40 }}
            style={{ left: `${popup.x}%`, top: `${popup.y}%` }}
            className="absolute font-header text-3xl md:text-5xl uppercase tracking-wider text-comic-red border-3 border-comic-ink bg-white p-3 shadow-neo-md z-50 pointer-events-none rotate-[-6deg]"
          >
            {popup.text}
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Game Card */}
      <div className="manga-card bg-white p-6 md:p-8 max-w-lg w-full flex flex-col gap-6 relative shadow-[8px_8px_0px_#111111] z-20">
        <div className="flex flex-col gap-2 text-center">
          <h2 className="font-header text-4xl md:text-5xl uppercase tracking-wide text-comic-ink flex items-center justify-center gap-2">
            <Sparkles className="w-6 h-6 text-comic-red animate-pulse" />
            STARKINDEX LOADING
          </h2>
          <p className="font-mono text-xs font-bold uppercase text-comic-ink/60">
            Press SPACEBAR or STRIKE to charge compilation
          </p>
        </div>

        {/* Reflex bar graphic */}
        <div className="flex flex-col gap-2">
          <div className="flex justify-between items-center font-mono text-[10px] font-bold">
            <span>LIMIT STATE</span>
            {combo > 0 && (
              <span className="text-comic-red flex items-center gap-1">
                <Trophy className="w-3.5 h-3.5" /> COMBO STREAK: {combo}
              </span>
            )}
          </div>
          
          <div className="relative w-full h-8 border-3 border-comic-ink bg-comic-tone overflow-hidden">
            {/* Target critical zone (Middle ~16% width) */}
            <div 
              style={{ left: `${TARGET_START}%`, width: `${TARGET_END - TARGET_START}%` }}
              className="absolute top-0 bottom-0 bg-comic-red border-l-2 border-r-2 border-comic-ink flex items-center justify-center"
            >
              <span className="font-header text-[10px] text-white tracking-widest hidden md:inline">
                TARGET
              </span>
            </div>

            {/* Sweep Marker indicator */}
            <div
              style={{ left: `${sliderPos}%` }}
              className="absolute top-0 bottom-0 w-2.5 bg-comic-ink -ml-1 transition-all duration-[16ms] ease-linear"
            />
          </div>
        </div>

        {/* Loading Progress Bar */}
        <div className="flex flex-col gap-1.5 mt-2">
          <div className="flex justify-between font-mono text-xs font-bold">
            <span>CHARGING INDEX</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full h-4 border-3 border-comic-ink bg-white overflow-hidden p-0.5">
            <div
              style={{ width: `${progress}%` }}
              className="h-full bg-comic-ink transition-all duration-200"
            />
          </div>
        </div>

        {/* Strike Button */}
        <button
          onClick={triggerStrike}
          className="bg-white border-3 border-comic-ink p-4 hover:bg-comic-red hover:text-white font-title text-xl uppercase tracking-wider shadow-neo-md active:translate-x-0.5 active:translate-y-0.5 active:shadow-neo-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          STRIKE!
        </button>
      </div>
    </div>
  );
}
