'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Star } from 'lucide-react';

interface Testimonial {
  quote: string;
  author: string;
  role: string;
  avatar: string;
}

const testimonials: Testimonial[] = [
  {
    quote:
      "Cinemind understood my taste better than any algorithm I've tried. It recommended Arrival after I searched for Interstellar — perfect.",
    author: 'Sarah Chen',
    role: 'Film Enthusiast',
    avatar: 'SC',
  },
  {
    quote:
      'The editorial design is stunning. It feels like browsing a luxury film magazine. Every recommendation has been spot-on.',
    author: 'Marcus Rivera',
    role: 'Independent Filmmaker',
    avatar: 'MR',
  },
  {
    quote:
      'Finally, a movie discovery platform that treats cinema as art. The content-based approach surfaces films I never would have found.',
    author: 'Aiko Tanaka',
    role: 'Film Critic, Sight & Sound',
    avatar: 'AT',
  },
];

const smoothEase = [0.25, 0.1, 0.25, 1] as const;

function TestimonialCard({
  testimonial,
  index,
}: {
  testimonial: Testimonial;
  index: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
      transition={{
        duration: 0.7,
        ease: smoothEase,
        delay: index * 0.15,
      }}
      whileHover={{ y: -4 }}
      className="glass rounded-2xl p-8 relative group hover:border-crimson/20 transition-all duration-500 cursor-pointer card-lift"
    >
      {/* Decorative Quote Mark */}
      <span className="absolute top-4 left-6 text-6xl text-crimson/10 font-serif leading-none select-none pointer-events-none group-hover:text-crimson/20 transition-colors duration-500">
        &ldquo;
      </span>

      {/* Star Rating */}
      <div className="flex gap-1 mt-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0 }}
            animate={isInView ? { opacity: 1, scale: 1 } : {}}
            transition={{ delay: index * 0.15 + 0.3 + i * 0.05, duration: 0.3 }}
          >
            <Star className="w-3.5 h-3.5 fill-amber-400/80 text-amber-400/80" />
          </motion.div>
        ))}
      </div>

      {/* Quote */}
      <p className="text-muted-light text-base leading-relaxed mt-4 italic group-hover:text-soft-white/80 transition-colors duration-500">
        &ldquo;{testimonial.quote}&rdquo;
      </p>

      {/* Author */}
      <div className="mt-8 flex items-center gap-4">
        <motion.div
          whileHover={{ scale: 1.1 }}
          className="w-10 h-10 rounded-full bg-crimson/10 flex items-center justify-center text-crimson text-sm font-medium shrink-0 border border-crimson/10 group-hover:border-crimson/30 transition-colors duration-300"
        >
          {testimonial.avatar}
        </motion.div>
        <div>
          <p className="text-soft-white text-sm font-medium">
            {testimonial.author}
          </p>
          <p className="text-muted text-xs mt-0.5">{testimonial.role}</p>
        </div>
      </div>

      {/* Hover glow */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-t from-crimson/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
    </motion.div>
  );
}

export default function Testimonials() {
  const sectionRef = useRef<HTMLElement>(null);
  const headerInView = useInView(sectionRef, { once: true, margin: '-60px' });

  return (
    <section
      ref={sectionRef}
      className="py-24 lg:py-32 px-8 lg:px-16 max-w-[1400px] mx-auto"
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={headerInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
        transition={{ duration: 0.7, ease: smoothEase }}
        className="text-center"
      >
        <span className="text-crimson text-xs font-medium tracking-[0.2em] uppercase">
          What Cinephiles Say
        </span>
        <h2 className="font-serif text-3xl md:text-4xl text-soft-white mt-3">
          Loved by Film Lovers
        </h2>
      </motion.div>

      {/* Testimonial Grid */}
      <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
        {testimonials.map((testimonial, index) => (
          <TestimonialCard
            key={testimonial.author}
            testimonial={testimonial}
            index={index}
          />
        ))}
      </div>
    </section>
  );
}
