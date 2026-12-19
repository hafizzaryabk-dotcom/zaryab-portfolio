import { AnimatedText } from './AnimatedText';
import { ContactButton } from './Buttons';
import { FadeIn } from './FadeIn';

interface AboutSectionProps {
  onContactClick: () => void;
}

const ABOUT_COPY =
  'Over the past decade, I have worked at the intersection of website design, digital promotion, and everyday business operations. Backed by a BS in Computer Science and an Aptech Software Diploma, I listen closely to what clients actually need—turning ideas into dependable websites, clear records, and focused marketing that supports real business growth.';

const PERSONAL_DETAILS = [
  { label: 'Full Name', value: 'Zaryab Khan' },
  { label: 'Current Role', value: 'Manager & Website Designer' },
  { label: 'Company', value: 'Qurtuba Builders and Developers' },
  { label: 'Experience', value: '10 Years (Marketing, Web & Operations)' },
  { label: 'Education', value: 'BSCS (2018) · Software Diploma (2015)' },
  { label: 'Date of Birth', value: '25 March 1994' },
  { label: 'Location', value: 'Scheme 33, PTV Society, Karachi, Pakistan' },
  { label: 'Direct Contact', value: '03352922493', href: 'tel:03352922493' },
];

export function AboutSection({ onContactClick }: AboutSectionProps) {
  return (
    <section
      id="about"
      className="relative min-h-screen w-full bg-[#0C0C0C] flex flex-col items-center justify-center px-5 sm:px-8 md:px-10 py-24 sm:py-32 overflow-hidden"
    >
      <div className="relative z-10 w-full max-w-5xl mx-auto flex flex-col items-center gap-14 sm:gap-16 md:gap-20">
        {/* Heading & Scroll-Reveal Bio */}
        <div className="flex flex-col items-center gap-8 sm:gap-12">
          <FadeIn delay={0} y={40}>
            <h2
              className="hero-heading font-black uppercase leading-none tracking-tight text-center"
              style={{ fontSize: 'clamp(3rem, 12vw, 150px)' }}
            >
              About me
            </h2>
          </FadeIn>

          <AnimatedText
            text={ABOUT_COPY}
            className="text-[#D7E2EA] font-medium text-center leading-relaxed max-w-[700px]"
            style={{ fontSize: 'clamp(1rem, 2vw, 1.35rem)' }}
          />
        </div>

        {/* Clean Hairline-Separated Personal Information Grid */}
        <FadeIn delay={0.15} y={24} className="w-full">
          <dl className="grid grid-cols-1 sm:grid-cols-2 border-t border-[#D7E2EA]/15">
            {PERSONAL_DETAILS.map((detail) => (
              <div
                key={detail.label}
                className="flex flex-col gap-1 py-5 sm:py-6 sm:px-6 border-b border-[#D7E2EA]/15"
              >
                <dt className="text-xs font-light uppercase tracking-widest text-[#D7E2EA]/55">
                  {detail.label}
                </dt>
                <dd className="text-base sm:text-lg font-medium text-[#D7E2EA] tracking-wide tabular-nums">
                  {detail.href ? (
                    <a
                      href={detail.href}
                      className="hover:opacity-75 transition-opacity underline underline-offset-4 decoration-[#D7E2EA]/35"
                    >
                      {detail.value}
                    </a>
                  ) : (
                    detail.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </FadeIn>

        <FadeIn delay={0.2} y={20}>
          <ContactButton onClick={onContactClick} />
        </FadeIn>
      </div>
    </section>
  );
}
