import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageHeader } from '@/components/PageHeader';
import { pageMetadata } from '@/lib/seo';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  return pageMetadata(locale, '/about', 'about');
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('about');
  const story = t.raw('story') as string[];
  const values = t.raw('values') as { title: string; text: string }[];
  const team = t.raw('team') as { name: string; role: string; bio: string }[];
  const initials = (n: string) => n.split(' ').map((p) => p[0]).slice(0, 2).join('');
  return (
    <>
      <PageHeader title={t('title')} intro={t('intro')} />
      <section className="section">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <h2>{t('storyTitle')}</h2>
          <div className="space-y-5 text-lg">
            {story.map((p) => (
              <p key={p} className="max-w-prose">{p}</p>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-white section">
        <div className="wrap">
          <h2>{t('valuesTitle')}</h2>
          <dl className="mt-8 grid gap-8 md:grid-cols-3">
            {values.map((v) => (
              <div key={v.title} className="border-t-4 border-beacon pt-4">
                <dt className="font-display text-2xl font-semibold">{v.title}</dt>
                <dd className="mt-2 text-ink-soft">{v.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <h2>{t('teamTitle')}</h2>
          <ul className="mt-8 grid gap-8 md:grid-cols-3">
            {team.map((m) => (
              <li key={m.name} className="flex gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-night font-display text-xl font-semibold text-beacon" aria-hidden="true">{initials(m.name)}</span>
                <div>
                  <p className="font-display text-xl font-semibold">{m.name}</p>
                  <p className="text-sm font-semibold text-beacon-deep">{m.role}</p>
                  <p className="mt-2 text-ink-soft">{m.bio}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-sm text-ink-soft">{t('note')}</p>
        </div>
      </section>
    </>
  );
}
