import { Asks } from '@/components/asks';
import { Features } from '@/components/features';
import { Hero } from '@/components/hero';
import { Nav } from '@/components/nav';
import { Phone } from '@/components/phone';
import { Finale, Footer, PinSection, Trust } from '@/components/sections';

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Asks />
        <PinSection />
        <Features />
        <Phone />
        <Trust />
        <Finale />
      </main>
      <Footer />
    </>
  );
}
