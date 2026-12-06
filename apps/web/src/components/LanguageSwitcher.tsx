'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';

const LABEL: Record<string, string> = { nl: 'Nederlands', en: 'English' };

/** Real links (crawlable), stays on the current page, and the middleware stores NEXT_LOCALE. */
export function LanguageSwitcher() {
  const locale = useLocale();
  const t = useTranslations('common');
  const pathname = usePathname();
  const known = pathname in routing.pathnames;
  const href = (known ? pathname : '/') as '/';

  return (
    <div role="group" aria-label={t('language')} className="flex items-center rounded-md border border-white/30 p-0.5 text-sm font-semibold">
      {routing.locales.map((l) => {
        const active = l === locale;
        return (
          <Link
            key={l}
            href={href}
            locale={l}
            lang={l}
            hrefLang={l}
            aria-current={active ? 'true' : undefined}
            aria-label={active ? LABEL[l] : t('switchTo', { language: LABEL[l] })}
            className={`rounded px-2.5 py-1.5 ${active ? 'bg-white text-night' : 'text-white/85 hover:bg-white/10'}`}
          >
            {l.toUpperCase()}
          </Link>
        );
      })}
    </div>
  );
}
