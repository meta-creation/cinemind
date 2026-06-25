'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Sparkles, Play } from 'lucide-react';
import Projector3D from '@/components/Projector3D';

/* ──────────────────────────── Types ──────────────────────────── */

interface TMDBMovie {
  id: number;
  title: string;
  backdrop_path: string | null;
  vote_average: number;
  release_date: string;
  overview: string;
}

interface TMDBTrendingResponse {
  results: TMDBMovie[];
}

interface HeroProps {
  onExploreClick?: () => void;
  onTrendingClick?: () => void;
}

/* ──────────────────────────── Constants ──────────────────────── */

const TMDB_API_KEY = '42f4d33dd58b047c9892bb97e9ca2253';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/original';
const CYCLE_INTERVAL = 6000;

const smoothEasing = [0.25, 0.1, 0.25, 1] as const;

/* ──────────────────────────── Component ─────────────────────── */

export default function Hero({ onExploreClick, onTrendingClick }: HeroProps) {
  const [movies, setMovies] = useState<TMDBMovie[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  /* ── Fetch trending movies ── */
  useEffect(() => {
    async function fetchTrending() {
      try {
        const res = await fetch(
          `https://api.themoviedb.org/3/trending/movie/week?api_key=${TMDB_API_KEY}`
        );
        const data: TMDBTrendingResponse = await res.json();
        // Only keep movies that have a backdrop
        const withBackdrop = data.results.filter(
          (m) => m.backdrop_path !== null
        );
        setMovies(withBackdrop);
      } catch {
        // Silently fail — hero will show a dark background
      }
    }
    fetchTrending();
  }, []);

  /* ── Cycle backdrops ── */
  useEffect(() => {
    if (movies.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % movies.length);
    }, CYCLE_INTERVAL);
    return () => clearInterval(timer);
  }, [movies.length]);

  const currentMovie: TMDBMovie | undefined = movies[currentIndex];

  /* ── Stagger helpers ── */
  const stagger = (i: number) => ({
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay: 0.2 + i * 0.12, ease: smoothEasing },
  });

  return (
    <section className="relative h-screen min-h-[820px] w-full overflow-hidden bg-black flex items-center">
      {/* ═══════════════ Ambient Dynamic Color Glow ═══════════════ */}
      <AnimatePresence mode="wait">
        {currentMovie?.backdrop_path && (
          <motion.div
            key={currentMovie.id}
            className="absolute inset-0 z-0 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.22 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.8, ease: smoothEasing }}
          >
            <img
              src={`${TMDB_IMAGE_BASE}${currentMovie.backdrop_path}`}
              alt={currentMovie.title}
              className="h-full w-full object-cover blur-[110px] scale-125"
              draggable={false}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══════════════ Gradient Scrim Overlays ═══════════════ */}
      <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent pointer-events-none z-0" />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent pointer-events-none z-0" />
      {/* Noise texture */}
      <div className="noise absolute inset-0 pointer-events-none z-0" />

      {/* ═══════════════ Main Content Grid ═══════════════ */}
      <div className="w-full max-w-[1400px] mx-auto px-8 lg:px-16 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 w-full items-center">
          
          {/* Left Column: Text & CTAs */}
          <div className="lg:col-span-7 flex flex-col justify-center text-left">
            {/* AI Powered Badge */}
            <motion.div
              {...stagger(0)}
              className="flex items-center gap-2 w-fit px-3 py-1.5 rounded-full border border-crimson/30 bg-crimson/5 shadow-[0_0_15px_rgba(229,9,20,0.15)]"
            >
              <Sparkles size={11} className="text-crimson" />
              <span className="text-[10px] uppercase tracking-[0.25em] text-crimson font-semibold">
                AI Powered
              </span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              {...stagger(1)}
              className="mt-6 text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.1] text-soft-white font-serif tracking-tight"
            >
              Cinema<span className="text-crimson">Mind</span>
              <span className="text-crimson">.</span>
            </motion.h1>

            {/* Description */}
            <motion.p
              {...stagger(2)}
              className="mt-6 text-muted-light text-base md:text-lg leading-relaxed max-w-lg font-light"
            >
              Discover movies that match your mind, mood, and taste. We decode film DNA to find cinema that resonates with you.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div {...stagger(3)} className="mt-8 flex flex-wrap gap-4 items-center">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onExploreClick}
                className="btn-sweep px-8 py-3.5 bg-crimson hover:bg-crimson-dark text-white rounded-none font-medium text-xs tracking-widest uppercase transition-all duration-300 cursor-pointer shadow-[0_0_30px_rgba(229,9,20,0.35)]"
              >
                Get Recommendations
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onTrendingClick}
                className="btn-sweep px-8 py-3.5 border border-white/10 hover:border-white/20 hover:bg-white/5 text-soft-white rounded-none font-medium text-xs tracking-widest uppercase transition-all duration-300 cursor-pointer flex items-center gap-2"
              >
                <Play size={10} fill="white" className="ml-0.5" />
                How It Works
              </motion.button>
            </motion.div>

            {/* Statistics Row */}
            <motion.div
              {...stagger(4)}
              className="mt-12 pt-8 border-t border-white/5 grid grid-cols-4 gap-4"
            >
              <div>
                <p className="text-xl md:text-2xl font-bold text-soft-white font-serif">10K+</p>
                <p className="text-[9px] text-muted uppercase tracking-widest mt-1">Movies</p>
              </div>
              <div>
                <p className="text-xl md:text-2xl font-bold text-soft-white font-serif">5K+</p>
                <p className="text-[9px] text-muted uppercase tracking-widest mt-1">Users</p>
              </div>
              <div>
                <p className="text-xl md:text-2xl font-bold text-soft-white font-serif">98%</p>
                <p className="text-[9px] text-muted uppercase tracking-widest mt-1">Accuracy</p>
              </div>
              <div>
                <p className="text-xl md:text-2xl font-bold text-soft-white font-serif">24/7</p>
                <p className="text-[9px] text-muted uppercase tracking-widest mt-1">AI Assistant</p>
              </div>
            </motion.div>
          </div>

          {/* Right Column: 3D Projector Scene */}
          <div className="lg:col-span-5 hidden lg:block relative z-10">
            <Projector3D />
          </div>

        </div>
      </div>

      {/* Scroll Down Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.8, duration: 1 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 cursor-pointer"
        onClick={onTrendingClick}
      >
        <span className="text-[9px] uppercase tracking-[0.3em] text-muted font-medium">Scroll</span>
        <div className="scroll-indicator w-5 h-8 rounded-full border border-white/10 flex items-start justify-center p-1.5">
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            className="w-1 h-1 rounded-full bg-crimson"
          />
        </div>
      </motion.div>
    </section>
  );
}
