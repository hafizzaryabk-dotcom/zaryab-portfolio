import { motion } from 'framer-motion';
import { ContactButton } from './Buttons';
import { FadeIn } from './FadeIn';
import { LivingPortrait } from './LivingPortrait';

interface HeroSectionProps {
  onContactClick: () => void;
}

const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Experience', href: '#experience' },
  { label: 'Contact', href: '#contact' },
];

export function HeroSection({ onContactClick }: HeroSectionProps) {
  return (
    <section
      id="hero"
      className="relative h-screen min-h-[640px] w-full flex flex-col justify-between bg-[#0C0C0C]"
      style={{ overflowX: 'clip' }}
    >
      {/* Top Navbar */}
      <FadeIn delay={0} y={-20} as="header" className="relative z-20 w-full">
        <nav
          aria-label="Primary"
          className="w-full flex items-center justify-between px-6 md:px-10 pt-6 md:pt-8"
        >
          {NAV_LINKS.map((link) =>
            link.href === '#contact' ? (
              <button
                key={link.label}
                type="button"
                onClick={onContactClick}
                className="cursor-pointer text-[#D7E2EA] font-medium uppercase tracking-wider text-sm md:text-lg lg:text-[1.4rem] whitespace-nowrap shrink-0 hover:opacity-70 transition-opacity duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D7E2EA]"
              >
                {link.label}
              </button>
            ) : (
              <a
                key={link.label}
                href={link.href}
                className="text-[#D7E2EA] font-medium uppercase tracking-wider text-sm md:text-lg lg:text-[1.4rem] whitespace-nowrap shrink-0 hover:opacity-70 transition-opacity duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D7E2EA]"
              >
                {link.label}
              </a>
            )
          )}
        </nav>
      </FadeIn>

      {/* Massive Hero Heading */}
      <div className="relative z-0 w-full flex-1 flex items-start justify-center overflow-hidden px-2 md:px-4">
        <FadeIn delay={0.15} y={40} className="w-full">
          <h1 className="hero-heading font-black uppercase tracking-tight leading-none whitespace-nowrap w-full text-center text-[11.8vw] sm:text-[12.6vw] md:text-[13.2vw] lg:text-[13.8vw] mt-6 sm:mt-4 md:-mt-2 select-none">
            Hi, i&rsquo;m zaryab
          </h1>
        </FadeIn>
      </div>

      {/* WebGL Living Portrait */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.7, delay: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
        className="pointer-events-none absolute inset-0 z-10"
      >
        <LivingPortrait />
      </motion.div>

      {/* Bottom Bar */}
      <div className="relative z-20 w-full flex justify-between items-end px-6 md:px-10 pb-7 sm:pb-8 md:pb-10 gap-4">
        <FadeIn delay={0.35} y={20}>
          <p
            className="text-[#D7E2EA] font-light uppercase tracking-wide leading-snug max-w-[220px] sm:max-w-[330px] md:max-w-[420px]"
            style={{ fontSize: 'clamp(0.72rem, 1.2vw, 1.15rem)' }}
          >
            Web designer, digital marketer &amp; operations manager helping businesses build clarity online and run smoothly behind the scenes.
          </p>
        </FadeIn>

        <FadeIn delay={0.5} y={20} className="mr-16 sm:mr-20">
          <ContactButton onClick={onContactClick} />
        </FadeIn>
      </div>
    </section>
  );
}
