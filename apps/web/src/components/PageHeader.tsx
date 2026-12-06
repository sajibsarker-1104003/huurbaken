export function PageHeader({ title, intro }: { title: string; intro?: string }) {
  return (
    <section className="on-dark bg-night text-white">
      <div className="wrap py-14 sm:py-20">
        <h1 className="max-w-3xl !text-white">{title}</h1>
        {intro && <p className="mt-5 max-w-2xl text-lg text-white/80">{intro}</p>}
      </div>
    </section>
  );
}
