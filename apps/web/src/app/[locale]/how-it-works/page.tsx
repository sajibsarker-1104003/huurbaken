import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageHeader } from '@/components/PageHeader';
import { Link } from '@/i18n/navigation';
import { pageMetadata } from '@/lib/seo';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  return pageMetadata(locale, '/how-it-works', 'how');
}

export default async function HowPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('how');
  const c = await getTranslations('common');
  const steps = t.raw('steps') as { title: string; duration: string; text: string }[];
  const g = t.raw('guarantees') as { title: string; text: string }[];
  return (
    <>
      <PageHeader title={t('title')} intro={t('intro')} />
      <section className="section">
        <ol className="wrap relative max-w-3xl space-y-10 border-l-2 border-ink-line pl-8">
          {steps.map((s, i) => (
            <li key={s.title} className="relative">
              <span className="absolute -left-[3.2rem] flex h-9 w-9 items-center justify-center rounded-full bg-night font-display text-lg font-semibold text-beacon ring-4 ring-paper" aria-hidden="true">{i + 1}</span>
              <div className="flex flex-wrap items-baseline gap-x-4">
                <h2 className="!text-2xl">{s.title}</h2>
                <span className="text-sm font-semibold text-beacon-deep">{s.duration}</span>
              </div>
              <p className="mt-2 max-w-prose text-ink-soft">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="bg-white section">
        <div className="wrap">
          <h2>{t('guaranteesTitle')}</h2>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {g.map((x) => (
              <div key={x.title} className="border-t-4 border-moss pt-4">
                <h3>{x.title}</h3>
                <p className="mt-2 text-ink-soft">{x.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="!text-3xl">{t('cta')}</h2>
          <Link href="/sell" className="btn btn-primary">{c('cta')}</Link>
        </div>
      </section>
    </>
  );
}
