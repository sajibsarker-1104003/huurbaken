type Item = { q: string; a: string };

/** Native <details>: keyboard accessible, no JS, SEO friendly. */
export function FaqList({ items }: { items: Item[] }) {
  return (
    <div className="divide-y divide-ink-line border-y border-ink-line">
      {items.map((it) => (
        <details key={it.q} className="group py-1">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-4 font-display text-xl font-semibold marker:content-none [&::-webkit-details-marker]:hidden">
            {it.q}
            <svg className="h-5 w-5 shrink-0 transition-transform group-open:rotate-45" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </summary>
          <p className="max-w-prose pb-5 pr-10 text-ink-soft">{it.a}</p>
        </details>
      ))}
    </div>
  );
}
