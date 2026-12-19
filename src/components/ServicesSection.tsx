import { FadeIn } from './FadeIn';

const SERVICES = [
  {
    number: '01',
    name: 'Website Designing',
    description:
      'Designing clean, modern, and responsive websites tailored for real estate societies, builders, and businesses with strong focus on clarity and user experience.',
  },
  {
    number: '02',
    name: 'Real Estate Services',
    description:
      'End-to-end real estate society management, property coordination, documentation guidance, and client advisory backed by 10 years at Qurtuba Builders and Developers.',
  },
  {
    number: '03',
    name: 'Marketing Services',
    description:
      'Practical marketing campaigns, digital promotion, and customer outreach strategies built to boost visibility, inquiries, and growth for property and commercial projects.',
  },
  {
    number: '04',
    name: 'Data Entry',
    description:
      'Fast, accurate, and organized data entry covering property records, client databases, spreadsheets, reporting, and day-to-day administrative documentation.',
  },
];

export function ServicesSection() {
  return (
    <section
      id="services"
      className="relative w-full bg-[#FFFFFF] rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] px-5 sm:px-8 md:px-10 py-20 sm:py-24 md:py-32"
    >
      <div className="w-full max-w-5xl mx-auto">
        <FadeIn delay={0} y={40}>
          <h2
            className="text-[#0C0C0C] font-black uppercase leading-none tracking-tight text-center mb-16 sm:mb-20 md:mb-28"
            style={{ fontSize: 'clamp(3rem, 12vw, 150px)' }}
          >
            Services
          </h2>
        </FadeIn>

        <div className="flex flex-col">
          {SERVICES.map((service, i) => (
            <FadeIn
              key={service.number}
              delay={i * 0.1}
              y={30}
              className={`flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-10 md:gap-16 py-8 sm:py-10 md:py-12 ${
                i < SERVICES.length - 1 ? 'border-b border-[#0C0C0C]/15' : ''
              }`}
            >
              <span
                className="text-[#0C0C0C] font-black leading-none tracking-tight tabular-nums shrink-0 sm:min-w-[140px] md:min-w-[190px]"
                style={{ fontSize: 'clamp(3rem, 10vw, 140px)' }}
              >
                {service.number}
              </span>

              <div className="flex flex-col gap-2 sm:gap-3">
                <h3
                  className="text-[#0C0C0C] font-medium uppercase leading-tight tracking-wide"
                  style={{ fontSize: 'clamp(1.1rem, 2.3vw, 2.1rem)' }}
                >
                  {service.name}
                </h3>
                <p
                  className="text-[#0C0C0C] font-light leading-relaxed max-w-2xl"
                  style={{
                    fontSize: 'clamp(0.9rem, 1.5vw, 1.2rem)',
                    opacity: 0.65,
                  }}
                >
                  {service.description}
                </p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
