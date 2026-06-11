'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { getPosterUrl, getYear, type TMDBMovie } from '@/lib/tmdb';

const TMDB_API_KEY = '42f4d33dd58b047c9892bb97e9ca2253';
const TMDB_BASE = 'https://api.themoviedb.org/3';

interface Collection {
  name: string;
  description: string;
  endpoint: string;
}

const collections: Collection[] = [
  {
    name: 'Mind-Bending Films',
    description: 'Films that challenge perception',
    endpoint: `/discover/movie?api_key=${TMDB_API_KEY}&with_genres=878,53&sort_by=vote_average.desc&vote_count.gte=500`,
  },
  {
    name: 'Feel-Good Cinema',
    description: 'Stories that warm your heart',
    endpoint: `/discover/movie?api_key=${TMDB_API_KEY}&with_genres=35,10751&sort_by=popularity.desc`,
  },
  {
    name: 'Award Winners',
    description: 'Academy recognized masterpieces',
    endpoint: `/movie/top_rated?api_key=${TMDB_API_KEY}`,
  },
  {
    name: 'Hidden Gems',
    description: 'Undiscovered brilliance',
    endpoint: `/discover/movie?api_key=${TMDB_API_KEY}&vote_average.gte=7&vote_count.lte=1000&sort_by=vote_average.desc`,
  },
  {
    name: 'Cult Classics',
    description: 'Iconic films with devoted followings',
    endpoint: `/discover/movie?api_key=${TMDB_API_KEY}&with_genres=27,878&vote_average.gte=7&sort_by=vote_count.desc`,
  },
];

const smoothEase = [0.25, 0.1, 0.25, 1] as const;

function CollectionRow({
  collection,
  movies,
  index,
  onMovieClick,
}: {
  collection: Collection;
  movies: TMDBMovie[];
  index: number;
  onMovieClick?: (movieId: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
      transition={{ duration: 0.7, ease: smoothEase, delay: index * 0.08 }}
    >
      {/* Collection Header */}
      <div className="flex justify-between items-end mb-6">
        <div>
          <h3 className="font-serif text-xl font-semibold text-soft-white">
            {collection.name}
          </h3>
          <p className="text-muted text-sm mt-1">{collection.description}</p>
        </div>
        <button className="text-crimson text-sm hover:underline flex items-center gap-1 shrink-0 cursor-pointer transition-colors duration-300">
          View All
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Movie Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {movies.map((movie, movieIdx) => (
            <CollectionMovieCard
              key={movie.id}
              movie={movie}
              delay={movieIdx * 0.07}
              isInView={isInView}
              onMovieClick={onMovieClick}
            />
          ))}
      </div>

      {/* Divider */}
      {index < collections.length - 1 && (
        <div className="h-[1px] bg-border mt-16" />
      )}
    </motion.div>
  );
}

function CollectionMovieCard({
  movie,
  delay,
  isInView,
  onMovieClick,
}: {
  movie: TMDBMovie;
  delay: number;
  isInView: boolean;
  onMovieClick?: (movieId: number) => void;
}) {
  const posterUrl = getPosterUrl(movie.poster_path, 'md');
  const year = getYear(movie.release_date);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
      transition={{ duration: 0.6, ease: smoothEase, delay }}
      whileHover={{ y: -6 }}
      whileTap={{ scale: 0.97 }}
      onClick={() => onMovieClick?.(movie.id)}
      className="group cursor-pointer"
    >
      {/* Poster */}
      <div className="aspect-[2/3] rounded-sm overflow-hidden relative bg-charcoal">
        <Image
          src={posterUrl}
          alt={movie.title}
          fill
          sizes="(max-width: 768px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 ease-[var(--ease-smooth)] group-hover:scale-105"
        />
        {/* Hover overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        {/* Crimson border on hover */}
        <div className="absolute inset-0 rounded-sm border border-transparent group-hover:border-crimson/20 transition-colors duration-500 pointer-events-none" />
      </div>

      {/* Info */}
      <div className="mt-3">
        <h4 className="text-soft-white text-sm font-medium leading-snug line-clamp-1 group-hover:text-crimson transition-colors duration-300">
          {movie.title}
        </h4>
        <p className="text-muted text-xs mt-0.5">{year}</p>
      </div>
    </motion.div>
  );
}

function ShimmerCard() {
  return (
    <div>
      <div className="aspect-[2/3] rounded-sm shimmer" />
      <div className="mt-3 space-y-1.5">
        <div className="h-3.5 w-3/4 rounded shimmer" />
        <div className="h-3 w-1/3 rounded shimmer" />
      </div>
    </div>
  );
}

interface FeaturedCollectionsProps {
  onMovieClick?: (movieId: number) => void;
}

export default function FeaturedCollections({ onMovieClick }: FeaturedCollectionsProps) {
  const [collectionMovies, setCollectionMovies] = useState<
    Record<number, TMDBMovie[]>
  >({});
  const [isLoading, setIsLoading] = useState(true);

  const sectionRef = useRef<HTMLElement>(null);
  const headerInView = useInView(sectionRef, { once: true, margin: '-60px' });

  useEffect(() => {
    async function fetchCollections() {
      try {
        const results = await Promise.all(
          collections.map(async (col) => {
            const res = await fetch(`${TMDB_BASE}${col.endpoint}`);
            const data = await res.json();
            return (data.results as TMDBMovie[])
              .filter((m) => m.poster_path)
              .slice(0, 4);
          })
        );

        const movieMap: Record<number, TMDBMovie[]> = {};
        results.forEach((movies, idx) => {
          movieMap[idx] = movies;
        });

        setCollectionMovies(movieMap);
      } catch (error) {
        console.error('Failed to fetch collections:', error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchCollections();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="py-24 lg:py-32 px-8 lg:px-16 max-w-[1400px] mx-auto"
    >
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={headerInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
        transition={{ duration: 0.7, ease: smoothEase }}
      >
        <span className="text-crimson text-xs font-medium tracking-[0.2em] uppercase">
          Handpicked
        </span>
        <h2 className="font-serif text-3xl md:text-4xl text-soft-white mt-3">
          Featured Collections
        </h2>
        <p className="text-muted mt-3 max-w-lg text-base">
          Carefully curated selections to match every mood and taste.
        </p>
      </motion.div>

      {/* Collections */}
      <div className="mt-12 space-y-16">
        {collections.map((collection, index) => (
          <div key={collection.name}>
            {isLoading ? (
              <div>
                <div className="mb-6">
                  <div className="h-5 w-48 rounded shimmer" />
                  <div className="h-3.5 w-64 rounded shimmer mt-2" />
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <ShimmerCard key={i} />
                  ))}
                </div>
                {index < collections.length - 1 && (
                  <div className="h-[1px] bg-border mt-16" />
                )}
              </div>
            ) : (
              <CollectionRow
                collection={collection}
                movies={collectionMovies[index] || []}
                index={index}
                onMovieClick={onMovieClick}
              />
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
