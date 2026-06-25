'use client';

import { Star, Sparkles } from 'lucide-react';
import { getPosterUrl, getYear } from '@/lib/tmdb';

export function highlightMatch(title: string, query: string) {
  if (!query.trim()) return title;

  const lowerTitle = title.toLowerCase();
  const lowerQuery = query.toLowerCase();
  const index = lowerTitle.indexOf(lowerQuery);

  if (index === -1) return title;

  return (
    <>
      {title.slice(0, index)}
      <span className="text-crimson font-semibold">
        {title.slice(index, index + query.length)}
      </span>
      {title.slice(index + query.length)}
    </>
  );
}

interface MovieSuggestionRowProps {
  id: number;
  title: string;
  posterPath?: string | null;
  posterUrl?: string | null;
  releaseDate?: string;
  rating?: number;
  overview?: string;
  query?: string;
  isSelected?: boolean;
  showMlBadge?: boolean;
  showSimilarAction?: boolean;
  onSelect: () => void;
  onGetSimilar?: () => void;
}

export default function MovieSuggestionRow({
  title,
  posterPath,
  posterUrl,
  releaseDate,
  rating,
  overview,
  query = '',
  isSelected = false,
  showMlBadge = false,
  showSimilarAction = false,
  onSelect,
  onGetSimilar,
}: MovieSuggestionRowProps) {
  const imgSrc =
    posterUrl ?? (posterPath ? getPosterUrl(posterPath, 'sm') : null);
  const year = releaseDate ? getYear(releaseDate) : '';

  return (
    <div
      role="option"
      aria-selected={isSelected}
      onClick={onSelect}
      className={`group flex items-start gap-4 p-4 cursor-pointer transition-all duration-200 border-l-2 ${
        isSelected
          ? 'bg-white/8 border-crimson'
          : 'border-transparent hover:bg-white/5 hover:border-crimson/50'
      }`}
    >
      <div className="w-12 h-[72px] flex-shrink-0 rounded-lg overflow-hidden bg-charcoal border border-white/5">
        {imgSrc ? (
          <img src={imgSrc} alt={title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full shimmer" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-soft-white font-medium leading-snug line-clamp-1 group-hover:text-crimson transition-colors">
              {highlightMatch(title, query)}
            </p>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              {year && <span className="text-xs text-muted">{year}</span>}
              {rating !== undefined && rating > 0 && (
                <span className="flex items-center gap-1 text-xs text-muted">
                  <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                  {rating.toFixed(1)}
                </span>
              )}
              {showMlBadge && (
                <span className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-crimson/80 border border-crimson/20 rounded-full px-2 py-0.5">
                  <Sparkles className="w-2.5 h-2.5" />
                  ML
                </span>
              )}
            </div>
          </div>
        </div>
        {overview && (
          <p className="text-xs text-muted mt-2 line-clamp-2 leading-relaxed">
            {overview}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
          className="text-[10px] uppercase tracking-wider px-3 py-1 rounded-full border border-white/10 text-muted hover:text-soft-white hover:border-white/20 transition-colors"
        >
          Details
        </button>
        {showSimilarAction && onGetSimilar && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onGetSimilar();
            }}
            className="text-[10px] uppercase tracking-wider px-3 py-1 rounded-full border border-crimson/30 text-crimson hover:bg-crimson/10 transition-colors flex items-center gap-1"
          >
            <Sparkles className="w-2.5 h-2.5" />
            Similar
          </button>
        )}
      </div>
    </div>
  );
}
