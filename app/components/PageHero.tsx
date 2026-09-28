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
    <section className="relative overflow-hidden bg-forest text-cream">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(201,164,92,0.25),transparent_55%)]" />
      <div className="relative mx-auto max-w-6xl px-6 py-16 md:px-10 md:py-20">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-gold">
          {eyebrow}
        </p>
        <h1 className="mt-3 font-display text-4xl font-bold md:text-5xl">
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-cream/70">{description}</p>
      </div>
    </section>
  );
}
