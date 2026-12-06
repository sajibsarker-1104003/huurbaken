import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Newsreader, Public_Sans } from 'next/font/google';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider, type AbstractIntlMessages } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { StickyCta } from '@/components/StickyCta';
import { ThemeProvider } from '@/components/ThemeProvider';
import { routing } from '@/i18n/routing';
import { CONTACT, SITE_URL } from '@/lib/site';
import '../globals.css';

const display = Newsreader({ subsets: ['latin'], variable: '--font-display', display: 'swap' });
const body = Public_Sans({ subsets: ['latin'], variable: '--font-body', display: 'swap' });

type Props = { children: ReactNode; params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = { themeColor: '#0A1830', width: 'device-width', initialScale: 1 };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta.home' });
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t('title'), template: '%s | Huurbaken' },
    description: t('description'),
    openGraph: { siteName: 'Huurbaken', locale: locale === 'nl' ? 'nl_NL' : 'en_GB', type: 'website' },
    twitter: { card: 'summary_large_image' },
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!(routing.locales as readonly string[]).includes(locale)) notFound();
  setRequestLocale(locale);

  const all = await getMessages();
  const messages = { common: all.common, form: all.form } as AbstractIntlMessages;
  const t = await getTranslations({ locale, namespace: 'common' });
  const org = await getTranslations({ locale, namespace: 'org' });

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Huurbaken',
    url: SITE_URL,
    logo: `${SITE_URL}/brand/logo-mark.svg`,
    description: org('description'),
    email: CONTACT.email,
    telephone: CONTACT.phone,
    address: { '@type': 'PostalAddress', streetAddress: CONTACT.street, addressLocality: 'Berlin', postalCode: '10115', addressCountry: 'DE' },
  };

  return (
    <html lang={locale} className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <a href="#main" className="sr-only z-50 rounded bg-beacon px-4 py-3 font-semibold text-night focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          {t('skip')}
        </a>
        <ThemeProvider>
          <NextIntlClientProvider locale={locale} messages={messages}>
            <Header />
            <main id="main" className="pb-20 md:pb-0">
              {children}
            </main>
            <Footer />
            <StickyCta />
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
