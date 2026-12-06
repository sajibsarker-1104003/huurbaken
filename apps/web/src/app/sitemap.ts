import type { MetadataRoute } from 'next';
import { getPathname } from '@/i18n/navigation';
import { routing, type AppPathname } from '@/i18n/routing';
import { SITE_URL } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = Object.keys(routing.pathnames) as AppPathname[];
  return pages.flatMap((href) =>
    routing.locales.map((locale) => ({
      url: SITE_URL + getPathname({ locale, href }),
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: href === '/' ? 1 : href === '/sell' ? 0.9 : 0.6,
      alternates: {
        languages: Object.fromEntries(
          routing.locales.map((l) => [l, SITE_URL + getPathname({ locale: l, href })]),
        ),
      },
    })),
  );
}
