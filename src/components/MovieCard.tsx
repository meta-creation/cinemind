'use client';

import { motion } from 'framer-motion';
import { Star, Film, Heart } from 'lucide-react';
import { useWatchlist } from '@/hooks/useWatchlist';

interface MovieCardProps {
  id: number;
  title: string;
  posterPath: string | null;
  releaseDate: string;
  rating: number;
  index?: number;
  onMovieClick?: (movieId: number) => void;
}

export default function MovieCard({
  id,
  title,
  posterPath,
  releaseDate,
  rating,
  index = 0,
  onMovieClick,
}: MovieCardProps) {
  const { isSaved, toggle } = useWatchlist();
  const year = releaseDate ? releaseDate.split('-')[0] : '';
  const saved = isSaved(id);
  const formattedRating = rating.toFixed(1);
  const posterSrc = posterPath
    ? `https://image.tmdb.org/t/p/w500${posterPath}`
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{
        delay: index * 0.05,
        duration: 0.5,
        ease: [0.25, 0.1, 0.25, 1],
      }}
    >
      <motion.div
        className="group cursor-pointer"
        whileHover={{ y: -8 }}
        whileTap={{ scale: 0.97 }}
        transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
        onClick={() => onMovieClick?.(id)}
      >
        {/* Poster */}
        <div className="relative aspect-[2/3] rounded-sm overflow-hidden bg-charcoal poster-shine">
          {posterSrc ? (
            <img
              src={posterSrc}
              alt={title}
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-charcoal">
              <Film className="w-10 h-10 text-muted" strokeWidth={1} />
            </div>
          )}

          {/* Watchlist heart */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggle({ id, title, posterPath, releaseDate });
            }}
            className={`absolute top-2 left-2 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer ${
              saved
                ? 'bg-crimson/90 opacity-100'
                : 'bg-black/50 opacity-0 group-hover:opacity-100 hover:bg-crimson/80'
            }`}
            aria-label={saved ? 'Remove from watchlist' : 'Add to watchlist'}
          >
            <Heart
              className={`w-4 h-4 ${saved ? 'fill-white text-white' : 'text-white'}`}
            />
          </button>

          {/* Rating badge on hover */}
          <div className="absolute top-2 right-2 rating-badge px-2 py-1 rounded-full flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-300">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            <span className="text-[11px] font-semibold text-soft-white">{formattedRating}</span>
          </div>

          {/* Hover Overlay with gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

          {/* Bottom info on hover */}
          <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-400">
            <p className="text-xs text-soft-white/80 font-medium">Click for details</p>
          </div>

          {/* Crimson border glow on hover */}
          <div className="absolute inset-0 rounded-sm border border-transparent group-hover:border-crimson/20 transition-colors duration-500 pointer-events-none" />
        </div>

        {/* Info */}
        <h3 className="mt-3 text-sm font-medium text-soft-white line-clamp-1 group-hover:text-crimson transition-colors duration-300">
          {title}
        </h3>
        <div className="flex items-center gap-2 mt-1">
          {year && <p className="text-xs text-muted">{year}</p>}
          <span className="text-muted/30 text-xs">•</span>
          <div className="flex items-center gap-1">
            <Star className="w-2.5 h-2.5 fill-amber-400/60 text-amber-400/60" />
            <span className="text-xs text-muted">{formattedRating}</span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
