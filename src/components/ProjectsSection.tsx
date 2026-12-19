import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { Briefcase, GraduationCap, MapPin, Phone } from 'lucide-react';
import { useRef } from 'react';
import { ContactButton, LiveProjectButton } from './Buttons';
import { FadeIn } from './FadeIn';

interface ExperienceItem {
  number: string;
  title: string;
  category: string;
  period: string;
  subtitle: string;
  description: string;
  highlights: string[];
  icon: 'work' | 'education';
  servicePreset: string;
}

const EXPERIENCE_ITEMS: ExperienceItem[] = [
  {
    number: '01',
    title: 'Qurtuba Builders & Developers',
    category: 'Work Experience',
    period: 'Last 10 Years',
    subtitle: 'Manager & Website Designer · Real Estate Builders Society',
    description:
      'Managing day-to-day society operations alongside web design, digital promotion, and structured record keeping. This role combines direct client communication with technical execution across office workflows and online platforms.',
    highlights: [
      'Website design, content updates, and ongoing management',
      'Office administration, documentation, and accounts coordination',
      'Digital promotion, social media outreach, and client inquiries',
      'Structured computer operations, reporting, and data management',
    ],
    icon: 'work',
    servicePreset: 'Business Solutions',
  },
  {
    number: '02',
    title: 'Dadabhoy University',
    category: 'Education',
    period: 'Graduated 2018',
    subtitle: 'BSCS — Bachelor of Science in Computer Science',
    description:
      'Formal undergraduate degree in Computer Science providing solid grounding in software engineering, database concepts, web systems, and analytical problem-solving applied directly to client work.',
    highlights: [
      'Degree: BSCS (Computer Science)',
      'Institution: Dadabhoy University',
      'Completion Year: 2018',
      'Core focus: Web development, databases & IT systems',
    ],
    icon: 'education',
    servicePreset: 'Website Design & Development',
  },
  {
    number: '03',
    title: 'Aptech',
    category: 'Technical Diploma',
    period: 'Completed 2015',
    subtitle: 'Software Diploma',
    description:
      'Practical software training built around real-world application workflows, website design foundations, office productivity tools, and accurate database and record handling.',
    highlights: [
      'Qualification: Software Diploma',
      'Institution: Aptech',
      'Completion Year: 2015',
      'Core focus: Applied software, web interfaces & data operations',
    ],
    icon: 'education',
    servicePreset: 'IT Support',
  },
];

const PROJECT_CATEGORIES = [
  {
    number: '01',
    category: 'Web Projects',
    title: 'Business & Portfolio Websites',
    summary:
      'Designed, structured, and maintained responsive websites focused on presenting services clearly, building visitor trust, and making it simple for clients to get in touch.',
    servicePreset: 'Website Design & Development',
  },
  {
    number: '02',
    category: 'Social & Digital',
    title: 'Promotion & Outreach Campaigns',
    summary:
      'Planned and supported social media marketing and digital promotion initiatives for real estate and business clients to maintain consistent online visibility and handle incoming leads.',
    servicePreset: 'Social Media Marketing',
  },
  {
    number: '03',
    category: 'Business Systems',
    title: 'Operations, Records & Reporting',
    summary:
      'Organized documentation workflows, accounts coordination spreadsheets, structured data registries, and routine IT operations supporting daily management decisions.',
    servicePreset: 'Business Solutions',
  },
];

const WHY_WORK_WITH_ME = [
  {
    title: 'Clear Communication',
    detail: 'Straightforward updates in plain language so you always know what is done and what comes next.',
  },
  {
    title: 'Understanding Your Goals',
    detail: 'Every project starts by listening closely to your workflow, audience, and practical requirements.',
  },
  {
    title: 'Consistent Quality',
    detail: 'Clean structure and careful attention to detail—whether designing a webpage or reconciling records.',
  },
  {
    title: 'Timely Delivery',
    detail: 'Dependable scheduling shaped by a decade of managing real-world deadlines and client expectations.',
  },
  {
    title: 'Long-Term Support',
    detail: 'Available after launch for updates, maintenance, technical help, and ongoing operational needs.',
  },
];

interface StickyExperienceCardProps {
  item: ExperienceItem;
  index: number;
  totalCards: number;
  progress: MotionValue<number>;
  onContactWithPreset: (service: string) => void;
}

function StickyExperienceCard({
  item,
  index,
  totalCards,
  progress,
  onContactWithPreset,
}: StickyExperienceCardProps) {
  const targetScale = 1 - (totalCards - 1 - index) * 0.03;
  const rangeStart = index / totalCards;
  const scale = useTransform(progress, [rangeStart, 1], [1, targetScale]);
  const Icon = item.icon === 'work' ? Briefcase : GraduationCap;

  return (
    <div className="h-[72vh] sm:h-[76vh] flex items-start justify-center sticky top-20 md:top-28">
      <motion.article
        style={{
          scale,
          transformOrigin: 'top center',
          marginTop: `${index * 28}px`,
        }}
        className="w-full max-w-5xl rounded-[36px] sm:rounded-[48px] md:rounded-[56px] border-2 border-[#D7E2EA] bg-[#0C0C0C] p-6 sm:p-8 md:p-12 flex flex-col gap-6 sm:gap-8 shadow-[0_-12px_40px_rgba(0,0,0,0.45)]"
      >
        {/* Top Row */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#D7E2EA]/15 pb-6">
          <div className="flex items-start gap-4 sm:gap-6 md:gap-8 min-w-0">
            <span
              className="text-[#D7E2EA] font-black leading-none tracking-tight tabular-nums shrink-0"
              style={{ fontSize: 'clamp(2.8rem, 7vw, 96px)' }}
            >
              {item.number}
            </span>

            <div className="flex flex-col gap-1 min-w-0 pt-1">
              <div className="flex flex-wrap items-center gap-2 text-[#D7E2EA]/60 font-light uppercase tracking-widest text-xs sm:text-sm">
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{item.category}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{item.period}</span>
              </div>
              <h3
                className="text-[#D7E2EA] font-medium uppercase leading-tight tracking-wide"
                style={{ fontSize: 'clamp(1.25rem, 2.8vw, 2.3rem)' }}
              >
                {item.title}
              </h3>
              <p className="text-[#D7E2EA]/75 font-light text-sm sm:text-base">
                {item.subtitle}
              </p>
            </div>
          </div>

          <div className="self-start shrink-0">
            <LiveProjectButton
              label="Inquire"
              onClick={() => onContactWithPreset(item.servicePreset)}
            />
          </div>
        </div>

        {/* Body */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8">
          <p className="md:col-span-6 text-[#D7E2EA]/80 font-light leading-relaxed text-base sm:text-lg">
            {item.description}
          </p>

          <ul className="md:col-span-6 grid grid-cols-1 gap-3 border-t md:border-t-0 md:border-l border-[#D7E2EA]/15 pt-5 md:pt-0 md:pl-8">
            {item.highlights.map((highlight) => (
              <li
                key={highlight}
                className="text-[#D7E2EA] font-normal text-sm sm:text-base leading-snug flex items-start gap-3"
              >
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D7E2EA]/60"
                />
                <span>{highlight}</span>
              </li>
            ))}
          </ul>
        </div>
      </motion.article>
    </div>
  );
}

interface ProjectsSectionProps {
  onContactClick: (presetService?: string) => void;
  onAdminClick?: () => void;
}

export function ProjectsSection({ onContactClick, onAdminClick }: ProjectsSectionProps) {
  const stackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: stackRef,
    offset: ['start start', 'end end'],
  });

  return (
    <section
      id="experience"
      className="relative z-10 w-full bg-[#0C0C0C] rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] -mt-10 sm:-mt-12 md:-mt-14 px-4 sm:px-6 md:px-10 pt-20 sm:pt-24 md:pt-32 pb-16 sm:pb-24"
    >
      <div className="w-full max-w-5xl mx-auto">
        <FadeIn delay={0} y={40}>
          <h2
            className="hero-heading font-black uppercase leading-none tracking-tight text-center mb-12 sm:mb-16 md:mb-20"
            style={{ fontSize: 'clamp(2.8rem, 10vw, 130px)' }}
          >
            Experience
          </h2>
        </FadeIn>

        <div ref={stackRef} className="relative">
          {EXPERIENCE_ITEMS.map((item, index) => (
            <StickyExperienceCard
              key={item.number}
              item={item}
              index={index}
              totalCards={EXPERIENCE_ITEMS.length}
              progress={scrollYProgress}
              onContactWithPreset={onContactClick}
            />
          ))}
        </div>

        {/* Selected Project Areas (Truthful, Zero Fabricated Clients or Stats) */}
        <div className="mt-20 sm:mt-28 pt-16 border-t border-[#D7E2EA]/15">
          <FadeIn delay={0} y={30}>
            <h2
              className="hero-heading font-black uppercase leading-none tracking-tight text-center mb-12 sm:mb-16"
              style={{ fontSize: 'clamp(2.4rem, 7vw, 88px)' }}
            >
              Project Focus
            </h2>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PROJECT_CATEGORIES.map((project, i) => (
              <FadeIn
                key={project.number}
                delay={i * 0.1}
                y={24}
                className="flex flex-col justify-between gap-6 rounded-[32px] border border-[#D7E2EA]/20 bg-[#121212]/80 p-6 sm:p-8"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between text-xs uppercase tracking-widest text-[#D7E2EA]/55">
                    <span>{project.category}</span>
                    <span className="tabular-nums font-medium">{project.number}</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-medium uppercase tracking-wide text-[#D7E2EA] leading-snug">
                    {project.title}
                  </h3>
                  <p className="text-[#D7E2EA]/75 font-light text-sm sm:text-base leading-relaxed">
                    {project.summary}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onContactClick(project.servicePreset)}
                  className="cursor-pointer self-start text-xs font-medium uppercase tracking-widest text-[#D7E2EA] underline underline-offset-4 decoration-[#D7E2EA]/40 hover:decoration-[#D7E2EA] transition-colors"
                >
                  Discuss this work
                </button>
              </FadeIn>
            ))}
          </div>
        </div>

        {/* Why Work With Me */}
        <div className="mt-20 sm:mt-28 pt-16 border-t border-[#D7E2EA]/15">
          <FadeIn delay={0} y={30}>
            <h2
              className="hero-heading font-black uppercase leading-none tracking-tight text-center mb-10 sm:mb-14"
              style={{ fontSize: 'clamp(2.2rem, 6.2vw, 76px)' }}
            >
              Why Work With Me
            </h2>
          </FadeIn>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-[#D7E2EA]/15">
            {WHY_WORK_WITH_ME.map((item, i) => (
              <FadeIn
                key={item.title}
                delay={i * 0.06}
                y={20}
                className="flex flex-col gap-2 py-6 sm:px-5 border-b border-[#D7E2EA]/15"
              >
                <h3 className="text-lg font-medium uppercase tracking-wide text-[#D7E2EA]">
                  {item.title}
                </h3>
                <p className="text-sm sm:text-base font-light text-[#D7E2EA]/70 leading-relaxed">
                  {item.detail}
                </p>
              </FadeIn>
            ))}
          </div>
        </div>

        {/* Compelling Call to Action & Quiet Footer */}
        <footer className="mt-20 sm:mt-28 pt-16 border-t border-[#D7E2EA]/15 flex flex-col gap-12">
          <FadeIn
            delay={0}
            y={28}
            className="flex flex-col md:flex-row md:items-end justify-between gap-8"
          >
            <div className="flex flex-col gap-4 max-w-xl">
              <h3
                className="hero-heading font-black uppercase tracking-tight leading-none"
                style={{ fontSize: 'clamp(2.2rem, 5.5vw, 4.5rem)' }}
              >
                Let&rsquo;s Discuss Your Next Project
              </h3>
              <p className="text-[#D7E2EA]/75 font-light text-base sm:text-lg leading-relaxed">
                Whether you need a professional business website, steady digital promotion, or organized operational support, send a message and I will respond promptly to discuss scope and next steps.
              </p>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 text-sm text-[#D7E2EA]/80 pt-1">
                <a
                  href="tel:03352922493"
                  className="inline-flex items-center gap-2 hover:text-white transition-colors tabular-nums"
                >
                  <Phone className="h-4 w-4 text-[#D7E2EA]/60" aria-hidden="true" />
                  03352922493
                </a>
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#D7E2EA]/60 shrink-0" aria-hidden="true" />
                  Scheme 33, PTV Society, Karachi, Pakistan
                </span>
              </div>
            </div>

            <div className="shrink-0">
              <ContactButton onClick={() => onContactClick()} />
            </div>
          </FadeIn>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs uppercase tracking-widest text-[#D7E2EA]/45 pt-6 border-t border-[#D7E2EA]/10">
            <span>Zaryab Khan · Born 25 March 1994 · Married</span>
            <div className="flex items-center gap-6">
              <a href="#about" className="hover:text-[#D7E2EA] transition-colors">
                About
              </a>
              <a href="#services" className="hover:text-[#D7E2EA] transition-colors">
                Services
              </a>
              <a href="#experience" className="hover:text-[#D7E2EA] transition-colors">
                Experience
              </a>
              {onAdminClick && (
                <button
                  type="button"
                  onClick={onAdminClick}
                  className="cursor-pointer hover:text-[#D7E2EA] transition-colors uppercase tracking-widest"
                >
                  Inbox
                </button>
              )}
            </div>
          </div>
        </footer>
      </div>
    </section>
  );
}
