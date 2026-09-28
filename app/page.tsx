const pieces = [
  {
    rank: 1,
    title: "Für Elise",
    composer: "Ludwig van Beethoven",
    year: "1810",
    note: "짧지만 가장 친근한 피아노 명곡으로 널리 사랑받습니다.",
  },
  {
    rank: 2,
    title: "Moonlight Sonata",
    composer: "Ludwig van Beethoven",
    year: "1801",
    note: "서정적인 선율과 감성적인 분위기로 전 세계적인 인기를 끌었습니다.",
  },
  {
    rank: 3,
    title: "Clair de Lune",
    composer: "Claude Debussy",
    year: "1905",
    note: "꿈같은 색채와 부드러운 화음이 특징인 대표적인 현대적 피아노곡입니다.",
  },
  {
    rank: 4,
    title: "Hungarian Rhapsody No. 2",
    composer: "Franz Liszt",
    year: "1846",
    note: "강렬한 에너지와 화려한 연주 기교로 유명합니다.",
  },
  {
    rank: 5,
    title: "River Flows in You",
    composer: "Yiruma",
    year: "2001",
    note: "현대 감성 피아노곡 중 가장 인기 있는 곡으로 사랑받고 있습니다.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-500 via-green-600 to-lime-600 px-6 py-10 text-white md:px-10">
      <div className="mx-auto max-w-5xl">
        <header className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-2 text-sm font-medium uppercase tracking-[0.25em] text-emerald-100">
              Piano Top 5
            </p>
            <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
              Famous Piano Pieces
            </h1>
          </div>
          <div className="rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm text-emerald-50 backdrop-blur-sm">
            가장 사랑받는 피아노 명곡 순위
          </div>
        </header>

        <section className="rounded-[32px] border border-white/15 bg-white/10 p-4 shadow-2xl backdrop-blur-md md:p-6">
          <div className="space-y-4">
            {pieces.map((piece, index) => (
              <article
                key={piece.rank}
                className={`flex flex-col gap-4 rounded-2xl border border-white/10 p-5 text-slate-900 shadow-md transition-transform duration-200 hover:-translate-y-0.5 md:flex-row md:items-center md:justify-between ${
                  index % 2 === 0 ? "bg-emerald-50/95" : "bg-lime-50/95"
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-green-700 text-xl font-bold text-white shadow-md">
                    {piece.rank}
                  </div>

                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
                      {piece.composer}
                    </p>
                    <h2 className="mt-1 text-2xl font-bold">{piece.title}</h2>
                  </div>
                </div>

                <div className="flex flex-col items-start gap-2 md:items-end">
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                    {piece.year}
                  </span>
                  <p className="max-w-xl text-sm leading-6 text-slate-600 md:text-right">
                    {piece.note}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
