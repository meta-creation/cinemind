'use client';

import { useState } from 'react';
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
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const year = releaseDate ? releaseDate.split('-')[0] : '';
  const saved = isSaved(id);
  const formattedRating = rating.toFixed(1);
  const posterSrc = posterPath
    ? `https://image.tmdb.org/t/p/w500${posterPath}`
    : null;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    const box = card.getBoundingClientRect();
    const x = e.clientX - box.left - box.width / 2;
    const y = e.clientY - box.top - box.height / 2;
    // Map coordinate to rotation (max 10 degrees)
    const rX = -(y / (box.height / 2)) * 10;
    const rY = (x / (box.width / 2)) * 10;
    setRotateX(rX);
    setRotateY(rY);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotateX(0);
    setRotateY(0);
  };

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
      style={{ perspective: 1000 }}
    >
      <motion.div
        className="group cursor-pointer"
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
        animate={{
          rotateX: rotateX,
          rotateY: rotateY,
          scale: isHovered ? 1.03 : 1,
        }}
        transition={{ type: 'spring', stiffness: 220, damping: 18 }}
        style={{ transformStyle: 'preserve-3d' }}
        onClick={() => onMovieClick?.(id)}
      >
        {/* Poster Wrapper */}
        <div 
          className="relative aspect-[2/3] rounded-xl overflow-hidden bg-charcoal border border-white/5 transition-all duration-400 group-hover:border-crimson/30 group-hover:shadow-[0_15px_30px_rgba(0,0,0,0.8),_0_0_20px_rgba(229,9,20,0.08)]"
          style={{ transform: 'translateZ(20px)' }}
        >
          {posterSrc ? (
            <img
              src={posterSrc}
              alt={title}
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              loading="lazy"
              draggable={false}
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
            className={`absolute top-2 left-2 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer z-25 ${
              saved
                ? 'bg-crimson text-white opacity-100'
                : 'bg-black/50 opacity-0 group-hover:opacity-100 hover:bg-crimson/95 text-white'
            }`}
            aria-label={saved ? 'Remove from watchlist' : 'Add to watchlist'}
            style={{ transform: 'translateZ(30px)' }}
          >
            <Heart
              className={`w-4 h-4 ${saved ? 'fill-white text-white' : 'text-white'}`}
            />
          </button>

          {/* Rating badge */}
          <div 
            className="absolute top-2 right-2 rating-badge px-2.5 py-1 rounded-full flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-300 z-25"
            style={{ transform: 'translateZ(30px)' }}
          >
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            <span className="text-[10px] font-bold text-soft-white">{formattedRating}</span>
          </div>

          {/* Reflection Shine Overlay */}
          <div
            className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10"
            style={{
              background: 'linear-gradient(135deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.06) 50%, rgba(255,255,255,0) 100%)',
              transform: 'translateZ(5px)',
            }}
          />

          {/* Bottom hover card banner */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end p-4 z-20">
            <p className="text-[10px] text-crimson font-semibold tracking-wider uppercase">Click for details</p>
          </div>
        </div>

        {/* Info */}
        <div style={{ transform: 'translateZ(10px)' }}>
          <h3 className="mt-3 text-sm font-semibold text-soft-white line-clamp-1 group-hover:text-crimson transition-colors duration-300">
            {title}
          </h3>
          <div className="flex items-center gap-2 mt-1">
            {year && <p className="text-xs text-muted">{year}</p>}
            <span className="text-muted/30 text-xs">•</span>
            <div className="flex items-center gap-1">
              <Star className="w-2.5 h-2.5 fill-amber-400/80 text-amber-400/80" />
              <span className="text-xs text-muted-light">{formattedRating}</span>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
