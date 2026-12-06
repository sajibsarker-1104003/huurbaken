import { getTranslations, setRequestLocale } from 'next-intl/server';
import { LeadForm } from '@/components/LeadForm';
import { PageHeader } from '@/components/PageHeader';
import { pageMetadata } from '@/lib/seo';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  return pageMetadata(locale, '/sell', 'sell');
}

export default async function SellPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('sell');
  const points = t.raw('sidePoints') as string[];
  return (
    <>
      <PageHeader title={t('title')} intro={t('intro')} />
      <section className="section">
        <div className="wrap grid gap-12 lg:grid-cols-[1.6fr_1fr]">
          <div className="rounded-lg border border-ink-line bg-white p-6 sm:p-9">
            <LeadForm />
          </div>
          <aside aria-labelledby="side-title" className="lg:pt-2">
            <h2 id="side-title" className="!text-2xl">{t('sideTitle')}</h2>
            <ol className="mt-5 space-y-4">
              {points.map((p, i) => (
                <li key={p} className="flex gap-3">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-night text-sm font-semibold text-beacon" aria-hidden="true">{i + 1}</span>
                  <span>{p}</span>
                </li>
              ))}
            </ol>
            <p className="mt-6 border-t border-ink-line pt-4 text-sm text-ink-soft">{t('reassure')}</p>
          </aside>
        </div>
      </section>
    </>
  );
}
