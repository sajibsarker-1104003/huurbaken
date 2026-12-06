import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { getPathname } from '@/i18n/navigation';
import { routing, type AppPathname } from '@/i18n/routing';

type Key = 'home' | 'sell' | 'how' | 'about' | 'faq' | 'contact' | 'privacy' | 'terms';

/** Per-locale title/description + canonical + hreflang (incl. x-default). */
export async function pageMetadata(locale: string, href: AppPathname, key: Key): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: `meta.${key}` });
  const languages: Record<string, string> = {};
  for (const l of routing.locales) languages[l] = getPathname({ locale: l, href });
  languages['x-default'] = getPathname({ locale: routing.defaultLocale, href });
  const canonical = getPathname({ locale: locale as 'nl' | 'en', href });
  return {
    title: key === 'home' ? { absolute: t('title') } : t('title'),
    description: t('description'),
    alternates: { canonical, languages },
    openGraph: { title: t('title'), description: t('description'), url: canonical, type: 'website' },
  };
}
