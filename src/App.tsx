import {useEffect, useState} from 'react';
import {AboutEngineer} from './components/AboutEngineer';
import {Footer, Header} from './components/Chrome';
import {HeroStage} from './components/HeroStage';
import {JourneyTrajectory} from './components/JourneyTrajectory';
import {ProjectsReel} from './components/ProjectsReel';
import {QuoteReserve} from './components/QuoteReserve';
import {ServicePillars} from './components/ServicePillars';
import {TechnicalFaq} from './components/TechnicalFaq';
import {WhatsAppFloat} from './components/WhatsAppFloat';
import {pillars} from './content';
import {useReducedMotion} from './hooks/useReducedMotion';
import {scrollToHash, startScroll} from './lib/scroll';

export default function App() {
  const reduced = useReducedMotion();
  const [selectedService, setSelectedService] = useState<string>(pillars.items[1]?.name ?? pillars.items[0].name);

  useEffect(() => startScroll(reduced), [reduced]);

  return (
    <>
      <Header />
      <main>
        <HeroStage />
        <ProjectsReel />
        <JourneyTrajectory />
        <ServicePillars onSelectService={setSelectedService} />
        <AboutEngineer />
        <TechnicalFaq />
        <QuoteReserve
          selectedService={selectedService}
          onSelectService={setSelectedService}
        />
      </main>
      <Footer />
      <WhatsAppFloat onOpenQuote={() => scrollToHash('#orcamento')} />
    </>
  );
}
