'use client';

import { useEffect, useRef, useState } from 'react';

interface SpeedLine {
  angle: number;
  speed: number;
  length: number;
  distance: number;
}

export default function WarpLoader({ 
  statusText = 'AUTHORIZING ADMIN CREDENTIALS...' 
}: { 
  statusText?: string 
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [velocity, setVelocity] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Resize handler
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Speed lines initializer
    const LINE_COUNT = 80;
    const lines: SpeedLine[] = [];
    for (let i = 0; i < LINE_COUNT; i++) {
      lines.push({
        angle: Math.random() * Math.PI * 2,
        speed: Math.random() * 8 + 4,
        length: Math.random() * 80 + 40,
        distance: Math.random() * Math.max(canvas.width, canvas.height),
      });
    }

    // Mouse velocity trackers
    let mouse = { x: canvas.width / 2, y: canvas.height / 2 };
    let prevMouse = { x: canvas.width / 2, y: canvas.height / 2 };
    let currentCenter = { x: canvas.width / 2, y: canvas.height / 2 };
    let speedBonus = 0;
    let shakeOffset = { x: 0, y: 0 };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Animation frame loop
    let animationFrameId: number;

    const animate = () => {
      // Calculate mouse speed velocity
      const dx = mouse.x - prevMouse.x;
      const dy = mouse.y - prevMouse.y;
      const distanceMoved = Math.sqrt(dx * dx + dy * dy);
      
      // Interpolate speed bonus and decay
      speedBonus = speedBonus * 0.95 + distanceMoved * 0.4;
      setVelocity(Math.min(100, Math.round(speedBonus)));

      prevMouse.x = mouse.x;
      prevMouse.y = mouse.y;

      // Interpolate focal warp center towards mouse
      currentCenter.x += (mouse.x - currentCenter.x) * 0.08;
      currentCenter.y += (mouse.y - currentCenter.y) * 0.08;

      // Screen-shake offset calculation
      if (speedBonus > 15) {
        shakeOffset.x = (Math.random() - 0.5) * (speedBonus * 0.4);
        shakeOffset.y = (Math.random() - 0.5) * (speedBonus * 0.4);
      } else {
        shakeOffset.x = 0;
        shakeOffset.y = 0;
      }

      // Draw background
      ctx.fillStyle = 'rgba(244, 239, 234, 0.25)'; // manga-bg transparent trace
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Render lines
      ctx.strokeStyle = '#111111';
      ctx.lineCap = 'round';

      lines.forEach((line) => {
        // Line moves outward from center
        const currentSpeed = line.speed + (speedBonus * 0.6);
        line.distance += currentSpeed;

        // Reset if line travels past bounds
        const maxDist = Math.max(canvas.width, canvas.height);
        if (line.distance > maxDist) {
          line.distance = Math.random() * 50;
          line.angle = Math.random() * Math.PI * 2;
          line.speed = Math.random() * 8 + 4;
          line.length = Math.random() * 80 + 40;
        }

        // Draw line vector
        const startX = currentCenter.x + shakeOffset.x + Math.cos(line.angle) * line.distance;
        const startY = currentCenter.y + shakeOffset.y + Math.sin(line.angle) * line.distance;

        const currentLength = line.length + (speedBonus * 2);
        const endX = startX + Math.cos(line.angle) * currentLength;
        const endY = startY + Math.sin(line.angle) * currentLength;

        // Thickness varies with speed
        ctx.lineWidth = Math.min(6, (currentSpeed / 4) + 0.5);

        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(endX, endY);
        ctx.stroke();
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[110] bg-comic-bg flex flex-col items-center justify-center pointer-events-none"
    >
      <canvas ref={canvasRef} className="absolute inset-0 block pointer-events-auto" />
      
      {/* Central Premium Action Panel */}
      <div className="manga-card p-6 md:p-8 bg-white max-w-sm w-full mx-4 flex flex-col gap-4 text-center shadow-[6px_6px_0px_#111111] z-50 pointer-events-none relative select-none">
        <h2 className="font-header text-4xl uppercase tracking-wider text-comic-ink leading-none">
          Accessing Stark
        </h2>
        <div className="font-mono text-[9px] font-bold text-comic-red tracking-widest animate-pulse">
          {statusText}
        </div>
        
        {/* Dynamic Velocity meter */}
        <div className="flex flex-col gap-1 mt-2">
          <div className="flex justify-between font-mono text-[8px] font-bold text-comic-ink/50">
            <span>WARP VELOCITY</span>
            <span>{velocity} KM/S</span>
          </div>
          <div className="w-full h-2.5 border-2 border-comic-ink bg-white overflow-hidden p-0.5">
            <div
              style={{ width: `${Math.min(100, velocity)}%` }}
              className="h-full bg-comic-red transition-all duration-75"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
