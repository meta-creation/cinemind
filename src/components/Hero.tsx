'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star } from 'lucide-react';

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

  const releaseYear = useCallback((date: string) => {
    return date ? new Date(date).getFullYear() : '';
  }, []);

  /* ── Stagger helpers ── */
  const stagger = (i: number) => ({
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay: 0.3 + i * 0.15, ease: smoothEasing },
  });

  return (
    <section className="relative h-screen min-h-[800px] w-full overflow-hidden bg-background">
      {/* ═══════════════ Background Carousel ═══════════════ */}
      <AnimatePresence mode="wait">
        {currentMovie?.backdrop_path && (
          <motion.div
            key={currentMovie.id}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: smoothEasing }}
          >
            <img
              src={`${TMDB_IMAGE_BASE}${currentMovie.backdrop_path}`}
              alt={currentMovie.title}
              className="h-full w-full object-cover"
              draggable={false}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══════════════ Gradient Overlays ═══════════════ */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#050505] via-[#050505]/80 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent" />
      {/* Noise texture */}
      <div className="noise absolute inset-0 pointer-events-none" />

      {/* ═══════════════ Left Content ═══════════════ */}
      <div className="absolute inset-0 z-10 flex items-center">
        <div className="px-8 lg:px-16 max-w-2xl">
          {/* Red label */}
          <motion.div
            {...stagger(0)}
            className="flex items-center gap-4"
          >
            <div className="line-accent" />
            <span className="uppercase tracking-[0.3em] text-crimson font-sans text-xs font-medium">
              A Content-Based Recommender
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            {...stagger(1)}
            className="mt-6 text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.1] text-soft-white"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            Find the next film
            <br />
            that <span className="italic text-crimson">moves</span> you.
          </motion.h1>

          {/* Description */}
          <motion.p
            {...stagger(2)}
            className="mt-6 text-muted-light text-base md:text-lg leading-relaxed max-w-lg font-light"
          >
            We analyze thousands of films — their cast, genres, keywords, and
            story DNA — to discover movies that resonate with your taste.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div {...stagger(3)} className="mt-10 flex flex-wrap gap-4">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={onExploreClick}
              className="btn-sweep px-8 py-4 bg-crimson hover:bg-crimson-dark hover:shadow-[0_0_30px_rgba(217,4,41,0.3)] text-white rounded-none font-medium text-sm tracking-wider uppercase transition-all duration-300 cursor-pointer"
            >
              Explore Movies
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={onTrendingClick}
              className="btn-sweep px-8 py-4 border border-white/20 hover:border-white/40 hover:bg-white/5 text-soft-white rounded-none font-medium text-sm tracking-wider uppercase transition-all duration-300 cursor-pointer"
            >
              Browse Trending
            </motion.button>
          </motion.div>
        </div>
      </div>

      {/* ═══════════════ Right Side — Current Movie Info ═══════════════ */}
      <div className="absolute right-0 bottom-32 z-10 hidden lg:block px-16 text-right">
        <AnimatePresence mode="wait">
          {currentMovie && (
            <motion.div
              key={currentMovie.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.6, ease: smoothEasing }}
            >
              <span className="text-muted uppercase tracking-[0.2em] text-xs font-sans">
                Now Featuring
              </span>

              <h3
                className="mt-2 text-2xl text-soft-white"
                style={{ fontFamily: 'var(--font-serif)' }}
              >
                {currentMovie.title}
              </h3>

              <div className="mt-2 flex items-center justify-end gap-3 text-sm text-muted-light">
                <span className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {currentMovie.vote_average.toFixed(1)}
                </span>
                <span className="text-muted/50">•</span>
                <span>{releaseYear(currentMovie.release_date)}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Scroll Down Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 cursor-pointer"
        onClick={onTrendingClick}
      >
        <span className="text-[10px] uppercase tracking-[0.3em] text-muted font-medium">Scroll</span>
        <div className="scroll-indicator w-5 h-8 rounded-full border border-white/20 flex items-start justify-center p-1.5">
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            className="w-1 h-1 rounded-full bg-crimson"
          />
        </div>
      </motion.div>
    </section>
  );
}
