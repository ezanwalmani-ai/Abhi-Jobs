import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ScrollReveal, StaggerGroup, StaggerItem, CountUpNumber, EASE_PREMIUM } from '../../lib/motion';
import { useApp } from '../../context/AppContext';
import { Application, Job, CandidateProfile } from '../../types';
import { ScheduleInterviewModal } from '../../components/ScheduleInterviewModal';
import { CandidateProfileModal } from '../../components/CandidateProfileModal';
import {
  Briefcase,
  Users,
  Calendar,
  CheckCircle2,
  PlusCircle,
  Clock,
  Sparkles,
  FileText,
  Video,
  Download,
  ShieldCheck,
  ChevronRight,
  Filter,
} from 'lucide-react';

interface EmployerDashboardProps {
  navigate: (route: string) => void;
}

export const EmployerDashboard: React.FC<EmployerDashboardProps> = ({ navigate }) => {
  const {
    jobs,
    applications,
    updateApplicationStatus,
    candidates,
    interviews,
    currentEmployer,
    currentUser,
    currentRole,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'applicants' | 'jobs' | 'interviews'>('applicants');
  const [filterJobId, setFilterJobId] = useState<string>('All');
  const [filterStatus, setFilterStatus] = useState<string>('All');

  // Modals
  const [selectedAppForSchedule, setSelectedAppForSchedule] = useState<Application | null>(null);
  const [selectedCandidateForProfile, setSelectedCandidateForProfile] = useState<CandidateProfile | null>(null);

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

  const employerInterviews = interviews.filter((iv) => {
    if (currentRole === 'admin') return true;
    return (
      employerJobIds.has(iv.jobId) ||
      (currentEmployer?.id && iv.employerId === currentEmployer.id) ||
      (currentUser?.id && iv.employerId === currentUser.id)
    );
  });

  const avgMatchScore = (() => {
    const scored = employerApplications.filter(
      (a) => typeof a.matchScore === 'number' && !Number.isNaN(a.matchScore)
    );
    if (scored.length === 0) return 0;
    const sum = scored.reduce((acc, a) => acc + (a.matchScore || 0), 0);
    return Math.round(sum / scored.length);
  })();

  // Filtered applications
  const filteredApps = employerApplications.filter((app) => {
    if (filterJobId !== 'All' && app.jobId !== filterJobId) return false;
    if (filterStatus !== 'All' && app.status !== filterStatus) return false;
    return true;
  });

  const orgName = currentEmployer?.companyName || currentEmployer?.name || currentUser?.name || 'Partner Organization';

  const statusOptions = [
    { value: 'All', label: 'All Statuses' },
    { value: 'Applied', label: 'Applied' },
    { value: 'Under Review', label: 'Under Review' },
    { value: 'Shortlisted', label: 'Shortlisted' },
    { value: 'Interview Scheduled', label: 'Interview Scheduled' },
    { value: 'Selected', label: 'Selected / Hired' },
    { value: 'Rejected', label: 'Rejected' },
  ];

  return (
    <div className="min-h-screen bg-[#F3F6FF] py-6 sm:py-8">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Welcome Header */}
        <div className="bg-[#0B43E6] border border-[#1E3A5F] rounded-xl p-5 sm:p-6 text-white shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-white/10 border border-white/15 text-[11px] font-semibold text-white">
                <ShieldCheck className="w-3.5 h-3.5 text-[#0B43E6]" />
                Verified Employer Portal
              </span>
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-bold mt-2">{orgName} &bull; Recruitment Hub</h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
              Manage open positions, review verified candidates, and organize interview stages.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => navigate('/candidates')}
              className="px-4 py-2.5 min-h-[42px] rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-xs sm:text-sm font-semibold backdrop-blur-sm transition-colors cursor-pointer"
            >
              Search Talent Directory
            </button>
            <button
              onClick={() => navigate('/employer/post-job')}
              className="px-4 py-2.5 min-h-[42px] rounded-lg bg-[#0B43E6] hover:bg-[#0835BA] text-white text-xs sm:text-sm font-semibold shadow-xs transition-colors flex items-center gap-2 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Post New Job</span>
            </button>
          </div>
        </div>

        {/* 4 Stats Cards */}
        <StaggerGroup staggerDelay={0.06} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StaggerItem>
            <motion.div
              whileHover={{ y: -3, transition: { duration: 0.2, ease: EASE_PREMIUM } }}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-slate-300 hover:shadow-sm transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">Active Job Listings</span>
                <Briefcase className="w-4 h-4 text-[#0B43E6]" />
              </div>
              <div className="text-2xl font-extrabold text-slate-900 mt-2 font-mono">
                <CountUpNumber target={employerJobs.filter((j) => j.status === 'published').length} duration={800} />
              </div>
              <div className="text-[11px] text-[#0B43E6] mt-1 font-medium">Published &amp; hiring</div>
            </motion.div>
          </StaggerItem>

          <StaggerItem>
            <motion.div
              whileHover={{ y: -3, transition: { duration: 0.2, ease: EASE_PREMIUM } }}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-slate-300 hover:shadow-sm transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">Total Applicants</span>
                <Users className="w-4 h-4 text-blue-700" />
              </div>
              <div className="text-2xl font-extrabold text-slate-900 mt-2 font-mono">
                <CountUpNumber target={employerApplications.length} duration={800} />
              </div>
              <div className="text-[11px] text-blue-700 mt-1 font-medium">Verified candidate profiles</div>
            </motion.div>
          </StaggerItem>

          <StaggerItem>
            <motion.div
              whileHover={{ y: -3, transition: { duration: 0.2, ease: EASE_PREMIUM } }}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-slate-300 hover:shadow-sm transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">Scheduled Interviews</span>
                <Calendar className="w-4 h-4 text-[#0B43E6]" />
              </div>
              <div className="text-2xl font-extrabold text-slate-900 mt-2 font-mono">
                <CountUpNumber target={employerInterviews.length} duration={800} />
              </div>
              <div className="text-[11px] text-[#0B43E6] mt-1 font-medium">Upcoming interview sessions</div>
            </motion.div>
          </StaggerItem>

          <StaggerItem>
            <motion.div
              whileHover={{ y: -3, transition: { duration: 0.2, ease: EASE_PREMIUM } }}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-slate-300 hover:shadow-sm transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">Avg. Match Score</span>
                <Sparkles className="w-4 h-4 text-amber-600" />
              </div>
              <div className="text-2xl font-extrabold text-slate-900 mt-2 font-mono">
                <CountUpNumber target={avgMatchScore} suffix="%" duration={900} />
              </div>
              <div className="text-[11px] text-amber-700 mt-1 font-medium">
                {employerApplications.length > 0 ? 'Skill-qualified talent' : 'Awaiting applicants'}
              </div>
            </motion.div>
          </StaggerItem>
        </StaggerGroup>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-[#DCE6FF] pb-2.5 overflow-x-auto">
          <button
            onClick={() => setActiveTab('applicants')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-[13px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'applicants'
                ? 'bg-[#0B43E6] text-white shadow-xs'
                : 'text-[#566479] hover:text-[#0B43E6] hover:bg-white'
            }`}
          >
            Candidate Applications ({employerApplications.length})
          </button>
          <button
            onClick={() => setActiveTab('jobs')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-[13px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'jobs'
                ? 'bg-[#0B43E6] text-white shadow-xs'
                : 'text-[#566479] hover:text-[#0B43E6] hover:bg-white'
            }`}
          >
            My Job Postings ({employerJobs.length})
          </button>
          <button
            onClick={() => setActiveTab('interviews')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-[13px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'interviews'
                ? 'bg-[#0B43E6] text-white shadow-xs'
                : 'text-[#566479] hover:text-[#0B43E6] hover:bg-white'
            }`}
          >
            Interview Calendar ({employerInterviews.length})
          </button>
        </div>

        {/* TAB 1: APPLICANTS PIPELINE */}
        {activeTab === 'applicants' && (
          <div className="space-y-4">
            {/* Filter controls */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 font-medium">Job:</span>
                  <select
                    value={filterJobId}
                    onChange={(e) => setFilterJobId(e.target.value)}
                    className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-700"
                  >
                    <option value="All">All Jobs</option>
                    {employerJobs.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 font-medium">Stage:</span>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-700"
                  >
                    {statusOptions.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="text-xs text-slate-500 font-medium">
                Showing {filteredApps.length} applicant{filteredApps.length === 1 ? '' : 's'}
              </div>
            </div>

            {/* Applications List */}
            {filteredApps.length === 0 ? (
              <div className="p-5 sm:p-6 text-center bg-white rounded-xl border border-[#DCE6FF] text-sm text-[#778397]">
                No candidate applications match this criteria.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredApps.map((app) => {
                  const candidate = candidates.find((c) => c.id === app.candidateId);

                  return (
                    <div
                      key={app.id}
                      className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-slate-300 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-5 transition-all"
                    >
                      {/* Left info */}
                      <div className="space-y-2">
                        <div className="flex items-center gap-3">
                          <h3
                            onClick={() => candidate && setSelectedCandidateForProfile(candidate)}
                            className="text-base font-bold text-slate-900 hover:text-[#0B43E6] transition-colors cursor-pointer"
                          >
                            {app.candidateName}
                          </h3>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#EEF3FF] text-[#0B43E6] text-[11px] font-bold border border-[#C2D4FF]">
                            <Sparkles className="w-3 h-3 text-[#0B43E6]" />
                            {app.matchScore}% Match
                          </span>
                        </div>

                        <div className="text-xs text-slate-600 flex flex-wrap items-center gap-3">
                          <span className="font-semibold text-slate-800">{app.jobTitle}</span>
                          <span>&bull;</span>
                          <span>Applied on {app.appliedDate}</span>
                          <span>&bull;</span>
                          <span className="flex items-center gap-1 text-slate-500">
                            <FileText className="w-3.5 h-3.5" />
                            {app.resumeName}
                          </span>
                        </div>

                        {app.coverNote && (
                          <p className="text-xs text-slate-500 italic bg-slate-50 p-2.5 rounded-lg border border-slate-100 max-w-2xl leading-relaxed">
                            &ldquo;{app.coverNote}&rdquo;
                          </p>
                        )}
                      </div>

                      {/* Right: Actions & Status dropdown */}
                      <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-end lg:self-auto">
                        {candidate && (
                          <button
                            onClick={() => setSelectedCandidateForProfile(candidate)}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                          >
                            View Profile
                          </button>
                        )}

                        <button
                          onClick={() => setSelectedAppForSchedule(app)}
                          className="px-3 py-1.5 rounded-lg bg-[#EEF3FF] hover:bg-[#FDE8D7] text-[#0B43E6] border border-[#0B43E6]/30 text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <Video className="w-3.5 h-3.5 text-[#0B43E6]" />
                          <span>Schedule Interview</span>
                        </button>

                        {/* Status Select */}
                        <select
                          value={app.status}
                          onChange={(e) => updateApplicationStatus(app.id, e.target.value as any)}
                          className="text-xs font-bold px-3 py-1.5 min-h-[36px] rounded-lg border border-slate-200 bg-white text-slate-800 focus:outline-hidden cursor-pointer"
                        >
                          <option value="Applied">Applied</option>
                          <option value="Under Review">Under Review</option>
                          <option value="Shortlisted">Shortlisted</option>
                          <option value="Interview">Interview</option>
                          <option value="Interview Scheduled">Interview Scheduled</option>
                          <option value="Selected">Selected / Hired</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: MY JOB OPENINGS */}
        {activeTab === 'jobs' && (
          <div className="space-y-4">
            {employerJobs.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {employerJobs.map((job) => (
                  <div key={job.id} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-xs font-bold text-[#0B43E6] uppercase tracking-wider">{job.department}</span>
                        <h3 className="text-base font-bold text-slate-900 mt-1">{job.title}</h3>
                        <p className="text-xs text-slate-500 mt-0.5">{job.location} &bull; {job.workMode}</p>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          job.status === 'published'
                            ? 'bg-[#EEF3FF] text-[#0B43E6] border border-[#C2D4FF]'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {job.status}
                      </span>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700">{job.applicantsCount} Applicants</span>
                      <button
                        onClick={() => navigate(`/jobs/${job.id}`)}
                        className="text-[#0B43E6] hover:text-[#0B43E6] font-semibold cursor-pointer transition-colors"
                      >
                        View Posting
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-xl p-5 sm:p-6 text-center border border-[#DCE6FF] text-xs sm:text-sm text-[#778397] space-y-3">
                <Briefcase className="w-9 h-9 text-[#9AA6B8] mx-auto" />
                <h4 className="text-base font-bold text-[#0B43E6]">No opportunities posted yet</h4>
                <p className="text-[#778397] max-w-sm mx-auto">
                  You haven't posted any job openings. Publish your first opening to attract skill-verified applicants.
                </p>
                <button
                  onClick={() => navigate('/employer/post-job')}
                  className="px-5 py-2.5 rounded-lg bg-[#0B43E6] hover:bg-[#0835BA] text-white font-semibold cursor-pointer transition-colors"
                >
                  + Post New Job
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: INTERVIEW CALENDAR */}
        {activeTab === 'interviews' && (
          <div className="bg-white rounded-xl p-5 sm:p-6 border border-[#DCE6FF] shadow-xs space-y-4">
            <h3 className="text-base font-bold text-slate-900">Upcoming Candidate Interviews</h3>
            {employerInterviews.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No interviews currently scheduled.</p>
            ) : (
              <div className="space-y-3">
                {employerInterviews.map((iv) => {
                  const safeMeetingUrl =
                    iv.meetingLink && /^https?:\/\//i.test(iv.meetingLink.trim())
                      ? iv.meetingLink.trim()
                      : null;
                  return (
                    <div
                      key={iv.id}
                      className="p-4 rounded-2xl border border-[#0B43E6]/30 bg-[#EEF3FF]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-slate-900">{iv.candidateName}</h4>
                          <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-md bg-[#EEF3FF] text-[#0B43E6]">
                            {iv.type}
                          </span>
                        </div>
                        <div className="text-xs text-slate-600 mt-0.5">{iv.jobTitle}</div>
                        <div className="text-xs text-[#0B43E6] font-semibold mt-1">
                          {iv.date || 'Date TBD'} at {iv.time || 'Time TBD'}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {safeMeetingUrl && (
                          <a
                            href={safeMeetingUrl}
                            target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-2 rounded-lg bg-[#0B43E6] hover:bg-[#0A2A73] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>Join Meeting</span>
                        </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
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
    </div>
  );
};
