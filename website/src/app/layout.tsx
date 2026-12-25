import type { Metadata, Viewport } from 'next';
import { Instrument_Sans } from 'next/font/google';
import localFont from 'next/font/local';
import { FirstScript, LastScript } from '@/components/page-script';
import { APP_WINDOW_V } from '@/lib/app-crew';
import { site } from '@/lib/site';
import './globals.css';

/** The app's font, one variable file for every weight. The app window uses it too. */
const instrument = Instrument_Sans({ subsets: ['latin'], variable: '--font-instrument', display: 'swap' });

/**
 * The headlines: Fraunces (SIL Open Font License) at one setting, large, semibold and soft, so the page loads that
 * alone and not the whole family. Only there; everything you read is Instrument Sans.
 */
const fraunces = localFont({ src: './fonts/Fraunces-Headline.woff2', weight: '600', variable: '--font-fraunces', display: 'swap', adjustFontFallback: 'Times New Roman' });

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
    { media: '(prefers-color-scheme: light)', color: '#A9DCEA' },
    { media: '(prefers-color-scheme: dark)', color: '#23244A' },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // The first script marks the visitor's system on <html>; React doesn't need to know.
    <html lang="en" className={`${instrument.variable} ${fraunces.variable}`} suppressHydrationWarning>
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
