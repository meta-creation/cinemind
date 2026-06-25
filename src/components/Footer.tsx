'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Film } from 'lucide-react';

const smoothEase = [0.25, 0.1, 0.25, 1] as const;

interface FooterLink {
  label: string;
  href: string;
}

interface FooterColumn {
  heading: string;
  links: FooterLink[];
}

const footerColumns: FooterColumn[] = [
  {
    heading: 'Platform',
    links: [
      { label: 'Trending', href: '#' },
      { label: 'Genres', href: '#' },
      { label: 'Collections', href: '#' },
      { label: 'Recommendations', href: '#' },
    ],
  },
  {
    heading: 'Company',
    links: [
      { label: 'About', href: '#' },
      { label: 'Blog', href: '#' },
      { label: 'Careers', href: '#' },
      { label: 'Press', href: '#' },
    ],
  },
  {
    heading: 'Legal',
    links: [
      { label: 'Privacy', href: '#' },
      { label: 'Terms', href: '#' },
      { label: 'Cookies', href: '#' },
    ],
  },
];

export default function Footer() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-40px' });

  return (
    <motion.footer
      ref={ref}
      initial={{ opacity: 0 }}
      animate={isInView ? { opacity: 1 } : { opacity: 0 }}
      transition={{ duration: 0.8, ease: smoothEase }}
      className="border-t border-white/5 py-16 px-8 lg:px-16"
    >
      <div className="max-w-[1400px] mx-auto">
        {/* Top Section */}
        <div className="flex flex-col md:flex-row justify-between items-start gap-12">
          {/* Brand */}
          <div>
            <a href="#" className="flex items-center gap-2 group">
              <span className="font-serif text-2xl font-bold text-soft-white">
                Cinemind
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-crimson inline-block group-hover:scale-150 transition-transform duration-300" />
            </a>
            <p className="mt-3 text-muted text-sm max-w-xs leading-relaxed">
              Discover cinema that moves you. Powered by machine learning and a
              passion for film.
            </p>
          </div>

          {/* Link Columns */}
          <div className="flex gap-16 flex-wrap">
            {footerColumns.map((column) => (
              <div key={column.heading}>
                <h4 className="text-xs uppercase tracking-widest text-muted mb-4 font-medium">
                  {column.heading}
                </h4>
                <ul className="space-y-3">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        className="text-sm text-muted-light hover:text-soft-white transition-colors duration-300"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Section */}
        <div className="mt-12 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-muted text-xs">
            &copy; 2026 Cinemind. All rights reserved.
          </p>
          <p className="text-muted text-xs flex items-center gap-1.5">
            <Film className="w-3 h-3 text-crimson" />
            Data provided by TMDB. Built with machine learning.
          </p>
        </div>
      </div>
    </motion.footer>
  );
}
