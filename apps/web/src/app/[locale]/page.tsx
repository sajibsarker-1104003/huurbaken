import { getTranslations, setRequestLocale } from 'next-intl/server';
import { FaqList } from '@/components/FaqList';
import { HeroArt } from '@/components/HeroArt';
import { LeadForm } from '@/components/LeadForm';
import { Link } from '@/i18n/navigation';
import { pageMetadata } from '@/lib/seo';

type Props = { params: Promise<{ locale: string }> };
type Item = { title: string; text: string };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  return pageMetadata(locale, '/', 'home');
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('home');
  const c = await getTranslations('common');
  const faq = await getTranslations('faq');
  const steps = t.raw('steps') as Item[];
  const why = t.raw('why') as Item[];
  const buy = t.raw('buy') as Item[];
  const points = t.raw('hero.points') as string[];
  const faqItems = (faq.raw('items') as { q: string; a: string }[]).slice(0, 4);

  return (
    <>
      <section className="on-dark overflow-hidden bg-night text-white">
        <div className="wrap grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.15fr_1fr] lg:py-24">
          <div>
            <h1 className="!text-white">{t('hero.title')}</h1>
            <p className="mt-6 max-w-xl text-lg text-white/80">{t('hero.subtitle')}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/sell" className="btn btn-primary">{c('cta')}</Link>
              <Link href="/how-it-works" className="btn btn-ghost">{t('hero.secondary')}</Link>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[0.97rem] text-white/85">
              {points.map((p) => (
                <li key={p} className="flex items-center gap-2">
                  <svg className="h-5 w-5 text-beacon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
                  {p}
                </li>
              ))}
            </ul>
          </div>
          <figure className="mx-auto w-full max-w-md lg:max-w-none">
            <HeroArt className="h-auto w-full" />
            <figcaption className="mt-3 max-w-sm text-sm text-white/65">
              <strong className="text-white">{t('hero.cardTitle')}.</strong> {t('hero.cardText')}
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="section" aria-labelledby="steps-title">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 id="steps-title">{t('stepsTitle')}</h2>
            <p className="mt-4 max-w-md text-ink-soft">{t('stepsIntro')}</p>
          </div>
          <ol className="relative space-y-8 border-l-2 border-ink-line pl-8">
            {steps.map((s, i) => (
              <li key={s.title} className="relative">
                <span className="absolute -left-[3.2rem] flex h-9 w-9 items-center justify-center rounded-full bg-night font-display text-lg font-semibold text-beacon ring-4 ring-paper" aria-hidden="true">{i + 1}</span>
                <h3>{s.title}</h3>
                <p className="mt-1.5 max-w-prose text-ink-soft">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-white section" aria-labelledby="why-title">
        <div className="wrap">
          <h2 id="why-title" className="max-w-2xl">{t('whyTitle')}</h2>
          <dl className="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-2">
            {why.map((w) => (
              <div key={w.title} className="border-t-2 border-ink pt-4">
                <dt className="font-display text-2xl font-semibold">{w.title}</dt>
                <dd className="mt-2 max-w-prose text-ink-soft">{w.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section" aria-labelledby="buy-title">
        <div className="wrap">
          <h2 id="buy-title">{t('buyTitle')}</h2>
          <p className="mt-3 max-w-xl text-ink-soft">{t('buyIntro')}</p>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {buy.map((b) => (
              <div key={b.title} className="border-t-4 border-beacon pt-4">
                <h3>{b.title}</h3>
                <p className="mt-2 text-ink-soft">{b.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white section" aria-labelledby="faq-title">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <h2 id="faq-title">{t('faqTitle')}</h2>
            <Link href="/faq" className="btn btn-ghost-light mt-6">{t('faqAll')}</Link>
          </div>
          <FaqList items={faqItems} />
        </div>
      </section>

      <section id="aanvraag" className="section" aria-labelledby="form-title">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.5fr]">
          <div>
            <h2 id="form-title">{t('formTitle')}</h2>
            <p className="mt-4 max-w-md text-ink-soft">{t('formIntro')}</p>
          </div>
          <div className="rounded-lg border border-ink-line bg-white p-6 sm:p-9">
            <LeadForm />
          </div>
        </div>
      </section>
    </>
  );
}
