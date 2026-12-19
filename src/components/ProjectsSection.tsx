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
      'Leading day-to-day management and digital presence for Qurtuba Builders and Developers, combining real estate society operations with modern website designing, marketing, and structured data management.',
    highlights: [
      'Website designing & online presence management',
      'Real estate society operations & client handling',
      'Marketing campaigns & inquiry coordination',
      'Accurate record keeping & data entry oversight',
    ],
    icon: 'work',
    servicePreset: 'Real Estate Services',
  },
  {
    number: '02',
    title: 'Dadabhoy University',
    category: 'Education',
    period: 'Completed 2018',
    subtitle: 'BSCS — Bachelor of Science in Computer Science',
    description:
      'Completed my Bachelor of Science in Computer Science (BSCS) from Dadabhoy University in 2018, building strong foundations in software development, databases, web architecture, and systems management.',
    highlights: [
      'Degree: BSCS (Computer Science)',
      'Institution: Dadabhoy University',
      'Graduation Year: 2018',
      'Focus: Web technologies, databases & IT management',
    ],
    icon: 'education',
    servicePreset: 'Website Designing',
  },
  {
    number: '03',
    title: 'Aptech',
    category: 'Diploma',
    period: 'Completed 2015',
    subtitle: 'Software Diploma',
    description:
      'Completed my Software Diploma from Aptech in 2015, gaining practical, hands-on training in software fundamentals, website design workflows, office productivity, and structured data handling.',
    highlights: [
      'Qualification: Software Diploma',
      'Institution: Aptech',
      'Completion Year: 2015',
      'Focus: Applied software, web design & data systems',
    ],
    icon: 'education',
    servicePreset: 'Data Entry',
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
}

export function ProjectsSection({ onContactClick }: ProjectsSectionProps) {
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

        {/* Contact & Footer Strip */}
        <footer className="mt-16 sm:mt-24 pt-12 border-t border-[#D7E2EA]/15 flex flex-col gap-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="flex flex-col gap-3">
              <h3 className="hero-heading font-black uppercase text-3xl sm:text-5xl tracking-tight leading-none">
                Zaryab Khan
              </h3>
              <p className="text-[#D7E2EA]/70 font-light text-sm sm:text-base max-w-md">
                Website Designer &amp; Manager — Qurtuba Builders and Developers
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

            <ContactButton onClick={() => onContactClick()} />
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs uppercase tracking-widest text-[#D7E2EA]/45 pt-4 border-t border-[#D7E2EA]/10">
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
            </div>
          </div>
        </footer>
      </div>
    </section>
  );
}
