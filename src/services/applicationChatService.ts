import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
} from 'firebase/firestore';
import {
  auth as firebaseAuth,
  db,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';

export type ApplicationMessageRole = 'candidate' | 'employer' | 'admin';

export interface ApplicationMessage {
  id: string;
  applicationId: string;
  senderUid: string;
  senderName: string;
  senderRole: ApplicationMessageRole;
  text: string;
  createdAt: string;
}

const MAX_MESSAGE_LENGTH = 1500;
const MAX_SENDER_NAME_LENGTH = 120;
const MAX_CHAT_HISTORY = 100;

function normalizeCreatedAt(val: unknown): string {
  if (typeof val === 'string' && val.trim().length > 0) return val;
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (val && typeof val === 'object' && 'toDate' in val && typeof (val as any).toDate === 'function') {
    return (val as any).toDate().toISOString();
  }
  return new Date().toISOString();
}

function buildMessageId(): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `msg_${Date.now()}_${rand}`;
}

export function subscribeApplicationMessages(
  applicationId: string,
  onMessages: (messages: ApplicationMessage[]) => void,
  onError?: (message: string) => void
): () => void {
  const cleanAppId = (applicationId || '').trim();
  if (!cleanAppId || !firebaseAuth.currentUser) {
    onMessages([]);
    return () => {};
  }

  const path = `applications/${cleanAppId}/messages`;
  const q = query(
    collection(db, 'applications', cleanAppId, 'messages'),
    orderBy('createdAt', 'asc'),
    limit(MAX_CHAT_HISTORY)
  );

  return onSnapshot(
    q,
    (snap) => {
      const items: ApplicationMessage[] = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data();
        items.push({
          id: String(d.id || docSnap.id),
          applicationId: String(d.applicationId || cleanAppId),
          senderUid: String(d.senderUid || ''),
          senderName: String(d.senderName || 'ABHI JOBS Member'),
          senderRole:
            d.senderRole === 'employer' || d.senderRole === 'admin'
              ? d.senderRole
              : 'candidate',
          text: String(d.text || ''),
          createdAt: normalizeCreatedAt(d.createdAt),
        });
      });
      onMessages(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch {
        // Logged via structured helper
      }
      const code = (error as any)?.code || '';
      if (code === 'permission-denied') {
        onError?.(
          'Messages are only available to the verified candidate, owning employer, and recruitment admins for this application.'
        );
      } else {
        onError?.('Could not load conversation messages right now. Please try again.');
      }
    }
  );
}

export async function sendApplicationMessage(params: {
  applicationId: string;
  senderName: string;
  senderRole: ApplicationMessageRole;
  text: string;
}): Promise<{ success: boolean; error?: string }> {
  const fbUser = firebaseAuth.currentUser;
  if (!fbUser) {
    return {
      success: false,
      error: 'Please sign in with your verified account to send messages.',
    };
  }
  if (!fbUser.emailVerified) {
    return {
      success: false,
      error: 'Please verify your email address before sending messages.',
    };
  }

  const cleanAppId = params.applicationId.trim();
  const cleanText = params.text.trim().slice(0, MAX_MESSAGE_LENGTH);
  const cleanName = (params.senderName.trim() || fbUser.displayName || 'ABHI JOBS User').slice(
    0,
    MAX_SENDER_NAME_LENGTH
  );

  if (!cleanAppId || !cleanText) {
    return {
      success: false,
      error: 'Please enter a message before sending.',
    };
  }

  const messageId = buildMessageId();
  const path = `applications/${cleanAppId}/messages/${messageId}`;

  try {
    await setDoc(doc(db, 'applications', cleanAppId, 'messages', messageId), {
      id: messageId,
      applicationId: cleanAppId,
      senderUid: fbUser.uid,
      senderName: cleanName,
      senderRole: params.senderRole,
      text: cleanText,
      createdAt: serverTimestamp(),
    });
    return { success: true };
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.CREATE, path);
    } catch {
      // Logged via structured helper
    }
    const code = (error as any)?.code || '';
    if (code === 'permission-denied') {
      return {
        success: false,
        error: 'You do not have permission to post in this application thread.',
      };
    }
    return {
      success: false,
      error: 'Could not send your message. Please try again.',
    };
  }
}
