import { FadeIn } from './FadeIn';

const SERVICES = [
  {
    number: '01',
    name: 'Website Design & Development',
    description:
      'Custom, responsive business websites structured around clear navigation, strong visual hierarchy, and reliable performance across desktop and mobile devices.',
  },
  {
    number: '02',
    name: 'Website Management',
    description:
      'Ongoing updates, content publishing, layout refinements, domain and hosting coordination, and day-to-day maintenance to keep your web presence accurate and dependable.',
  },
  {
    number: '03',
    name: 'Social Media Marketing',
    description:
      'Consistent page presentation, promotional post planning, and audience-focused messaging designed to strengthen brand presence and generate steady client inquiries.',
  },
  {
    number: '04',
    name: 'Digital Marketing',
    description:
      'Practical online promotion covering campaign positioning, real estate and service advertising, lead tracking, and clear reporting on customer outreach efforts.',
  },
  {
    number: '05',
    name: 'Business Solutions',
    description:
      'Structured office workflows, documentation, reporting, accounts coordination, and accurate data entry tailored to real estate societies and growing businesses.',
  },
  {
    number: '06',
    name: 'IT Support',
    description:
      'Hands-on computer operations, software setup, office system troubleshooting, file organization, and technical guidance rooted in formal Computer Science training.',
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
              delay={i * 0.08}
              y={30}
              className={`flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-10 md:gap-16 py-8 sm:py-10 md:py-12 ${
                i < SERVICES.length - 1 ? 'border-b border-[#0C0C0C]/15' : ''
              }`}
            >
              <span
                className="text-[#0C0C0C] font-black leading-none tracking-tight tabular-nums shrink-0 sm:min-w-[140px] md:min-w-[190px]"
                style={{ fontSize: 'clamp(2.8rem, 9vw, 126px)' }}
              >
                {service.number}
              </span>

              <div className="flex flex-col gap-2 sm:gap-3">
                <h3
                  className="text-[#0C0C0C] font-medium uppercase leading-tight tracking-wide"
                  style={{ fontSize: 'clamp(1.1rem, 2.2vw, 2rem)' }}
                >
                  {service.name}
                </h3>
                <p
                  className="text-[#0C0C0C] font-light leading-relaxed max-w-2xl"
                  style={{
                    fontSize: 'clamp(0.9rem, 1.45vw, 1.15rem)',
                    opacity: 0.7,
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
