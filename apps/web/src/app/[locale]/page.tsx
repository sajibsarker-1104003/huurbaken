import { getTranslations, setRequestLocale } from 'next-intl/server';
import { FaqList } from '@/components/FaqList';
import { HeroArt } from '@/components/HeroArt';
import { LeadForm } from '@/components/LeadForm';
import { MotionItem, MotionSection, MotionStagger } from '@/components/MotionSection';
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
      <section className="on-dark relative overflow-hidden bg-night text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(255,176,46,0.12),_transparent_50%)]" />
        <div className="wrap relative grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.15fr_1fr] lg:py-24">
          <div>
            <h1 className="!text-white">{t('hero.title')}</h1>
            <p className="mt-6 max-w-xl text-lg text-white/80">{t('hero.subtitle')}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/sell" className="btn btn-primary">
                {c('cta')}
              </Link>
              <Link href="/how-it-works" className="btn btn-ghost">
                {t('hero.secondary')}
              </Link>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[0.97rem] text-white/85">
              {points.map((p) => (
                <li key={p} className="flex items-center gap-2">
                  <svg
                    className="h-5 w-5 shrink-0 text-beacon"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m5 12.5 4.5 4.5L19 7.5" />
                  </svg>
                  {p}
                </li>
              ))}
            </ul>
          </div>
          <figure className="mx-auto w-full max-w-md lg:max-w-none">
            <div className="animate-float">
              <HeroArt className="h-auto w-full drop-shadow-[0_20px_40px_rgba(255,176,46,0.15)]" />
            </div>
            <figcaption className="mt-3 max-w-sm text-sm text-white/65">
              <strong className="text-white">{t('hero.cardTitle')}.</strong> {t('hero.cardText')}
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="section" aria-labelledby="steps-title">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <MotionSection>
            <h2 id="steps-title">{t('stepsTitle')}</h2>
            <p className="mt-4 max-w-md text-ink-soft">{t('stepsIntro')}</p>
          </MotionSection>
          <MotionStagger className="relative space-y-8 border-l-2 border-ink-line pl-8">
            {steps.map((s, i) => (
              <MotionItem key={s.title} className="relative">
                <span
                  className="absolute -left-[3.2rem] flex h-9 w-9 items-center justify-center rounded-full bg-night font-display text-lg font-semibold text-beacon ring-4 ring-paper dark:ring-paper"
                  aria-hidden="true"
                >
                  {i + 1}
                </span>
                <h3>{s.title}</h3>
                <p className="mt-1.5 max-w-prose text-ink-soft">{s.text}</p>
              </MotionItem>
            ))}
          </MotionStagger>
        </div>
      </section>

      <section className="section bg-surface" aria-labelledby="why-title">
        <div className="wrap">
          <MotionSection>
            <h2 id="why-title" className="max-w-2xl">
              {t('whyTitle')}
            </h2>
          </MotionSection>
          <MotionStagger className="mt-10 grid gap-6 md:grid-cols-2">
            {why.map((w) => (
              <MotionItem key={w.title}>
                <div className="card card-hover h-full border-t-4 border-t-beacon">
                  <h3 className="font-display text-2xl font-semibold">{w.title}</h3>
                  <p className="mt-2 max-w-prose text-ink-soft">{w.text}</p>
                </div>
              </MotionItem>
            ))}
          </MotionStagger>
        </div>
      </section>

      <section className="section" aria-labelledby="buy-title">
        <div className="wrap">
          <MotionSection>
            <h2 id="buy-title">{t('buyTitle')}</h2>
            <p className="mt-3 max-w-xl text-ink-soft">{t('buyIntro')}</p>
          </MotionSection>
          <MotionStagger className="mt-10 grid gap-6 md:grid-cols-3">
            {buy.map((b) => (
              <MotionItem key={b.title}>
                <div className="card card-hover h-full">
                  <div className="mb-3 h-1.5 w-12 rounded-full bg-beacon" />
                  <h3>{b.title}</h3>
                  <p className="mt-2 text-ink-soft">{b.text}</p>
                </div>
              </MotionItem>
            ))}
          </MotionStagger>
        </div>
      </section>

      <section className="section bg-surface" aria-labelledby="faq-title">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <MotionSection>
            <h2 id="faq-title">{t('faqTitle')}</h2>
            <Link href="/faq" className="btn btn-ghost-light mt-6">
              {t('faqAll')}
            </Link>
          </MotionSection>
          <MotionSection delay={0.1}>
            <FaqList items={faqItems} />
          </MotionSection>
        </div>
      </section>

      <section id="aanvraag" className="section" aria-labelledby="form-title">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.5fr]">
          <MotionSection>
            <h2 id="form-title">{t('formTitle')}</h2>
            <p className="mt-4 max-w-md text-ink-soft">{t('formIntro')}</p>
          </MotionSection>
          <MotionSection delay={0.08}>
            <div className="card !p-6 sm:!p-9">
              <LeadForm />
            </div>
          </MotionSection>
        </div>
      </section>
    </>
  );
}
