import { AnimatePresence, motion } from 'framer-motion';
import { collection, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { AlertCircle, Check, Loader2, MapPin, Phone, Send, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  db,
  handleFirestoreError,
  INQUIRY_EMAIL_REGEX,
  INQUIRY_LIMITS,
  OperationType,
  SERVICE_OPTIONS,
} from '../lib/firebase';

interface ContactModalProps {
  isOpen: boolean;
  defaultService?: string;
  onClose: () => void;
}

const WHATSAPP_FALLBACK =
  'https://wa.me/923352922493?text=Hello%20Zaryab%2C%20I%20visited%20your%20portfolio%20website%20and%20would%20like%20to%20discuss%20a%20project%20or%20professional%20opportunity.';

type SubmitStatus = 'idle' | 'submitting' | 'sent' | 'error';

export function ContactModal({ isOpen, defaultService, onClose }: ContactModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState<string>(SERVICE_OPTIONS[0]);
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const [errorLines, setErrorLines] = useState<string[]>([]);
  const [savedInquiryId, setSavedInquiryId] = useState('');
  const [emailReceiptId, setEmailReceiptId] = useState('');

  useEffect(() => {
    if (
      defaultService &&
      (SERVICE_OPTIONS as readonly string[]).includes(defaultService)
    ) {
      setService(defaultService);
    }
  }, [defaultService, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && status !== 'submitting') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose, status]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === 'submitting') return;

    // Quietly reject bot submissions hitting hidden honeypot field
    if (website.trim().length > 0) {
      setStatus('error');
      setErrorLines(['Submission rejected.']);
      return;
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();
    const cleanMessage = message.trim();

    if (
      cleanName.length < INQUIRY_LIMITS.MIN_NAME ||
      cleanName.length > INQUIRY_LIMITS.MAX_NAME
    ) {
      setStatus('error');
      setErrorLines([
        `Please enter your full name (${INQUIRY_LIMITS.MIN_NAME}–${INQUIRY_LIMITS.MAX_NAME} characters).`,
      ]);
      return;
    }

    if (
      cleanEmail.length < INQUIRY_LIMITS.MIN_EMAIL ||
      cleanEmail.length > INQUIRY_LIMITS.MAX_EMAIL ||
      !INQUIRY_EMAIL_REGEX.test(cleanEmail)
    ) {
      setStatus('error');
      setErrorLines(['Please enter a valid email address so I can reply.']);
      return;
    }

    if (cleanPhone.length > INQUIRY_LIMITS.MAX_PHONE) {
      setStatus('error');
      setErrorLines(['Phone / WhatsApp number is too long.']);
      return;
    }

    if (!(SERVICE_OPTIONS as readonly string[]).includes(service)) {
      setStatus('error');
      setErrorLines(['Please select a valid service category.']);
      return;
    }

    if (
      cleanMessage.length < INQUIRY_LIMITS.MIN_MESSAGE ||
      cleanMessage.length > INQUIRY_LIMITS.MAX_MESSAGE
    ) {
      setStatus('error');
      setErrorLines([
        `Please write between ${INQUIRY_LIMITS.MIN_MESSAGE} and ${INQUIRY_LIMITS.MAX_MESSAGE} characters about your inquiry.`,
      ]);
      return;
    }

    setStatus('submitting');
    setErrorLines([]);
    setSavedInquiryId('');
    setEmailReceiptId('');

    // Step 1: Permanently save inquiry to Firestore
    const inquiryRef = doc(collection(db, 'inquiries'));
    let dbSaved = false;
    let dbError = '';

    try {
      await setDoc(inquiryRef, {
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        service,
        message: cleanMessage,
        status: 'new',
        source: 'portfolio',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      dbSaved = true;
      setSavedInquiryId(inquiryRef.id);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `inquiries/${inquiryRef.id}`);
      } catch {
        dbError = 'Database save failed (Firestore rejected or could not be reached).';
      }
    }

    // Step 2: Deliver inquiry via Resend serverless endpoint (/api/contact)
    let emailSent = false;
    let emailError = '';
    let messageId = '';

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          service,
          message: cleanMessage,
          inquiryId: dbSaved ? inquiryRef.id : '',
          website,
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      const data = contentType.includes('application/json')
        ? ((await response.json()) as {
            ok?: boolean;
            emailSent?: boolean;
            messageId?: string;
            error?: string;
          })
        : null;

      if (!response.ok || !data?.ok || !data?.emailSent) {
        emailError =
          data?.error ||
          'Email delivery was not confirmed. Make sure /api/contact is deployed on Vercel with RESEND_API_KEY, CONTACT_TO_EMAIL, and CONTACT_FROM_EMAIL configured.';
      } else {
        emailSent = true;
        messageId = data.messageId || '';
        setEmailReceiptId(messageId);
      }
    } catch {
      emailError = 'Could not reach the /api/contact email endpoint.';
    }

    // Only report full success when BOTH permanent database save AND email delivery succeed
    if (dbSaved && emailSent) {
      setStatus('sent');
      return;
    }

    const lines: string[] = [];
    if (dbSaved) {
      lines.push(`Database: Saved permanently (Inquiry ID: ${inquiryRef.id}).`);
    } else {
      lines.push(`Database: ${dbError}`);
    }
    if (emailSent) {
      lines.push(
        messageId
          ? `Email: Delivered via Resend (Ref: ${messageId}).`
          : 'Email: Delivered via Resend.'
      );
    } else {
      lines.push(`Email: ${emailError}`);
    }

    setErrorLines(lines);
    setStatus('error');
  };

  const handleResetAndClose = () => {
    if (status === 'submitting') return;
    if (status === 'sent') {
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
      setWebsite('');
      setSavedInquiryId('');
      setEmailReceiptId('');
    }
    setStatus('idle');
    setErrorLines([]);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 sm:p-6"
          onClick={handleResetAndClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.28, ease: [0.25, 0.1, 0.25, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-[36px] border-2 border-[#D7E2EA]/80 bg-[#0C0C0C] p-6 sm:p-10 text-[#D7E2EA]"
          >
            <button
              type="button"
              onClick={handleResetAndClose}
              aria-label="Close contact dialog"
              className="cursor-pointer absolute top-6 right-6 flex h-10 w-10 items-center justify-center rounded-full border border-[#D7E2EA]/30 text-[#D7E2EA] hover:bg-[#D7E2EA]/10 transition-colors focus-visible:outline-2 focus-visible:outline-[#D7E2EA]"
            >
              <X className="h-5 w-5" />
            </button>

            {status === 'sent' ? (
              <div className="py-10 flex flex-col items-center text-center gap-5">
                <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#D7E2EA] text-[#D7E2EA]">
                  <Check className="h-7 w-7" />
                </div>
                <h2
                  id="contact-modal-title"
                  className="hero-heading font-black uppercase text-3xl sm:text-4xl tracking-tight leading-none"
                >
                  Saved &amp; Delivered
                </h2>
                <p className="text-[#D7E2EA]/75 font-light max-w-sm leading-relaxed">
                  Thank you, {name}. Your {service.toLowerCase()} inquiry has been saved permanently and delivered by email. Zaryab Khan will reply to {email}.
                </p>
                <div className="flex flex-col gap-1 text-xs text-[#D7E2EA]/45 tabular-nums">
                  {savedInquiryId && <span>Inquiry ID: {savedInquiryId}</span>}
                  {emailReceiptId && <span>Email Ref: {emailReceiptId}</span>}
                </div>
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="cursor-pointer mt-2 rounded-full border-2 border-[#D7E2EA] px-8 py-3 text-sm font-medium uppercase tracking-widest text-[#D7E2EA] hover:bg-[#D7E2EA]/10 transition-colors"
                >
                  Back to Portfolio
                </button>
              </div>
            ) : (
              <div>
                <h2
                  id="contact-modal-title"
                  className="hero-heading font-black uppercase text-4xl sm:text-5xl tracking-tight leading-none mb-2"
                >
                  Start a Project
                </h2>
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-5 text-xs sm:text-sm text-[#D7E2EA]/70 mb-7">
                  <a
                    href="tel:03352922493"
                    className="inline-flex items-center gap-1.5 hover:text-white transition-colors tabular-nums"
                  >
                    <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                    03352922493
                  </a>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    Scheme 33, PTV Society, Karachi
                  </span>
                </div>

                {status === 'error' && errorLines.length > 0 && (
                  <div
                    role="alert"
                    className="mb-5 flex flex-col gap-2 rounded-2xl border border-red-400/40 bg-red-500/10 p-4 text-sm text-red-100"
                  >
                    <div className="flex items-start gap-2.5">
                      <AlertCircle
                        className="h-4 w-4 shrink-0 mt-0.5 text-red-300"
                        aria-hidden="true"
                      />
                      <div className="flex flex-col gap-1 leading-relaxed">
                        {errorLines.map((line) => (
                          <p key={line}>{line}</p>
                        ))}
                      </div>
                    </div>
                    <a
                      href={WHATSAPP_FALLBACK}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="self-start text-xs uppercase tracking-widest underline underline-offset-4 text-[#D7E2EA] hover:text-white ml-6"
                    >
                      Send via WhatsApp instead
                    </a>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
                  {/* Honeypot field hidden from human visitors */}
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    className="hidden"
                    aria-hidden="true"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="flex flex-col gap-1.5 text-xs uppercase tracking-widest text-[#D7E2EA]/70">
                      Full Name
                      <input
                        type="text"
                        required
                        maxLength={INQUIRY_LIMITS.MAX_NAME}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="rounded-2xl border border-[#D7E2EA]/25 bg-white/5 px-4 py-3 text-sm normal-case tracking-normal text-[#D7E2EA] placeholder:text-[#D7E2EA]/35 focus:border-[#D7E2EA] focus:outline-none"
                      />
                    </label>

                    <label className="flex flex-col gap-1.5 text-xs uppercase tracking-widest text-[#D7E2EA]/70">
                      Email Address
                      <input
                        type="email"
                        required
                        maxLength={INQUIRY_LIMITS.MAX_EMAIL}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="rounded-2xl border border-[#D7E2EA]/25 bg-white/5 px-4 py-3 text-sm normal-case tracking-normal text-[#D7E2EA] placeholder:text-[#D7E2EA]/35 focus:border-[#D7E2EA] focus:outline-none"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="flex flex-col gap-1.5 text-xs uppercase tracking-widest text-[#D7E2EA]/70">
                      Phone / WhatsApp (Optional)
                      <input
                        type="tel"
                        maxLength={INQUIRY_LIMITS.MAX_PHONE}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="03XX-XXXXXXX"
                        className="rounded-2xl border border-[#D7E2EA]/25 bg-white/5 px-4 py-3 text-sm normal-case tracking-normal text-[#D7E2EA] placeholder:text-[#D7E2EA]/35 focus:border-[#D7E2EA] focus:outline-none"
                      />
                    </label>

                    <label className="flex flex-col gap-1.5 text-xs uppercase tracking-widest text-[#D7E2EA]/70">
                      Service
                      <select
                        value={service}
                        onChange={(e) => setService(e.target.value)}
                        className="rounded-2xl border border-[#D7E2EA]/25 bg-[#141414] px-4 py-3 text-sm normal-case tracking-normal text-[#D7E2EA] focus:border-[#D7E2EA] focus:outline-none"
                      >
                        {SERVICE_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <label className="flex flex-col gap-1.5 text-xs uppercase tracking-widest text-[#D7E2EA]/70">
                    Project Details
                    <textarea
                      required
                      rows={4}
                      maxLength={INQUIRY_LIMITS.MAX_MESSAGE}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Briefly describe your goals, scope, and timeline."
                      className="resize-none rounded-2xl border border-[#D7E2EA]/25 bg-white/5 px-4 py-3 text-sm normal-case tracking-normal text-[#D7E2EA] placeholder:text-[#D7E2EA]/35 focus:border-[#D7E2EA] focus:outline-none"
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={status === 'submitting'}
                    className="contact-btn cursor-pointer mt-2 inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 text-white font-medium uppercase tracking-widest text-xs sm:text-sm transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {status === 'submitting' ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Saving &amp; Sending...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        Send Inquiry
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
