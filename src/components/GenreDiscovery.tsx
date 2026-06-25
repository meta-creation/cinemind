'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { ArrowRight } from 'lucide-react';

const TMDB_API_KEY = '42f4d33dd58b047c9892bb97e9ca2253';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/';

interface Genre {
  id: number;
  name: string;
  gradient: string;
}

const genres: Genre[] = [
  { id: 28, name: 'Action', gradient: 'from-red-900/80 to-red-950/90' },
  { id: 18, name: 'Drama', gradient: 'from-amber-900/80 to-amber-950/90' },
  { id: 878, name: 'Sci-Fi', gradient: 'from-blue-900/80 to-blue-950/90' },
  { id: 27, name: 'Horror', gradient: 'from-purple-900/80 to-purple-950/90' },
  { id: 10749, name: 'Romance', gradient: 'from-pink-900/80 to-pink-950/90' },
  { id: 53, name: 'Thriller', gradient: 'from-emerald-900/80 to-emerald-950/90' },
  { id: 35, name: 'Comedy', gradient: 'from-orange-900/80 to-orange-950/90' },
  { id: 16, name: 'Animation', gradient: 'from-cyan-900/80 to-cyan-950/90' },
];

interface GenreDiscoveryProps {
  onGenreClick?: (genreId: number, genreName: string) => void;
}

export default function GenreDiscovery({ onGenreClick }: GenreDiscoveryProps) {
  const [backdropMap, setBackdropMap] = useState<Record<number, string>>({});
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

  useEffect(() => {
    async function fetchBackdrops() {
      const entries = await Promise.all(
        genres.map(async (genre) => {
          try {
            const res = await fetch(
              `https://api.themoviedb.org/3/discover/movie?api_key=${TMDB_API_KEY}&with_genres=${genre.id}&sort_by=popularity.desc&page=1`
            );
            const data = await res.json();
            const movie = data.results?.[0];
            if (movie?.backdrop_path) {
              return [genre.id, movie.backdrop_path] as [number, string];
            }
          } catch {
            // Silently fail for individual genres
          }
          return null;
        })
      );

      const map: Record<number, string> = {};
      for (const entry of entries) {
        if (entry) {
          map[entry[0]] = entry[1];
        }
      }
      setBackdropMap(map);
    }

    fetchBackdrops();
  }, []);

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: [0.25, 0.1, 0.25, 1] as const,
      },
    },
  };

  return (
    <section
      ref={sectionRef}
      className="py-24 lg:py-32 px-8 lg:px-16 max-w-[1400px] mx-auto"
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.7, ease: [0.25, 0.1, 0.25, 1] }}
      >
        <span className="text-crimson text-sm font-medium tracking-[0.2em] uppercase">
          Explore by Mood
        </span>
        <h2 className="font-serif text-4xl md:text-5xl font-bold text-soft-white mt-3">
          Discover Your Genre
        </h2>
        <p className="text-muted mt-3 text-lg max-w-xl">
          Find your next obsession by mood and genre.
        </p>
      </motion.div>

      {/* Genre Grid */}
      <motion.div
        className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4"
        variants={containerVariants}
        initial="hidden"
        animate={isInView ? 'visible' : 'hidden'}
      >
        {genres.map((genre) => (
          <motion.button
            type="button"
            key={genre.id}
            variants={itemVariants}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
            onClick={() => onGenreClick?.(genre.id, genre.name)}
            className="relative overflow-hidden rounded-xl aspect-[16/10] cursor-pointer group border border-white/5 hover:border-white/10 transition-colors duration-300 text-left w-full"
          >
            {/* Background Image */}
            {backdropMap[genre.id] ? (
              <Image
                src={`${TMDB_IMAGE_BASE}w780${backdropMap[genre.id]}`}
                alt={genre.name}
                fill
                sizes="(max-width: 768px) 50vw, 25vw"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
              />
            ) : (
              <div className="w-full h-full bg-charcoal shimmer" />
            )}

            {/* Gradient Overlay */}
            <div
              className={`absolute inset-0 bg-gradient-to-t ${genre.gradient}`}
            />

            {/* Content */}
            <div className="absolute bottom-0 left-0 p-5 z-10">
              <h3 className="font-serif text-xl md:text-2xl font-bold text-white">
                {genre.name}
              </h3>
              <div className="mt-1 flex items-center gap-1 text-white/70">
                <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1.5 transition-transform duration-300" />
              </div>
            </div>
          </motion.button>
        ))}
      </motion.div>
    </section>
  );
}
