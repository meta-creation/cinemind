'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Brain, Sparkles, Zap, GraduationCap } from 'lucide-react';

const features = [
  {
    icon: Brain,
    title: 'AI Powered',
    description: 'Our AI understands your mood and taste',
  },
  {
    icon: Sparkles,
    title: 'Personalized',
    description: 'Recommendations just for you',
  },
  {
    icon: Zap,
    title: 'Smart & Fast',
    description: 'Get results in seconds',
  },
  {
    icon: GraduationCap,
    title: 'Always Learning',
    description: 'Better suggestions over time',
  },
];

const smoothEase = [0.25, 0.1, 0.25, 1] as const;

export default function Features() {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-40px' });

  return (
    <section
      ref={sectionRef}
      className="py-16 lg:py-24 px-8 lg:px-16 max-w-[1400px] mx-auto relative"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {features.map((feature, idx) => {
          const FeatureIcon = feature.icon;
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
              transition={{ duration: 0.6, ease: smoothEase, delay: idx * 0.1 }}
              whileHover={{ scale: 1.02, y: -4 }}
              className="glass rounded-2xl p-6 flex items-start gap-4 hover:border-crimson/30 hover:shadow-[0_10px_30px_rgba(229,9,20,0.04)] transition-all duration-400 cursor-pointer group"
            >
              {/* Glowing Icon Container */}
              <div className="w-12 h-12 rounded-xl bg-charcoal flex items-center justify-center text-crimson border border-white/5 group-hover:border-crimson/20 group-hover:bg-crimson/5 transition-all duration-400 shrink-0 relative">
                <FeatureIcon size={20} strokeWidth={1.8} />
                <div className="absolute inset-0 bg-crimson/10 rounded-xl filter blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-400" />
              </div>

              {/* Text */}
              <div className="flex-1 min-w-0">
                <h3 className="text-soft-white font-medium text-sm tracking-wide font-sans group-hover:text-crimson transition-colors duration-300">
                  {feature.title}
                </h3>
                <p className="text-muted text-xs leading-relaxed mt-1.5 font-light">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
