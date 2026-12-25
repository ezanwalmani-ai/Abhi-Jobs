import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CandidateProfile } from '../types';
import { CourseCertificateRecord } from '../types/learning';
import { EASE_PREMIUM } from '../lib/motion';
import { loadVerifiedCandidateCertificatesForEmployer } from '../services/certificateService';
import { VerifiedCertificatesStrip } from './learning/VerifiedCertificatesStrip';
import {
  X,
  MapPin,
  Briefcase,
  GraduationCap,
  Award,
  Download,
  Mail,
  Phone,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

interface CandidateProfileModalProps {
  candidate: CandidateProfile | null;
  isOpen: boolean;
  onClose: () => void;
  onInvite?: (candidateId: string) => void;
}

export const CandidateProfileModal: React.FC<CandidateProfileModalProps> = ({
  candidate,
  isOpen,
  onClose,
  onInvite,
}) => {
  const lastCandidateRef = useRef<CandidateProfile | null>(candidate);
  if (candidate) lastCandidateRef.current = candidate;
  const activeCandidate = candidate || lastCandidateRef.current;

  const [verifiedCerts, setVerifiedCerts] = useState<CourseCertificateRecord[]>([]);

  const targetCandidateUid = activeCandidate?.userId || activeCandidate?.id || '';

  useEffect(() => {
    if (!isOpen || !targetCandidateUid) {
      setVerifiedCerts([]);
      return;
    }
    let mounted = true;
    loadVerifiedCandidateCertificatesForEmployer(targetCandidateUid).then((list) => {
      if (mounted) setVerifiedCerts(list);
    });
    return () => {
      mounted = false;
    };
  }, [isOpen, targetCandidateUid]);

  return (
    <AnimatePresence>
      {isOpen && activeCandidate && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.28, ease: EASE_PREMIUM }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-2xl max-w-[calc(100vw-2rem)] sm:max-w-3xl w-full overflow-hidden border border-slate-200 max-h-[90vh] flex flex-col"
          >
            {/* Modal Top Banner */}
            <div className="relative h-28 bg-[#0B43E6] p-4 shrink-0">
              <button
                type="button"
                onClick={onClose}
                aria-label="Close candidate profile"
                className="absolute top-4 right-4 min-w-[40px] min-h-[40px] rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Profile Card Header */}
            <div className="px-5 sm:px-6 pb-4 pt-0 relative border-b border-[#DCE6FF] flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 shrink-0">
              <div className="flex items-end gap-4 min-w-0">
                <div className="relative shrink-0">
                  {activeCandidate.avatar ? (
                    <img
                      src={activeCandidate.avatar}
                      alt={activeCandidate.name}
                      className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border-4 border-white shadow-md bg-white"
                    />
                  ) : (
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-slate-100 text-[#0B43E6] flex items-center justify-center font-bold text-2xl border-4 border-white shadow-md">
                      {(activeCandidate.name || 'C').charAt(0)}
                    </div>
                  )}
                  <span
                    className={`absolute bottom-1 right-1 w-4 h-4 rounded-full border-2 border-white ${
                      activeCandidate.availableForOpportunities ? 'bg-[#0B43E6]' : 'bg-slate-400'
                    }`}
                  />
                </div>

                <div className="pt-2 sm:pt-0 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-lg sm:text-xl font-bold text-[#101828] truncate">
                      {activeCandidate.name}
                    </h2>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#EEF3FF] text-[#0B43E6] text-xs font-bold border border-[#C2D4FF]">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#0B43E6]" />
                      ABHI JOBS Talent
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#667085] font-medium mt-0.5 truncate">
                    {activeCandidate.headline}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#667085] mt-1.5">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {activeCandidate.location}
                    </span>
                    <span>&bull;</span>
                    <span>{activeCandidate.yearsOfExperience} years experience</span>
                    <span>&bull;</span>
                    <span className="text-[#0B43E6] font-semibold">Available: {activeCandidate.availability}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {activeCandidate.resumeName && (
                  <a
                    href={activeCandidate.resumeUrl || '#'}
                    download={activeCandidate.resumeName}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl border border-[#DCE6FF] hover:bg-[#F7F8FA] text-[#101828] text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Resume</span>
                  </a>
                )}
                {onInvite && (
                  <button
                    type="button"
                    onClick={() => {
                      onInvite(activeCandidate.id);
                      onClose();
                    }}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0B43E6] hover:bg-[#0835BA] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-white" />
                    <span>Invite to Job</span>
                  </button>
                )}
              </div>
            </div>

            {/* Scrollable Content */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
              {/* Verified Learn with ABHI Certificates (auto-loaded) */}
              {verifiedCerts.length > 0 && (
                <VerifiedCertificatesStrip
                  certificates={verifiedCerts}
                  compact
                  title="Verified Learn with ABHI Certificates"
                />
              )}

              {/* About */}
              {activeCandidate.about && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#667085] mb-2">
                    Professional Summary
                  </h3>
                  <p className="text-xs sm:text-sm text-[#101828] leading-relaxed bg-[#F7F8FA] p-4 rounded-xl border border-[#DCE6FF]">
                    {activeCandidate.about}
                  </p>
                </div>
              )}

              {/* Core Skills */}
              {activeCandidate.skills.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#667085] mb-2.5">
                    Validated Skills
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {activeCandidate.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-3 py-1 rounded-lg bg-[#EEF3FF] text-[#0B43E6] border border-[#C2D4FF]/70 text-xs font-medium flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#0B43E6]" />
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Experience */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#667085] mb-3 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-[#101828]" />
                  <span>Work Experience</span>
                </h3>
                {activeCandidate.experiences.length === 0 ? (
                  <div className="text-xs text-[#667085] italic">
                    No previous employment listed (Fresher graduate).
                  </div>
                ) : (
                  <div className="space-y-4">
                    {activeCandidate.experiences.map((exp) => (
                      <div key={exp.id} className="p-4 rounded-xl border border-[#DCE6FF] bg-white">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h4 className="text-sm font-bold text-[#101828]">{exp.jobTitle}</h4>
                            <div className="text-xs font-semibold text-[#0B43E6] mt-0.5">{exp.company}</div>
                          </div>
                          <span className="text-[11px] text-[#667085] bg-[#F7F8FA] px-2 py-0.5 rounded-md border border-[#DCE6FF]">
                            {exp.startDate} - {exp.current ? 'Present' : exp.endDate}
                          </span>
                        </div>
                        {exp.description && (
                          <p className="text-xs text-[#667085] mt-2 leading-relaxed">{exp.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Education */}
              {activeCandidate.education.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#667085] mb-3 flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5 text-[#101828]" />
                    <span>Education</span>
                  </h3>
                  <div className="space-y-3">
                    {activeCandidate.education.map((edu) => (
                      <div
                        key={edu.id}
                        className="p-4 rounded-xl border border-[#DCE6FF] bg-white flex flex-wrap items-start justify-between gap-2"
                      >
                        <div>
                          <h4 className="text-sm font-bold text-[#101828]">{edu.qualification}</h4>
                          <div className="text-xs text-[#667085] mt-0.5">
                            {edu.fieldOfStudy} &bull; {edu.institution}
                          </div>
                        </div>
                        <span className="text-[11px] text-[#667085] bg-[#F7F8FA] px-2 py-0.5 rounded-md border border-[#DCE6FF]">
                          {edu.startYear} - {edu.endYear}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Additional Certifications */}
              {activeCandidate.certifications.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#667085] mb-3 flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-[#101828]" />
                    <span>Certifications &amp; Accreditations</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {activeCandidate.certifications.map((cert) => (
                      <div
                        key={cert.id}
                        className="p-3.5 rounded-xl border border-[#C2D4FF] bg-[#EEF3FF]/40 flex items-start gap-3"
                      >
                        <Award className="w-5 h-5 text-[#0B43E6] shrink-0 mt-0.5" />
                        <div>
                          <h4 className="text-xs font-bold text-[#101828]">{cert.title}</h4>
                          <div className="text-[11px] text-[#667085]">
                            {cert.issuer} &bull; {cert.issueDate}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-5 sm:px-6 py-3 bg-[#F7F8FA] border-t border-[#DCE6FF] flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#667085] min-w-0">
                <span className="flex items-center gap-1 truncate">
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{activeCandidate.email}</span>
                </span>
                {activeCandidate.phone && (
                  <span className="hidden sm:flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    {activeCandidate.phone}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] px-4 py-1.5 rounded-lg border border-[#DCE6FF] bg-white hover:bg-slate-100 text-[#101828] text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

