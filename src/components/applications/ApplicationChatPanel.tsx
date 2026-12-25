import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  MessageSquare,
  Send,
  X,
  AlertCircle,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { EASE_PREMIUM } from '../../lib/motion';
import { auth as firebaseAuth } from '../../lib/firebase';
import {
  ApplicationMessage,
  ApplicationMessageRole,
  sendApplicationMessage,
  subscribeApplicationMessages,
} from '../../services/applicationChatService';

interface ApplicationChatPanelProps {
  applicationId: string | null;
  title: string;
  subtitle?: string;
  senderName: string;
  senderRole: ApplicationMessageRole;
  isOpen: boolean;
  onClose: () => void;
}

const ROLE_LABELS: Record<ApplicationMessageRole, string> = {
  candidate: 'Candidate',
  employer: 'Employer',
  admin: 'ABHI JOBS Team',
};

function formatMessageTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export const ApplicationChatPanel: React.FC<ApplicationChatPanelProps> = ({
  applicationId,
  title,
  subtitle,
  senderName,
  senderRole,
  isOpen,
  onClose,
}) => {
  const [messages, setMessages] = useState<ApplicationMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  const currentUid = firebaseAuth.currentUser?.uid || '';

  useEffect(() => {
    if (!isOpen || !applicationId) return;
    setIsLoading(true);
    setError(null);
    setSendError(null);

    const unsubscribe = subscribeApplicationMessages(
      applicationId,
      (items) => {
        setMessages(items);
        setIsLoading(false);
      },
      (errMsg) => {
        setError(errMsg);
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [isOpen, applicationId]);

  useEffect(() => {
    if (!isOpen) return;
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!applicationId || !draft.trim() || isSending) return;
    setIsSending(true);
    setSendError(null);

    const result = await sendApplicationMessage({
      applicationId,
      senderName,
      senderRole,
      text: draft,
    });

    if (result.success) {
      setDraft('');
    } else if (result.error) {
      setSendError(result.error);
    }
    setIsSending(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && applicationId && (
        <motion.div
          key="app-chat-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center sm:p-4 bg-[#0A2A73]/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="application-chat-title"
        >
          <motion.div
            key="app-chat-modal"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.24, ease: EASE_PREMIUM }}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-xl max-w-[100vw] sm:max-w-[calc(100vw-2rem)] bg-white sm:rounded-2xl rounded-t-2xl shadow-2xl border border-[#DCE6FF] overflow-hidden flex flex-col h-[85vh] sm:h-[620px] max-h-[90vh]"
          >
            {/* Header */}
            <div className="px-4 sm:px-5 py-3.5 bg-[#0B43E6] text-white flex items-center justify-between gap-3 shrink-0 border-b-2 border-[#0B43E6]">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                  <MessageSquare className="w-4 h-4 text-[#0B43E6]" />
                </div>
                <div className="min-w-0">
                  <h2
                    id="application-chat-title"
                    className="text-sm sm:text-base font-bold tracking-tight truncate"
                  >
                    {title}
                  </h2>
                  {subtitle && (
                    <p className="text-[11px] sm:text-xs text-white/75 truncate">
                      {subtitle}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close messages"
                className="min-w-[44px] min-h-[44px] rounded-xl hover:bg-white/10 text-white/80 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Privacy strip */}
            <div className="px-4 sm:px-5 py-2 bg-[#EEF3FF] border-b border-[#DCE6FF] flex items-center gap-2 text-[11px] text-[#0B43E6] shrink-0">
              <ShieldCheck className="w-3.5 h-3.5 text-[#0B43E6] shrink-0" />
              <span className="truncate">
                Private thread for this application only &bull; Live updates via Firestore
              </span>
            </div>

            {/* Message Feed */}
            <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-3 bg-[#F3F6FF]">
              {isLoading ? (
                <div className="h-full flex flex-col items-center justify-center text-[#778397] gap-2 text-xs">
                  <Loader2 className="w-5 h-5 animate-spin text-[#0B43E6]" />
                  <span>Loading conversation...</span>
                </div>
              ) : error ? (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                  <p className="leading-relaxed">{error}</p>
                </div>
              ) : messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center px-4 space-y-2.5">
                  <div className="w-12 h-12 rounded-2xl bg-white border border-[#DCE6FF] flex items-center justify-center text-[#0B43E6]">
                    <MessageSquare className="w-5 h-5 text-[#0B43E6]" />
                  </div>
                  <h3 className="text-sm font-bold text-[#0B43E6]">
                    Start the conversation
                  </h3>
                  <p className="text-xs text-[#778397] max-w-xs leading-relaxed">
                    Share interview availability, ask role-specific questions, or send quick updates right inside this application.
                  </p>
                </div>
              ) : (
                messages.map((msg) => {
                  const isMine = Boolean(currentUid) && msg.senderUid === currentUid;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                    >
                      <div className="flex items-center gap-1.5 mb-1 px-1 text-[11px] text-[#778397]">
                        <span className="font-semibold text-[#253449]">
                          {isMine ? 'You' : msg.senderName}
                        </span>
                        <span>&middot;</span>
                        <span>{ROLE_LABELS[msg.senderRole]}</span>
                      </div>
                      <div
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap break-words shadow-2xs ${
                          isMine
                            ? 'bg-[#0B43E6] text-white rounded-br-sm'
                            : 'bg-white border border-[#DCE6FF] text-[#253449] rounded-bl-sm'
                        }`}
                      >
                        {msg.text}
                      </div>
                      {msg.createdAt && (
                        <span className="text-[10px] text-[#94A3B8] mt-1 px-1">
                          {formatMessageTime(msg.createdAt)}
                        </span>
                      )}
                    </div>
                  );
                })
              )}
              <div ref={endRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSend}
              className="p-3 sm:p-4 bg-white border-t border-[#DCE6FF] space-y-2 shrink-0"
            >
              {sendError && (
                <div className="text-[11px] text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-1.5 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{sendError}</span>
                </div>
              )}

              <div className="flex items-end gap-2">
                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={handleKeyDown}
                  maxLength={1500}
                  rows={2}
                  disabled={Boolean(error) || isSending}
                  placeholder="Write a message... (Enter to send)"
                  className="flex-1 min-w-0 resize-none px-3.5 py-2.5 text-xs sm:text-sm bg-[#F3F6FF] border border-[#DCE6FF] rounded-xl text-[#253449] placeholder:text-[#94A3B8] focus:bg-white focus:outline-hidden focus:border-[#0B43E6] disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={!draft.trim() || isSending || Boolean(error)}
                  aria-label="Send message"
                  className="min-w-[44px] min-h-[44px] px-4 rounded-xl bg-[#0B43E6] hover:bg-[#0835BA] disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0"
                >
                  {isSending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span className="hidden sm:inline">Send</span>
                    </>
                  )}
                </button>
              </div>
              <div className="flex items-center justify-between text-[10px] text-[#94A3B8] px-0.5">
                <span>Shift+Enter for new line</span>
                <span>{draft.length}/1500</span>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
