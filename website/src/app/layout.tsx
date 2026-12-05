import type { Metadata, Viewport } from 'next';
import { Instrument_Sans, Instrument_Serif, Pacifico } from 'next/font/google';
import { Icons } from '@/components/bits';
import { FirstScript, PageScript } from '@/components/page-script';
import { site } from '@/lib/site';
import './globals.css';
import './mac.css';

const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-instrument-sans',
  display: 'swap',
});

/** The italic second line of each headline. */
const instrumentSerif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: 'italic', variable: '--font-instrument-serif', display: 'swap' });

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
  themeColor: '#F3F0E9',
  colorScheme: 'light',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // The page scripts set classes and the hidden-tab mark on <html>; React doesn't need to know.
    <html lang="en" className={`${instrumentSans.variable} ${instrumentSerif.variable} ${pacifico.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <FirstScript />
        <Icons />
        {children}
        <PageScript />
      </body>
    </html>
  );
}
