'use client';

import { useCallback, useEffect, useState } from 'react';

export interface WatchlistItem {
  id: number;
  title: string;
  posterPath: string | null;
  releaseDate?: string;
}

const STORAGE_KEY = 'cinemind-watchlist';
const MAX_ITEMS = 50;

function loadWatchlist(): WatchlistItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as WatchlistItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveWatchlist(items: WatchlistItem[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function useWatchlist() {
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setItems(loadWatchlist());
    setIsHydrated(true);
  }, []);

  const isSaved = useCallback(
    (id: number) => items.some((item) => item.id === id),
    [items]
  );

  const add = useCallback((item: WatchlistItem) => {
    setItems((prev) => {
      if (prev.some((m) => m.id === item.id)) return prev;
      const next = [item, ...prev].slice(0, MAX_ITEMS);
      saveWatchlist(next);
      return next;
    });
  }, []);

  const remove = useCallback((id: number) => {
    setItems((prev) => {
      const next = prev.filter((m) => m.id !== id);
      saveWatchlist(next);
      return next;
    });
  }, []);

  const toggle = useCallback((item: WatchlistItem) => {
    setItems((prev) => {
      const exists = prev.some((m) => m.id === item.id);
      const next = exists
        ? prev.filter((m) => m.id !== item.id)
        : [item, ...prev].slice(0, MAX_ITEMS);
      saveWatchlist(next);
      return next;
    });
  }, []);

  return { items, isHydrated, isSaved, add, remove, toggle };
}
