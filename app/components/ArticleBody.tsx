import type { ArticleSection } from "../data/guides";

export default function ArticleBody({ sections }: { sections: ArticleSection[] }) {
  return (
    <div className="space-y-12">
      {sections.map((s) => (
        <section key={s.heading}>
          <h2 className="text-2xl font-bold tracking-tight text-ink">{s.heading}</h2>
          {s.paragraphs.map((p, i) => (
            <p key={i} className="mt-4 leading-8 text-ink/75">
              {p}
            </p>
          ))}
          {s.list && (
            <ul className="mt-4 list-disc space-y-2 pl-5 leading-7 text-ink/75 marker:text-forest">
              {s.list.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
          {s.tip && (
            <aside className="mt-5 rounded-2xl border border-line bg-mist px-5 py-4 text-sm leading-7 text-ink/75">
              <span className="mr-2 font-semibold text-forest">TIP</span>
              {s.tip}
            </aside>
          )}
        </section>
      ))}
    </div>
  );
}
