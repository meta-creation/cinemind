'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { User, Cpu, Film, Star, ArrowRight } from 'lucide-react';

const steps = [
  {
    icon: User,
    title: 'Your Input',
    description: 'Tell us what you like or your mood',
  },
  {
    icon: Cpu,
    title: 'AI Analysis',
    description: 'Our AI understands your preferences',
  },
  {
    icon: Film,
    title: 'Recommendation',
    description: 'We find the best matches for you',
  },
  {
    icon: Star,
    title: 'Personalized Results',
    description: 'Movies picked just for you',
  },
];

const smoothEase = [0.25, 0.1, 0.25, 1] as const;

export default function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-60px' });

  return (
    <section
      ref={sectionRef}
      className="py-24 lg:py-32 px-8 lg:px-16 max-w-[1400px] mx-auto relative overflow-hidden"
    >
      {/* Decorative background ambient glows */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[350px] h-[350px] bg-crimson/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 -translate-y-1/2 w-[350px] h-[350px] bg-crimson/3 rounded-full blur-[120px] pointer-events-none" />

      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
        transition={{ duration: 0.7, ease: smoothEase }}
        className="text-center mb-16"
      >
        <h2 className="font-serif text-3xl md:text-4xl font-bold text-soft-white">
          How <span className="text-crimson">CinemaMind</span> Works
        </h2>
        <p className="text-muted mt-3 max-w-lg mx-auto text-base">
          Our AI analyzes your preferences and recommends movies you'll love.
        </p>
      </motion.div>

      {/* Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 md:gap-4 relative z-10">
        {steps.map((step, idx) => {
          const StepIcon = step.icon;
          return (
            <div key={idx} className="relative flex flex-col items-center">
              {/* Card Container */}
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
                transition={{ duration: 0.7, ease: smoothEase, delay: idx * 0.15 }}
                whileHover={{ y: -8, borderColor: 'rgba(229, 9, 20, 0.3)' }}
                className="w-full glass rounded-sm p-6 flex flex-col items-center text-center hover:shadow-[0_15px_35px_rgba(0,0,0,0.6),_0_0_20px_rgba(229,9,20,0.05)] transition-all duration-500 border border-white/5 relative group cursor-pointer"
              >
                {/* Red Circular Icon Badge */}
                <motion.div
                  initial={{ scale: 0 }}
                  animate={isInView ? { scale: 1 } : { scale: 0 }}
                  transition={{ delay: idx * 0.15 + 0.3, type: 'spring', stiffness: 120 }}
                  className="w-14 h-14 rounded-full bg-crimson/10 border border-crimson/30 flex items-center justify-center text-crimson mb-5 group-hover:bg-crimson group-hover:text-white group-hover:border-crimson group-hover:shadow-[0_0_20px_rgba(229,9,20,0.4)] transition-all duration-500"
                >
                  <StepIcon size={22} strokeWidth={1.8} />
                </motion.div>

                {/* Step number badge */}
                <span className="absolute top-4 right-4 text-[10px] font-mono text-muted/30 group-hover:text-crimson/40 transition-colors duration-500">
                  0{idx + 1}
                </span>

                {/* Step Title */}
                <h3 className="text-soft-white text-base font-semibold tracking-wide font-sans group-hover:text-crimson transition-colors duration-300">
                  {step.title}
                </h3>

                {/* Step Description */}
                <p className="text-muted text-xs leading-relaxed mt-2.5 max-w-[200px]">
                  {step.description}
                </p>

                {/* Subtle bottom shine card effect */}
                <div className="absolute inset-0 rounded-sm bg-gradient-to-t from-crimson/[0.015] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
              </motion.div>

              {/* Connecting Arrow (Hidden on last item, hidden on mobile) */}
              {idx < steps.length - 1 && (
                <motion.div
                  initial={{ opacity: 0, scaleX: 0 }}
                  animate={isInView ? { opacity: 1, scaleX: 1 } : { opacity: 0, scaleX: 0 }}
                  transition={{ delay: idx * 0.15 + 0.5, duration: 0.6 }}
                  className="hidden md:flex absolute top-1/2 -translate-y-1/2 -right-3 z-20 items-center justify-center text-crimson/40 w-6"
                >
                  <ArrowRight size={16} className="animate-pulse" />
                </motion.div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
