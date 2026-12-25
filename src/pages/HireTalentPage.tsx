import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import {
  EASE_PREMIUM,
  HeroTextReveal,
  AnimatedSectionHeading,
  StaggerGroup,
  StaggerItem,
  AnimatedFormFeedback,
} from '../lib/motion';
import {
  Search,
  UserCheck,
  ClipboardCheck,
  ArrowRight,
  CheckCircle2,
  Building2,
  Cpu,
  Factory,
  Landmark,
  TrendingUp,
  Users,
  Package,
  AlertCircle,
} from 'lucide-react';

interface HireTalentPageProps {
  navigate: (route: string) => void;
}

const SERVICES = [
  {
    icon: Search,
    step: '01',
    title: 'Talent Sourcing',
    description:
      'Targeted headhunting and active database outreach to identify skilled professionals who match your role specifications and domain context.',
  },
  {
    icon: ClipboardCheck,
    step: '02',
    title: 'Candidate Screening',
    description:
      'Structured evaluation of work history, technical competencies, notice period, and compensation alignment before profiles reach your hiring managers.',
  },
  {
    icon: UserCheck,
    step: '03',
    title: 'Candidate Shortlisting',
    description:
      'Delivery of a curated shortlist of vetted, interview-ready candidates along with structured consultant assessment notes.',
  },
];

const INDUSTRIES = [
  { name: 'IT & Technology', icon: Cpu },
  { name: 'Engineering & Manufacturing', icon: Factory },
  { name: 'Finance & Accounting', icon: Landmark },
  { name: 'Sales & Marketing', icon: TrendingUp },
  { name: 'Human Resources', icon: Users },
  { name: 'Operations & Procurement', icon: Package },
];

export const HireTalentPage: React.FC<HireTalentPageProps> = ({ navigate }) => {
  const { submitHiringEnquiry } = useApp();
  const formRef = useRef<HTMLDivElement>(null);

  const [companyName, setCompanyName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [businessEmail, setBusinessEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [vacancies, setVacancies] = useState('1');
  const [jobLocation, setJobLocation] = useState('');
  const [additionalRequirements, setAdditionalRequirements] = useState('');

  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (
      !companyName.trim() ||
      !contactPerson.trim() ||
      !businessEmail.trim() ||
      !phoneNumber.trim() ||
      !jobTitle.trim() ||
      !jobLocation.trim()
    ) {
      setError('Please complete all required fields before submitting your requirement.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(businessEmail.trim())) {
      setError('Please enter a valid business email address.');
      return;
    }

    const vacancyCount = Math.max(1, parseInt(vacancies, 10) || 1);

    const created = submitHiringEnquiry({
      companyName: companyName.trim(),
      contactPerson: contactPerson.trim(),
      businessEmail: businessEmail.trim(),
      phoneNumber: phoneNumber.trim(),
      jobTitle: jobTitle.trim(),
      vacancies: vacancyCount,
      jobLocation: jobLocation.trim(),
      additionalRequirements: additionalRequirements.trim(),
    });

    setSubmittedRef(created.id);
    setCompanyName('');
    setContactPerson('');
    setBusinessEmail('');
    setPhoneNumber('');
    setJobTitle('');
    setVacancies('1');
    setJobLocation('');
    setAdditionalRequirements('');
  };

  return (
    <div className="min-h-screen bg-[#F5F8FF] text-[#14224A]">
      {/* HERO SECTION */}
      <section className="abhi-electric-hero text-white relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute -right-24 -top-24 w-96 h-96 rounded-full border-[32px] border-white/[0.08]"
        />
        <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE_PREMIUM }}
            className="max-w-2xl space-y-4"
          >
            <p className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#C8DAFF]">
              <span className="w-5 h-[2.5px] rounded-full bg-white" aria-hidden="true" />
              ABHI JOBS Recruitment Consultancy
            </p>
            <HeroTextReveal
              text="Find the Right People for Your Business."
              as="h1"
              highlightWords={['People']}
              highlightClassName="text-[#C8DAFF]"
              staggerMs={55}
              delay={0.05}
              distance={14}
              className="font-display text-[34px] sm:text-[42px] lg:text-[48px] font-extrabold tracking-[-0.03em] leading-[1.08] text-white [text-wrap:balance]"
            />
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.2, ease: EASE_PREMIUM }}
              className="text-[15.5px] sm:text-base text-white/88 leading-relaxed max-w-xl"
            >
              ABHI JOBS helps organizations source, evaluate, and connect with qualified talent aligned to their hiring mandates.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.26, ease: EASE_PREMIUM }}
              className="pt-2"
            >
              <button
                type="button"
                onClick={scrollToForm}
                className="group inline-flex items-center gap-2 px-6 py-3 min-h-[48px] rounded-xl bg-white hover:bg-[#F5F8FF] text-[#0A2A73] text-sm font-bold shadow-[0_12px_28px_-10px_rgba(6,24,78,0.5)] transition-all hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
              >
                <span>Submit Your Hiring Requirement</span>
                <ArrowRight className="w-4 h-4 text-[#0B43E6] transition-transform duration-150 group-hover:translate-x-0.5" />
              </button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* WHAT WE DO */}
      <section className="py-14 sm:py-16 bg-white border-b border-[#E0E8FA]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSectionHeading
            kicker="Our Recruitment Process"
            title="What We Do"
            highlightWord="Do"
            className="mb-9"
          />

          <StaggerGroup className="grid grid-cols-1 md:grid-cols-3 gap-5" stagger={0.05}>
            {SERVICES.map((service) => {
              const Icon = service.icon;
              return (
                <StaggerItem key={service.title}>
                  <div className="h-full bg-[#F7F9FF] hover:bg-white rounded-2xl border border-[#E0E8FA] hover:border-[#0B43E6]/35 hover:shadow-[0_14px_30px_-14px_rgba(11,67,230,0.18)] transition-all duration-200 p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="w-11 h-11 rounded-xl bg-[#0B43E6] text-white flex items-center justify-center shadow-[0_6px_14px_-4px_rgba(11,67,230,0.4)]">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="font-display text-sm font-extrabold tabular-nums text-[#C5D4F5]">
                        {service.step}
                      </span>
                    </div>
                    <h3 className="font-display text-[18px] font-bold text-[#0A2A73] tracking-[-0.015em]">
                      {service.title}
                    </h3>
                    <p className="text-sm text-[#3F527E] leading-relaxed">
                      {service.description}
                    </p>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </div>
      </section>

      {/* INDUSTRIES WE RECRUIT FOR */}
      <section className="py-14 sm:py-16">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSectionHeading
            kicker="Domain Expertise"
            title="Industries We Recruit For"
            highlightWord="Recruit"
            className="mb-9"
          />

          <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" stagger={0.04}>
            {INDUSTRIES.map((ind) => {
              const Icon = ind.icon;
              return (
                <StaggerItem key={ind.name}>
                  <div className="abhi-interactive-card p-5 flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-[#EEF3FF] text-[#0B43E6] flex items-center justify-center shrink-0">
                      <Icon className="w-4.5 h-4.5" />
                    </div>
                    <span className="font-display text-[15px] font-bold text-[#0A2A73]">{ind.name}</span>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </div>
      </section>

      {/* HIRING ENQUIRY FORM */}
      <section ref={formRef} className="pb-16 pt-2">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl border border-[#E0E8FA] shadow-[0_8px_28px_-14px_rgba(10,42,115,0.12)] p-6 sm:p-9">
            <div className="mb-6 pb-5 border-b border-[#E0E8FA] space-y-1.5">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[#0B43E6]">
                <Building2 className="w-4 h-4" />
                <span>Hiring Requirement Intake</span>
              </div>
              <h2 className="font-display text-2xl sm:text-[28px] font-bold text-[#0A2A73] tracking-[-0.02em]">
                Submit Your Hiring Requirement
              </h2>
              <p className="text-sm text-[#3F527E] leading-relaxed">
                Share your open position details below. All hiring mandates are managed directly by our dedicated ABHI JOBS recruitment consultants.
              </p>
            </div>

            {submittedRef ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.98, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.25, ease: EASE_PREMIUM }}
                className="p-6 rounded-xl bg-[#F7F9FF] border border-[#DCE6FF] text-center space-y-3.5"
              >
                <div className="w-11 h-11 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-[#0B43E6]">
                  Hiring Requirement Received
                </h3>
                <p className="text-sm text-[#475569] max-w-md mx-auto leading-relaxed">
                  Thank you for connecting with ABHI JOBS. Your reference ID is{' '}
                  <span className="font-mono font-semibold text-[#0B43E6]">{submittedRef}</span>. Our recruitment team will review your mandate and follow up promptly.
                </p>
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSubmittedRef(null)}
                    className="w-full sm:w-auto px-5 py-2.5 min-h-[42px] rounded-lg bg-[#0B43E6] hover:bg-[#0A2A73] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Submit Another Requirement
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/')}
                    className="w-full sm:w-auto px-5 py-2.5 min-h-[42px] rounded-lg border border-[#C2D4FF] bg-white text-[#0B43E6] hover:bg-[#F3F6FF] text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Return Home
                  </button>
                </div>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <AnimatedFormFeedback type="error" message={error} />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-[#0B43E6] mb-1.5">
                      Company Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g. Meridian Industrial Systems"
                      className="abhi-input"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0B43E6] mb-1.5">
                      Contact Person *
                    </label>
                    <input
                      type="text"
                      required
                      value={contactPerson}
                      onChange={(e) => setContactPerson(e.target.value)}
                      placeholder="Full Name"
                      className="abhi-input"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0B43E6] mb-1.5">
                      Business Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={businessEmail}
                      onChange={(e) => setBusinessEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="abhi-input"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0B43E6] mb-1.5">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="abhi-input"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0B43E6] mb-1.5">
                      Position / Job Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      placeholder="e.g. Senior Backend Engineer"
                      className="abhi-input"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0B43E6] mb-1.5">
                      Number of Vacancies *
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={500}
                      required
                      value={vacancies}
                      onChange={(e) => setVacancies(e.target.value)}
                      className="abhi-input tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B43E6] mb-1.5">
                    Job Location *
                  </label>
                  <input
                    type="text"
                    required
                    value={jobLocation}
                    onChange={(e) => setJobLocation(e.target.value)}
                    placeholder="e.g. Bangalore, Karnataka (Hybrid)"
                    className="abhi-input"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B43E6] mb-1.5">
                    Additional Requirements
                  </label>
                  <textarea
                    rows={4}
                    value={additionalRequirements}
                    onChange={(e) => setAdditionalRequirements(e.target.value)}
                    placeholder="Share required skills, experience range, budget, target joining timeline, or special notes..."
                    className="abhi-input resize-y"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 min-h-[44px] rounded-lg bg-[#0B43E6] hover:bg-[#0835BA] text-white text-sm font-semibold shadow-2xs transition-colors cursor-pointer"
                  >
                    <span>Submit Requirement</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default HireTalentPage;
