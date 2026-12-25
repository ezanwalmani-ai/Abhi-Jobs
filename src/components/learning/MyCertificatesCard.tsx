import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Eye,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { CourseCertificateRecord } from '../../types/learning';
import { loadCandidateCertificates } from '../../services/certificateService';
import {
  CertificateApprovalRequestRecord,
  listCandidateCertificateRequestsFromFirestore,
} from '../../services/recruitmentFirestoreService';
import {
  downloadCertificatePdf,
  formatCertificateDate,
} from '../../services/certificatePdfGenerator';
import { CertificateViewerModal } from './CertificateDocument';
import {
  cleanupOwnLegacyCourseRecords,
  purgeLegacyLocalLearningData,
} from '../../services/learningResetService';

interface MyCertificatesCardProps {
  userId: string;
  navigate: (route: string) => void;
  /** Optional external certificates list if already loaded by parent */
  certificatesOverride?: CourseCertificateRecord[];
  /** Optional external certificate approval requests list if already loaded by parent */
  certRequestsOverride?: CertificateApprovalRequestRecord[];
}

export const MyCertificatesCard: React.FC<MyCertificatesCardProps> = ({
  userId,
  navigate,
  certificatesOverride,
  certRequestsOverride,
}) => {
  const [certificates, setCertificates] = useState<CourseCertificateRecord[]>(
    certificatesOverride || []
  );
  const [certRequests, setCertRequests] = useState<CertificateApprovalRequestRecord[]>(
    certRequestsOverride || []
  );
  const [isLoading, setIsLoading] = useState(!certificatesOverride);
  const [viewingCert, setViewingCert] = useState<CourseCertificateRecord | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [copiedCertId, setCopiedCertId] = useState<string | null>(null);

  useEffect(() => {
    if (certificatesOverride && certRequestsOverride) {
      setCertificates(certificatesOverride);
      setCertRequests(certRequestsOverride);
      setIsLoading(false);
      return;
    }

    let active = true;
    if (!certificatesOverride) {
      setIsLoading(true);
    }
    purgeLegacyLocalLearningData(false);

    cleanupOwnLegacyCourseRecords(userId)
      .catch(() => 0)
      .then(() =>
        Promise.all([
          certificatesOverride
            ? Promise.resolve({ certificates: certificatesOverride })
            : loadCandidateCertificates(userId),
          certRequestsOverride
            ? Promise.resolve(certRequestsOverride)
            : listCandidateCertificateRequestsFromFirestore(userId).catch(() => []),
        ])
      )
      .then(([certRes, reqs]) => {
        if (!active) return;
        setCertificates(certRes.certificates);
        setCertRequests(reqs);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [userId, certificatesOverride, certRequestsOverride]);

  const issuedCourseIds = useMemo(
    () => new Set(certificates.map((c) => c.courseId)),
    [certificates]
  );

  // Show requests that don't already appear as an issued certificate card
  const activeRequests = useMemo(
    () =>
      certRequests.filter(
        (req) => req.status !== 'approved' || !issuedCourseIds.has(req.courseId)
      ),
    [certRequests, issuedCourseIds]
  );

  const handleDownloadPdf = async (cert: CourseCertificateRecord) => {
    if (downloadingId) return;
    setDownloadingId(cert.certificateId);
    try {
      await downloadCertificatePdf(cert);
    } finally {
      setDownloadingId(null);
    }
  };

  const handleCopyVerifyLink = async (certificateId: string) => {
    const url = `${window.location.origin}/verify-certificate/${certificateId}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedCertId(certificateId);
      setTimeout(() => {
        setCopiedCertId((prev) => (prev === certificateId ? null : prev));
      }, 2200);
    } catch {
      // Clipboard API unavailable in restricted contexts — open verify page directly instead
      navigate(`/verify-certificate/${certificateId}`);
    }
  };

  const hasContent = certificates.length > 0 || activeRequests.length > 0;

  return (
    <>
      <section
        aria-label="My Certificates"
        className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4 min-w-0"
      >
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2 min-w-0">
            <Award className="w-4 h-4 text-[#C59B43] shrink-0" />
            <h2 className="text-sm sm:text-base font-bold text-[#102B4E] truncate">
              My Certificates
            </h2>
          </div>

          <button
            type="button"
            onClick={() => navigate('/verify-certificate')}
            className="text-xs font-semibold text-[#566479] hover:text-[#102B4E] inline-flex items-center gap-1 transition-colors cursor-pointer shrink-0 min-h-[32px]"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#102B4E]" />
            <span>Verify ID</span>
          </button>
        </div>

        {isLoading ? (
          <div className="py-6 text-center text-xs text-[#778397]">
            Loading your certificates...
          </div>
        ) : hasContent ? (
          <div className="space-y-4">
            {certificates.length > 0 && (
              <div className="space-y-3">
                {certificates.map((cert) => {
                  const isThisDownloading = downloadingId === cert.certificateId;
                  const isCopied = copiedCertId === cert.certificateId;
                  return (
                    <div
                      key={cert.certificateId}
                      className="p-4 rounded-2xl border border-[#E5EAF0] bg-[#FAFBFD] space-y-3 min-w-0"
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="min-w-0 space-y-1">
                          <h3 className="text-xs sm:text-sm font-bold text-[#102B4E] leading-snug break-words">
                            {cert.courseTitle}
                          </h3>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#566479] tabular-nums">
                            <span>Issued {formatCertificateDate(cert.completionDate)}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-[#102B4E] break-all">
                              {cert.certificateId}
                            </span>
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 shrink-0 pt-0.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Verified</span>
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() => setViewingCert(cert)}
                          className="min-h-[42px] px-3 py-2 rounded-xl bg-[#102B4E] hover:bg-[#081D36] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#C59B43] shrink-0" />
                          <span>View</span>
                        </button>

                        <button
                          type="button"
                          disabled={isThisDownloading}
                          onClick={() => void handleDownloadPdf(cert)}
                          className="min-h-[42px] px-3 py-2 rounded-xl bg-white border border-[#D4DCE6] hover:border-[#102B4E] text-[#102B4E] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors disabled:opacity-60"
                        >
                          {isThisDownloading ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                          ) : (
                            <Download className="w-3.5 h-3.5 shrink-0" />
                          )}
                          <span>{isThisDownloading ? 'Preparing...' : 'PDF'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleCopyVerifyLink(cert.certificateId)}
                          className="min-h-[42px] px-3 py-2 rounded-xl bg-white border border-[#D4DCE6] hover:border-[#102B4E] text-[#102B4E] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              <span className="text-emerald-700">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 shrink-0" />
                              <span>Copy Link</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {activeRequests.length > 0 && (
              <div className="space-y-2.5 pt-2 border-t border-slate-100">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#778397]">
                  Certificate Requests ({activeRequests.length})
                </p>
                <div className="space-y-2">
                  {activeRequests.map((req) => {
                    const isRejected = req.status === 'rejected';
                    const isApproved = req.status === 'approved';
                    return (
                      <div
                        key={req.id}
                        className={`p-3.5 rounded-2xl border space-y-1.5 ${
                          isRejected
                            ? 'border-red-200 bg-red-50/40'
                            : isApproved
                            ? 'border-emerald-200 bg-emerald-50/40'
                            : 'border-amber-200 bg-amber-50/40'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="text-xs sm:text-sm font-bold text-[#102B4E] truncate">
                              {req.courseTitle}
                            </h3>
                            <p className="text-[11px] text-[#566479] tabular-nums mt-0.5">
                              Requested {formatCertificateDate(req.requestedAt)} ·{' '}
                              {req.completedLessonsCount} lessons completed
                            </p>
                          </div>
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-semibold shrink-0 ${
                              isRejected
                                ? 'text-red-700'
                                : isApproved
                                ? 'text-emerald-700'
                                : 'text-amber-800'
                            }`}
                          >
                            {isRejected ? (
                              <>
                                <AlertCircle className="w-3.5 h-3.5" />
                                <span>Not Approved</span>
                              </>
                            ) : isApproved ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Approved</span>
                              </>
                            ) : (
                              <>
                                <Clock className="w-3.5 h-3.5" />
                                <span>Pending Review</span>
                              </>
                            )}
                          </span>
                        </div>
                        {req.reviewNote && (
                          <p className="text-[11px] text-[#404F64] bg-white/80 rounded-lg px-2.5 py-1.5 border border-slate-200/70">
                            <span className="font-semibold text-[#102B4E]">Reviewer note:</span>{' '}
                            {req.reviewNote}
                          </p>
                        )}
                        {req.issuedCertificateId && (
                          <button
                            type="button"
                            onClick={() => navigate(`/verify-certificate/${req.issuedCertificateId}`)}
                            className="text-[11px] font-semibold text-[#102B4E] underline underline-offset-2 hover:text-[#F47A24] cursor-pointer"
                          >
                            Verify ID: {req.issuedCertificateId}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="p-5 rounded-2xl border border-dashed border-[#D4DCE6] bg-[#FAFBFD] text-center space-y-2.5">
            <div className="w-10 h-10 mx-auto rounded-xl bg-white border border-[#E5EAF0] flex items-center justify-center text-[#102B4E]">
              <Award className="w-5 h-5 text-[#C59B43]" />
            </div>
            <div className="space-y-1">
              <p className="text-xs sm:text-sm font-bold text-[#102B4E]">
                No certificates earned yet
              </p>
              <p className="text-[11px] text-[#566479] leading-relaxed max-w-xs mx-auto">
                Complete all required lessons, module quizzes, and pass the final assessment with at least 70% to earn an official ABHI JOBS certificate.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/learning')}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#102B4E] hover:bg-[#081D36] text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              Browse Free Courses
            </button>
          </div>
        )}
      </section>

      <CertificateViewerModal
        certificate={viewingCert}
        onClose={() => setViewingCert(null)}
        onVerifyCertificate={(certId) => navigate(`/verify-certificate/${certId}`)}
      />
    </>
  );
};

export default MyCertificatesCard;
