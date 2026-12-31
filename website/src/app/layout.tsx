import type { Metadata, Viewport } from 'next';
import { Instrument_Sans } from 'next/font/google';
import { FirstScript, LastScript } from '@/components/page-script';
import { APP_WINDOW_V } from '@/lib/app-crew';
import { site } from '@/lib/site';
import './globals.css';

/** The app's font, one variable file for every weight. The pieces of the app use it too. */
const instrument = Instrument_Sans({ subsets: ['latin'], variable: '--font-instrument', display: 'swap' });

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
  twitter: { card: 'summary_large_image', title: site.title, description: site.description },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FFFFFF' },
    { media: '(prefers-color-scheme: dark)', color: '#121212' },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // The first script marks the visitor's system on <html>; React doesn't need to know.
    <html lang="en" className={instrument.variable} suppressHydrationWarning>
      <head>
        <link rel="preload" as="style" href={`/app/window.css?v=${APP_WINDOW_V}`} />
      </head>
      <body>
        <FirstScript />
        {children}
        <LastScript />
      </body>
    </html>
  );
}
