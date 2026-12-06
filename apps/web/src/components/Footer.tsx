import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { CONTACT } from '@/lib/site';
import { Logo } from './Logo';

export async function Footer() {
  const t = await getTranslations('footer');
  const c = await getTranslations('common');
  return (
    <footer className="on-dark bg-night text-white/80">
      <div className="wrap grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Logo className="text-white" />
          <p className="mt-4 max-w-xs text-[0.97rem]">{t('tagline')}</p>
        </div>
        <nav aria-label={t('explore')}>
          <h2 className="!font-sans !text-base !font-semibold !text-white">{t('explore')}</h2>
          <ul className="mt-3 space-y-2">
            <li><Link className="hover:text-white hover:underline" href="/sell">{c('nav.sell')}</Link></li>
            <li><Link className="hover:text-white hover:underline" href="/how-it-works">{c('nav.how')}</Link></li>
            <li><Link className="hover:text-white hover:underline" href="/about">{c('nav.about')}</Link></li>
            <li><Link className="hover:text-white hover:underline" href="/faq">{c('nav.faq')}</Link></li>
          </ul>
        </nav>
        <nav aria-label={t('legal')}>
          <h2 className="!font-sans !text-base !font-semibold !text-white">{t('legal')}</h2>
          <ul className="mt-3 space-y-2">
            <li><Link className="hover:text-white hover:underline" href="/privacy">{t('privacy')}</Link></li>
            <li><Link className="hover:text-white hover:underline" href="/terms">{t('terms')}</Link></li>
          </ul>
        </nav>
        <div>
          <h2 className="!font-sans !text-base !font-semibold !text-white">{t('contactTitle')}</h2>
          <address className="mt-3 space-y-1 not-italic">
            <p><a className="hover:text-white hover:underline" href={CONTACT.phoneHref}>{CONTACT.phone}</a></p>
            <p><a className="hover:text-white hover:underline" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></p>
            <p>{CONTACT.street}<br />{CONTACT.city}, {CONTACT.country}</p>
          </address>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="wrap flex flex-col gap-2 py-5 text-sm sm:flex-row sm:justify-between">
          <p>{t('rights', { year: new Date().getFullYear() })}</p>
          <p className="text-beacon">{c('testData')}</p>
        </div>
      </div>
    </footer>
  );
}
