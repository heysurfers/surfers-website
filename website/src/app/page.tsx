import { Hero } from '@/components/hero';
import { Nav } from '@/components/nav';
import { Asks, DockCta, Finale, Footer, How, PhoneSection, Plans, Trust } from '@/components/sections';

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Plans />
        <How />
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
