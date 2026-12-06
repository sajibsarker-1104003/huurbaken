'use client';

import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';

/** Mobile sticky CTA on every page except the form page itself (desktop: CTA lives in the sticky header). */
export function StickyCta() {
  const t = useTranslations('common');
  const pathname = usePathname();
  if (pathname === '/sell') return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ink-line bg-white/95 p-3 backdrop-blur md:hidden" style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}>
      <Link href="/sell" className="btn btn-primary w-full">
        {t('cta')}
      </Link>
    </div>
  );
}
