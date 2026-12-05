import { Hero } from '@/components/hero';
import { Nav } from '@/components/nav';
import { Finale, Footer, How, Phone, Roles, Trust } from '@/components/sections';

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Roles />
        <How />
        <Phone />
        <Trust />
        <Finale />
      </main>
      <Footer />
    </>
  );
}
