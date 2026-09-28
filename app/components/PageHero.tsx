export default function PageHero({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <section className="border-b border-line">
      <div className="mx-auto max-w-6xl px-6 pt-14 pb-10 md:px-10 md:pt-16">
        <p className="text-sm font-semibold text-forest-light">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink md:text-4xl">
          {title}
        </h1>
        <p className="mt-3 max-w-2xl text-ink/60">{description}</p>
      </div>
    </section>
  );
}
