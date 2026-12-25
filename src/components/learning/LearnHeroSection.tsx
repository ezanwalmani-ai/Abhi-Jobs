import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, BookOpen } from 'lucide-react';
import { EASE_PREMIUM } from '../../lib/motion';

interface LearnHeroSectionProps {
  onExploreCourses: () => void;
  onTakeAssessment: () => void;
  candidateFirstName?: string | null;
}

const HERO_ANIMATION_SRC =
  '/assets/aistudio/Learn_with_ABHI___Hero_Animation_v2_a58de141.html?v=2';
const HERO_POSTER_SRC = '/assets/videos/learn-with-abhi-hero-poster.jpg';

export const LearnHeroSection: React.FC<LearnHeroSectionProps> = ({
  onExploreCourses,
  onTakeAssessment,
  candidateFirstName,
}) => {
  const [posterError, setPosterError] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };
    setPrefersReducedMotion(mediaQuery.matches);
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
    mediaQuery.addListener(handleChange);
    return () => mediaQuery.removeListener(handleChange);
  }, []);

  return (
    <section className="bg-white border-b border-[#DCE6FF]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Editorial Headline, Copy & Primary Actions */}
          <div className="lg:col-span-6 flex flex-col justify-center space-y-4 sm:space-y-5">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: EASE_PREMIUM }}
              className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#778397]"
            >
              <span className="font-semibold text-[#0B43E6]">Learn with ABHI</span>
              <span aria-hidden="true">·</span>
              <span>Free Career Learning</span>
              {candidateFirstName && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#253449]">Welcome back, {candidateFirstName}</span>
                </>
              )}
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.05, ease: EASE_PREMIUM }}
              className="font-display text-[30px] sm:text-[38px] lg:text-[42px] font-bold text-[#0B43E6] tracking-[-0.025em] leading-[1.14] [text-wrap:balance] max-w-2xl"
            >
              Learn Skills. Build Confidence. Grow Your Career.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.38, delay: 0.1, ease: EASE_PREMIUM }}
              className="text-[15px] sm:text-base text-[#475569] leading-relaxed max-w-xl"
            >
              Free practical courses designed to help you develop workplace skills, explore new career opportunities and become job-ready.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.36, delay: 0.15, ease: EASE_PREMIUM }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1"
            >
              <button
                type="button"
                onClick={onExploreCourses}
                className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#0B43E6] hover:bg-[#0835BA] active:scale-[0.98] text-white text-sm font-semibold shadow-2xs transition-all duration-150 inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B43E6] focus-visible:ring-offset-2"
              >
                <span>Explore Free Courses</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>

              <button
                type="button"
                onClick={onTakeAssessment}
                className="min-h-[44px] px-5 py-2.5 rounded-lg bg-white hover:bg-[#F3F6FF] active:scale-[0.98] border border-[#C2D4FF] hover:border-[#0B43E6] text-[#0B43E6] text-sm font-semibold transition-all duration-150 inline-flex items-center justify-center whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B43E6] focus-visible:ring-offset-2"
              >
                Take Your Career Assessment
              </button>
            </motion.div>
          </div>

          {/* Right Column: Learn with ABHI 16:9 Looping Hero Animation */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.08, ease: EASE_PREMIUM }}
            className="lg:col-span-6 flex items-center"
          >
            <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-[#DCE6FF] bg-[#0b1b33] shadow-[0_8px_24px_-12px_rgba(11,67,230,0.18)]">
              {!prefersReducedMotion ? (
                <iframe
                  src={HERO_ANIMATION_SRC}
                  title="Learn with ABHI hero animation showcasing courses, quizzes, progress tracking, and certificates"
                  loading="eager"
                  scrolling="no"
                  tabIndex={-1}
                  className="w-full h-full border-0 block pointer-events-none"
                />
              ) : !posterError ? (
                <img
                  src={HERO_POSTER_SRC}
                  alt="Learn with ABHI career learning preview"
                  referrerPolicy="no-referrer"
                  onError={() => setPosterError(true)}
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <div className="w-full h-full min-h-[240px] bg-gradient-to-br from-[#F3F6FF] via-white to-[#EDF2F8] flex flex-col items-center justify-center p-6 text-center space-y-2.5">
                  <div className="w-11 h-11 rounded-xl bg-[#0B43E6] text-white flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-[#0B43E6]" />
                  </div>
                  <p className="font-display text-base font-bold text-[#0B43E6]">
                    Structured Career Learning
                  </p>
                  <p className="text-xs text-[#778397] max-w-xs">
                    Practical workplace courses designed by ABHI JOBS for every stage of your career.
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default LearnHeroSection;
