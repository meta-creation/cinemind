'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, Clock, Calendar, Play, Sparkles, Heart, Film } from 'lucide-react';
import { useWatchlist } from '@/hooks/useWatchlist';
import { TMDB_API_KEY } from '@/lib/tmdb';
import { isInMlCatalog } from '@/hooks/useLocalMovieSearch';

const smoothEasing = [0.25, 0.1, 0.25, 1] as const;

interface MovieDetail {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  runtime: number;
  tagline: string;
  genres: { id: number; name: string }[];
  production_companies: { id: number; name: string }[];
}

interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

interface MovieDetailModalProps {
  movieId: number | null;
  onClose: () => void;
  onFindSimilar?: (movieId: number, title: string) => void;
}

export default function MovieDetailModal({ movieId, onClose, onFindSimilar }: MovieDetailModalProps) {
  const [movie, setMovie] = useState<MovieDetail | null>(null);
  const [cast, setCast] = useState<CastMember[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [trailerKey, setTrailerKey] = useState<string | null>(null);
  const [isPlayingTrailer, setIsPlayingTrailer] = useState(false);
  const { isSaved, toggle } = useWatchlist();

  useEffect(() => {
    if (!movieId) {
      setMovie(null);
      setCast([]);
      setTrailerKey(null);
      setIsPlayingTrailer(false);
      return;
    }

    async function fetchDetails() {
      setIsLoading(true);
      try {
        const [movieRes, creditsRes, videosRes] = await Promise.all([
          fetch(`https://api.themoviedb.org/3/movie/${movieId}?api_key=${TMDB_API_KEY}`).catch(() => null),
          fetch(`https://api.themoviedb.org/3/movie/${movieId}/credits?api_key=${TMDB_API_KEY}`).catch(() => null),
          fetch(`https://api.themoviedb.org/3/movie/${movieId}/videos?api_key=${TMDB_API_KEY}`).catch(() => null),
        ]);

        let movieData = null;
        if (movieRes && movieRes.ok) {
          movieData = await movieRes.json().catch(() => null);
        }

        let creditsData = null;
        if (creditsRes && creditsRes.ok) {
          creditsData = await creditsRes.json().catch(() => null);
        }

        let videosData = null;
        if (videosRes && videosRes.ok) {
          videosData = await videosRes.json().catch(() => null);
        }

        if (movieData) {
          setMovie(movieData);
        }

        if (creditsData && creditsData.cast) {
          setCast(creditsData.cast.slice(0, 6));
        } else {
          setCast([]);
        }

        if (videosData && videosData.results) {
          const results = videosData.results;
          const trailer =
            results.find((vid: any) => vid.site === 'YouTube' && vid.type === 'Trailer' && vid.official === true) ||
            results.find((vid: any) => vid.site === 'YouTube' && vid.type === 'Trailer') ||
            results.find((vid: any) => vid.site === 'YouTube' && vid.official === true) ||
            results.find((vid: any) => vid.site === 'YouTube');
          setTrailerKey(trailer ? trailer.key : null);
        } else {
          setTrailerKey(null);
        }
      } catch (error) {
        console.error('Failed to fetch details:', error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchDetails();
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
      setTrailerKey(null);
      setIsPlayingTrailer(false);
    };
  }, [movieId]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const year = movie?.release_date?.split('-')[0] || '';
  const hours = movie?.runtime ? Math.floor(movie.runtime / 60) : 0;
  const mins = movie?.runtime ? movie.runtime % 60 : 0;

  return (
    <AnimatePresence>
      {movieId && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[90] flex items-center justify-center"
          onClick={onClose}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
            className="relative z-10 w-[95vw] max-w-[900px] max-h-[90vh] overflow-y-auto rounded-2xl bg-charcoal border border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            {isLoading || !movie ? (
              /* Loading State */
              <div className="p-12 flex flex-col items-center justify-center min-h-[400px]">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                >
                  <Sparkles className="w-8 h-8 text-crimson" />
                </motion.div>
                <p className="mt-4 text-muted text-sm">Loading movie details...</p>
              </div>
            ) : (
              <>
                {/* Backdrop / Trailer Player */}
                <div className="relative h-[300px] md:h-[360px] overflow-hidden bg-black">
                  {isPlayingTrailer && trailerKey ? (
                    <div className="absolute inset-0 h-full w-full bg-black z-30">
                      <iframe
                        src={`https://www.youtube-nocookie.com/embed/${trailerKey}?autoplay=1&modestbranding=1&rel=0`}
                        title={`${movie.title} Trailer`}
                        className="w-full h-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        referrerPolicy="strict-origin-when-cross-origin"
                      />
                      {/* Close player button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsPlayingTrailer(false);
                        }}
                        className="absolute top-4 left-4 z-40 px-3.5 py-2 rounded-full bg-black/80 hover:bg-crimson border border-white/10 text-[10px] font-bold uppercase tracking-wider text-white transition-colors cursor-pointer"
                      >
                        Close Trailer
                      </button>
                    </div>
                  ) : (
                    <>
                      {movie.backdrop_path ? (
                        <img
                          src={`https://image.tmdb.org/t/p/w1280${movie.backdrop_path}`}
                          alt={movie.title}
                          className="w-full h-full object-cover"
                          draggable={false}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-charcoal-light">
                          <Film className="w-12 h-12 text-muted" strokeWidth={1} />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/50 to-transparent" />
                      <div className="absolute inset-0 bg-gradient-to-r from-charcoal/80 via-transparent to-transparent" />

                      {/* Play Button */}
                      {trailerKey && (
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setIsPlayingTrailer(true)}
                          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-crimson/90 flex items-center justify-center cursor-pointer hover:bg-crimson transition-colors z-20 shadow-[0_0_30px_rgba(229,9,20,0.5)]"
                        >
                          <Play className="w-7 h-7 text-white ml-1" fill="white" />
                        </motion.button>
                      )}
                    </>
                  )}
                </div>

                {/* Close Button */}
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={onClose}
                  className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full glass flex items-center justify-center cursor-pointer hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5 text-soft-white" />
                </motion.button>

                {/* Content */}
                <div className="px-8 md:px-12 pb-10 -mt-20 relative z-10">
                  <div className="flex flex-col md:flex-row gap-8 items-start">
                    {/* Floating 3D Poster */}
                    {movie.poster_path && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 30, rotateY: -15, rotateX: 10 }}
                        animate={{ 
                          opacity: 1, 
                          scale: 1, 
                          y: [-6, 6, -6], 
                          rotateY: -10, 
                          rotateX: 8 
                        }}
                        transition={{
                          opacity: { duration: 0.6 },
                          scale: { duration: 0.6 },
                          y: { duration: 6, repeat: Infinity, ease: 'easeInOut' },
                          rotateY: { duration: 0.6 },
                          rotateX: { duration: 0.6 }
                        }}
                        style={{ transformStyle: 'preserve-3d', perspective: 1000 }}
                        className="flex-shrink-0 hidden md:block w-[200px] rounded-xl overflow-hidden shadow-[0_30px_60px_rgba(0,0,0,0.8),_0_0_40px_rgba(229,9,20,0.2)] border border-white/10"
                      >
                        <img
                          src={`https://image.tmdb.org/t/p/w342${movie.poster_path}`}
                          alt={movie.title}
                          className="w-full h-auto object-cover"
                          draggable={false}
                        />
                      </motion.div>
                    )}
 
                    {/* Info Column */}
                    <div className="flex-1 min-w-0">
                      {/* Tagline */}
                      {movie.tagline && (
                        <motion.p
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.1, duration: 0.5, ease: smoothEasing }}
                          className="text-crimson text-xs uppercase tracking-[0.25em] font-semibold"
                        >
                          {movie.tagline}
                        </motion.p>
                      )}
 
                      {/* Title */}
                      <motion.h2
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.18, duration: 0.6, ease: smoothEasing }}
                        className="font-serif text-3xl md:text-5xl font-bold text-soft-white mt-2.5 leading-tight tracking-tight"
                      >
                        {movie.title}
                      </motion.h2>
 
                      {/* Meta Row */}
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.25, duration: 0.5, ease: smoothEasing }}
                        className="mt-4 flex flex-wrap items-center gap-4 text-xs font-medium"
                      >
                        <span className="flex items-center gap-1.5 rating-badge px-3 py-1.5 rounded-full border border-amber-400/20 bg-black/60 backdrop-blur-md">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span className="text-soft-white font-bold">{movie.vote_average.toFixed(1)}</span>
                          <span className="text-muted text-[10px]">/ 10</span>
                        </span>
                        {year && (
                          <span className="flex items-center gap-1.5 text-muted-light">
                            <Calendar className="w-3.5 h-3.5 text-crimson/80" />
                            {year}
                          </span>
                        )}
                        {movie.runtime > 0 && (
                          <span className="flex items-center gap-1.5 text-muted-light">
                            <Clock className="w-3.5 h-3.5 text-crimson/80" />
                            {hours}h {mins}m
                          </span>
                        )}
                      </motion.div>
 
                      {/* Genres */}
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.32, duration: 0.5 }}
                        className="mt-4 flex flex-wrap gap-2"
                      >
                        {movie.genres.map((genre) => (
                          <span
                            key={genre.id}
                            className="px-3 py-1.5 text-xs rounded-full border border-white/5 bg-charcoal-light/30 text-muted-light hover:border-crimson/40 hover:text-crimson transition-all duration-300 cursor-pointer"
                          >
                            {genre.name}
                          </span>
                        ))}
                      </motion.div>
 
                      {/* Overview */}
                      <motion.p
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.38, duration: 0.6, ease: smoothEasing }}
                        className="mt-6 text-muted-light text-sm md:text-base leading-relaxed font-light"
                      >
                        {movie.overview}
                      </motion.p>
 
                      {/* CTA Buttons */}
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.45, duration: 0.6, ease: smoothEasing }}
                        className="mt-8 flex flex-wrap gap-4"
                      >
                        {onFindSimilar && isInMlCatalog(movie.id) && (
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => {
                              onClose();
                              onFindSimilar(movie.id, movie.title);
                            }}
                            className="btn-sweep px-7 py-3.5 bg-crimson hover:bg-crimson-dark text-white text-xs font-semibold tracking-wider uppercase cursor-pointer transition-colors duration-300 flex items-center gap-2.5 shadow-[0_0_25px_rgba(229,9,20,0.25)]"
                          >
                            <Sparkles className="w-4 h-4" />
                            Find Similar Films
                          </motion.button>
                        )}
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() =>
                            toggle({
                              id: movie.id,
                              title: movie.title,
                              posterPath: movie.poster_path,
                              releaseDate: movie.release_date,
                            })
                          }
                          className={`px-7 py-3.5 border text-xs font-semibold tracking-wider uppercase cursor-pointer transition-all duration-300 flex items-center gap-2.5 ${
                            isSaved(movie.id)
                              ? 'border-crimson/50 text-crimson bg-crimson/5 hover:bg-crimson/10 shadow-[0_0_20px_rgba(229,9,20,0.1)]'
                              : 'border-white/10 hover:border-white/20 text-soft-white hover:bg-white/5'
                          }`}
                        >
                          <Heart
                            className={`w-4 h-4 ${isSaved(movie.id) ? 'fill-crimson text-crimson' : ''}`}
                          />
                          {isSaved(movie.id) ? 'Saved' : 'Add to Watchlist'}
                        </motion.button>
                        {trailerKey && (
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setIsPlayingTrailer(true)}
                            className="px-7 py-3.5 border border-white/10 hover:border-white/20 hover:bg-white/5 text-soft-white text-xs font-semibold tracking-wider uppercase cursor-pointer transition-all duration-300 flex items-center gap-2.5"
                          >
                            <Play className="w-3.5 h-3.5" fill="white" />
                            Watch Trailer
                          </motion.button>
                        )}
                      </motion.div>
                    </div>
                  </div>

                  {/* Cast Section */}
                  {cast.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.45 }}
                      className="mt-10 pt-8 border-t border-white/5"
                    >
                      <h3 className="text-xs uppercase tracking-[0.2em] text-muted font-medium mb-5">Top Cast</h3>
                      <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
                        {cast.map((member) => (
                          <motion.div
                            key={member.id}
                            whileHover={{ y: -4 }}
                            className="text-center cursor-pointer group"
                          >
                            <div className="w-16 h-16 mx-auto rounded-full overflow-hidden bg-charcoal-lighter border-2 border-transparent group-hover:border-crimson/40 transition-colors duration-300">
                              {member.profile_path ? (
                                <img
                                  src={`https://image.tmdb.org/t/p/w185${member.profile_path}`}
                                  alt={member.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-muted text-lg font-serif">
                                  {member.name.charAt(0)}
                                </div>
                              )}
                            </div>
                            <p className="mt-2 text-xs text-soft-white font-medium truncate group-hover:text-crimson transition-colors">
                              {member.name}
                            </p>
                            <p className="text-[10px] text-muted truncate">{member.character}</p>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
