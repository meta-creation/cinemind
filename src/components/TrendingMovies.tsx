'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import MovieCard from '@/components/MovieCard';

interface TrendingMovie {
  id: number;
  title: string;
  poster_path: string | null;
  release_date: string;
  vote_average: number;
}

interface TrendingMoviesProps {
  onMovieClick?: (movieId: number) => void;
}

export default function TrendingMovies({ onMovieClick }: TrendingMoviesProps) {
  const [movies, setMovies] = useState<TrendingMovie[]>([]);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function fetchTrending() {
      try {
        const res = await fetch(
          'https://api.themoviedb.org/3/trending/movie/week?api_key=42f4d33dd58b047c9892bb97e9ca2253'
        );
        const data = await res.json();
        setMovies(data.results ?? []);
      } catch (error) {
        console.error('Failed to fetch trending movies:', error);
      }
    }
    fetchTrending();
  }, []);

  const updateScrollButtons = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 0);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 1);
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener('scroll', updateScrollButtons, { passive: true });
    updateScrollButtons();
    return () => el.removeEventListener('scroll', updateScrollButtons);
  }, [movies]);

  const scroll = (direction: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;
    const offset = direction === 'left' ? -600 : 600;
    el.scrollBy({ left: offset, behavior: 'smooth' });
  };

  if (movies.length === 0) return null;

  return (
    <motion.section
      className="py-24 lg:py-32 relative"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
    >
      {/* Section Header */}
      <div className="px-8 lg:px-16 max-w-[1400px] mx-auto mb-12">
        <div className="uppercase text-crimson text-xs tracking-[0.3em] font-medium flex items-center gap-3">
          <span className="w-8 h-[1px] bg-crimson inline-block" />
          <span>CURATED FOR YOU</span>
        </div>
        <h2 className="mt-4 font-serif text-3xl md:text-4xl font-bold text-soft-white">
          Trending This Week
        </h2>
        <p className="mt-3 text-muted text-base max-w-lg">
          The most talked-about films right now.
        </p>
      </div>

      {/* Scroll Container Wrapper */}
      <div className="relative group/section">
        {/* Left Fade Mask */}
        <div className="absolute left-0 top-0 bottom-0 w-16 z-10 bg-gradient-to-r from-background to-transparent pointer-events-none" />

        {/* Right Fade Mask */}
        <div className="absolute right-0 top-0 bottom-0 w-16 z-10 bg-gradient-to-l from-background to-transparent pointer-events-none" />

        {/* Scroll Buttons */}
        {canScrollLeft && (
          <button
            onClick={() => scroll('left')}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 hidden md:flex items-center justify-center w-11 h-11 rounded-full glass hover:border-border-hover transition-all duration-300 text-soft-white hover:text-crimson"
            aria-label="Scroll left"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}
        {canScrollRight && (
          <button
            onClick={() => scroll('right')}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 hidden md:flex items-center justify-center w-11 h-11 rounded-full glass hover:border-border-hover transition-all duration-300 text-soft-white hover:text-crimson"
            aria-label="Scroll right"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}

        {/* Movie Cards Scroll */}
        <div
          ref={scrollRef}
          className="mt-8 flex gap-5 overflow-x-auto scrollbar-hide px-8 lg:px-16 snap-x snap-mandatory"
        >
          {movies.map((movie, i) => (
            <div
              key={movie.id}
              className="flex-shrink-0 w-[180px] md:w-[200px] snap-start"
            >
              <MovieCard
                id={movie.id}
                title={movie.title}
                posterPath={movie.poster_path}
                releaseDate={movie.release_date}
                rating={movie.vote_average}
                index={i}
                onMovieClick={onMovieClick}
              />
            </div>
          ))}
        </div>
      </div>
    </motion.section>
  );
}
