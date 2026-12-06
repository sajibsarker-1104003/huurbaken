import Link from 'next/link';

export default function GlobalNotFound() {
  return (
    <html lang="nl">
      <body style={{ fontFamily: 'system-ui', padding: '4rem 1.5rem', background: '#F3F5F7', color: '#10233D' }}>
        <h1>404</h1>
        <p>
          <Link href="/nl">Huurbaken</Link>
        </p>
      </body>
    </html>
  );
}
