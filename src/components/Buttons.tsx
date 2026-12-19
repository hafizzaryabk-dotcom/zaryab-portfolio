import type { ButtonHTMLAttributes } from 'react';

interface ContactButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label?: string;
}

export function ContactButton({
  label = 'Contact Me',
  className = '',
  type = 'button',
  ...props
}: ContactButtonProps) {
  return (
    <button
      type={type}
      className={`contact-btn cursor-pointer rounded-full px-8 py-3 sm:px-10 sm:py-3.5 md:px-12 md:py-4 text-white font-medium uppercase tracking-widest text-xs sm:text-sm md:text-base whitespace-nowrap shrink-0 transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${className}`}
      {...props}
    >
      {label}
    </button>
  );
}

interface LiveProjectButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label?: string;
}

export function LiveProjectButton({
  label = 'Live Project',
  className = '',
  type = 'button',
  ...props
}: LiveProjectButtonProps) {
  return (
    <button
      type={type}
      className={`cursor-pointer rounded-full border-2 border-[#D7E2EA] px-8 py-3 sm:px-10 sm:py-3.5 text-[#D7E2EA] font-medium uppercase tracking-widest text-sm sm:text-base whitespace-nowrap shrink-0 transition-colors duration-200 hover:bg-[#D7E2EA]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D7E2EA] ${className}`}
      {...props}
    >
      {label}
    </button>
  );
}
