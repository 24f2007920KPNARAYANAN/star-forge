"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Point { x: number; y: number; }
interface Particle { x: number; y: number; vx: number; vy: number; life: number; }
interface ForgeResult { name: string; lore: string; imageUrl: string; isReal: boolean; }

export default function Starfield() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [points, setPoints] = useState<Point[]>([]);
  const pointsRef = useRef<Point[]>([]); 
  const particlesRef = useRef<Particle[]>([]);
  const [isForging, setIsForging] = useState(false);
  const [result, setResult] = useState<ForgeResult | null>(null);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => { pointsRef.current = points; }, [points]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;

    const setupCanvas = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.scale(dpr, dpr);
    };

    setupCanvas();

    const stars = Array.from({ length: 200 }).map(() => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      radius: Math.random() * 1.2,
      baseOpacity: Math.random() * 0.6,
      twinklePhase: Math.random() * Math.PI * 2,
    }));

    const render = () => {
      ctx.fillStyle = "#030308"; 
      ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);

      stars.forEach((star) => {
        star.twinklePhase += 0.02;
        const opacity = star.baseOpacity + Math.sin(star.twinklePhase) * 0.3;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0, opacity)})`;
        ctx.fill();
      });

      particlesRef.current.forEach((p, i) => {
        p.x += p.vx; p.y += p.vy; p.life -= 0.02;
        if (p.life <= 0) { particlesRef.current.splice(i, 1); return; }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.life * 2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${p.life * 0.4})`;
        ctx.fill();
      });

      const pts = pointsRef.current;
      if (pts.length > 1) {
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
        ctx.setLineDash([5, 5]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      pts.forEach((p) => {
        ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = "white"; ctx.shadowBlur = 10; ctx.shadowColor = "white";
        ctx.fill(); ctx.shadowBlur = 0;
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    const handleMove = (e: any) => {
      const x = e.touches ? e.touches[0].clientX : e.clientX;
      const y = e.touches ? e.touches[0].clientY : e.clientY;
      for (let i = 0; i < 2; i++) {
        particlesRef.current.push({ x, y, vx: (Math.random() - 0.5), vy: (Math.random() - 0.5), life: 1.0 });
      }
    };

    window.addEventListener("mousemove", handleMove);
    window.addEventListener("resize", setupCanvas);
    return () => { window.removeEventListener("mousemove", handleMove); cancelAnimationFrame(animationFrameId); };
  }, []);

  const handleInput = (clientX: number, clientY: number) => {
    if (isForging || result || showHelp) return;
    setPoints(prev => [...prev, { x: clientX, y: clientY }]);
    for (let i = 0; i < 10; i++) {
      particlesRef.current.push({ x: clientX, y: clientY, vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.5) * 4, life: 1.0 });
    }
  };

  const handleForge = async () => {
    setIsForging(true);
    const res = await fetch('/api/forge', { method: 'POST', body: JSON.stringify({ points }) });
    setResult(await res.json());
    setIsForging(false);
  };

  return (
    <div className="relative w-full h-[100dvh] overflow-hidden bg-black text-white touch-none cursor-none">
      <button 
        onClick={() => setShowHelp(true)}
        className="absolute top-6 right-6 z-40 p-3 bg-white/5 border border-white/10 rounded-full backdrop-blur-md hover:bg-white/20 transition-all pointer-events-auto"
      >
        <span className="text-[10px] uppercase tracking-widest px-2">How to Forge</span>
      </button>

      <canvas ref={canvasRef} onClick={(e) => handleInput(e.clientX, e.clientY)} className="w-full h-full block" />
      
      <div className="absolute top-6 left-6 z-10 pointer-events-none">
        <h1 className="text-2xl font-extralight tracking-widest uppercase">Star-Forge</h1>
        <p className="text-white/40 text-[10px] tracking-widest mt-1 uppercase">
          {result ? "Discovery Confirmed" : `Connect Stars • ${points.length} placed`}
        </p>
      </div>

      <AnimatePresence>
        {!result && points.length >= 3 && !showHelp && (
          <motion.button 
            initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}
            className="absolute bottom-10 left-1/2 -translate-x-1/2 px-12 py-4 bg-white/10 border border-white/20 rounded-full backdrop-blur-xl text-[10px] uppercase tracking-[0.3em] pointer-events-auto"
            onClick={handleForge} disabled={isForging}
          >
            {isForging ? "Analyzing..." : "Forge Constellation"}
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showHelp && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-xl pointer-events-auto">
            <div className="max-w-lg w-full bg-white/5 border border-white/10 p-8 rounded-[2rem] text-center">
              <h3 className="text-3xl font-serif italic mb-6 text-yellow-200">The Starchart Guide</h3>
              <div className="space-y-6 text-left mb-8">
                <div className="flex gap-4"><div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-[10px]">01</div><p className="text-sm text-white/70">Click to place stars. Connect at least 3.</p></div>
                <div className="flex gap-4"><div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-[10px]">02</div><p className="text-sm text-white/70">Match real patterns like a line for Orion or a 'W' for Cassiopeia.</p></div>
              </div>
              <button onClick={() => setShowHelp(false)} className="w-full py-4 bg-white text-black text-[10px] uppercase tracking-[0.3em] rounded-full">Enter the Void</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {result && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`absolute inset-0 z-20 flex items-center justify-center p-6 text-center ${result.isReal ? 'bg-yellow-500/5' : 'bg-black/40'}`}>
            <img src={result.imageUrl} className={`absolute inset-0 w-full h-full object-cover opacity-40 mix-blend-lighten ${result.isReal ? 'sepia-[0.4] saturate-150' : ''}`} />
            <div className="relative z-30 max-w-md">
              <h2 className={`text-5xl font-serif italic mb-4 ${result.isReal ? 'text-yellow-200 drop-shadow-[0_0_15px_rgba(253,224,71,0.5)]' : 'text-white'}`}>{result.name}</h2>
              <p className="text-sm font-light text-white/80 italic mb-10 leading-relaxed px-4">"{result.lore}"</p>
              <button onClick={() => { setPoints([]); setResult(null); }} className={`px-10 py-3 border text-[10px] uppercase tracking-widest rounded-full transition-all pointer-events-auto ${result.isReal ? 'border-yellow-400/50 text-yellow-100 hover:bg-yellow-400/10' : 'border-white/30 hover:bg-white/10'}`}>Return to Void</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}