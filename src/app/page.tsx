"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import SearchOverlay from "@/components/SearchOverlay";
import ScrollProgress from "@/components/ScrollProgress";
import MovieDetailModal from "@/components/MovieDetailModal";
import GenreBrowseModal from "@/components/GenreBrowseModal";
import TrendingMovies from "@/components/TrendingMovies";
import GenreDiscovery from "@/components/GenreDiscovery";
import AIRecommendations from "@/components/AIRecommendations";
import FeaturedCollections from "@/components/FeaturedCollections";
import Testimonials from "@/components/Testimonials";
import Footer from "@/components/Footer";
import Features from "@/components/Features";

export default function Home() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [selectedMovieId, setSelectedMovieId] = useState<number | null>(null);
  const [genreModal, setGenreModal] = useState<{ id: number; name: string } | null>(null);
  const recommendationsRef = useRef<HTMLDivElement>(null);
  const trendingRef = useRef<HTMLDivElement>(null);
  const aiSearchInputRef = useRef<HTMLInputElement>(null);

  const handleExploreClick = () => {
    recommendationsRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleTrendingClick = () => {
    trendingRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleMovieClick = useCallback((movieId: number) => {
    setSelectedMovieId(movieId);
  }, []);

  const handleFindSimilar = useCallback((movieId: number, title: string) => {
    setSelectedMovieId(null);
    recommendationsRef.current?.scrollIntoView({ behavior: "smooth" });
    window.dispatchEvent(
      new CustomEvent("cinemind:find-similar", { detail: { movieId, title } })
    );
  }, []);

  const handleGetSimilarFromSearch = useCallback((movieId: number, title: string) => {
    handleFindSimilar(movieId, title);
  }, [handleFindSimilar]);

  const handleAiPicksClick = useCallback(() => {
    recommendationsRef.current?.scrollIntoView({ behavior: "smooth" });
    setTimeout(() => {
      aiSearchInputRef.current?.focus();
    }, 600);
  }, []);

  const handleGenreClick = useCallback((genreId: number, genreName: string) => {
    setGenreModal({ id: genreId, name: genreName });
  }, []);

  // Cmd+K / Ctrl+K to open search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <main className="relative">
      <ScrollProgress />

      <Navbar
        onSearchOpen={() => setIsSearchOpen(true)}
        onAiPicksClick={handleAiPicksClick}
      />

      <SearchOverlay
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onMovieSelect={handleMovieClick}
        onGetSimilar={handleGetSimilarFromSearch}
      />

      <MovieDetailModal
        movieId={selectedMovieId}
        onClose={() => setSelectedMovieId(null)}
        onFindSimilar={handleFindSimilar}
      />

      <GenreBrowseModal
        genreId={genreModal?.id ?? null}
        genreName={genreModal?.name ?? ""}
        onClose={() => setGenreModal(null)}
        onMovieClick={handleMovieClick}
      />

      <Hero
        onExploreClick={handleExploreClick}
        onTrendingClick={handleTrendingClick}
      />

      <div className="section-divider mx-8 lg:mx-16" />

      <div ref={trendingRef} id="trending">
        <TrendingMovies onMovieClick={handleMovieClick} />
      </div>

      <div id="genres">
        <GenreDiscovery onGenreClick={handleGenreClick} />
      </div>

      <div className="section-divider mx-8 lg:mx-16" />

      <div ref={recommendationsRef} id="recommendations">
        <AIRecommendations
          onMovieClick={handleMovieClick}
          onFindSimilar={handleFindSimilar}
          searchInputRef={aiSearchInputRef}
        />
      </div>

      <div className="section-divider mx-8 lg:mx-16" />

      <div id="collections">
        <FeaturedCollections onMovieClick={handleMovieClick} />
      </div>

      <Testimonials />

      <div className="section-divider mx-8 lg:mx-16" />

      <Features />

      <Footer />
    </main>
  );
}
