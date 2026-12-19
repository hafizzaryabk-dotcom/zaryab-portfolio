import { useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { ContactModal } from './components/ContactModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HeroSection } from './components/HeroSection';
import { InquiriesAdminModal } from './components/InquiriesAdminModal';
import { MarqueeSection } from './components/MarqueeSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ServicesSection } from './components/ServicesSection';
import { WhatsAppButton } from './components/WhatsAppButton';

export default function App() {
  const [contactOpen, setContactOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [presetService, setPresetService] = useState<string | undefined>(undefined);

  const openContact = (service?: string) => {
    setPresetService(service);
    setContactOpen(true);
  };

  return (
    <ErrorBoundary>
      <main
        className="min-h-screen w-full bg-[#0C0C0C] text-[#D7E2EA]"
        style={{ overflowX: 'clip' }}
      >
        <HeroSection onContactClick={() => openContact()} />
        <MarqueeSection />
        <AboutSection onContactClick={() => openContact()} />
        <ServicesSection />
        <ProjectsSection
          onContactClick={openContact}
          onAdminClick={() => setAdminOpen(true)}
        />

        <ContactModal
          isOpen={contactOpen}
          defaultService={presetService}
          onClose={() => setContactOpen(false)}
        />
        <InquiriesAdminModal
          isOpen={adminOpen}
          onClose={() => setAdminOpen(false)}
        />
        <WhatsAppButton />
      </main>
    </ErrorBoundary>
  );
}
