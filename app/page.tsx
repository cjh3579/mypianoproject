import Link from "next/link";
import RankingList from "./components/RankingList";
import PracticeSummary from "./components/PracticeSummary";
import { composers } from "./data/pieces";

const tools = [
  { href: "/metronome", icon: "♩", title: "메트로놈", desc: "BPM 30~240 · 박 분할 · 탭 템포" },
  { href: "/piano", icon: "🎹", title: "온라인 피아노", desc: "마우스 · 터치 · 키보드로 연주" },
  { href: "/chords", icon: "C", title: "코드 찾기", desc: "건반으로 보는 구성음과 운지" },
  { href: "/archive", icon: "♫", title: "곡 아카이브", desc: "내 곡과 연주 팁, 악보 모음" },
  { href: "/practice", icon: "◷", title: "연습 일지", desc: "타이머로 연습 시간 기록" },
  { href: "/stats", icon: "▥", title: "연습 통계", desc: "14일 그래프 · 곡별 누적 시간" },
];

export default function Home() {
  return (
    <main className="flex-1">
      <Hero />

      <section className="px-6 py-14 md:px-10">
        <div className="mx-auto max-w-6xl">
          <div className="mb-5 flex items-end justify-between">
            <h2 className="text-2xl font-bold tracking-tight text-ink">내 연습</h2>
            <Link href="/practice" className="text-sm font-semibold text-forest hover:underline">
              연습 일지 →
            </Link>
          </div>
          <PracticeSummary />

          <h2 className="mt-14 mb-5 text-2xl font-bold tracking-tight text-ink">연습 도구</h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
            {tools.map((t) => (
              <Link
                key={t.href}
                href={t.href}
                className="group flex items-center gap-4 rounded-2xl border border-line bg-white p-4 transition-colors hover:border-forest/40 md:p-5"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-mist text-xl font-bold text-forest">
                  {t.icon}
                </span>
                <span className="min-w-0">
                  <span className="block font-bold text-ink">{t.title}</span>
                  <span className="mt-0.5 hidden truncate text-sm text-ink/55 sm:block">
                    {t.desc}
                  </span>
                </span>
                <span className="ml-auto hidden text-forest transition-transform group-hover:translate-x-1 md:block">
                  →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section
        id="ranking"
        className="scroll-mt-20 border-t border-line px-6 py-20 md:px-10"
      >
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            eyebrow="Top 5 Ranking"
            title="가장 사랑받는 피아노 명곡"
            description="시대를 넘어 전 세계인의 마음을 울린 다섯 곡을 난이도별로 살펴보세요."
          />
          <RankingList />
        </div>
      </section>

      <section id="composers" className="scroll-mt-20 border-t border-line px-6 py-20 md:px-10">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            eyebrow="Composers"
            title="명곡 뒤의 작곡가들"
            description="고전주의부터 현대까지, 피아노 음악의 역사를 만든 이름들."
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {composers.map((c) => (
              <article
                key={c.name}
                className="rounded-2xl border border-line bg-white p-6"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-mist font-display text-xl font-bold text-forest">
                  {c.name.split(" ").at(-1)?.[0]}
                </div>
                <h3 className="mt-5 font-display text-lg font-bold text-ink">
                  {c.name}
                </h3>
                <p className="mt-1 text-xs font-medium tracking-wide text-ink/50">
                  {c.country} · {c.life}
                </p>
                <p className="mt-4 text-sm leading-6 text-ink/70">{c.bio}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="relative mx-auto max-w-6xl px-6 pt-16 pb-36 md:px-10 md:pt-24 md:pb-40">
        <p className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1 text-xs font-medium text-ink/60">
          <span className="h-1.5 w-1.5 rounded-full bg-forest-light" />
          Classical · OST · New Age
        </p>
        <h1 className="mt-6 font-display text-6xl leading-none font-bold text-forest md:text-8xl">
          Pianote
        </h1>
        <p className="mt-4 text-2xl font-bold tracking-tight text-ink md:text-3xl">
          나만의 피아노 연습 노트
        </p>
        <p className="mt-4 max-w-xl text-lg leading-8 text-ink/60">
          좋아하는 곡을 장르별로 모으고, 매일의 연습을 기록하세요. 명곡 추천부터
          연습 통계까지 한곳에서.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/practice"
            className="rounded-lg bg-forest px-6 py-3 font-medium text-white transition-colors hover:bg-forest-light"
          >
            연습 시작하기
          </Link>
          <Link
            href="/metronome"
            className="rounded-lg border border-line px-6 py-3 font-medium text-ink transition-colors hover:border-ink/30"
          >
            메트로놈 열기
          </Link>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-24 border-y border-line md:h-28">
        <PianoKeys count={28} />
      </div>
    </section>
  );
}

// 한 옥타브(7개 흰 건반) 중 검은 건반이 뒤따르는 위치: C, D, F, G, A
const hasBlackKey = [true, true, false, true, true, true, false];

function PianoKeys({ count }: { count: number }) {
  return (
    <div className="flex h-full w-full" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className="relative flex-1 border-r border-line bg-white last:border-r-0"
        >
          {hasBlackKey[i % 7] && i < count - 1 && (
            <div className="absolute top-0 -right-[30%] z-10 h-[60%] w-[60%] rounded-b-md bg-ink" />
          )}
        </div>
      ))}
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-10 max-w-2xl">
      <p className="text-sm font-semibold text-forest-light">
        {eyebrow}
      </p>
      <h2 className="mt-2 text-3xl font-bold tracking-tight text-ink md:text-4xl">
        {title}
      </h2>
      <p className="mt-3 text-ink/60">{description}</p>
    </div>
  );
}
