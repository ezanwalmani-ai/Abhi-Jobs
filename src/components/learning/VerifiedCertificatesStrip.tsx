import React from 'react';
import { Award, CheckCircle2, ExternalLink, ShieldCheck } from 'lucide-react';
import { CourseCertificateRecord } from '../../types/learning';

interface VerifiedCertificatesStripProps {
  certificates: CourseCertificateRecord[];
  title?: string;
  subtitle?: string;
  compact?: boolean;
  emptyMessage?: string;
  onExploreCourses?: () => void;
}

function formatIssueDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export const VerifiedCertificatesStrip: React.FC<VerifiedCertificatesStripProps> = ({
  certificates,
  title = 'Verified Learn with ABHI Certificates',
  subtitle,
  compact = false,
  emptyMessage,
  onExploreCourses,
}) => {
  const validCerts = certificates.filter((c) => c.status === 'valid');

  if (validCerts.length === 0) {
    if (!emptyMessage) return null;
    return (
      <div className="p-4 sm:p-5 rounded-xl bg-[#F3F6FF] border border-dashed border-[#C2D4FF] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-white border border-[#DCE6FF] flex items-center justify-center shrink-0">
            <Award className="w-4 h-4 text-[#0B43E6]" />
          </div>
          <div className="min-w-0">
            <h4 className="text-xs sm:text-sm font-bold text-[#0B43E6]">{title}</h4>
            <p className="text-xs text-[#778397] mt-0.5 leading-relaxed">{emptyMessage}</p>
          </div>
        </div>
        {onExploreCourses && (
          <button
            type="button"
            onClick={onExploreCourses}
            className="min-h-[40px] px-4 py-2 rounded-lg bg-[#0B43E6] hover:bg-[#0A2A73] text-white text-xs font-semibold transition-colors cursor-pointer shrink-0 self-start sm:self-center"
          >
            Explore Courses
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <ShieldCheck className="w-4 h-4 text-[#0B43E6] shrink-0" />
          <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#0B43E6]">
            {title}
          </h3>
          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
            {validCerts.length} Verified
          </span>
        </div>
        {subtitle && (
          <p className="text-[11px] text-[#778397]">{subtitle}</p>
        )}
      </div>

      <div
        className={`grid gap-3 ${
          compact ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
        }`}
      >
        {validCerts.map((cert) => (
          <div
            key={`${cert.courseId}-${cert.certificateId}`}
            className="p-3.5 rounded-xl border border-[#C2D4FF] bg-[#EEF3FF]/60 hover:bg-[#EEF3FF] transition-colors flex flex-col justify-between gap-2.5 min-w-0"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-[#0B43E6] text-white flex items-center justify-center shrink-0 mt-0.5">
                <Award className="w-4 h-4 text-[#0B43E6]" />
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-xs sm:text-sm font-bold text-[#0B43E6] leading-snug line-clamp-2">
                  {cert.courseTitle}
                </h4>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1 text-[11px] text-[#667085]">
                  <span>Issued {formatIssueDate(cert.issuedAt || cert.completionDate)}</span>
                  {typeof cert.finalAssessmentScore === 'number' && (
                    <span className="inline-flex items-center gap-0.5 text-emerald-700 font-semibold">
                      <CheckCircle2 className="w-3 h-3" />
                      {cert.finalAssessmentScore}%
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#C2D4FF]/70">
              <span className="text-[10px] font-mono text-[#667085] truncate">
                {cert.certificateId}
              </span>
              <a
                href={`/verify-certificate/${encodeURIComponent(cert.certificateId)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0B43E6] hover:text-[#0B43E6] transition-colors shrink-0"
              >
                <span>Verify</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
