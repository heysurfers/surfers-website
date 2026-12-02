import type { Metadata, Viewport } from 'next';
import { Instrument_Sans, Pacifico } from 'next/font/google';
import { Icons } from '@/components/bits';
import { FirstScript, PageScript } from '@/components/page-script';
import { site } from '@/lib/site';
import './globals.css';

const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-instrument-sans',
  display: 'swap',
});

/** The wordmark's font, the one the Mac app writes "Surfers" in. Only those letters are used. */
const pacifico = Pacifico({ subsets: ['latin'], weight: '400', variable: '--font-pacifico', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.title,
  description: site.description,
  applicationName: site.name,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: site.name,
    title: site.title,
    description: site.description,
    locale: 'en',
  },
  twitter: {
    card: 'summary_large_image',
    title: site.title,
    description: site.description,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0C1B2E',
  colorScheme: 'dark',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // The page scripts set classes and the hidden-tab mark on <html>; React doesn't need to know.
    <html lang="en" className={`${instrumentSans.variable} ${pacifico.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <FirstScript />
        <Icons />
        {children}
        <PageScript />
      </body>
    </html>
  );
}
