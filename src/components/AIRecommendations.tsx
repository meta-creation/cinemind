'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { Sparkles, Search, Star, X } from 'lucide-react';
import MovieSuggestionRow from '@/components/MovieSuggestionRow';
import {
  useLocalMovieSearch,
  getLocalMovieById,
  type LocalMovie,
} from '@/hooks/useLocalMovieSearch';
import { TMDB_API_KEY, getPosterUrl, getYear } from '@/lib/tmdb';

interface MovieDetail {
  id: number;
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  overview: string;
}

interface AIRecommendationsProps {
  onMovieClick?: (movieId: number) => void;
  onFindSimilar?: (movieId: number, title: string) => void;
  searchInputRef?: React.RefObject<HTMLInputElement | null>;
}

const POPULAR_PICKS = [
  { id: 19995, title: 'Avatar' },
  { id: 27205, title: 'Inception' },
  { id: 155, title: 'The Dark Knight' },
  { id: 157336, title: 'Interstellar' },
  { id: 278, title: 'The Shawshank Redemption' },
  { id: 680, title: 'Pulp Fiction' },
];

export default function AIRecommendations({
  onMovieClick,
  onFindSimilar,
  searchInputRef,
}: AIRecommendationsProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMovie, setSelectedMovie] = useState<LocalMovie | null>(null);
  const [selectedDetail, setSelectedDetail] = useState<MovieDetail | null>(null);
  const [recommendations, setRecommendations] = useState<MovieDetail[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [dropdownIndex, setDropdownIndex] = useState(0);
  const [posterUrls, setPosterUrls] = useState<Record<number, string | null>>({});

  const {
    searchResults,
    showDropdown,
    setShowDropdown,
    filterMovies,
    prefetchPosters,
    getCachedPosterUrl,
    getRecommendationIds,
  } = useLocalMovieSearch(8);

  const sectionRef = useRef<HTMLDivElement>(null);
  const internalInputRef = useRef<HTMLInputElement>(null);
  const inputRef = searchInputRef ?? internalInputRef;
  const dropdownRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

  const loadRecommendations = useCallback(async (movie: LocalMovie) => {
    setSelectedMovie(movie);
    setSearchQuery(movie.title);
    setShowDropdown(false);
    setIsLoading(true);
    setRecommendations([]);
    setSelectedDetail(null);

    try {
      const selRes = await fetch(
        `https://api.themoviedb.org/3/movie/${movie.id}?api_key=${TMDB_API_KEY}`
      );
      const selData = (await selRes.json()) as MovieDetail;
      setSelectedDetail(selData);
    } catch {
      setSelectedDetail(null);
    }

    const recIds = getRecommendationIds(movie.id);
    if (!recIds || recIds.length === 0) {
      setIsLoading(false);
      return;
    }

    try {
      const fetched = await Promise.all(
        recIds.slice(0, 10).map(async (id) => {
          try {
            const res = await fetch(
              `https://api.themoviedb.org/3/movie/${id}?api_key=${TMDB_API_KEY}`
            );
            if (!res.ok) return null;
            return (await res.json()) as MovieDetail;
          } catch {
            return null;
          }
        })
      );
      setRecommendations(fetched.filter((m): m is MovieDetail => m !== null));
    } catch {
      setRecommendations([]);
    } finally {
      setIsLoading(false);
    }
  }, [getRecommendationIds, setShowDropdown]);

  const handleSearch = useCallback(
    (query: string) => {
      setSearchQuery(query);
      const matches = filterMovies(query);
      setDropdownIndex(0);
      if (matches.length > 0) {
        prefetchPosters(matches).then(() => {
          const urls: Record<number, string | null> = {};
          matches.forEach((m) => {
            urls[m.id] = getCachedPosterUrl(m.id);
          });
          setPosterUrls((prev) => ({ ...prev, ...urls }));
        });
      }
    },
    [filterMovies, prefetchPosters, getCachedPosterUrl]
  );

  const handleSelectMovie = useCallback(
    (movie: LocalMovie) => {
      loadRecommendations(movie);
    },
    [loadRecommendations]
  );

  // Listen for find-similar event from modal
  useEffect(() => {
    const handler = (e: Event) => {
      const { movieId } = (e as CustomEvent<{ movieId: number; title: string }>).detail;
      const movie = getLocalMovieById(movieId);
      if (movie) {
        loadRecommendations(movie);
      }
    };
    window.addEventListener('cinemind:find-similar', handler);
    return () => window.removeEventListener('cinemind:find-similar', handler);
  }, [loadRecommendations]);

  // Click outside dropdown
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [inputRef, setShowDropdown]);

  // Keyboard nav in dropdown
  useEffect(() => {
    if (!showDropdown || searchResults.length === 0) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement !== inputRef.current) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setDropdownIndex((i) => Math.min(i + 1, searchResults.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setDropdownIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const movie = searchResults[dropdownIndex];
        if (movie) handleSelectMovie(movie);
      } else if (e.key === 'Escape') {
        setShowDropdown(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showDropdown, searchResults, dropdownIndex, handleSelectMovie, inputRef]);

  const handleClear = () => {
    setSelectedMovie(null);
    setSelectedDetail(null);
    setRecommendations([]);
    setSearchQuery('');
    filterMovies('');
  };

  const gridVariants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.07 } },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 30, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] as const },
    },
  };

  return (
    <section ref={sectionRef} className="py-24 lg:py-32 relative">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-crimson/5 rounded-full blur-[150px] pointer-events-none" />

      <div className="px-8 lg:px-16 max-w-[1400px] mx-auto relative z-10">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: [0.25, 0.1, 0.25, 1] }}
        >
          <span className="text-crimson text-sm font-medium tracking-[0.2em] uppercase">
            Powered by Machine Learning
          </span>
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-soft-white mt-3">
            Intelligent
            <br />
            <span className="italic text-crimson">Recommendations</span>
          </h2>
          <p className="max-w-2xl mx-auto mt-4 text-muted text-lg">
            Select a movie you love and our ML engine will find films with
            similar DNA — story, style, and spirit.
          </p>
        </motion.div>

        {/* Search */}
        <motion.div
          className="mt-12 max-w-xl mx-auto relative"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.15, ease: [0.25, 0.1, 0.25, 1] }}
        >
          <div className="relative">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              onFocus={() => {
                if (searchResults.length > 0) setShowDropdown(true);
              }}
              placeholder="Search for a movie..."
              className="w-full glass rounded-sm pl-14 pr-12 py-4 text-lg bg-charcoal/50 border border-white/10 focus:border-crimson/50 outline-none text-soft-white placeholder:text-muted transition-all duration-300"
            />
            {searchQuery && (
              <button
                onClick={handleClear}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-soft-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Popular picks */}
          {!searchQuery && !selectedMovie && (
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {POPULAR_PICKS.map((pick) => (
                <button
                  key={pick.id}
                  onClick={() => handleSelectMovie(pick)}
                  className="text-xs border border-white/10 rounded-full px-3 py-1.5 text-muted hover:text-soft-white hover:border-crimson/30 transition-all cursor-pointer"
                >
                  {pick.title}
                </button>
              ))}
            </div>
          )}

          {/* Dropdown */}
          <AnimatePresence>
            {showDropdown && searchResults.length > 0 && (
              <motion.div
                ref={dropdownRef}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="absolute w-full glass rounded-sm mt-2 max-h-[360px] overflow-y-auto border border-white/10 z-50 divide-y divide-white/5"
                role="listbox"
              >
                {searchResults.map((movie, index) => (
                  <MovieSuggestionRow
                    key={movie.id}
                    id={movie.id}
                    title={movie.title}
                    posterUrl={posterUrls[movie.id]}
                    query={searchQuery}
                    isSelected={index === dropdownIndex}
                    showMlBadge
                    onSelect={() => handleSelectMovie(movie)}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Selected movie hero card */}
        <AnimatePresence mode="wait">
          {selectedMovie && selectedDetail && !isLoading && recommendations.length > 0 && (
            <motion.div
              key="source-hero"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-10 max-w-3xl mx-auto"
            >
              <p className="text-center text-muted text-sm mb-4">
                Because you liked{' '}
                <span className="text-soft-white font-serif italic">
                  {selectedMovie.title}
                </span>
              </p>
              <div className="glass rounded-sm border border-white/10 p-5 flex gap-5">
                {selectedDetail.poster_path && (
                  <Image
                    src={getPosterUrl(selectedDetail.poster_path, 'md')}
                    alt={selectedDetail.title}
                    width={80}
                    height={120}
                    className="rounded-sm flex-shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <h3 className="font-serif text-xl font-bold text-soft-white">
                    {selectedDetail.title}
                  </h3>
                  <div className="flex items-center gap-3 mt-1 text-sm text-muted">
                    <span>{getYear(selectedDetail.release_date)}</span>
                    {selectedDetail.vote_average > 0 && (
                      <span className="flex items-center gap-1">
                        <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                        {selectedDetail.vote_average.toFixed(1)}
                      </span>
                    )}
                  </div>
                  <p className="text-muted text-sm mt-2 line-clamp-2">
                    {selectedDetail.overview}
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading selected */}
        <AnimatePresence mode="wait">
          {selectedMovie && isLoading && (
            <motion.div
              key="loading-selected"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-8 flex flex-col items-center"
            >
              <div className="flex items-center gap-5">
                {selectedDetail?.poster_path ? (
                  <Image
                    src={getPosterUrl(selectedDetail.poster_path, 'sm')}
                    alt={selectedMovie.title}
                    width={60}
                    height={90}
                    className="rounded-sm shadow-lg"
                  />
                ) : (
                  <div className="w-[60px] h-[90px] bg-charcoal rounded-sm shimmer" />
                )}
                <div>
                  <p className="font-serif text-xl font-semibold text-soft-white">
                    {selectedMovie.title}
                  </p>
                  <div className="flex items-center gap-2 mt-1 text-crimson">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                    >
                      <Sparkles className="w-4 h-4" />
                    </motion.div>
                    <span className="text-sm font-medium">Finding similar films...</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Shimmer grid */}
        <AnimatePresence>
          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mt-12 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6"
            >
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <div className="aspect-[2/3] rounded-sm shimmer" />
                  <div className="h-4 w-3/4 rounded shimmer" />
                  <div className="h-3 w-1/2 rounded shimmer" />
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Recommendations grid */}
        <AnimatePresence mode="wait">
          {!isLoading && recommendations.length > 0 && (
            <motion.div
              key="recommendations"
              className="mt-12 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6"
              variants={gridVariants}
              initial="hidden"
              animate="visible"
              exit={{ opacity: 0 }}
            >
              {recommendations.map((movie) => (
                <motion.div
                  key={movie.id}
                  variants={cardVariants}
                  whileHover={{ scale: 1.03, y: -5 }}
                  transition={{ duration: 0.3 }}
                  className="group cursor-pointer"
                  onClick={() => onMovieClick?.(movie.id)}
                >
                  <div className="relative aspect-[2/3] rounded-sm overflow-hidden border border-white/5 group-hover:border-white/10 transition-colors duration-300">
                    {movie.poster_path ? (
                      <Image
                        src={getPosterUrl(movie.poster_path, 'lg')}
                        alt={movie.title}
                        fill
                        sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 20vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    ) : (
                      <div className="w-full h-full bg-charcoal flex items-center justify-center">
                        <Sparkles className="w-8 h-8 text-muted" />
                      </div>
                    )}

                    <div className="absolute top-2 right-2 flex items-center gap-1 bg-black/70 backdrop-blur-sm px-2 py-1 rounded-sm text-xs">
                      <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                      <span className="text-soft-white font-medium">
                        {movie.vote_average?.toFixed(1)}
                      </span>
                    </div>

                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3">
                      <p className="text-xs text-soft-white/90">View details</p>
                    </div>

                    {onFindSimilar && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onFindSimilar(movie.id, movie.title);
                        }}
                        className="absolute top-2 left-2 w-8 h-8 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer hover:bg-crimson/80"
                        aria-label="Find similar to this film"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-crimson group-hover:text-white" />
                      </button>
                    )}
                  </div>

                  <div className="mt-3">
                    <h4 className="text-soft-white font-medium text-sm truncate group-hover:text-crimson transition-colors duration-300">
                      {movie.title}
                    </h4>
                    <p className="text-muted text-xs mt-1">
                      {getYear(movie.release_date)}
                    </p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Empty state */}
        <AnimatePresence>
          {!isLoading && !selectedMovie && recommendations.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="mt-16 flex flex-col items-center text-center"
            >
              <div className="w-20 h-20 rounded-full border border-white/10 flex items-center justify-center mb-5">
                <Sparkles className="w-8 h-8 text-crimson/60" />
              </div>
              <p className="text-muted text-lg max-w-sm">
                Select a movie above to discover similar films curated by our
                recommendation engine.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* No results */}
        <AnimatePresence>
          {!isLoading && selectedMovie && recommendations.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mt-16 flex flex-col items-center text-center"
            >
              <p className="text-muted text-lg">
                No recommendations found for{' '}
                <span className="text-soft-white font-serif italic">
                  {selectedMovie.title}
                </span>
                . Try another movie.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
