"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Search, Clock, Heart } from "lucide-react";
import MovieSuggestionRow from "@/components/MovieSuggestionRow";
import {
  useMovieSearch,
  loadRecentSearches,
  saveRecentSearch,
} from "@/hooks/useMovieSearch";
import { useWatchlist } from "@/hooks/useWatchlist";
import { isInMlCatalog } from "@/hooks/useLocalMovieSearch";
import { getBackdropUrl, getPosterUrl, getYear, type TMDBMovie } from "@/lib/tmdb";

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onMovieSelect: (movieId: number) => void;
  onGetSimilar: (movieId: number, title: string) => void;
}

const TRENDING_SEARCHES = [
  "Inception",
  "Interstellar",
  "The Batman",
  "Oppenheimer",
  "Dune",
  "Blade Runner 2049",
  "Parasite",
  "The Godfather",
];

export default function SearchOverlay({
  isOpen,
  onClose,
  onMovieSelect,
  onGetSimilar,
}: SearchOverlayProps) {
  const {
    query,
    results,
    isLoading,
    handleQueryChange,
    searchImmediate,
    reset,
  } = useMovieSearch(350);

  const { items: watchlistItems } = useWatchlist();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const selectedMovie: TMDBMovie | null =
    results.length > 0 ? results[selectedIndex] ?? results[0] : null;

  useEffect(() => {
    if (isOpen) {
      setRecentSearches(loadRecentSearches());
      const timer = setTimeout(() => inputRef.current?.focus(), 100);
      return () => clearTimeout(timer);
    }
    reset();
    setSelectedIndex(0);
  }, [isOpen, reset]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [results]);

  const handleSelectMovie = useCallback(
    (movie: TMDBMovie) => {
      if (query.trim()) {
        saveRecentSearch(query);
        setRecentSearches(loadRecentSearches());
      }
      onClose();
      onMovieSelect(movie.id);
    },
    [query, onClose, onMovieSelect]
  );

  const handleGetSimilar = useCallback(
    (movie: TMDBMovie) => {
      if (query.trim()) {
        saveRecentSearch(query);
        setRecentSearches(loadRecentSearches());
      }
      onClose();
      onGetSimilar(movie.id, movie.title);
    },
    [query, onClose, onGetSimilar]
  );

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }

      if (results.length === 0) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((i) => Math.min(i + 1, results.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === "Enter" && selectedMovie) {
        e.preventDefault();
        handleSelectMovie(selectedMovie);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, results, selectedMovie, handleSelectMovie]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    const el = listRef.current?.children[selectedIndex] as HTMLElement | undefined;
    el?.scrollIntoView({ block: "nearest" });
  }, [selectedIndex]);

  const handleTrendingClick = (term: string) => {
    searchImmediate(term);
    inputRef.current?.focus();
  };

  const handleClear = () => {
    reset();
    inputRef.current?.focus();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="search-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
          className="fixed inset-0 z-[100] bg-background/95 backdrop-blur-xl overflow-y-auto"
        >
          <button
            onClick={onClose}
            className="absolute top-6 right-8 lg:right-16 p-2 text-muted hover:text-soft-white transition-colors duration-300 cursor-pointer z-10"
            aria-label="Close search"
          >
            <X size={28} strokeWidth={1.5} />
          </button>

          <div className="max-w-6xl mx-auto px-8 pt-20 pb-16">
            {/* Search input */}
            <div className="relative glass rounded-full border border-white/10 focus-within:border-crimson/30 focus-within:shadow-[0_0_30px_rgba(229,9,20,0.15)] transition-all duration-300 group">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-muted group-focus-within:text-crimson transition-colors duration-300 pointer-events-none" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => handleQueryChange(e.target.value)}
                placeholder="Search films..."
                className="w-full bg-transparent py-4 text-xl md:text-2xl outline-none text-soft-white placeholder:text-muted/40 caret-crimson"
                style={{ fontFamily: "var(--font-serif)", paddingLeft: '4rem', paddingRight: '3.5rem' }}
                autoComplete="off"
                spellCheck={false}
                role="combobox"
                aria-expanded={results.length > 0}
                aria-controls="search-results-list"
              />
              {query && (
                <button
                  onClick={handleClear}
                  className="absolute right-6 top-1/2 -translate-y-1/2 text-muted hover:text-soft-white transition-colors cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Loading */}
            {isLoading && (
              <div className="flex items-center gap-3 mt-8">
                <div className="w-4 h-4 rounded-full border-2 border-crimson border-t-transparent animate-spin" />
                <span className="text-muted text-sm">Searching...</span>
              </div>
            )}

            {/* Empty state */}
            {!query.trim() && !results.length && !isLoading && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 }}
                className="mt-10 space-y-10"
              >
                {/* Watchlist */}
                {watchlistItems.length > 0 && (
                  <div>
                    <h3 className="text-muted text-xs uppercase tracking-[0.2em] font-medium mb-4 flex items-center gap-2">
                      <Heart className="w-3.5 h-3.5 text-crimson" />
                      Your List
                    </h3>
                    <div className="flex gap-3 overflow-x-auto pb-2">
                      {watchlistItems.slice(0, 8).map((item) => (
                        <button
                          key={item.id}
                          onClick={() => {
                            onClose();
                            onMovieSelect(item.id);
                          }}
                          className="flex-shrink-0 group cursor-pointer"
                        >
                          <div className="w-16 h-24 rounded-lg overflow-hidden border border-white/5 group-hover:border-crimson/30 transition-colors">
                            {item.posterPath ? (
                              <img
                                src={getPosterUrl(item.posterPath, "sm")}
                                alt={item.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                            ) : (
                              <div className="w-full h-full bg-charcoal shimmer" />
                            )}
                          </div>
                          <p className="text-[10px] text-muted mt-1 w-16 truncate group-hover:text-crimson transition-colors">
                            {item.title}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Recent searches */}
                {recentSearches.length > 0 && (
                  <div>
                    <h3 className="text-muted text-xs uppercase tracking-[0.2em] font-medium mb-4 flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5" />
                      Recent Searches
                    </h3>
                    <div className="flex flex-wrap gap-3">
                      {recentSearches.map((term) => (
                        <button
                          key={term}
                          onClick={() => handleTrendingClick(term)}
                          className="border border-[var(--color-border)] rounded-full px-4 py-2 text-sm text-muted hover:text-soft-white hover:border-[var(--color-border-hover)] transition-all duration-300 cursor-pointer"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Trending */}
                <div>
                  <h3 className="text-muted text-xs uppercase tracking-[0.2em] font-medium mb-6">
                    Trending Searches
                  </h3>
                  <div className="flex flex-wrap gap-3">
                    {TRENDING_SEARCHES.map((term) => (
                      <button
                        key={term}
                        onClick={() => handleTrendingClick(term)}
                        className="border border-[var(--color-border)] rounded-full px-4 py-2 text-sm text-muted hover:text-soft-white hover:border-[var(--color-border-hover)] transition-all duration-300 cursor-pointer"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Results */}
            {results.length > 0 && !isLoading && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8"
              >
                <p className="text-muted text-xs uppercase tracking-[0.2em] mb-4">
                  {results.length} film{results.length !== 1 ? "s" : ""} found
                </p>

                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                  {/* Suggestion list */}
                  <div
                    id="search-results-list"
                    ref={listRef}
                    role="listbox"
                    className="lg:col-span-2 glass rounded-xl border border-white/10 max-h-[60vh] overflow-y-auto divide-y divide-white/5 overflow-hidden shadow-[0_15px_30px_rgba(0,0,0,0.5)]"
                  >
                    {results.map((movie, index) => (
                      <MovieSuggestionRow
                        key={movie.id}
                        id={movie.id}
                        title={movie.title}
                        posterPath={movie.poster_path}
                        releaseDate={movie.release_date}
                        rating={movie.vote_average}
                        overview={movie.overview}
                        query={query}
                        isSelected={index === selectedIndex}
                        showMlBadge={isInMlCatalog(movie.id)}
                        showSimilarAction={isInMlCatalog(movie.id)}
                        onSelect={() => handleSelectMovie(movie)}
                        onGetSimilar={() => handleGetSimilar(movie)}
                      />
                    ))}
                  </div>

                  {/* Preview panel — desktop only */}
                  {selectedMovie && (
                    <div className="hidden lg:block lg:col-span-3">
                      <div className="glass rounded-xl border border-white/10 overflow-hidden sticky top-24 shadow-[0_20px_40px_rgba(0,0,0,0.6)]">
                        {selectedMovie.backdrop_path && (
                          <div className="relative h-48 overflow-hidden">
                            <img
                              src={getBackdropUrl(selectedMovie.backdrop_path, "md")}
                              alt=""
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/40 to-transparent" />
                          </div>
                        )}
                        <div className="p-6 flex gap-5">
                          <div className="w-24 flex-shrink-0 rounded-xl overflow-hidden border border-white/10">
                            {selectedMovie.poster_path ? (
                              <img
                                src={getPosterUrl(selectedMovie.poster_path, "md")}
                                alt={selectedMovie.title}
                                className="w-full aspect-[2/3] object-cover"
                              />
                            ) : (
                              <div className="w-full aspect-[2/3] bg-charcoal shimmer" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3
                              className="font-serif text-2xl font-bold text-soft-white"
                              style={{ fontFamily: "var(--font-serif)" }}
                            >
                              {selectedMovie.title}
                            </h3>
                            <p className="text-muted text-sm mt-1">
                              {getYear(selectedMovie.release_date)}
                              {selectedMovie.vote_average > 0 &&
                                ` · ★ ${selectedMovie.vote_average.toFixed(1)}`}
                            </p>
                            <p className="text-muted-light text-sm mt-4 line-clamp-4 leading-relaxed">
                              {selectedMovie.overview || "No overview available."}
                            </p>
                            <div className="flex gap-3 mt-6">
                              <button
                                onClick={() => handleSelectMovie(selectedMovie)}
                                className="btn-sweep px-5 py-2.5 bg-crimson hover:bg-crimson-dark text-white text-xs font-medium tracking-wider uppercase cursor-pointer transition-colors"
                              >
                                View Details
                              </button>
                              {isInMlCatalog(selectedMovie.id) && (
                                <button
                                  onClick={() => handleGetSimilar(selectedMovie)}
                                  className="px-5 py-2.5 border border-crimson/30 text-crimson text-xs font-medium tracking-wider uppercase cursor-pointer hover:bg-crimson/10 transition-colors"
                                >
                                  Similar Films
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* No results */}
            {query.trim() && !isLoading && results.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-16"
              >
                <p className="text-muted text-lg">
                  No films found for &ldquo;
                  <span className="text-soft-white">{query}</span>&rdquo;
                </p>
                <p className="text-muted/60 text-sm mt-2">
                  Try adjusting your search terms
                </p>
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
