'use client';

import { useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

export default function Projector3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Parallax / Tilt values based on mouse position
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springConfig = { damping: 25, stiffness: 120 };
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [10, -10]), springConfig);
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-10, 10]), springConfig);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = (e.clientX - rect.left) / width - 0.5;
    const mouseY = (e.clientY - rect.top) / height - 0.5;
    x.set(mouseX);
    y.set(mouseY);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  // Dust particles animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = canvas.width = canvas.offsetWidth;
    let height = canvas.height = canvas.offsetHeight;

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener('resize', handleResize);

    // Particle class
    class Particle {
      x: number;
      y: number;
      size: number;
      speedX: number;
      speedY: number;
      opacity: number;

      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = Math.random() * 2 + 0.5;
        this.speedX = -(Math.random() * 0.8 + 0.2); // Move leftwards
        this.speedY = (Math.random() - 0.5) * 0.3;
        this.opacity = Math.random() * 0.5 + 0.1;
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;

        // Reset if offscreen
        if (this.x < 0) {
          this.x = width;
          this.y = Math.random() * height;
        }
        if (this.y < 0 || this.y > height) {
          this.y = Math.random() * height;
        }
      }

      draw(c: CanvasRenderingContext2D) {
        c.beginPath();
        c.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        c.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
        c.shadowBlur = 6;
        c.shadowColor = 'rgba(255, 255, 255, 0.4)';
        c.fill();
        c.shadowBlur = 0; // Reset shadow for next draw
      }
    }

    const particles: Particle[] = Array.from({ length: 60 }, () => new Particle());

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      // Light beam volumetric background gradient drawn on canvas
      const grad = ctx.createRadialGradient(
        width - 40, height / 2, 5,
        width / 2, height / 2, width
      );
      grad.addColorStop(0, 'rgba(229, 9, 20, 0.15)');
      grad.addColorStop(0.2, 'rgba(255, 255, 255, 0.05)');
      grad.addColorStop(0.7, 'rgba(229, 9, 20, 0.02)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(width - 45, height / 2 - 10);
      ctx.lineTo(0, height * 0.1);
      ctx.lineTo(0, height * 0.9);
      ctx.lineTo(width - 45, height / 2 + 10);
      ctx.closePath();
      ctx.fill();

      // Draw and update particles
      particles.forEach((p) => {
        p.update();
        p.draw(ctx);
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full h-[550px] flex items-center justify-center overflow-hidden cursor-pointer select-none"
      style={{ perspective: 1200 }}
    >
      <motion.div
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="relative w-full h-full flex items-center justify-center"
      >
        {/* ═══════════════ Volumetric Light Beam ═══════════════ */}
        <div 
          className="absolute right-[12%] top-1/2 -translate-y-1/2 w-[90%] h-[80%] pointer-events-none z-0"
          style={{
            clipPath: 'polygon(0% 12%, 100% 48%, 100% 52%, 0% 88%)',
          }}
        >
          <canvas
            ref={canvasRef}
            className="w-full h-full opacity-90"
          />
        </div>

        {/* ═══════════════ Glowing Lens Flare ═══════════════ */}
        <motion.div
          animate={{
            opacity: [0.7, 1, 0.8, 1, 0.7],
            scale: [0.95, 1.05, 0.98, 1.03, 0.95],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute right-[10%] top-[49%] -translate-y-1/2 w-28 h-28 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white via-crimson/40 to-transparent blur-md rounded-full pointer-events-none z-10"
        />

        {/* ═══════════════ 3D Projector SVG ═══════════════ */}
        <motion.div
          style={{ transform: 'translateZ(50px)' }}
          className="absolute right-[2%] w-[240px] h-[280px] z-10 drop-shadow-[0_20px_40px_rgba(0,0,0,0.8)]"
        >
          <svg
            viewBox="0 0 240 280"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full"
          >
            {/* Spinning Reel Left */}
            <g className="origin-[75px_70px]" style={{ animation: 'spin 22s linear infinite' }}>
              <circle cx="75" cy="70" r="50" fill="url(#reelGrad)" stroke="#222" strokeWidth="2" />
              <circle cx="75" cy="70" r="44" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
              {/* Spokes */}
              {Array.from({ length: 5 }).map((_, idx) => {
                const angle = (idx * 360) / 5;
                return (
                  <g key={idx} transform={`rotate(${angle} 75 70)`}>
                    <line x1="75" y1="70" x2="75" y2="28" stroke="#111" strokeWidth="4" />
                    <line x1="75" y1="70" x2="75" y2="28" stroke="#333" strokeWidth="1" />
                    <circle cx="75" cy="42" r="8" fill="#000" stroke="#222" strokeWidth="1" />
                  </g>
                );
              })}
              <circle cx="75" cy="70" r="14" fill="#151515" stroke="#333" strokeWidth="2" />
              <circle cx="75" cy="70" r="6" fill="#444" />
            </g>

            {/* Spinning Reel Right */}
            <g className="origin-[165px_60px]" style={{ animation: 'spin 16s linear infinite' }}>
              <circle cx="165" cy="60" r="45" fill="url(#reelGrad)" stroke="#222" strokeWidth="2" />
              <circle cx="165" cy="60" r="39" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
              {/* Spokes */}
              {Array.from({ length: 4 }).map((_, idx) => {
                const angle = (idx * 360) / 4;
                return (
                  <g key={idx} transform={`rotate(${angle} 165 60)`}>
                    <line x1="165" y1="60" x2="165" y2="20" stroke="#111" strokeWidth="4" />
                    <line x1="165" y1="60" x2="165" y2="20" stroke="#333" strokeWidth="1" />
                    <circle cx="165" cy="36" r="7" fill="#000" stroke="#222" strokeWidth="1" />
                  </g>
                );
              })}
              <circle cx="165" cy="60" r="12" fill="#151515" stroke="#333" strokeWidth="2" />
              <circle cx="165" cy="60" r="5" fill="#444" />
            </g>

            {/* Projector Body Housing */}
            <rect x="50" y="115" width="130" height="95" rx="10" fill="url(#bodyGrad)" stroke="#222" strokeWidth="2" />
            <rect x="55" y="120" width="120" height="85" rx="8" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="1.5" />
            
            {/* Ventilation vents */}
            <g stroke="#111" strokeWidth="2.5" strokeLinecap="round">
              <line x1="65" y1="140" x2="65" y2="180" />
              <line x1="72" y1="140" x2="72" y2="180" />
              <line x1="79" y1="140" x2="79" y2="180" />
              <line x1="86" y1="140" x2="86" y2="180" />
            </g>
            <g stroke="#333" strokeWidth="1" strokeLinecap="round">
              <line x1="65" y1="140" x2="65" y2="180" />
              <line x1="72" y1="140" x2="72" y2="180" />
              <line x1="79" y1="140" x2="79" y2="180" />
              <line x1="86" y1="140" x2="86" y2="180" />
            </g>

            {/* Knobs and switches */}
            <circle cx="150" cy="145" r="7" fill="#1a1a1a" stroke="#333" strokeWidth="1.5" />
            <circle cx="150" cy="145" r="3" fill="#E50914" />
            <circle cx="150" cy="170" r="6" fill="#1a1a1a" stroke="#333" strokeWidth="1.5" />
            <line x1="146" y1="170" x2="154" y2="170" stroke="#555" strokeWidth="2" />

            {/* Glowing Indicators */}
            <circle cx="115" cy="180" r="3" fill="#E50914" className="animate-pulse" />
            <circle cx="125" cy="180" r="3" fill="#00ff66" />

            {/* Lens Attachment Ring */}
            <path d="M 45 145 H 52 V 180 H 45 Z" fill="#222" stroke="#111" />
            
            {/* Projector Lens barrel */}
            <path d="M 28 140 H 45 V 185 H 28 Z" fill="url(#lensGrad)" stroke="#111" strokeWidth="1.5" />
            <ellipse cx="28" cy="162.5" rx="5" ry="22.5" fill="#111" />
            <ellipse cx="28" cy="162.5" rx="2" ry="17.5" fill="#E50914" opacity="0.8" />
            
            {/* Film strip wrapping around from reels */}
            <path d="M 75 120 C 65 105, 140 100, 165 105" fill="none" stroke="#000" strokeWidth="3" strokeDasharray="3 2" />
            <path d="M 75 120 C 65 105, 140 100, 165 105" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1" strokeDasharray="3 2" />

            {/* Stand / Mount */}
            <path d="M 95 210 L 80 240 H 150 L 135 210 Z" fill="url(#standGrad)" stroke="#111" strokeWidth="1.5" />
            <rect x="70" y="240" width="90" height="8" rx="3" fill="#111" />

            {/* Defs */}
            <defs>
              <linearGradient id="reelGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#252525" />
                <stop offset="50%" stopColor="#1c1c1c" />
                <stop offset="100%" stopColor="#101010" />
              </linearGradient>
              <linearGradient id="bodyGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2e2e2e" />
                <stop offset="30%" stopColor="#1e1e1e" />
                <stop offset="100%" stopColor="#0e0e0e" />
              </linearGradient>
              <linearGradient id="lensGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#0f0f0f" />
                <stop offset="40%" stopColor="#333" />
                <stop offset="70%" stopColor="#1f1f1f" />
                <stop offset="100%" stopColor="#0f0f0f" />
              </linearGradient>
              <linearGradient id="standGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#181818" />
                <stop offset="50%" stopColor="#2a2a2a" />
                <stop offset="100%" stopColor="#101010" />
              </linearGradient>
            </defs>
          </svg>
        </motion.div>

        {/* ═══════════════ Floating Ticket 1 ═══════════════ */}
        <motion.div
          style={{ transform: 'translateZ(100px)' }}
          animate={{
            y: [-15, 10, -15],
            x: [0, 8, 0],
            rotate: [-15, -8, -15],
          }}
          transition={{
            duration: 7,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute left-[38%] top-[20%] w-24 h-14 bg-charcoal border border-crimson/40 rounded-sm shadow-xl p-2 flex flex-col justify-between"
        >
          <div className="flex justify-between items-center border-b border-dashed border-white/20 pb-1">
            <span className="text-[7px] text-crimson font-bold uppercase tracking-widest font-sans">Cinema</span>
            <span className="text-[6px] text-muted-light font-mono">№ 840922</span>
          </div>
          <div className="flex justify-between items-end mt-1">
            <div>
              <p className="text-[8px] text-soft-white font-medium truncate w-14 font-sans">ADMIT ONE</p>
              <p className="text-[5px] text-muted font-sans">ROW: H | SEAT: 12</p>
            </div>
            <div className="w-4 h-4 flex flex-col gap-[1px] justify-center items-end opacity-60">
              <div className="w-full h-[1px] bg-white" />
              <div className="w-3/4 h-[1px] bg-white" />
              <div className="w-full h-[1px] bg-white" />
              <div className="w-1/2 h-[1px] bg-white" />
            </div>
          </div>
          {/* Punch holes */}
          <div className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-black border-r border-crimson/40" />
          <div className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-black border-l border-crimson/40" />
        </motion.div>

        {/* ═══════════════ Floating Ticket 2 ═══════════════ */}
        <motion.div
          style={{ transform: 'translateZ(80px)' }}
          animate={{
            y: [20, -10, 20],
            x: [0, -5, 0],
            rotate: [12, 20, 12],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 1.5,
          }}
          className="absolute left-[45%] bottom-[15%] w-20 h-12 bg-charcoal border border-white/10 rounded-sm shadow-xl p-1.5 flex flex-col justify-between"
        >
          <div className="flex justify-between items-center border-b border-dashed border-white/10 pb-0.5">
            <span className="text-[6px] text-muted uppercase tracking-wider font-sans">Premium</span>
            <span className="text-[5px] text-muted-light font-mono">T-481</span>
          </div>
          <div>
            <p className="text-[7px] text-soft-white font-medium font-sans">VIP SHOWCASE</p>
            <p className="text-[4px] text-muted font-sans">CINEMIND PREMIERE</p>
          </div>
          <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-black border-r border-white/10" />
          <div className="absolute -right-1 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-black border-l border-white/10" />
        </motion.div>

        {/* ═══════════════ Floating Clapperboard ═══════════════ */}
        <motion.div
          style={{ transform: 'translateZ(130px)' }}
          animate={{
            y: [5, -20, 5],
            x: [0, 12, 0],
            rotate: [-8, -2, -8],
          }}
          transition={{
            duration: 9,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 0.5,
          }}
          className="absolute left-[20%] top-[45%] w-28 h-24 bg-charcoal border border-white/10 rounded-sm shadow-2xl overflow-hidden flex flex-col"
        >
          {/* Chevron Bar */}
          <div className="h-6 bg-black flex gap-1.5 p-1 overflow-hidden shrink-0 border-b border-white/10">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="w-4 h-8 bg-white/70 skew-x-[-25deg] transform -translate-y-1"
                style={{ opacity: i % 2 === 0 ? 0.9 : 0.1 }}
              />
            ))}
          </div>
          {/* Main Slate Body */}
          <div className="flex-1 p-2 flex flex-col justify-between text-left">
            <div className="grid grid-cols-2 gap-1 border-b border-white/5 pb-1">
              <div>
                <p className="text-[5px] text-muted uppercase font-sans">Scene</p>
                <p className="text-[8px] text-soft-white font-mono font-bold leading-none mt-0.5">24.A</p>
              </div>
              <div>
                <p className="text-[5px] text-muted uppercase font-sans">Take</p>
                <p className="text-[8px] text-soft-white font-mono font-bold leading-none mt-0.5">3</p>
              </div>
            </div>
            <div className="mt-1 flex-1">
              <p className="text-[5px] text-muted uppercase font-sans">Production</p>
              <p className="text-[7px] text-crimson font-serif font-semibold truncate leading-none mt-0.5">CINEMIND REDESIGN</p>
            </div>
            <div className="flex justify-between items-center text-[5px] text-muted mt-1 pt-1 border-t border-white/5">
              <span className="font-sans">DIR: ANTIGRAVITY</span>
              <span className="font-sans">DATE: 2026</span>
            </div>
          </div>
        </motion.div>

        {/* ═══════════════ Film Strip Element ═══════════════ */}
        <motion.div
          style={{ transform: 'translateZ(40px)' }}
          className="absolute left-[8%] top-[12%] w-[45%] h-6 pointer-events-none opacity-30"
          animate={{
            x: [0, -10, 0],
            rotate: [5, 3, 5],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <div 
            className="w-full h-full border-y border-dashed border-white/30 flex justify-between items-center px-1"
            style={{
              backgroundImage: 'linear-gradient(to right, transparent, rgba(255,255,255,0.05), transparent)',
            }}
          >
            {Array.from({ length: 15 }).map((_, i) => (
              <div key={i} className="w-2.5 h-3 border border-white/20 rounded-sm opacity-40 shrink-0" />
            ))}
          </div>
        </motion.div>

      </motion.div>

      {/* Inline styles for custom spinning keyframes */}
      <style jsx global>{`
        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
}
