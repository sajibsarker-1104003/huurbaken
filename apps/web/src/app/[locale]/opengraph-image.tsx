import { ImageResponse } from 'next/og';

export const alt = 'Huurbaken';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const COPY: Record<string, string> = {
  nl: 'Wij kopen uw verhuurde woning of pand.',
  en: 'We buy your rented home or building.',
};

export default async function OgImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#0A1830', color: '#fff', padding: 80 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <svg width="84" height="84" viewBox="0 0 48 48" fill="none">
            <path d="M5 25 24 8l19 17" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M10 22v18h28V22" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="24" cy="30" r="4.5" fill="#FFB02E" />
            <path d="M16.5 25a10 10 0 0 0 0 10M31.5 25a10 10 0 0 1 0 10" stroke="#FFB02E" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          <div style={{ fontSize: 56, fontWeight: 700 }}>Huurbaken</div>
        </div>
        <div style={{ fontSize: 76, lineHeight: 1.1, fontWeight: 700, maxWidth: 900 }}>{COPY[locale] ?? COPY.nl}</div>
        <div style={{ fontSize: 30, color: '#FFB02E' }}>huurbaken.example</div>
      </div>
    ),
    size,
  );
}
