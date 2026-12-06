'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';

const LINKS = [
  { href: '/', key: 'home' },
  { href: '/how-it-works', key: 'how' },
  { href: '/about', key: 'about' },
  { href: '/faq', key: 'faq' },
  { href: '/contact', key: 'contact' },
] as const;

export function Header() {
  const t = useTranslations('common');
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const linkCls = (active: boolean) =>
    `rounded px-1 py-2 text-[0.97rem] font-medium underline-offset-8 hover:underline ${active ? 'text-beacon underline' : 'text-white/90'}`;

  return (
    <header className="on-dark sticky top-0 z-40 bg-night text-white shadow-[0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-md">
      <div className="wrap flex h-[72px] items-center justify-between gap-4">
        <Link href="/" aria-label={t('home')} className="text-white">
          <Logo />
        </Link>

        <nav aria-label={t('primaryNav')} className="hidden items-center gap-6 lg:flex">
          {LINKS.map((l) => (
            <Link key={l.key} href={l.href} className={linkCls(pathname === l.href)} aria-current={pathname === l.href ? 'page' : undefined}>
              {t(`nav.${l.key}`)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle className="hidden sm:inline-flex" />
          <div className="hidden sm:block">
            <LanguageSwitcher />
          </div>
          <Link href="/sell" className="btn btn-primary hidden !min-h-[44px] !px-5 sm:inline-flex">
            {t('cta')}
          </Link>
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-white/30 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t('menuClose') : t('menuOpen')}
            onClick={() => setOpen((v) => !v)}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-menu" className="border-t border-white/10 bg-night lg:hidden">
          <nav aria-label={t('primaryNav')} className="wrap flex flex-col py-3">
            {LINKS.map((l) => (
              <Link
                key={l.key}
                href={l.href}
                className={`border-b border-white/10 py-3.5 text-lg ${pathname === l.href ? 'text-beacon' : 'text-white'}`}
                aria-current={pathname === l.href ? 'page' : undefined}
              >
                {t(`nav.${l.key}`)}
              </Link>
            ))}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 sm:hidden">
              <ThemeToggle />
              <LanguageSwitcher />
              <Link href="/sell" className="btn btn-primary">
                {t('ctaShort')}
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
