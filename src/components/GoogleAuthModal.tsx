import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShieldCheck, ExternalLink, ShieldAlert, Check } from 'lucide-react';
import { EASE_PREMIUM } from '../lib/motion';
import { signInWithFirebaseGoogle, FIREBASE_PROJECT_ID } from '../lib/firebase';

interface GoogleAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (googleUser: { name: string; email: string; avatar: string }) => void;
}

export const GoogleAuthModal: React.FC<GoogleAuthModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authStatusMessage, setAuthStatusMessage] = useState('');
  const [showDomainNotice, setShowDomainNotice] = useState(false);
  const [copiedDomain, setCopiedDomain] = useState(false);

  const handleCopyHost = () => {
    const host = typeof window !== 'undefined' ? window.location.hostname : '';
    if (host && navigator.clipboard) {
      navigator.clipboard
        .writeText(host)
        .then(() => {
          setCopiedDomain(true);
          setTimeout(() => setCopiedDomain(false), 2000);
        })
        .catch(() => {});
    }
  };

  const handleTriggerFirebasePopup = async () => {
    setIsAuthenticating(true);
    setShowDomainNotice(false);
    setAuthStatusMessage('Opening secure Google sign-in window...');
    try {
      const fbData = await signInWithFirebaseGoogle();
      setIsAuthenticating(false);
      setAuthStatusMessage('');
      onSuccess({
        name: fbData.name,
        email: fbData.email,
        avatar: fbData.avatar,
      });
      onClose();
    } catch (err: any) {
      setIsAuthenticating(false);
      if (
        err?.code === 'auth/unauthorized-domain' ||
        err?.message?.includes('unauthorized-domain')
      ) {
        setShowDomainNotice(true);
        setAuthStatusMessage('Add this domain in Firebase Console to enable Google Sign-In.');
      } else if (err?.code === 'auth/popup-blocked') {
        setAuthStatusMessage('Your browser blocked the Google popup. Please allow popups and try again.');
      } else if (err?.code === 'auth/popup-closed-by-user') {
        setAuthStatusMessage('Google sign-in window was closed before completing.');
      } else {
        setAuthStatusMessage(err?.message || 'Google sign-in could not be completed. Please try again.');
      }
    }
  };

  const handleCloseModal = () => {
    if (isAuthenticating) return;
    setAuthStatusMessage('');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={handleCloseModal}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.25, ease: EASE_PREMIUM }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-[min(420px,calc(100vw-2rem))] rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-slate-800 flex flex-col max-h-[90vh]"
          >
            {/* Header */}
            <div className="p-5 sm:p-6 border-b border-slate-100 flex items-start justify-between bg-slate-50/50 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-full bg-white shadow-xs border border-slate-200/80 flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-slate-900 leading-tight">Sign in with Google</h3>
                  <p className="text-xs text-slate-500">Continue securely to ABHI JOBS</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCloseModal}
                disabled={isAuthenticating}
                className="text-slate-400 hover:text-slate-600 p-2 rounded-lg transition-colors cursor-pointer disabled:opacity-30 min-w-[40px] min-h-[40px] flex items-center justify-center"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Progress Banner */}
            {isAuthenticating && (
              <div className="bg-blue-50/90 border-b border-blue-100 p-3 flex items-center justify-center gap-2.5 text-xs font-semibold text-blue-700">
                <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin shrink-0" />
                <span>{authStatusMessage || 'Connecting to Google...'}</span>
              </div>
            )}

            {/* Modal Body */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
              <button
                type="button"
                disabled={isAuthenticating}
                onClick={handleTriggerFirebasePopup}
                className="w-full p-3.5 min-h-[56px] rounded-xl bg-blue-50/70 border border-blue-200 hover:bg-blue-100/70 hover:border-blue-300 transition-all flex items-center justify-between group cursor-pointer text-left shadow-xs disabled:opacity-50"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-white border border-blue-100 flex items-center justify-center shrink-0 shadow-xs">
                    <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-blue-900 group-hover:text-blue-950 transition-colors">
                      Continue with Google Account
                    </div>
                    <div className="text-xs text-blue-700">Official Firebase Google Authentication</div>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-blue-600 shrink-0 group-hover:translate-x-0.5 transition-transform" />
              </button>

              {!isAuthenticating && authStatusMessage && !showDomainNotice && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed">
                  {authStatusMessage}
                </div>
              )}

              {showDomainNotice && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-amber-900">
                    <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
                    <span>Domain Authorization Required</span>
                  </div>
                  <p className="text-[11px] text-amber-800 leading-relaxed">
                    Add this host domain to Firebase Console &gt; Authentication &gt; Settings &gt; Authorized domains to enable Google popup sign-in:
                  </p>
                  <div className="flex items-center justify-between gap-2 bg-white px-2.5 py-1.5 rounded-lg border border-amber-200 min-w-0">
                    <code className="text-[11px] font-mono text-slate-800 truncate select-all">
                      {typeof window !== 'undefined' ? window.location.hostname : ''}
                    </code>
                    <button
                      type="button"
                      onClick={handleCopyHost}
                      className="px-2.5 py-1 rounded text-[11px] font-semibold bg-amber-100 hover:bg-amber-200 text-amber-900 shrink-0 cursor-pointer min-h-[30px] inline-flex items-center gap-1"
                    >
                      {copiedDomain ? (
                        <>
                          <Check className="w-3 h-3" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <span>Copy</span>
                      )}
                    </button>
                  </div>
                  {FIREBASE_PROJECT_ID && (
                    <a
                      href={`https://console.firebase.google.com/project/${encodeURIComponent(FIREBASE_PROJECT_ID)}/authentication/settings`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:underline pt-1"
                    >
                      <span>Open Firebase Auth Settings</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              )}

              <div className="pt-2 border-t border-slate-100 space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Protected by verified Google OAuth 2.0</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Google will share your verified name, email address, and profile photo with{' '}
                  <span className="font-semibold text-slate-600">ABHI JOBS</span>.
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
