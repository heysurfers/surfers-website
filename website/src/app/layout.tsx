import type { Metadata, Viewport } from 'next';
import { Instrument_Sans } from 'next/font/google';
import { Icons } from '@/components/bits';
import { FirstFrameScript, PageScript } from '@/components/page-script';
import { site } from '@/lib/site';
import './globals.css';

const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-instrument-sans',
  display: 'swap',
});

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
  themeColor: '#BFE4E1',
  colorScheme: 'light',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // The page scripts set classes and the hidden-tab mark on <html>; React doesn't need to know.
    <html lang="en" className={instrumentSans.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <FirstFrameScript />
        <Icons />
        {children}
        <PageScript />
      </body>
    </html>
  );
}
