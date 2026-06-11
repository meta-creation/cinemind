'use client';

import { useCallback, useRef, useState } from 'react';
import recommendationData from '@/data/recommendations.json';
import { TMDB_API_KEY, getPosterUrl } from '@/lib/tmdb';

export interface LocalMovie {
  id: number;
  title: string;
}

interface RecommendationDataShape {
  recommendations: Record<string, number[]>;
  movies: LocalMovie[];
}

const data = recommendationData as RecommendationDataShape;

export const ML_MOVIE_IDS = new Set(data.movies.map((m) => m.id));

export function isInMlCatalog(movieId: number): boolean {
  return ML_MOVIE_IDS.has(movieId) && Boolean(data.recommendations[String(movieId)]);
}

export function getLocalMovieById(id: number): LocalMovie | undefined {
  return data.movies.find((m) => m.id === id);
}

export function useLocalMovieSearch(maxResults = 8) {
  const [searchResults, setSearchResults] = useState<LocalMovie[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const posterCache = useRef<Map<number, string | null>>(new Map());

  const filterMovies = useCallback(
    (query: string) => {
      if (query.trim().length < 2) {
        setSearchResults([]);
        setShowDropdown(false);
        return [];
      }

      const q = query.toLowerCase();
      const matches = data.movies
        .filter((m) => m.title.toLowerCase().includes(q))
        .slice(0, maxResults);

      setSearchResults(matches);
      setShowDropdown(matches.length > 0);
      return matches;
    },
    [maxResults]
  );

  const fetchPoster = useCallback(async (movieId: number): Promise<string | null> => {
    if (posterCache.current.has(movieId)) {
      return posterCache.current.get(movieId) ?? null;
    }

    try {
      const res = await fetch(
        `https://api.themoviedb.org/3/movie/${movieId}?api_key=${TMDB_API_KEY}`
      );
      if (!res.ok) return null;
      const movieData = await res.json();
      const path = movieData.poster_path as string | null;
      posterCache.current.set(movieId, path);
      return path;
    } catch {
      posterCache.current.set(movieId, null);
      return null;
    }
  }, []);

  const getCachedPosterUrl = useCallback((movieId: number): string | null => {
    const path = posterCache.current.get(movieId);
    if (path === undefined) return null;
    return path ? getPosterUrl(path, 'sm') : null;
  }, []);

  const prefetchPosters = useCallback(
    async (movies: LocalMovie[]) => {
      await Promise.all(movies.map((m) => fetchPoster(m.id)));
    },
    [fetchPoster]
  );

  const getRecommendationIds = useCallback((movieId: number): number[] => {
    return data.recommendations[String(movieId)] ?? [];
  }, []);

  return {
    searchResults,
    showDropdown,
    setShowDropdown,
    filterMovies,
    fetchPoster,
    getCachedPosterUrl,
    prefetchPosters,
    getRecommendationIds,
    allMovies: data.movies,
  };
}
