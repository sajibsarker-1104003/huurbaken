import { getTranslations, setRequestLocale } from 'next-intl/server';
import { FaqList } from '@/components/FaqList';
import { PageHeader } from '@/components/PageHeader';
import { Link } from '@/i18n/navigation';
import { pageMetadata } from '@/lib/seo';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  return pageMetadata(locale, '/faq', 'faq');
}

export default async function FaqPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('faq');
  const c = await getTranslations('common');
  const items = t.raw('items') as { q: string; a: string }[];
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHeader title={t('title')} intro={t('intro')} />
      <section className="section">
        <div className="wrap max-w-3xl">
          <FaqList items={items} />
          <Link href="/sell" className="btn btn-primary mt-10">{c('cta')}</Link>
        </div>
      </section>
    </>
  );
}
