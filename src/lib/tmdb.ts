export const TMDB_API_KEY = "42f4d33dd58b047c9892bb97e9ca2253";
const TMDB_BASE_URL = "https://api.themoviedb.org/3";
export const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

export const IMG_SIZES = {
  poster: {
    sm: `${TMDB_IMAGE_BASE}/w185`,
    md: `${TMDB_IMAGE_BASE}/w342`,
    lg: `${TMDB_IMAGE_BASE}/w500`,
    xl: `${TMDB_IMAGE_BASE}/w780`,
    original: `${TMDB_IMAGE_BASE}/original`,
  },
  backdrop: {
    sm: `${TMDB_IMAGE_BASE}/w300`,
    md: `${TMDB_IMAGE_BASE}/w780`,
    lg: `${TMDB_IMAGE_BASE}/w1280`,
    original: `${TMDB_IMAGE_BASE}/original`,
  },
} as const;

export interface TMDBMovie {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
  popularity: number;
  adult: boolean;
  original_language: string;
}

export interface TMDBMovieDetail extends TMDBMovie {
  runtime: number;
  tagline: string;
  genres: { id: number; name: string }[];
  production_companies: { id: number; name: string; logo_path: string | null }[];
  budget: number;
  revenue: number;
  status: string;
}

export interface TMDBGenre {
  id: number;
  name: string;
}

export interface TMDBResponse<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

async function tmdbFetch<T>(endpoint: string, params: Record<string, string> = {}): Promise<T> {
  const searchParams = new URLSearchParams({
    api_key: TMDB_API_KEY,
    ...params,
  });

  const response = await fetch(`${TMDB_BASE_URL}${endpoint}?${searchParams}`, {
    next: { revalidate: 3600 },
  });

  if (!response.ok) {
    throw new Error(`TMDB API error: ${response.status}`);
  }

  return response.json();
}

export async function getTrending(timeWindow: "day" | "week" = "week"): Promise<TMDBMovie[]> {
  const data = await tmdbFetch<TMDBResponse<TMDBMovie>>(`/trending/movie/${timeWindow}`);
  return data.results;
}

export async function getPopular(page: number = 1): Promise<TMDBMovie[]> {
  const data = await tmdbFetch<TMDBResponse<TMDBMovie>>("/movie/popular", {
    page: String(page),
  });
  return data.results;
}

export async function getTopRated(page: number = 1): Promise<TMDBMovie[]> {
  const data = await tmdbFetch<TMDBResponse<TMDBMovie>>("/movie/top_rated", {
    page: String(page),
  });
  return data.results;
}

export async function getNowPlaying(): Promise<TMDBMovie[]> {
  const data = await tmdbFetch<TMDBResponse<TMDBMovie>>("/movie/now_playing");
  return data.results;
}

export async function getUpcoming(): Promise<TMDBMovie[]> {
  const data = await tmdbFetch<TMDBResponse<TMDBMovie>>("/movie/upcoming");
  return data.results;
}

export async function getMovieDetails(movieId: number): Promise<TMDBMovieDetail> {
  return tmdbFetch<TMDBMovieDetail>(`/movie/${movieId}`);
}

export async function getSimilarMovies(movieId: number): Promise<TMDBMovie[]> {
  const data = await tmdbFetch<TMDBResponse<TMDBMovie>>(`/movie/${movieId}/similar`);
  return data.results;
}

export async function searchMovies(query: string): Promise<TMDBMovie[]> {
  if (!query.trim()) return [];
  const data = await tmdbFetch<TMDBResponse<TMDBMovie>>("/search/movie", {
    query: query.trim(),
  });
  return data.results;
}

export async function searchMoviesClient(
  query: string,
  signal?: AbortSignal
): Promise<TMDBMovie[]> {
  if (!query.trim()) return [];

  const searchParams = new URLSearchParams({
    api_key: TMDB_API_KEY,
    query: query.trim(),
  });

  const response = await fetch(
    `${TMDB_BASE_URL}/search/movie?${searchParams}`,
    { signal }
  );

  if (!response.ok) {
    throw new Error(`TMDB API error: ${response.status}`);
  }

  const data = (await response.json()) as TMDBResponse<TMDBMovie>;
  return data.results;
}

export async function discoverByGenreClient(
  genreId: number,
  page: number = 1,
  signal?: AbortSignal
): Promise<TMDBMovie[]> {
  const searchParams = new URLSearchParams({
    api_key: TMDB_API_KEY,
    with_genres: String(genreId),
    sort_by: 'popularity.desc',
    page: String(page),
  });

  const response = await fetch(
    `${TMDB_BASE_URL}/discover/movie?${searchParams}`,
    { signal }
  );

  if (!response.ok) {
    throw new Error(`TMDB API error: ${response.status}`);
  }

  const data = (await response.json()) as TMDBResponse<TMDBMovie>;
  return data.results;
}

export async function getMovieDetailsClient(
  movieId: number,
  signal?: AbortSignal
): Promise<TMDBMovieDetail> {
  const response = await fetch(
    `${TMDB_BASE_URL}/movie/${movieId}?api_key=${TMDB_API_KEY}`,
    { signal }
  );

  if (!response.ok) {
    throw new Error(`TMDB API error: ${response.status}`);
  }

  return response.json();
}

export async function getGenres(): Promise<TMDBGenre[]> {
  const data = await tmdbFetch<{ genres: TMDBGenre[] }>("/genre/movie/list");
  return data.genres;
}

export async function discoverByGenre(genreId: number, page: number = 1): Promise<TMDBMovie[]> {
  const data = await tmdbFetch<TMDBResponse<TMDBMovie>>("/discover/movie", {
    with_genres: String(genreId),
    sort_by: "popularity.desc",
    page: String(page),
  });
  return data.results;
}

export async function getMoviesByIds(ids: number[]): Promise<TMDBMovieDetail[]> {
  const movies = await Promise.all(
    ids.slice(0, 10).map((id) =>
      getMovieDetails(id).catch(() => null)
    )
  );
  return movies.filter((m): m is TMDBMovieDetail => m !== null);
}

export function getPosterUrl(path: string | null, size: keyof typeof IMG_SIZES.poster = "lg"): string {
  if (!path) return "/no-poster.svg";
  return `${IMG_SIZES.poster[size]}${path}`;
}

export function getBackdropUrl(path: string | null, size: keyof typeof IMG_SIZES.backdrop = "original"): string {
  if (!path) return "";
  return `${IMG_SIZES.backdrop[size]}${path}`;
}

export function getYear(dateString: string): string {
  if (!dateString) return "";
  return dateString.split("-")[0];
}

export function formatRating(rating: number): string {
  return rating.toFixed(1);
}

export const GENRE_IMAGES: Record<number, string> = {
  28: "🎬",    // Action
  12: "🗺️",    // Adventure
  16: "✨",    // Animation
  35: "😄",    // Comedy
  80: "🔍",    // Crime
  99: "📹",    // Documentary
  18: "🎭",    // Drama
  10751: "👨‍👩‍👧", // Family
  14: "🧙",    // Fantasy
  36: "📜",    // History
  27: "👻",    // Horror
  10402: "🎵", // Music
  9648: "🔮",  // Mystery
  10749: "💕", // Romance
  878: "🚀",   // Science Fiction
  10770: "📺", // TV Movie
  53: "😰",    // Thriller
  10752: "⚔️", // War
  37: "🤠",    // Western
};
