import { Asks } from '@/components/asks';
import { Icons } from '@/components/bits';
import { Features } from '@/components/features';
import { Hero } from '@/components/hero';
import { Nav } from '@/components/nav';
import { PauseOffscreen } from '@/components/pause-offscreen';
import { Phone } from '@/components/phone';
import { Finale, Footer, PinSection, Trust } from '@/components/sections';

export default function Home() {
  return (
    <>
      <Icons />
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
      <PauseOffscreen />
    </>
  );
}
