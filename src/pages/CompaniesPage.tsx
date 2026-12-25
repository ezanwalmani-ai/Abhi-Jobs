import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { ScrollReveal, StaggerGroup, StaggerItem, EASE_PREMIUM } from '../lib/motion';
import {
  Building2,
  MapPin,
  Users,
  CheckCircle2,
  Briefcase,
  Search,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';

interface CompaniesPageProps {
  navigate: (route: string) => void;
}

export const CompaniesPage: React.FC<CompaniesPageProps> = ({ navigate }) => {
  const { companies, jobs, currentRole, currentUser } = useApp();
  const [search, setSearch] = useState('');
  const [industryFilter, setIndustryFilter] = useState('All');
  const [failedLogos, setFailedLogos] = useState<Record<string, boolean>>({});

  const availableIndustries = useMemo(() => {
    const set = new Set<string>();
    companies.forEach((c) => {
      if (c.industry && c.industry.trim()) {
        set.add(c.industry.trim());
      }
    });
    return Array.from(set).sort();
  }, [companies]);

  const filteredCompanies = companies.filter((comp) => {
    const compName = comp.companyName || comp.name || '';
    const compInd = comp.industry || '';
    if (search) {
      const q = search.toLowerCase();
      if (!compName.toLowerCase().includes(q) && !compInd.toLowerCase().includes(q)) {
        return false;
      }
    }
    if (industryFilter !== 'All' && compInd !== industryFilter) {
      return false;
    }
    return true;
  });

  const handleRegisterCompany = () => {
    if (currentUser && currentRole === 'employer') {
      navigate('/employer/post-job');
    } else {
      navigate('/register/employer');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header */}
        <ScrollReveal direction="up" distance={16}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F1F5FA] text-[#102B4E] text-xs font-bold border border-[#D4DCE6] mb-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#102B4E]" />
                <span>Accredited Hiring Partners</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#101828]">Verified Companies</h1>
              <p className="text-xs sm:text-sm text-[#667085] mt-1">
                Connect with vetted enterprises and startups committed to skill-based recruitment
              </p>
            </div>

            <button
              type="button"
              onClick={handleRegisterCompany}
              className="px-4 py-2.5 rounded-xl bg-[#F47A24] text-white text-xs font-bold hover:bg-[#DE6816] transition-colors cursor-pointer shadow-xs min-h-[44px] self-start sm:self-auto"
            >
              {currentUser && currentRole === 'employer' ? 'Post a Job Opening' : 'Register Your Company'}
            </button>
          </div>
        </ScrollReveal>

        {/* Search & Filter */}
        <ScrollReveal direction="up" delay={0.06} distance={18}>
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#E5EAF0] shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="w-full sm:max-w-md flex items-center gap-2.5 px-3 py-2.5 min-h-[44px] rounded-xl border border-[#D4DCE6] bg-[#F7F8FA] focus-within:border-[#102B4E] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#102B4E]/10 transition-all">
              <Search className="w-4 h-4 text-[#667085] shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search companies by name or industry..."
                className="w-full text-xs text-[#101828] bg-transparent focus:outline-hidden placeholder:text-[#667085]"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs text-[#667085] shrink-0">Industry:</span>
              <select
                value={industryFilter}
                onChange={(e) => setIndustryFilter(e.target.value)}
                className="w-full sm:w-auto text-xs font-semibold px-3 py-2.5 min-h-[44px] rounded-xl border border-[#D4DCE6] bg-white text-[#101828] focus:outline-hidden cursor-pointer"
              >
                <option value="All">All Industries</option>
                {availableIndustries.map((ind) => (
                  <option key={ind} value={ind}>
                    {ind}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </ScrollReveal>

        {/* Companies Grid */}
        {filteredCompanies.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E5EAF0] p-8 sm:p-10 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#F1F5FA] text-[#102B4E] flex items-center justify-center mx-auto">
              <Building2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#101828]">No matching companies found</h3>
            <p className="text-xs sm:text-sm text-[#667085] max-w-md mx-auto">
              Try adjusting your search keywords or industry filter to explore our verified hiring partners.
            </p>
            {(search || industryFilter !== 'All') && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setIndustryFilter('All');
                }}
                className="px-4 py-2 min-h-[40px] rounded-xl bg-[#102B4E] text-white text-xs font-semibold hover:bg-[#081D36] transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <StaggerGroup staggerDelay={0.06} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCompanies.map((comp) => {
              const compName = comp.companyName || comp.name || 'Company';
              const companyJobs = jobs.filter((j) => {
                const jComp = j.companyName || '';
                return (
                  (j.employerId === comp.id || (jComp && compName && jComp.toLowerCase() === compName.toLowerCase())) &&
                  j.status === 'published'
                );
              });
              const showLogo = Boolean(comp.logo) && !failedLogos[comp.id];

              return (
                <StaggerItem key={comp.id}>
                  <motion.div
                    whileHover={{ y: -3, transition: { duration: 0.2, ease: EASE_PREMIUM } }}
                    className="bg-white rounded-2xl border border-[#E5EAF0] hover:border-[#102B4E]/30 p-6 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between h-full"
                  >
                    <div>
                      <div className="flex items-start gap-4">
                        {showLogo ? (
                          <img
                            src={comp.logo}
                            alt={compName}
                            onError={() => setFailedLogos((prev) => ({ ...prev, [comp.id]: true }))}
                            className="w-14 h-14 rounded-2xl object-cover border border-[#E5EAF0] shadow-xs shrink-0"
                          />
                        ) : (
                          <div className="w-14 h-14 rounded-2xl bg-[#102B4E] text-white font-bold text-lg flex items-center justify-center shrink-0 shadow-xs">
                            {compName.charAt(0).toUpperCase() || 'C'}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h3 className="text-base font-bold text-[#101828] leading-tight">{compName}</h3>
                            {(comp.verificationStatus === 'verified' || comp.verified) && (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#F1F5FA] text-[#102B4E] text-[10px] font-bold border border-[#D4DCE6]">
                                <CheckCircle2 className="w-3 h-3 text-[#102B4E]" />
                                Verified
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#102B4E] font-medium mt-0.5">{comp.industry || 'Partner Organization'}</p>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#667085] mt-2">
                            {comp.location && (
                              <span className="flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-[#667085]" />
                                {comp.location}
                              </span>
                            )}
                            {(comp.companySize || comp.size) && (
                              <span className="flex items-center gap-1">
                                <Users className="w-3 h-3 text-[#667085]" />
                                {comp.companySize || comp.size}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-[#667085] line-clamp-3 mt-4 leading-relaxed">
                        {comp.about || comp.description || 'Verified hiring partner actively recruiting via ABHI JOBS.'}
                      </p>
                    </div>

                    <div className="pt-4 mt-5 border-t border-[#E5EAF0] flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#102B4E]">
                        <Briefcase className="w-3.5 h-3.5 text-[#102B4E]" />
                        <span>{companyJobs.length} Open Position{companyJobs.length === 1 ? '' : 's'}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => navigate(`/jobs?query=${encodeURIComponent(compName)}`)}
                        className="px-3.5 py-2 min-h-[38px] rounded-lg bg-[#F7F8FA] hover:bg-[#102B4E] text-[#101828] hover:text-white text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-1"
                      >
                        <span>View Jobs</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    </div>
                  </motion.div>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        )}
      </div>
    </div>
  );
};
