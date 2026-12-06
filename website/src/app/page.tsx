import { Hero } from '@/components/hero';
import { Nav } from '@/components/nav';
import { Asks, DockCta, Finale, Footer, How, PhoneSection, Plans, AiPlans, Trust, Web } from '@/components/sections';

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Plans />
        <How />
        <AiPlans />
        <Web />
        <Asks />
        <PhoneSection />
        <Trust />
        <Finale />
      </main>
      <Footer />
      <DockCta />
    </>
  );
}
