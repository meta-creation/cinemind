'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { Sparkles, Search, Star, X, ChevronLeft, ChevronRight } from 'lucide-react';
import MovieSuggestionRow from '@/components/MovieSuggestionRow';
import MovieCard from '@/components/MovieCard';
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

const smoothEasing = [0.25, 0.1, 0.25, 1] as const;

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
  const [loaderProgress, setLoaderProgress] = useState(0);
  const [fetchCompleted, setFetchCompleted] = useState(false);
  const [dropdownIndex, setDropdownIndex] = useState(0);
  const [posterUrls, setPosterUrls] = useState<Record<number, string | null>>({});

  const fetchResultsRef = useRef<{
    selectedDetail: MovieDetail | null;
    recommendations: MovieDetail[];
    isDone: boolean;
  }>({ selectedDetail: null, recommendations: [], isDone: false });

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

  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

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
  }, [recommendations]);

  const scroll = (direction: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;
    const offset = direction === 'left' ? -500 : 500;
    el.scrollBy({ left: offset, behavior: 'smooth' });
  };

  const loadRecommendations = useCallback(async (movie: LocalMovie) => {
    setSelectedMovie(movie);
    setSearchQuery(movie.title);
    setShowDropdown(false);
    setIsLoading(true);
    setLoaderProgress(0);
    setFetchCompleted(false);
    setRecommendations([]);
    setSelectedDetail(null);
    fetchResultsRef.current = { selectedDetail: null, recommendations: [], isDone: false };

    // Start progress animation
    const intervalTime = 65; 
    const interval = setInterval(() => {
      setLoaderProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        // Increment progress by small random steps
        const next = prev + Math.floor(Math.random() * 4) + 2;
        return next > 100 ? 100 : next;
      });
    }, intervalTime);

    try {
      const selRes = await fetch(
        `https://api.themoviedb.org/3/movie/${movie.id}?api_key=${TMDB_API_KEY}`
      );
      const selData = (await selRes.json()) as MovieDetail;

      const recIds = getRecommendationIds(movie.id);
      let recMovies: MovieDetail[] = [];
      if (recIds && recIds.length > 0) {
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
        recMovies = fetched.filter((m): m is MovieDetail => m !== null);
      }

      fetchResultsRef.current = {
        selectedDetail: selData,
        recommendations: recMovies,
        isDone: true,
      };
      setFetchCompleted(true);
    } catch {
      fetchResultsRef.current = {
        selectedDetail: null,
        recommendations: [],
        isDone: true,
      };
      setFetchCompleted(true);
    }
  }, [getRecommendationIds, setShowDropdown]);

  // Synchronize loading completeness
  useEffect(() => {
    if (isLoading && loaderProgress === 100 && fetchCompleted) {
      setSelectedDetail(fetchResultsRef.current.selectedDetail);
      setRecommendations(fetchResultsRef.current.recommendations);
      setIsLoading(false);
    }
  }, [isLoading, loaderProgress, fetchCompleted]);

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

        {/* Search / Active Filter */}
        <motion.div
          className="mt-12 max-w-xl mx-auto relative"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.15, ease: [0.25, 0.1, 0.25, 1] }}
        >
          {selectedMovie ? (
            /* Active capsule tag showing what movie is selected */
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex items-center justify-between bg-crimson/5 border border-crimson/25 rounded-full px-6 py-3.5 text-soft-white shadow-[0_0_20px_rgba(229,9,20,0.05)]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Sparkles className="w-4 h-4 text-crimson animate-pulse shrink-0" />
                <span className="text-xs text-muted-light tracking-wider uppercase shrink-0 font-medium font-sans">Matching taste for:</span>
                <span className="font-serif italic text-sm text-crimson font-bold truncate">{selectedMovie.title}</span>
              </div>
              <button
                onClick={handleClear}
                className="text-muted hover:text-crimson hover:scale-110 transition-all duration-300 cursor-pointer p-1 shrink-0 ml-2"
                aria-label="Clear selection"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          ) : (
            <div className="relative glass rounded-full border border-white/10 focus-within:border-crimson/30 focus-within:shadow-[0_0_30px_rgba(229,9,20,0.15)] transition-all duration-300 group">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted group-focus-within:text-crimson transition-colors duration-300 pointer-events-none" />
              <input
                ref={inputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                onFocus={() => {
                  if (searchResults.length > 0) setShowDropdown(true);
                }}
                placeholder="Search for a movie you love..."
                className="w-full bg-transparent py-3.5 text-base outline-none text-soft-white placeholder:text-muted/40 caret-crimson transition-all duration-300"
                style={{ paddingLeft: '3.5rem', paddingRight: '3rem' }}
              />
              {searchQuery && (
                <button
                  onClick={handleClear}
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-muted hover:text-soft-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          )}

          {/* Popular picks */}
          {!searchQuery && !selectedMovie && (
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {POPULAR_PICKS.map((pick) => (
                <button
                  key={pick.id}
                  onClick={() => handleSelectMovie(pick)}
                  className="text-xs border border-white/10 rounded-full px-3 py-1.5 text-muted hover:text-soft-white hover:border-crimson/30 transition-all cursor-pointer font-sans"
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
                className="absolute w-full glass rounded-xl mt-2 max-h-[360px] overflow-y-auto overflow-hidden border border-white/10 z-50 divide-y divide-white/5 shadow-[0_15px_30px_rgba(0,0,0,0.5)]"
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

        {/* Selected movie details compact tag */}
        <AnimatePresence mode="wait">
          {selectedMovie && selectedDetail && !isLoading && recommendations.length > 0 && (
            <motion.div
              key="source-hero"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-10 max-w-2xl mx-auto flex items-center gap-4 glass rounded-xl p-4 text-left shadow-lg border border-white/10"
            >
              {selectedDetail.poster_path && (
                <img
                  src={getPosterUrl(selectedDetail.poster_path, 'sm')}
                  alt={selectedDetail.title}
                  className="w-12 h-18 rounded-lg object-cover shadow-lg border border-white/5 shrink-0"
                  draggable={false}
                />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-[9px] text-crimson font-bold tracking-wider uppercase font-sans">Source Influence</p>
                <h3 className="font-serif text-base font-bold text-soft-white mt-1 truncate">
                  {selectedDetail.title}
                </h3>
                <p className="text-muted text-xs line-clamp-1 mt-1 font-light font-sans">
                  {selectedDetail.overview}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Cinematic Loading Sequence */}
        <AnimatePresence>
          {selectedMovie && isLoading && (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.5, ease: smoothEasing }}
              className="mt-16 max-w-2xl mx-auto glass rounded-2xl p-8 border border-crimson/20 shadow-[0_25px_60px_rgba(0,0,0,0.8),_0_0_30px_rgba(229,9,20,0.08)] overflow-hidden relative"
            >
              {/* Volumetric Red Spotlight Light Beam background */}
              <div 
                className="absolute -left-20 -bottom-20 w-80 h-80 pointer-events-none opacity-40"
                style={{
                  background: 'radial-gradient(circle, rgba(229,9,20,0.2) 0%, rgba(229,9,20,0.03) 50%, transparent 70%)',
                }}
              />
              
              <div className="relative z-10 flex flex-col items-center text-center">
                {/* Projector lens silhouette with animated light beam */}
                <div className="w-20 h-20 bg-charcoal rounded-full border border-white/10 flex items-center justify-center relative shadow-[0_0_30px_rgba(255,255,255,0.05)]">
                  {/* Glowing lens core */}
                  <motion.div
                    animate={{
                      scale: [0.9, 1.15, 0.95, 1.1, 0.9],
                      opacity: [0.7, 1, 0.8, 1, 0.7],
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="w-8 h-8 rounded-full bg-crimson shadow-[0_0_20px_#E50914] flex items-center justify-center"
                  >
                    <Sparkles className="w-4 h-4 text-white" />
                  </motion.div>
                  {/* Outward light beam effect */}
                  <div className="absolute inset-0 rounded-full border border-crimson/30 animate-ping opacity-25" />
                </div>
 
                {/* Animated status texts */}
                <h3 className="font-serif text-2xl font-bold text-soft-white mt-6">
                  {loaderProgress < 40 
                    ? 'Powering on projector...' 
                    : loaderProgress < 75 
                    ? 'AI decoding film DNA...' 
                    : 'Surfacing matching recommendations...'}
                </h3>
                <p className="text-muted text-xs tracking-wider uppercase mt-2">
                  Finding perfect movies for you
                </p>
 
                {/* Movie subtitle details */}
                <div className="mt-4 px-4 py-2 border border-white/5 bg-black/40 rounded-full inline-flex items-center gap-2">
                  <span className="text-xs text-muted-light font-light">Target taste:</span>
                  <span className="text-xs text-crimson font-medium font-serif italic">{selectedMovie.title}</span>
                </div>
 
                {/* Progress Bar Container */}
                <div className="w-full max-w-md bg-black/60 border border-white/5 rounded-full h-2.5 mt-8 overflow-hidden relative">
                  {/* Glowing progress filling */}
                  <motion.div
                    className="h-full bg-crimson rounded-full shadow-[0_0_15px_#E50914]"
                    style={{ width: `${loaderProgress}%` }}
                    transition={{ ease: 'easeOut' }}
                  />
                </div>
                
                {/* Progress Percentage */}
                <span className="text-xs font-mono text-muted-light mt-3">
                  {loaderProgress}%
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Recommendations carousel */}
        <AnimatePresence mode="wait">
          {!isLoading && recommendations.length > 0 && (
            <motion.div
              key="recommendations"
              className="mt-12 relative group/recommendations"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: smoothEasing }}
            >
              {/* Left Fade Mask */}
              <div className="absolute left-0 top-0 bottom-0 w-16 z-10 bg-gradient-to-r from-background to-transparent pointer-events-none" />

              {/* Right Fade Mask */}
              <div className="absolute right-0 top-0 bottom-0 w-16 z-10 bg-gradient-to-l from-background to-transparent pointer-events-none" />

              {/* Scroll Controls */}
              {canScrollLeft && (
                <button
                  onClick={() => scroll('left')}
                  className="absolute left-4 top-1/2 -translate-y-1/2 z-20 flex items-center justify-center w-10 h-10 rounded-full glass hover:border-border-hover transition-all duration-300 text-soft-white hover:text-crimson cursor-pointer shadow-lg"
                  aria-label="Scroll left"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}
              {canScrollRight && (
                <button
                  onClick={() => scroll('right')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 z-20 flex items-center justify-center w-10 h-10 rounded-full glass hover:border-border-hover transition-all duration-300 text-soft-white hover:text-crimson cursor-pointer shadow-lg"
                  aria-label="Scroll right"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}

              {/* Carousel container */}
              <div
                ref={scrollRef}
                className="flex gap-5 overflow-x-auto scrollbar-hide px-8 lg:px-16 snap-x snap-mandatory py-4"
              >
                {recommendations.map((movie, i) => (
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
