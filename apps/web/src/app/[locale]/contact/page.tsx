import { getTranslations, setRequestLocale } from 'next-intl/server';
import { LeadForm } from '@/components/LeadForm';
import { PageHeader } from '@/components/PageHeader';
import { pageMetadata } from '@/lib/seo';
import { CONTACT } from '@/lib/site';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  return pageMetadata(locale, '/contact', 'contact');
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('contact');
  return (
    <>
      <PageHeader title={t('title')} intro={t('intro')} />
      <section className="section">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.5fr]">
          <dl className="space-y-6">
            <div>
              <dt className="text-sm font-semibold text-ink-soft">{t('phone')}</dt>
              <dd className="font-display text-2xl font-semibold"><a href={CONTACT.phoneHref} className="hover:underline">{CONTACT.phone}</a></dd>
            </div>
            <div>
              <dt className="text-sm font-semibold text-ink-soft">{t('email')}</dt>
              <dd className="font-display text-2xl font-semibold"><a href={`mailto:${CONTACT.email}`} className="break-all hover:underline">{CONTACT.email}</a></dd>
            </div>
            <div>
              <dt className="text-sm font-semibold text-ink-soft">{t('address')}</dt>
              <dd>Huurbaken GmbH<br />{CONTACT.street}<br />{CONTACT.city}, {CONTACT.country}</dd>
            </div>
            <div>
              <dt className="text-sm font-semibold text-ink-soft">{t('hours')}</dt>
              <dd>{t('hoursValue')}</dd>
            </div>
          </dl>
          <div className="rounded-lg border border-ink-line bg-white p-6 sm:p-9">
            <h2 className="mb-6 !text-2xl">{t('formTitle')}</h2>
            <LeadForm />
          </div>
        </div>
      </section>
    </>
  );
}
