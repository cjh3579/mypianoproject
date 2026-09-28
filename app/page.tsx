import Link from "next/link";
import RankingList from "./components/RankingList";
import { composers, pieces, listenUrl } from "./data/pieces";

const stats = [
  { value: "3", label: "장르별 아카이브" },
  { value: "3단계", label: "진행 상태 관리" },
  { value: "14일", label: "연습 통계" },
];

const features = [
  {
    href: "/archive",
    icon: "♫",
    title: "곡 아카이브",
    points: [
      "뉴에이지 · OST · 클래식 장르별 분류",
      "난이도, 주요 특징, 연주 팁을 카드로 정리",
      "추천 악보 링크까지 한곳에",
    ],
  },
  {
    href: "/practice",
    icon: "◷",
    title: "연습 일지 & 타이머",
    points: [
      "타이머로 연습 시간을 자동 기록",
      "오늘 연습한 곡과 메모 남기기",
      "연습 중 → 부분 암기 → 마스터 완료",
    ],
  },
  {
    href: "/stats",
    icon: "▥",
    title: "연습 통계",
    points: [
      "최근 14일 연습 시간 그래프",
      "장르별 · 곡별 누적 연습 시간",
      "진행 상태별 곡 현황",
    ],
  },
];

export default function Home() {
  const featured = pieces[0];

  return (
    <main className="flex-1">
      <Hero />

      <section className="px-6 py-24 md:px-10">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            eyebrow="Features"
            title="나만의 피아노 연습실"
            description="좋아하는 곡을 모으고, 매일의 연습을 기록하고, 성장을 눈으로 확인하세요."
          />
          <div className="grid gap-6 md:grid-cols-3">
            {features.map((f) => (
              <Link
                key={f.href}
                href={f.href}
                className="group flex flex-col rounded-3xl bg-white p-8 shadow-lg shadow-forest/5 ring-1 ring-forest/10 transition-all hover:-translate-y-1 hover:shadow-xl"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-forest text-2xl text-gold transition-colors group-hover:bg-gold group-hover:text-forest">
                  {f.icon}
                </span>
                <h3 className="mt-6 font-display text-2xl font-bold text-forest">
                  {f.title}
                </h3>
                <ul className="mt-4 flex-1 space-y-2 text-sm leading-6 text-ink/70">
                  {f.points.map((p) => (
                    <li key={p} className="flex gap-2">
                      <span className="text-gold">✓</span>
                      {p}
                    </li>
                  ))}
                </ul>
                <span className="mt-6 text-sm font-semibold text-forest">
                  바로 가기 →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="featured" className="scroll-mt-20 px-6 py-24 md:px-10">
        <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2">
          <div className="relative aspect-square overflow-hidden rounded-[2.5rem] bg-forest shadow-2xl">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(201,164,92,0.45),transparent_60%)]" />
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-cream">
              <span className="font-display text-[9rem] leading-none font-bold text-gold/90 md:text-[12rem]">
                01
              </span>
              <span className="mt-2 text-sm uppercase tracking-[0.4em] text-cream/70">
                This Week&apos;s Pick
              </span>
            </div>
            <div className="absolute inset-x-0 bottom-0 h-24">
              <PianoKeys count={10} />
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-gold">
              이번 주 추천곡
            </p>
            <h2 className="mt-4 font-display text-4xl font-bold text-forest md:text-5xl">
              {featured.title}
            </h2>
            <p className="mt-2 text-lg text-ink/60">
              {featured.koreanTitle} — {featured.composer}
            </p>
            <p className="mt-6 leading-8 text-ink/80">
              피아노를 배우는 사람이라면 한 번쯤 쳐봤을 바로 그 곡. 베토벤이
              남긴 이 짧은 바가텔은 200년이 넘는 시간 동안 전 세계 사람들의 귀에
              가장 익숙한 피아노 선율로 자리 잡았습니다. 단순한 듯하지만 섬세한
              감정 표현이 담겨 있어 입문자부터 전문 연주자까지 모두가 사랑하는
              곡입니다.
            </p>
            <dl className="mt-8 grid grid-cols-3 gap-4 border-y border-forest/10 py-6">
              <Meta label="작곡 연도" value={featured.year} />
              <Meta label="연주 시간" value={featured.duration} />
              <Meta label="난이도" value={featured.difficulty} />
            </dl>
            <a
              href={listenUrl(featured)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-forest px-7 py-3.5 font-medium text-cream shadow-lg shadow-forest/20 transition-transform hover:-translate-y-0.5"
            >
              지금 들어보기 →
            </a>
          </div>
        </div>
      </section>

      <section
        id="ranking"
        className="scroll-mt-20 bg-white/50 px-6 py-24 md:px-10"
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

      <section id="composers" className="scroll-mt-20 px-6 py-24 md:px-10">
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
                className="group rounded-3xl bg-white p-7 shadow-lg shadow-forest/5 ring-1 ring-forest/10 transition-all hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-forest font-display text-2xl font-bold text-gold transition-colors group-hover:bg-gold group-hover:text-forest">
                  {c.name.split(" ").at(-1)?.[0]}
                </div>
                <h3 className="mt-5 font-display text-xl font-bold text-forest">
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
    <section className="relative overflow-hidden bg-forest text-cream">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(201,164,92,0.25),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(31,77,60,0.9),transparent_60%)]" />
      <div className="relative mx-auto max-w-6xl px-6 pt-24 pb-40 md:px-10 md:pt-32 md:pb-48">
        <p className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-4 py-1.5 text-xs font-medium tracking-[0.2em] text-gold uppercase">
          <span className="h-1.5 w-1.5 rounded-full bg-gold" />
          Classical &amp; Modern Piano
        </p>
        <h1 className="mt-8 font-display text-6xl leading-none font-bold md:text-8xl">
          Pianote
        </h1>
        <p className="mt-4 text-2xl font-bold text-gold md:text-3xl">
          나만의 피아노 연습 노트
        </p>
        <p className="mt-6 max-w-xl text-lg leading-8 text-cream/70">
          좋아하는 곡을 장르별로 모으고, 매일의 연습을 기록하세요. 명곡 추천부터
          연습 통계까지 한곳에서.
        </p>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link
            href="/archive"
            className="rounded-full bg-gold px-7 py-3.5 font-semibold text-forest shadow-lg shadow-black/20 transition-transform hover:-translate-y-0.5"
          >
            내 곡 아카이브
          </Link>
          <Link
            href="/practice"
            className="rounded-full border border-cream/30 px-7 py-3.5 font-medium text-cream transition-colors hover:bg-cream/10"
          >
            연습 시작하기
          </Link>
        </div>
        <dl className="mt-16 flex flex-wrap gap-x-12 gap-y-6">
          {stats.map((s) => (
            <div key={s.label}>
              <dt className="sr-only">{s.label}</dt>
              <dd className="font-display text-4xl font-bold text-cream">
                {s.value}
              </dd>
              <dd className="mt-1 text-sm text-cream/60">{s.label}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-28 md:h-32">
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
          className="relative flex-1 rounded-b-md border-x border-[#d9d3c5] bg-[#fdfbf6]"
        >
          {hasBlackKey[i % 7] && i < count - 1 && (
            <div className="absolute top-0 -right-[30%] z-10 h-[60%] w-[60%] rounded-b-md bg-gradient-to-b from-[#0d1f18] to-[#1b2420] shadow-md" />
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
    <div className="mb-12 max-w-2xl">
      <p className="text-sm font-semibold uppercase tracking-[0.3em] text-gold">
        {eyebrow}
      </p>
      <h2 className="mt-3 font-display text-4xl font-bold text-forest md:text-5xl">
        {title}
      </h2>
      <p className="mt-4 text-lg text-ink/60">{description}</p>
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-ink/50">{label}</dt>
      <dd className="mt-1 font-display text-xl font-bold text-forest">
        {value}
      </dd>
    </div>
  );
}
