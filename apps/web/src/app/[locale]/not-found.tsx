import { useTranslations } from 'next-intl';
import { LogoMark } from '@/components/Logo';
import { Link } from '@/i18n/navigation';

export default function NotFound() {
  const t = useTranslations('notFound');
  return (
    <section className="section">
      <div className="wrap flex max-w-2xl flex-col items-start gap-5">
        <LogoMark className="h-16 w-16 text-ink" />
        <p className="font-display text-6xl font-semibold text-beacon-deep">404</p>
        <h1 className="!text-4xl">{t('title')}</h1>
        <p className="text-lg text-ink-soft">{t('text')}</p>
        <Link href="/" className="btn btn-dark">{t('home')}</Link>
      </div>
    </section>
  );
}
