import type { Metadata, Viewport } from 'next';
import { Montserrat, Playfair_Display } from 'next/font/google';
import { notFound } from 'next/navigation';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import type { ReactNode } from 'react';

import ClientEffects from '@/components/layout/ClientEffects';
import FloatingContact from '@/components/layout/FloatingContact';
import Footer from '@/components/layout/Footer';
import Header from '@/components/layout/Header';
import { SeasonDecor } from '@/features/seasonal/Season';
import { seasonScript } from '@/features/seasonal/seasons';
import { getDictionary } from '@/lib/dictionary';
import { hasLocale, locales } from '@/lib/i18n';
import { siteUrl } from '@/lib/seo';

import '@/styles/globals.scss';

// Vietnamese subset: without it, accented text falls back to a system font.
const body = Montserrat({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-body',
});
const heading = Playfair_Display({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-heading',
});

// Preview/development deployments must never be indexed (they would compete
// with production). Unset locally, so local builds keep index, follow.
const isPreview =
  Boolean(process.env.VERCEL_ENV) && process.env.VERCEL_ENV !== 'production';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  authors: [{ name: 'AA DESIGN' }],
  robots: isPreview
    ? { index: false, follow: false }
    : { index: true, follow: true },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION && {
    verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION },
  }),
};

export const viewport: Viewport = { themeColor: '#fcf9f3' };

export const dynamicParams = false;
export const generateStaticParams = () => locales.map((locale) => ({ locale }));

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    // suppressHydrationWarning: the season script sets data-season on <html>.
    <html
      lang={locale}
      className={`${body.variable} ${heading.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: seasonScript }} />
      </head>
      <body>
        <a href="#main-content" className="skip-link">
          {dict.aria.skipToContent}
        </a>
        <Header
          locale={locale}
          nav={dict.nav}
          aria={dict.aria}
          switchTo={dict.language.switchTo}
          hours={dict.contact.hours}
        />
        <main id="main-content">{children}</main>
        <Footer dict={dict} locale={locale} />
        <FloatingContact text={dict.floatingContact} chat={dict.chat} />
        <ClientEffects />
        <SeasonDecor slot="page" />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
