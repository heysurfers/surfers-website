import { Hero } from '@/components/hero';
import { Nav } from '@/components/nav';
import { AllInOne, Features, Finale, Footer, Subscriptions } from '@/components/sections';

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <AllInOne />
        <Subscriptions />
        <Features />
        <Finale />
      </main>
      <Footer />
    </>
  );
}
