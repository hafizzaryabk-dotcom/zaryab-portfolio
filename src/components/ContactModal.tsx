import { AnimatePresence, motion } from 'framer-motion';
import { Check, MapPin, Phone, Send, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';

interface ContactModalProps {
  isOpen: boolean;
  defaultService?: string;
  onClose: () => void;
}

const SERVICE_OPTIONS = [
  'Website Designing',
  'Real Estate Services',
  'Marketing Services',
  'Data Entry',
];

export function ContactModal({ isOpen, defaultService, onClose }: ContactModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [service, setService] = useState(SERVICE_OPTIONS[0]);
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (defaultService && SERVICE_OPTIONS.includes(defaultService)) {
      setService(defaultService);
    }
  }, [defaultService, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  const handleResetAndClose = () => {
    setSubmitted(false);
    setName('');
    setEmail('');
    setMessage('');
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

            {submitted ? (
              <div className="py-10 flex flex-col items-center text-center gap-5">
                <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#D7E2EA] text-[#D7E2EA]">
                  <Check className="h-7 w-7" />
                </div>
                <h2
                  id="contact-modal-title"
                  className="hero-heading font-black uppercase text-3xl sm:text-4xl tracking-tight leading-none"
                >
                  Message Sent
                </h2>
                <p className="text-[#D7E2EA]/75 font-light max-w-sm leading-relaxed">
                  Thank you, {name}. Zaryab Khan will review your {service.toLowerCase()} inquiry and get back to you at {email}. You can also call directly at{' '}
                  <a href="tel:03352922493" className="text-[#D7E2EA] underline underline-offset-4">
                    03352922493
                  </a>
                  .
                </p>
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
                  Contact Zaryab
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

                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="flex flex-col gap-1.5 text-xs uppercase tracking-widest text-[#D7E2EA]/70">
                      Name
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="rounded-2xl border border-[#D7E2EA]/25 bg-white/5 px-4 py-3 text-sm normal-case tracking-normal text-[#D7E2EA] placeholder:text-[#D7E2EA]/35 focus:border-[#D7E2EA] focus:outline-none"
                      />
                    </label>

                    <label className="flex flex-col gap-1.5 text-xs uppercase tracking-widest text-[#D7E2EA]/70">
                      Email or Phone
                      <input
                        type="text"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="rounded-2xl border border-[#D7E2EA]/25 bg-white/5 px-4 py-3 text-sm normal-case tracking-normal text-[#D7E2EA] placeholder:text-[#D7E2EA]/35 focus:border-[#D7E2EA] focus:outline-none"
                      />
                    </label>
                  </div>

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

                  <label className="flex flex-col gap-1.5 text-xs uppercase tracking-widest text-[#D7E2EA]/70">
                    Message
                    <textarea
                      required
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share details about your website, real estate, marketing, or data entry request."
                      className="resize-none rounded-2xl border border-[#D7E2EA]/25 bg-white/5 px-4 py-3 text-sm normal-case tracking-normal text-[#D7E2EA] placeholder:text-[#D7E2EA]/35 focus:border-[#D7E2EA] focus:outline-none"
                    />
                  </label>

                  <button
                    type="submit"
                    className="contact-btn cursor-pointer mt-2 inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 text-white font-medium uppercase tracking-widest text-xs sm:text-sm transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <Send className="h-4 w-4" />
                    Send Inquiry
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
