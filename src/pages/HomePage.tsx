import React, { useMemo } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { LEARNING_CATALOGUE_COURSES } from '../data/learningCatalog';
import {
  ScrollReveal,
  HeroTextReveal,
  AnimatedSectionHeading,
  StaggerGroup,
  StaggerItem,
  EASE_PREMIUM,
} from '../lib/motion';
import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  Clock,
  Calendar,
  BookOpen,
  Briefcase,
  Building2,
  GraduationCap,
  Compass,
  Send,
  TrendingUp,
} from 'lucide-react';

interface HomePageProps {
  navigate: (route: string) => void;
}

const getInitials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('') || 'AJ';

export const HomePage: React.FC<HomePageProps> = ({ navigate }) => {
  const { currentUser, jobs, courses } = useApp();
  const shouldReduceMotion = useReducedMotion();

  const publishedJobs = useMemo(
    () =>
      jobs
        .filter((j) => j.status === 'published')
        .sort((a, b) => (b.postedDate || '').localeCompare(a.postedDate || '')),
    [jobs]
  );

  // Latest 4 published and active jobs
  const latestJobs = useMemo(() => publishedJobs.slice(0, 4), [publishedJobs]);

  // Featured job for the right-hand hero showcase card
  const featuredJob = latestJobs[0] || null;

  // Featured 3 published Learn with ABHI courses
  const featuredCourses = useMemo(() => {
    const publishedFromContext = courses
      .filter((c) => c.status === 'published')
      .slice(0, 3)
      .map((c) => ({
        id: c.id,
        slug: '',
        title: c.title,
        category: c.category || 'Career Skills',
        learningMode: c.learningMode || 'Online',
        provider: c.provider || 'Learn with ABHI',
        duration: c.duration || 'Self-paced',
        level: c.level || 'Foundational',
      }));
    if (publishedFromContext.length > 0) return publishedFromContext;
    return LEARNING_CATALOGUE_COURSES.slice(0, 3).map((c) => ({
      id: c.id,
      slug: c.slug,
      title: c.title,
      category: c.categoryName || 'Career Skills',
      learningMode: 'Self-Paced Online',
      provider: 'Learn with ABHI',
      duration: c.estimatedDuration || 'Self-paced',
      level: c.level || 'Beginner',
    }));
  }, [courses]);

  const totalCoursesCount = useMemo(() => {
    const publishedCount = courses.filter((c) => c.status === 'published').length;
    return publishedCount > 0 ? publishedCount : LEARNING_CATALOGUE_COURSES.length;
  }, [courses]);

  const handleCreateProfile = () => {
    if (currentUser) {
      navigate('/profile');
    } else {
      navigate('/register/job-seeker');
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F8FF] text-[#14224A]">
      {/* ========================================================= */}
      {/* 1. HERO SECTION — Crisp Blue & White + Single Orange Pop  */}
      {/* ========================================================= */}
      <section className="abhi-electric-hero text-white relative overflow-hidden">
        {/* Subtle decorative rings echoing the intro bounce */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute -right-28 -top-28 w-[420px] h-[420px] rounded-full border-[38px] border-white/[0.08]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute -left-24 -bottom-24 w-72 h-72 rounded-full bg-white/[0.08] blur-2xl"
        />

        <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-14 sm:pt-16 sm:pb-18 lg:pt-20 lg:pb-22">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* LEFT: Headline, Tagline & Dual CTAs (no hero search bar) */}
            <div className="lg:col-span-7 space-y-5 min-w-0">
              <motion.p
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: EASE_PREMIUM }}
                className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.18em] text-[#C8DAFF]"
              >
                <span className="w-5 h-[2.5px] rounded-full bg-white" aria-hidden="true" />
                Discover. Apply. Grow.
              </motion.p>

              <HeroTextReveal
                text="Find Your Next Opportunity."
                as="h1"
                highlightWords={['Opportunity.']}
                highlightClassName="text-[#C8DAFF]"
                staggerMs={55}
                delay={0.05}
                distance={14}
                className="font-display text-[36px] sm:text-[48px] lg:text-[56px] font-extrabold text-white tracking-[-0.03em] leading-[1.06] [text-wrap:balance]"
              />

              <motion.p
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.16, ease: EASE_PREMIUM }}
                className="text-[15.5px] sm:text-[17px] text-white/88 leading-relaxed max-w-xl"
              >
                Connect with vetted hiring mandates across technology, finance, engineering, and operations. Build your profile, apply directly, and advance your career with ABHI JOBS.
              </motion.p>

              <motion.div
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.28, ease: EASE_PREMIUM }}
                className="flex flex-wrap items-center gap-3.5 pt-2"
              >
                <button
                  type="button"
                  onClick={() => navigate('/jobs')}
                  className="group inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] rounded-xl bg-white hover:bg-[#F5F8FF] text-[#0A2A73] text-sm font-bold shadow-[0_12px_28px_-10px_rgba(6,24,78,0.55)] transition-all duration-200 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
                >
                  <span>Explore Jobs</span>
                  <ArrowRight className="w-4 h-4 text-[#FF4D00] transition-transform duration-150 group-hover:translate-x-0.5" />
                </button>

                <button
                  type="button"
                  onClick={handleCreateProfile}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] rounded-xl bg-white/14 hover:bg-white/22 text-white border border-white/35 text-sm font-bold transition-all duration-200 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
                >
                  <span>{currentUser ? 'Update Your Profile' : 'Create Your Profile'}</span>
                </button>
              </motion.div>
            </div>

            {/* RIGHT: Crisp White Showcase Card + One Signature Orange Dot */}
            <div className="lg:col-span-5 relative">
              {/* Signature orange sphere echoing the intro dot (one intentional spark) */}
              <motion.div
                aria-hidden="true"
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.6 }}
                animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.25, type: 'spring', stiffness: 260, damping: 18 }}
                className="pointer-events-none hidden sm:block absolute -top-4 -right-3 w-12 h-12 rounded-full bg-[#FF4D00] shadow-[0_12px_26px_-6px_rgba(255,77,0,0.45)] z-20"
              />
              <motion.div
                aria-hidden="true"
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.6 }}
                animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
                transition={{ duration: 0.45, delay: 0.35, type: 'spring', stiffness: 280, damping: 20 }}
                className="pointer-events-none hidden sm:block absolute -bottom-3 -left-3 w-6 h-6 rounded-full bg-white shadow-[0_6px_16px_rgba(6,24,78,0.28)] z-20"
              />

              <motion.div
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.14, ease: EASE_PREMIUM }}
                className="relative z-10 bg-white text-[#14224A] rounded-2xl p-6 sm:p-7 shadow-[0_26px_60px_-20px_rgba(6,24,78,0.55)] border border-white/80 space-y-6"
              >
                {/* Live Catalogue Summary — Real Firestore / Catalogue Counts */}
                <div className="grid grid-cols-2 divide-x divide-[#E0E8FA]">
                  <button
                    type="button"
                    onClick={() => navigate('/jobs')}
                    className="text-left pr-4 group cursor-pointer focus:outline-none"
                  >
                    <p className="font-display text-3xl sm:text-[34px] font-extrabold text-[#0A2A73] group-hover:text-[#0B43E6] transition-colors leading-none tabular-nums">
                      {publishedJobs.length}
                    </p>
                    <p className="text-xs font-semibold text-[#5C6E96] mt-1.5">
                      Open Mandates
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/learning')}
                    className="text-left pl-5 group cursor-pointer focus:outline-none"
                  >
                    <p className="font-display text-3xl sm:text-[34px] font-extrabold text-[#0B43E6] group-hover:text-[#0A2A73] transition-colors leading-none tabular-nums">
                      {totalCoursesCount}
                    </p>
                    <p className="text-xs font-semibold text-[#5C6E96] mt-1.5">
                      Learning Tracks
                    </p>
                  </button>
                </div>

                {/* Live Featured Opening Preview or Guided Fallback */}
                <div className="pt-5 border-t border-[#E0E8FA]">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#5C6E96] mb-3">
                    {featuredJob ? 'Latest Published Role' : 'Career Journey'}
                  </p>

                  {featuredJob ? (
                    <button
                      type="button"
                      onClick={() => navigate(`/jobs/${featuredJob.id}`)}
                      className="w-full text-left group p-3.5 rounded-xl bg-[#F5F8FF] hover:bg-[#EEF3FF] border border-[#E0E8FA] hover:border-[#0B43E6]/30 transition-all duration-150 flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-[#0B43E6] text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
                          {getInitials(featuredJob.companyName)}
                        </div>
                        <div className="min-w-0">
                          <p className="font-display text-[15px] font-bold text-[#0A2A73] group-hover:text-[#0B43E6] transition-colors truncate">
                            {featuredJob.title}
                          </p>
                          <p className="text-xs text-[#3F527E] truncate mt-0.5">
                            {featuredJob.companyName} · {featuredJob.location}
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-[#0B43E6] shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleCreateProfile}
                      className="w-full text-left group p-3.5 rounded-xl bg-[#F5F8FF] hover:bg-[#EEF3FF] border border-[#E0E8FA] hover:border-[#0B43E6]/30 transition-all duration-150 flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="font-display text-[15px] font-bold text-[#0A2A73] group-hover:text-[#0B43E6] transition-colors">
                          Get Matched With New Roles
                        </p>
                        <p className="text-xs text-[#3F527E] mt-0.5">
                          Complete your profile before our next mandate opens.
                        </p>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-[#0B43E6] shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </button>
                  )}
                </div>

                {/* Discover -> Apply -> Grow Brand Stepping Strip */}
                <div className="pt-4 border-t border-[#E0E8FA] grid grid-cols-3 gap-2">
                  {[
                    { step: '01', label: 'Discover', icon: Compass, route: '/jobs' },
                    { step: '02', label: 'Apply', icon: Send, route: '/applications' },
                    { step: '03', label: 'Grow', icon: TrendingUp, route: '/learning' },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => navigate(item.route)}
                        className="group text-left p-2.5 rounded-xl hover:bg-[#F5F8FF] transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-1.5 mb-1">
                          <Icon className="w-3.5 h-3.5 text-[#0B43E6] shrink-0" />
                          <span className="text-[10px] font-bold text-[#5C6E96] tabular-nums">
                            {item.step}
                          </span>
                        </div>
                        <p className="font-display text-[13px] font-bold text-[#0A2A73] group-hover:text-[#0B43E6] transition-colors">
                          {item.label}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 2. INTERACTIVE PILLARS STRIP — Pure Blue & White          */}
      {/* ========================================================= */}
      <section className="bg-white border-b border-[#E0E8FA]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E0E8FA]">
            <button
              type="button"
              onClick={() => navigate('/jobs')}
              className="group text-left py-7 md:py-8 md:pr-8 flex items-start gap-4 cursor-pointer focus:outline-none"
            >
              <div className="w-11 h-11 rounded-xl bg-[#EEF3FF] group-hover:bg-[#0B43E6] text-[#0B43E6] group-hover:text-white flex items-center justify-center shrink-0 mt-0.5 transition-colors duration-200">
                <Briefcase className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-[16px] font-bold text-[#0A2A73] group-hover:text-[#0B43E6] transition-colors flex items-center gap-1.5">
                  <span>Curated Mandates</span>
                  <ArrowRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-[#0B43E6]" />
                </h2>
                <p className="text-[13.5px] text-[#3F527E] mt-1 leading-relaxed">
                  Verified openings managed directly with hiring teams across core industries.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('/learning')}
              className="group text-left py-7 md:py-8 md:px-8 flex items-start gap-4 cursor-pointer focus:outline-none"
            >
              <div className="w-11 h-11 rounded-xl bg-[#EEF3FF] group-hover:bg-[#0B43E6] text-[#0B43E6] group-hover:text-white flex items-center justify-center shrink-0 mt-0.5 transition-colors duration-200">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-[16px] font-bold text-[#0A2A73] group-hover:text-[#0B43E6] transition-colors flex items-center gap-1.5">
                  <span>Learn with ABHI</span>
                  <ArrowRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-[#0B43E6]" />
                </h2>
                <p className="text-[13.5px] text-[#3F527E] mt-1 leading-relaxed">
                  Role-aligned courses, assessments, and verifiable certificates to build job readiness.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('/hire-talent')}
              className="group text-left py-7 md:py-8 md:pl-8 flex items-start gap-4 cursor-pointer focus:outline-none"
            >
              <div className="w-11 h-11 rounded-xl bg-[#EEF3FF] group-hover:bg-[#0A2A73] text-[#0A2A73] group-hover:text-white flex items-center justify-center shrink-0 mt-0.5 transition-colors duration-200">
                <Building2 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-[16px] font-bold text-[#0A2A73] group-hover:text-[#0B43E6] transition-colors flex items-center gap-1.5">
                  <span>Consultancy Hiring</span>
                  <ArrowRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-[#0B43E6]" />
                </h2>
                <p className="text-[13.5px] text-[#3F527E] mt-1 leading-relaxed">
                  Structured screening and shortlisting for organizations seeking vetted talent.
                </p>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 3. LATEST OPPORTUNITIES                                   */}
      {/* ========================================================= */}
      <section className="py-14 sm:py-16">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSectionHeading
            kicker="Active Mandates"
            title="Latest Opportunities"
            highlightWord="Opportunities"
            className="mb-9"
            rightSlot={
              <button
                type="button"
                onClick={() => navigate('/jobs')}
                className="group inline-flex items-center gap-1.5 text-sm font-bold text-[#0B43E6] hover:text-[#0A2A73] transition-colors cursor-pointer min-h-[40px]"
              >
                <span className="abhi-link-underline">View All Jobs</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
              </button>
            }
          />

          {latestJobs.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E0E8FA] p-10 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#EEF3FF] text-[#0B43E6] flex items-center justify-center mx-auto">
                <Briefcase className="w-5 h-5" />
              </div>
              <p className="font-display text-lg font-bold text-[#0A2A73]">
                No active openings published yet
              </p>
              <p className="text-sm text-[#3F527E] max-w-md mx-auto leading-relaxed">
                Our recruitment team regularly adds verified positions. Create your profile so we can match you as new mandates open.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleCreateProfile}
                  className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#0B43E6] hover:bg-[#0A2A73] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <span>{currentUser ? 'Update Your Profile' : 'Create Your Profile'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <StaggerGroup className="grid grid-cols-1 md:grid-cols-2 gap-5" stagger={0.05}>
              {latestJobs.map((job) => (
                <StaggerItem key={job.id}>
                  <article className="group h-full abhi-interactive-card p-6 flex flex-col justify-between gap-5">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3.5 min-w-0">
                          <div className="w-11 h-11 rounded-xl bg-[#EEF3FF] group-hover:bg-[#0B43E6] text-[#0A2A73] group-hover:text-white font-display font-bold text-sm flex items-center justify-center shrink-0 transition-colors duration-200">
                            {getInitials(job.companyName)}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#5C6E96] truncate">
                              {job.companyName}
                            </p>
                            <h3 className="font-display text-[19px] font-bold text-[#0A2A73] group-hover:text-[#0B43E6] transition-colors mt-0.5 leading-snug tracking-[-0.015em]">
                              {job.title}
                            </h3>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-[#0B43E6] shrink-0 pt-1 whitespace-nowrap">
                          {job.employmentType}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-[#3F527E]">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#5C6E96] shrink-0" />
                          {job.location}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#5C6E96] shrink-0" />
                          {job.minExperienceYears > 0
                            ? `${job.minExperienceYears}+ yrs experience`
                            : job.experienceLevel}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#5C6E96] shrink-0" />
                          {job.postedDate}
                        </span>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#E0E8FA] flex items-center justify-between gap-3">
                      <span className="text-xs font-medium text-[#5C6E96] truncate">
                        {job.workMode} · {job.department}
                      </span>
                      <button
                        type="button"
                        onClick={() => navigate(`/jobs/${job.id}`)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl bg-[#0B43E6] hover:bg-[#0A2A73] text-white text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <span>View Details</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                      </button>
                    </div>
                  </article>
                </StaggerItem>
              ))}
            </StaggerGroup>
          )}
        </div>
      </section>

      {/* ========================================================= */}
      {/* 4. LEARN WITH ABHI — Editorial Numbered Blue/White Cards  */}
      {/* ========================================================= */}
      <section className="py-14 sm:py-16 bg-white border-y border-[#E0E8FA]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSectionHeading
            kicker="Professional Development"
            title="Learn with ABHI"
            highlightWord="ABHI"
            subtitle="Build job-ready skills through practical, self-paced courses and earn verified certificates for your profile."
            className="mb-9"
            rightSlot={
              <button
                type="button"
                onClick={() => navigate('/learning')}
                className="group inline-flex items-center gap-1.5 text-sm font-bold text-[#0B43E6] hover:text-[#0A2A73] transition-colors cursor-pointer min-h-[40px]"
              >
                <span className="abhi-link-underline">Explore All Courses</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
              </button>
            }
          />

          <StaggerGroup className="grid grid-cols-1 md:grid-cols-3 gap-5" stagger={0.05}>
            {featuredCourses.map((course, idx) => (
              <StaggerItem key={course.id}>
                <article
                  onClick={() =>
                    navigate(course.slug ? `/learning/courses/${course.slug}` : '/learning')
                  }
                  className="group h-full bg-[#F7F9FF] hover:bg-white rounded-2xl border border-[#E0E8FA] hover:border-[#0B43E6]/35 hover:shadow-[0_14px_30px_-14px_rgba(11,67,230,0.2)] hover:-translate-y-0.5 p-6 transition-all duration-200 flex flex-col justify-between gap-6 cursor-pointer"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#0B43E6] truncate">
                        {course.category}
                      </span>
                      <span className="font-display text-sm font-extrabold text-[#C5D4F5] group-hover:text-[#0B43E6] transition-colors tabular-nums shrink-0">
                        0{idx + 1}
                      </span>
                    </div>

                    <h3 className="font-display text-[19px] font-bold text-[#0A2A73] group-hover:text-[#0B43E6] transition-colors leading-snug tracking-[-0.015em]">
                      {course.title}
                    </h3>

                    <p className="text-[13px] text-[#3F527E] flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-[#5C6E96] shrink-0" />
                      <span className="truncate">{course.provider || 'Learn with ABHI'}</span>
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#E0E8FA] flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#5C6E96]">
                      {course.duration} · {course.level}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[13px] font-bold text-[#0B43E6] group-hover:text-[#0A2A73] transition-colors whitespace-nowrap shrink-0">
                      <span>View</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 5. EMPLOYER CTA BANNER — Deep Royal Cobalt Blue & White   */}
      {/* ========================================================= */}
      <section className="py-14 sm:py-16">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="bg-[#0A2A73] rounded-2xl px-7 py-10 sm:px-12 sm:py-12 text-white shadow-[0_22px_48px_-18px_rgba(10,42,115,0.42)] flex flex-col lg:flex-row lg:items-center justify-between gap-7 relative overflow-hidden">
              {/* Crisp geometric ring motifs echoing the intro */}
              <div
                aria-hidden="true"
                className="pointer-events-none hidden md:block absolute -right-12 -top-16 w-56 h-56 rounded-full border-[24px] border-white/10"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none hidden lg:block absolute right-64 -bottom-10 w-24 h-24 rounded-full bg-[#0B43E6]/60"
              />

              <div className="relative space-y-2.5 max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C8DAFF]">
                  For Organizations
                </p>
                <h2 className="font-display text-[28px] sm:text-[34px] font-extrabold tracking-[-0.025em] text-white leading-[1.12]">
                  Looking for the Right Talent?
                </h2>
                <p className="text-[15px] text-white/88 leading-relaxed max-w-xl">
                  Connect with ABHI JOBS to source, screen, and shortlist qualified candidates tailored to your business requirements.
                </p>
              </div>

              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => navigate('/hire-talent')}
                  className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 min-h-[48px] rounded-xl bg-white hover:bg-[#F5F8FF] text-[#0A2A73] text-sm font-bold shadow-[0_12px_28px_-8px_rgba(6,24,78,0.45)] transition-all duration-200 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
                >
                  <span>Hire Talent</span>
                  <ArrowRight className="w-4 h-4 text-[#0B43E6] transition-transform duration-150 group-hover:translate-x-0.5" />
                </button>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
