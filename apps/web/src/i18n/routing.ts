import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['nl', 'en'],
  defaultLocale: 'nl', // target audience is Dutch-speaking owners; English is the second language
  localePrefix: 'always',
  alternateLinks: false, // hreflang is emitted via Metadata API (lib/seo.ts)
  pathnames: {
    '/': '/',
    '/sell': { nl: '/verkopen', en: '/sell' },
    '/how-it-works': { nl: '/hoe-het-werkt', en: '/how-it-works' },
    '/about': { nl: '/over-ons', en: '/about' },
    '/faq': { nl: '/veelgestelde-vragen', en: '/faq' },
    '/contact': '/contact',
    '/privacy': '/privacy',
    '/terms': { nl: '/voorwaarden-en-impressum', en: '/terms-and-imprint' },
  },
});

export type AppPathname = keyof typeof routing.pathnames;
