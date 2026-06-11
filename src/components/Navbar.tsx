"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Search, Sparkles } from "lucide-react";

interface NavbarProps {
  onSearchOpen: () => void;
  onAiPicksClick?: () => void;
}

const navLinks = [
  { label: "Trending", href: "#trending" },
  { label: "Genres", href: "#genres" },
  { label: "AI Picks", href: "#recommendations" },
  { label: "Collections", href: "#collections" },
];

export default function Navbar({ onSearchOpen, onAiPicksClick }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <motion.nav
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "glass border-b border-[var(--color-border)]"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-[1400px] mx-auto flex items-center justify-between px-8 lg:px-16 py-4">
        {/* Logo */}
        <a href="/" className="flex items-center gap-0.5 group">
          <span
            className="text-xl font-bold text-soft-white tracking-tight group-hover:text-crimson transition-colors duration-300"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Cinemind
          </span>
          <motion.span
            className="text-crimson text-2xl leading-none -mt-1"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
          >
            .
          </motion.span>
        </a>

        {/* Nav Links — Hidden on mobile */}
        <div className="hidden lg:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-xs text-muted hover:text-soft-white transition-colors duration-300 tracking-widest uppercase font-medium relative group/link"
            >
              {link.label}
              <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-crimson group-hover/link:w-full transition-all duration-300" />
            </a>
          ))}
        </div>

        {/* Search Bar Trigger */}
        <div className="flex items-center gap-4">
          <motion.button
            onClick={onSearchOpen}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-3 w-[280px] lg:w-[320px] rounded-full px-5 py-2.5 glass cursor-pointer transition-all duration-300 hover:border-[var(--color-border-hover)] group"
          >
            <Search
              size={15}
              className="text-muted group-hover:text-crimson transition-colors duration-300"
            />
            <span className="text-muted text-sm font-light">
              Discover films...
            </span>
            <kbd className="hidden lg:inline-flex ml-auto text-[10px] text-muted/50 border border-white/5 rounded px-1.5 py-0.5">
              ⌘K
            </kbd>
          </motion.button>

          {/* AI Badge */}
          <motion.button
            type="button"
            onClick={onAiPicksClick}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-crimson/20 cursor-pointer hover:border-crimson/40 transition-colors duration-300"
          >
            <Sparkles className="w-3 h-3 text-crimson" />
            <span className="text-xs text-crimson font-medium">AI</span>
          </motion.button>
        </div>
      </div>
    </motion.nav>
  );
}
