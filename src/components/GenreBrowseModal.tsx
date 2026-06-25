'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles } from 'lucide-react';
import MovieCard from '@/components/MovieCard';
import { discoverByGenreClient, type TMDBMovie } from '@/lib/tmdb';

interface GenreBrowseModalProps {
  genreId: number | null;
  genreName: string;
  onClose: () => void;
  onMovieClick: (movieId: number) => void;
}

export default function GenreBrowseModal({
  genreId,
  genreName,
  onClose,
  onMovieClick,
}: GenreBrowseModalProps) {
  const [movies, setMovies] = useState<TMDBMovie[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!genreId) {
      setMovies([]);
      return;
    }

    const controller = new AbortController();

    async function fetchMovies() {
      setIsLoading(true);
      try {
        const results = await discoverByGenreClient(genreId!, 1, controller.signal);
        if (!controller.signal.aborted) {
          setMovies(results.slice(0, 12));
        }
      } catch {
        if (!controller.signal.aborted) setMovies([]);
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    fetchMovies();
    document.body.style.overflow = 'hidden';

    return () => {
      controller.abort();
      document.body.style.overflow = '';
    };
  }, [genreId]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const handleMovieSelect = (movieId: number) => {
    onClose();
    onMovieClick(movieId);
  };

  return (
    <AnimatePresence>
      {genreId && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[85] flex items-center justify-center p-4"
          onClick={onClose}
        >
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
            className="relative z-10 w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-2xl bg-charcoal border border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-5 border-b border-white/5 bg-charcoal/95 backdrop-blur-sm">
              <div>
                <span className="text-crimson text-xs uppercase tracking-[0.2em] font-medium">
                  Browse Genre
                </span>
                <h2
                  className="font-serif text-2xl font-bold text-soft-white mt-1"
                  style={{ fontFamily: 'var(--font-serif)' }}
                >
                  {genreName}
                </h2>
              </div>
              <motion.button
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="w-10 h-10 rounded-full glass flex items-center justify-center cursor-pointer hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5 text-soft-white" />
              </motion.button>
            </div>

            <div className="p-6">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                  >
                    <Sparkles className="w-8 h-8 text-crimson" />
                  </motion.div>
                  <p className="mt-4 text-muted text-sm">Loading {genreName} films...</p>
                </div>
              ) : movies.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
                  {movies.map((movie, index) => (
                    <MovieCard
                      key={movie.id}
                      id={movie.id}
                      title={movie.title}
                      posterPath={movie.poster_path}
                      releaseDate={movie.release_date}
                      rating={movie.vote_average}
                      index={index}
                      onMovieClick={handleMovieSelect}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted py-16">
                  No films found for this genre.
                </p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
