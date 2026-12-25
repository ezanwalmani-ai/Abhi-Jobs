import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Application, ApplicationStatus, CandidateProfile } from '../../types';
import { CourseCertificateRecord } from '../../types/learning';
import { ScheduleInterviewModal } from '../../components/ScheduleInterviewModal';
import { CandidateProfileModal } from '../../components/CandidateProfileModal';
import { ApplicationChatPanel } from '../../components/applications/ApplicationChatPanel';
import { loadVerifiedCandidateCertificatesForEmployer } from '../../services/certificateService';
import { Users, Building2, Calendar, Search, MessageSquare, Award } from 'lucide-react';

interface EmployerApplicationsPageProps {
  navigate: (route: string) => void;
}

export const EmployerApplicationsPage: React.FC<EmployerApplicationsPageProps> = ({ navigate }) => {
  const { applications, updateApplicationStatus, candidates, jobs, currentEmployer, currentUser, currentRole } = useApp();
  const [filterJobId, setFilterJobId] = useState<string>('All');
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [selectedAppForSchedule, setSelectedAppForSchedule] = useState<Application | null>(null);
  const [selectedCandidateForProfile, setSelectedCandidateForProfile] = useState<CandidateProfile | null>(null);
  const [chatApp, setChatApp] = useState<Application | null>(null);
  const [certsByCandidateId, setCertsByCandidateId] = useState<Record<string, CourseCertificateRecord[]>>({});

  const employerJobs = jobs.filter((j) => {
    if (currentRole === 'admin') return true;
    const empId = currentEmployer?.id;
    const uid = currentUser?.id;
    return Boolean(
      (empId && j.employerId === empId) ||
        (uid && (j.employerOwnerUid === uid || j.employerId === uid))
    );
  });

  const employerJobIds = new Set(employerJobs.map((j) => j.id));
  const employerApplications = applications.filter((app) => {
    if (currentRole === 'admin') return true;
    return employerJobIds.has(app.jobId);
  });

  const candidateIdsKey = useMemo(() => {
    const unique = Array.from(new Set(employerApplications.map((a) => a.candidateId).filter(Boolean)));
    return unique.sort().join(',');
  }, [employerApplications]);

  useEffect(() => {
    if (!candidateIdsKey || !currentUser) return;
    let active = true;
    const ids = candidateIdsKey.split(',').filter(Boolean);

    Promise.all(
      ids.map(async (cid) => {
        const list = await loadVerifiedCandidateCertificatesForEmployer(cid);
        return [cid, list] as const;
      })
    ).then((entries) => {
      if (!active) return;
      const map: Record<string, CourseCertificateRecord[]> = {};
      entries.forEach(([cid, list]) => {
        if (list.length > 0) map[cid] = list;
      });
      setCertsByCandidateId(map);
    });

    return () => {
      active = false;
    };
  }, [candidateIdsKey, currentUser]);

  const filteredApps = employerApplications.filter((app) => {
    if (filterJobId !== 'All' && app.jobId !== filterJobId) return false;
    if (filterStatus !== 'All' && app.status !== filterStatus) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        (app.candidateName || '').toLowerCase().includes(q) ||
        (app.jobTitle || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  const statusOptions: { value: string; label: string }[] = [
    { value: 'All', label: 'All Statuses' },
    { value: 'Applied', label: 'Applied' },
    { value: 'Under Review', label: 'Under Review' },
    { value: 'Shortlisted', label: 'Shortlisted' },
    { value: 'Interview Scheduled', label: 'Interview Scheduled' },
    { value: 'Selected', label: 'Selected / Hired' },
    { value: 'Rejected', label: 'Rejected' },
  ];

  const handleOpenCandidateProfile = (app: Application) => {
    const matched = candidates.find((c) => c.id === app.candidateId || c.userId === app.candidateId);
    if (matched) {
      setSelectedCandidateForProfile(matched);
      return;
    }
    // Build a clean profile summary from the submitted application snapshot
    setSelectedCandidateForProfile({
      id: app.candidateId,
      userId: app.candidateId,
      candidateCode: app.candidateCode,
      name: app.candidateName,
      email: app.candidateEmail,
      phone: app.candidatePhone || '',
      location: app.candidateLocation || 'India',
      headline: app.candidateHeadline || 'ABHI JOBS Applicant',
      about: app.coverNote || '',
      currentRole: app.candidateHeadline || '',
      desiredRole: app.jobTitle,
      experienceLevel: app.candidateExperienceYears >= 5 ? 'Senior' : app.candidateExperienceYears >= 2 ? 'Mid' : 'Fresher',
      yearsOfExperience: app.candidateExperienceYears || 0,
      preferredLocation: app.candidateLocation || 'India',
      workPreference: 'Hybrid',
      availability: 'Immediate',
      profileVisibility: 'employers_only',
      availableForOpportunities: true,
      skills: Array.isArray(app.candidateSkills) ? app.candidateSkills : [],
      education: [],
      experiences: [],
      certifications: [],
      resumeName: app.resumeName,
      completionPercentage: 70,
      recommendations: [],
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 py-6 sm:py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-800 text-xs font-semibold mb-2">
              <Building2 className="w-3.5 h-3.5 text-slate-700" />
              <span>Employer Journey</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Candidate Applications
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Review received resumes, verify Learn with ABHI credentials, message applicants live, and update hiring stages.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/candidates')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-white border border-slate-300 hover:border-slate-400 text-slate-700 text-xs sm:text-sm font-semibold shadow-xs transition-colors cursor-pointer self-start sm:self-auto shrink-0"
          >
            <Users className="w-4 h-4" />
            <span>Search Talent Pool</span>
          </button>
        </div>

        {/* Filter Toolbar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <div className="relative flex-1 w-full min-w-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search candidate name or role..."
              className="w-full pl-9 pr-3 py-2.5 min-h-[44px] text-xs sm:text-sm bg-slate-50 rounded-xl border border-slate-200 focus:outline-hidden focus:border-slate-600"
            />
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto">
            <select
              value={filterJobId}
              onChange={(e) => setFilterJobId(e.target.value)}
              className="px-3 py-2.5 min-h-[44px] text-xs sm:text-sm bg-slate-50 rounded-xl border border-slate-200 text-slate-700 focus:outline-hidden cursor-pointer"
            >
              <option value="All">All Job Positions</option>
              {employerJobs.map((j) => (
                <option key={j.id} value={j.id}>{j.title}</option>
              ))}
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2.5 min-h-[44px] text-xs sm:text-sm bg-slate-50 rounded-xl border border-slate-200 text-slate-700 focus:outline-hidden cursor-pointer"
            >
              {statusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Applications List */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs divide-y divide-slate-100 overflow-hidden">
          {employerApplications.length === 0 ? (
            <div className="p-8 sm:p-10 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-[#0B43E6] flex items-center justify-center mx-auto">
                <Users className="w-6 h-6 text-[#0B43E6]" />
              </div>
              <div className="space-y-1">
                <p className="text-base font-bold text-[#0B43E6]">No applications received yet</p>
                <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">
                  Candidate submissions for your open positions will appear here once job seekers apply.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('/employer/jobs/new')}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0B43E6] hover:bg-[#0835BA] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                >
                  Post a Job
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/employer/jobs')}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                >
                  View Posted Jobs
                </button>
              </div>
            </div>
          ) : filteredApps.length === 0 ? (
            <div className="p-8 text-center space-y-3">
              <Search className="w-8 h-8 text-slate-300 mx-auto" />
              <div className="space-y-1">
                <p className="text-sm font-bold text-[#0B43E6]">No applications match your filters</p>
                <p className="text-xs text-slate-500">Try clearing your search or switching status filters.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFilterJobId('All');
                  setFilterStatus('All');
                  setSearchQuery('');
                }}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-[#0B43E6] hover:bg-[#0A2A73] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            filteredApps.map((app) => {
              const verifiedCerts = certsByCandidateId[app.candidateId] || [];
              return (
                <div
                  key={app.id}
                  className="p-4 sm:p-6 hover:bg-slate-50/70 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenCandidateProfile(app)}
                        className="text-left font-bold text-slate-900 text-base hover:text-[#0B43E6] transition-colors cursor-pointer"
                      >
                        {app.candidateName}
                      </button>
                      {typeof app.matchScore === 'number' && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold bg-[#EEF3FF] text-[#0B43E6] border border-[#C2D4FF]">
                          {app.matchScore}% Verified Match
                        </span>
                      )}
                      {verifiedCerts.length > 0 && (
                        <button
                          type="button"
                          onClick={() => handleOpenCandidateProfile(app)}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition-colors cursor-pointer"
                        >
                          <Award className="w-3 h-3 text-emerald-700" />
                          <span>
                            {verifiedCerts.length} Verified {verifiedCerts.length === 1 ? 'Certificate' : 'Certificates'}
                          </span>
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                      <span className="text-slate-700 font-medium">Applied for: {app.jobTitle}</span>
                      <span>&bull;</span>
                      <span>Submitted on {app.appliedDate}</span>
                    </div>

                    {Array.isArray(app.candidateSkills) && app.candidateSkills.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {app.candidateSkills.slice(0, 5).map((s) => (
                          <span
                            key={s}
                            className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-medium"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 self-start lg:self-center shrink-0 w-full sm:w-auto">
                    <select
                      aria-label={`Application status for ${app.candidateName}`}
                      value={app.status}
                      onChange={(e) => updateApplicationStatus(app.id, e.target.value as ApplicationStatus)}
                      className="flex-1 sm:flex-none px-3 py-2 min-h-[44px] rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 cursor-pointer focus:outline-hidden"
                    >
                      <option value="Applied">Applied</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Shortlisted">Shortlisted</option>
                      <option value="Interview">Interview</option>
                      <option value="Interview Scheduled">Interview Scheduled</option>
                      <option value="Selected">Selected / Hired</option>
                      <option value="Rejected">Rejected</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => setChatApp(app)}
                      className="px-3.5 py-2 min-h-[44px] rounded-xl border border-[#C2D4FF] bg-[#EEF3FF] hover:bg-[#E5EDF6] text-[#0B43E6] text-xs font-semibold transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-[#0B43E6]" />
                      <span>Messages</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedAppForSchedule(app)}
                      className="px-3.5 py-2 min-h-[44px] rounded-xl bg-[#0B43E6] hover:bg-[#0835BA] text-white text-xs font-semibold transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Interview</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Schedule Interview Modal */}
        <ScheduleInterviewModal
          application={selectedAppForSchedule}
          isOpen={Boolean(selectedAppForSchedule)}
          onClose={() => setSelectedAppForSchedule(null)}
        />

        {/* Candidate Profile Modal */}
        <CandidateProfileModal
          candidate={selectedCandidateForProfile}
          isOpen={Boolean(selectedCandidateForProfile)}
          onClose={() => setSelectedCandidateForProfile(null)}
        />

        {/* Real-time Application Chat Drawer */}
        <ApplicationChatPanel
          applicationId={chatApp?.id || null}
          title={chatApp ? `${chatApp.candidateName}` : 'Messages'}
          subtitle={chatApp ? `${chatApp.jobTitle} · Application #${chatApp.id}` : undefined}
          senderName={currentEmployer?.companyName || currentUser?.name || 'Employer'}
          senderRole={currentRole === 'admin' ? 'admin' : 'employer'}
          isOpen={Boolean(chatApp)}
          onClose={() => setChatApp(null)}
        />
      </div>
    </div>
  );
};

