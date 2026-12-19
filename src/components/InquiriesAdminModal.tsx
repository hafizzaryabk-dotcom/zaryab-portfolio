import { AnimatePresence, motion } from 'framer-motion';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore';
import {
  AlertCircle,
  Loader2,
  LogOut,
  Mail,
  MessageSquare,
  RefreshCw,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ADMIN_EMAIL,
  auth,
  db,
  handleFirestoreError,
  INQUIRY_LIMITS,
  OperationType,
  type InquiryStatus,
} from '../lib/firebase';

interface InquiriesAdminModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
  status: InquiryStatus;
  adminNotes: string;
  createdAt?: Timestamp | null;
}

function formatDate(ts?: Timestamp | null): string {
  if (!ts || typeof ts.toDate !== 'function') return 'Just now';
  try {
    return ts.toDate().toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Unknown date';
  }
}

export function InquiriesAdminModal({ isOpen, onClose }: InquiriesAdminModalProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | InquiryStatus>('all');
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const isAuthorizedAdmin =
    Boolean(user) &&
    user?.emailVerified === true &&
    user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const loadInquiries = useCallback(async () => {
    if (!isAuthorizedAdmin) return;
    setLoading(true);
    setError('');
    const path = 'inquiries';
    try {
      const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));
      const snapshot = await getDocs(q);
      const rows: InquiryRecord[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          name: typeof data.name === 'string' ? data.name : '',
          email: typeof data.email === 'string' ? data.email : '',
          phone: typeof data.phone === 'string' ? data.phone : '',
          service: typeof data.service === 'string' ? data.service : '',
          message: typeof data.message === 'string' ? data.message : '',
          status:
            data.status === 'replied' || data.status === 'archived' ? data.status : 'new',
          adminNotes: typeof data.adminNotes === 'string' ? data.adminNotes : '',
          createdAt: data.createdAt ?? null,
        };
      });
      setInquiries(rows);
      setNotesDraft((prev) => {
        const next: Record<string, string> = { ...prev };
        for (const row of rows) {
          if (next[row.id] === undefined) {
            next[row.id] = row.adminNotes;
          }
        }
        return next;
      });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.LIST, path);
      } catch {
        setError('Could not load inquiries. Please confirm Firestore access and try again.');
      }
    } finally {
      setLoading(false);
    }
  }, [isAuthorizedAdmin]);

  useEffect(() => {
    if (isOpen && authReady && isAuthorizedAdmin) {
      void loadInquiries();
    }
  }, [isOpen, authReady, isAuthorizedAdmin, loadInquiries]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const handleSignIn = async () => {
    setError('');
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      await signInWithPopup(auth, provider);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Google sign-in was cancelled or failed.'
      );
    }
  };

  const handleSignOut = async () => {
    setError('');
    setInquiries([]);
    await signOut(auth);
  };

  const handleUpdateInquiry = async (
    id: string,
    nextStatus: InquiryStatus,
    nextNotes: string
  ) => {
    setSavingId(id);
    setError('');
    const trimmedNotes = nextNotes.trim().slice(0, INQUIRY_LIMITS.MAX_ADMIN_NOTES);
    const path = `inquiries/${id}`;
    try {
      await updateDoc(doc(db, 'inquiries', id), {
        status: nextStatus,
        adminNotes: trimmedNotes,
        updatedAt: serverTimestamp(),
      });
      setInquiries((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status: nextStatus, adminNotes: trimmedNotes } : item
        )
      );
      setNotesDraft((prev) => ({ ...prev, [id]: trimmedNotes }));
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, path);
      } catch {
        setError('Could not update this inquiry. Please try again.');
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    setSavingId(id);
    setError('');
    const path = `inquiries/${id}`;
    try {
      await deleteDoc(doc(db, 'inquiries', id));
      setInquiries((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, path);
      } catch {
        setError('Could not delete this inquiry. Please try again.');
      }
    } finally {
      setSavingId(null);
    }
  };

  const filteredInquiries = useMemo(() => {
    if (statusFilter === 'all') return inquiries;
    return inquiries.filter((item) => item.status === statusFilter);
  }, [inquiries, statusFilter]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-inbox-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 sm:p-6"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.26, ease: [0.25, 0.1, 0.25, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[32px] border-2 border-[#D7E2EA]/75 bg-[#0C0C0C] p-6 sm:p-8 text-[#D7E2EA]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close inquiries inbox"
              className="cursor-pointer absolute top-6 right-6 flex h-10 w-10 items-center justify-center rounded-full border border-[#D7E2EA]/30 text-[#D7E2EA] hover:bg-[#D7E2EA]/10 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="pr-12 mb-6">
              <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#D7E2EA]/55 mb-2">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Owner Access Only
              </div>
              <h2
                id="admin-inbox-title"
                className="hero-heading font-black uppercase text-3xl sm:text-4xl tracking-tight leading-none"
              >
                Client Inquiries
              </h2>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-2xl border border-red-400/40 bg-red-500/10 p-4 text-sm text-red-100"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-300" />
                <p>{error}</p>
              </div>
            )}

            {!authReady ? (
              <div className="py-12 flex items-center justify-center gap-2 text-sm text-[#D7E2EA]/70">
                <Loader2 className="h-4 w-4 animate-spin" />
                Checking authentication...
              </div>
            ) : !user ? (
              <div className="py-10 flex flex-col items-center text-center gap-5">
                <p className="text-sm sm:text-base text-[#D7E2EA]/75 max-w-md leading-relaxed">
                  Sign in with the verified portfolio owner Google account ({ADMIN_EMAIL}) to view and manage saved client inquiries.
                </p>
                <button
                  type="button"
                  onClick={() => void handleSignIn()}
                  className="contact-btn cursor-pointer rounded-full px-8 py-3 text-xs sm:text-sm font-medium uppercase tracking-widest text-white"
                >
                  Sign In with Google
                </button>
              </div>
            ) : !isAuthorizedAdmin ? (
              <div className="py-10 flex flex-col items-center text-center gap-4">
                <p className="text-sm sm:text-base text-red-200 max-w-md leading-relaxed">
                  Signed in as <strong>{user.email}</strong>, which is not authorized to view private client inquiries. Please sign in with {ADMIN_EMAIL}.
                </p>
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  className="cursor-pointer inline-flex items-center gap-2 rounded-full border border-[#D7E2EA]/40 px-6 py-2.5 text-xs uppercase tracking-widest hover:bg-[#D7E2EA]/10 transition-colors"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D7E2EA]/15 pb-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {(['all', 'new', 'replied', 'archived'] as const).map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setStatusFilter(tab)}
                        className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs uppercase tracking-widest transition-colors border ${
                          statusFilter === tab
                            ? 'border-[#D7E2EA] bg-[#D7E2EA] text-[#0C0C0C] font-medium'
                            : 'border-[#D7E2EA]/25 text-[#D7E2EA]/75 hover:border-[#D7E2EA]/60'
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => void loadInquiries()}
                      disabled={loading}
                      className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-[#D7E2EA]/30 px-3.5 py-1.5 text-xs uppercase tracking-widest hover:bg-[#D7E2EA]/10 disabled:opacity-50"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                      Refresh
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleSignOut()}
                      className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-[#D7E2EA]/30 px-3.5 py-1.5 text-xs uppercase tracking-widest hover:bg-[#D7E2EA]/10"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign Out
                    </button>
                  </div>
                </div>

                {loading && inquiries.length === 0 ? (
                  <div className="py-12 flex items-center justify-center gap-2 text-sm text-[#D7E2EA]/70">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading saved inquiries...
                  </div>
                ) : filteredInquiries.length === 0 ? (
                  <div className="py-12 text-center text-sm text-[#D7E2EA]/60">
                    No {statusFilter === 'all' ? '' : `${statusFilter} `}inquiries found.
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    {filteredInquiries.map((item) => {
                      const draft = notesDraft[item.id] ?? item.adminNotes;
                      const isBusy = savingId === item.id;
                      const waDigits = item.phone.replace(/[^\d]/g, '');

                      return (
                        <article
                          key={item.id}
                          className="rounded-2xl border border-[#D7E2EA]/20 bg-[#121212] p-5 flex flex-col gap-4"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                            <div>
                              <h3 className="text-lg font-medium text-[#D7E2EA]">{item.name}</h3>
                              <p className="text-xs uppercase tracking-widest text-[#D7E2EA]/55 mt-0.5">
                                {item.service} · {formatDate(item.createdAt)}
                              </p>
                              <div className="flex flex-wrap items-center gap-4 text-xs text-[#D7E2EA]/80 mt-2">
                                <a
                                  href={`mailto:${encodeURIComponent(item.email)}`}
                                  className="inline-flex items-center gap-1.5 hover:text-white underline underline-offset-4"
                                >
                                  <Mail className="h-3.5 w-3.5" />
                                  {item.email}
                                </a>
                                {item.phone && (
                                  <span>{item.phone}</span>
                                )}
                                {waDigits.length >= 10 && (
                                  <a
                                    href={`https://wa.me/${waDigits}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-emerald-300 hover:text-emerald-200 underline underline-offset-4"
                                  >
                                    <MessageSquare className="h-3.5 w-3.5" />
                                    WhatsApp
                                  </a>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <select
                                aria-label={`Status for ${item.name}`}
                                value={item.status}
                                disabled={isBusy}
                                onChange={(e) =>
                                  void handleUpdateInquiry(
                                    item.id,
                                    e.target.value as InquiryStatus,
                                    draft
                                  )
                                }
                                className="rounded-xl border border-[#D7E2EA]/30 bg-[#0C0C0C] px-3 py-1.5 text-xs uppercase tracking-wider text-[#D7E2EA] focus:outline-none focus:border-[#D7E2EA]"
                              >
                                <option value="new">New</option>
                                <option value="replied">Replied</option>
                                <option value="archived">Archived</option>
                              </select>

                              {confirmDeleteId === item.id ? (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => void handleDeleteInquiry(item.id)}
                                  className="cursor-pointer rounded-xl border border-red-400/60 bg-red-500/20 px-3 py-1.5 text-xs uppercase tracking-wider text-red-100 hover:bg-red-500/30"
                                >
                                  Confirm
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  aria-label={`Delete inquiry from ${item.name}`}
                                  onClick={() => setConfirmDeleteId(item.id)}
                                  className="cursor-pointer rounded-xl border border-[#D7E2EA]/20 p-1.5 text-[#D7E2EA]/60 hover:text-red-300 hover:border-red-400/40"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              )}
                            </div>
                          </div>

                          <p className="text-sm text-[#D7E2EA]/85 leading-relaxed whitespace-pre-wrap rounded-xl bg-black/30 p-3.5 border border-[#D7E2EA]/10">
                            {item.message}
                          </p>

                          <div className="flex flex-col sm:flex-row gap-2.5">
                            <input
                              type="text"
                              maxLength={INQUIRY_LIMITS.MAX_ADMIN_NOTES}
                              value={draft}
                              onChange={(e) =>
                                setNotesDraft((prev) => ({
                                  ...prev,
                                  [item.id]: e.target.value,
                                }))
                              }
                              placeholder="Internal follow-up note..."
                              className="flex-1 rounded-xl border border-[#D7E2EA]/20 bg-white/5 px-3.5 py-2 text-xs text-[#D7E2EA] placeholder:text-[#D7E2EA]/35 focus:border-[#D7E2EA] focus:outline-none"
                            />
                            <button
                              type="button"
                              disabled={isBusy || draft.trim() === item.adminNotes}
                              onClick={() =>
                                void handleUpdateInquiry(item.id, item.status, draft)
                              }
                              className="cursor-pointer rounded-xl border border-[#D7E2EA]/35 px-4 py-2 text-xs uppercase tracking-widest hover:bg-[#D7E2EA]/10 disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                              {isBusy ? 'Saving...' : 'Save Note'}
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
