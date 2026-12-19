import { useEffect, useRef, useState } from 'react';

const ROW_1_ITEMS = [
  'Zaryab Khan',
  'Website Designing',
  'Qurtuba Builders & Developers',
  '10 Years Experience',
  'Real Estate Services',
];

const ROW_2_ITEMS = [
  'Marketing Services',
  'Data Entry',
  'BSCS · Dadabhoy University',
  'Software Diploma · Aptech',
  'Karachi, Pakistan',
];

const ROW_1 = [...ROW_1_ITEMS, ...ROW_1_ITEMS, ...ROW_1_ITEMS, ...ROW_1_ITEMS];
const ROW_2 = [...ROW_2_ITEMS, ...ROW_2_ITEMS, ...ROW_2_ITEMS, ...ROW_2_ITEMS];

export function MarqueeSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const updateOffset = () => {
      if (!sectionRef.current) return;
      const sectionTop = sectionRef.current.getBoundingClientRect().top + window.scrollY;
      setOffset((window.scrollY - sectionTop + window.innerHeight) * 0.28);
    };

    updateOffset();
    window.addEventListener('scroll', updateOffset, { passive: true });
    window.addEventListener('resize', updateOffset, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateOffset);
      window.removeEventListener('resize', updateOffset);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Roles and Expertise Marquee"
      className="w-full bg-[#0C0C0C] border-y border-[#D7E2EA]/10 py-14 sm:py-20 md:py-24 overflow-hidden select-none"
    >
      <div className="flex flex-col gap-3 sm:gap-5">
        {/* Row 1: moves RIGHT on scroll */}
        <div className="flex justify-center overflow-hidden">
          <div
            className="flex items-center gap-8 sm:gap-12 shrink-0 whitespace-nowrap"
            style={{
              transform: `translateX(${offset - 200}px)`,
              willChange: 'transform',
            }}
          >
            {ROW_1.map((item, idx) => (
              <span
                key={`r1-${idx}`}
                className="flex items-center gap-8 sm:gap-12 font-black uppercase tracking-tight leading-none"
                style={{ fontSize: 'clamp(2.4rem, 6vw, 5.5rem)' }}
              >
                <span className={idx % 2 === 0 ? 'hero-heading' : 'marquee-outline'}>
                  {item}
                </span>
                <span className="text-[#D7E2EA]/25 text-[0.45em]" aria-hidden="true">
                  /
                </span>
              </span>
            ))}
          </div>
        </div>

        {/* Row 2: moves LEFT on scroll */}
        <div className="flex justify-center overflow-hidden">
          <div
            className="flex items-center gap-8 sm:gap-12 shrink-0 whitespace-nowrap"
            style={{
              transform: `translateX(${-(offset - 200)}px)`,
              willChange: 'transform',
            }}
          >
            {ROW_2.map((item, idx) => (
              <span
                key={`r2-${idx}`}
                className="flex items-center gap-8 sm:gap-12 font-black uppercase tracking-tight leading-none"
                style={{ fontSize: 'clamp(2.4rem, 6vw, 5.5rem)' }}
              >
                <span className={idx % 2 === 1 ? 'hero-heading' : 'marquee-outline'}>
                  {item}
                </span>
                <span className="text-[#D7E2EA]/25 text-[0.45em]" aria-hidden="true">
                  /
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
