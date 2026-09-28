import RankingList from "./components/RankingList";
import { composers, pieces, listenUrl } from "./data/pieces";

const navLinks = [
  { href: "#featured", label: "이번 주 추천" },
  { href: "#ranking", label: "명곡 순위" },
  { href: "#composers", label: "작곡가" },
];

const stats = [
  { value: "5", label: "엄선된 명곡" },
  { value: "4", label: "위대한 작곡가" },
  { value: "200+", label: "년의 음악 역사" },
];

export default function Home() {
  const featured = pieces[0];

  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Hero />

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
                남긴 이 짧은 바가텔은 200년이 넘는 시간 동안 전 세계 사람들의
                귀에 가장 익숙한 피아노 선율로 자리 잡았습니다. 단순한 듯하지만
                섬세한 감정 표현이 담겨 있어 입문자부터 전문 연주자까지 모두가
                사랑하는 곡입니다.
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

        <section className="px-6 pb-24 md:px-10">
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] bg-forest px-8 py-16 text-center text-cream md:px-16">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_0%,rgba(201,164,92,0.35),transparent_55%)]" />
            <div className="relative">
              <h2 className="font-display text-3xl font-bold md:text-4xl">
                매주 새로운 피아노곡을 만나보세요
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-cream/70">
                엄선한 추천곡과 연주 팁을 매주 월요일 메일로 보내드립니다.
              </p>
              <form className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row">
                <input
                  type="email"
                  required
                  placeholder="이메일 주소"
                  className="flex-1 rounded-full bg-white/10 px-6 py-3.5 text-cream placeholder:text-cream/50 ring-1 ring-white/20 outline-none focus:ring-gold"
                />
                <button
                  type="submit"
                  className="rounded-full bg-gold px-7 py-3.5 font-semibold text-forest transition-colors hover:bg-cream"
                >
                  구독하기
                </button>
              </form>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-forest/90 text-cream backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6 md:px-10">
        <a href="#" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold text-forest">
            ♪
          </span>
          <span className="font-display text-xl font-bold tracking-wide">
            Pianissimo
          </span>
        </a>
        <ul className="hidden items-center gap-8 text-sm text-cream/80 md:flex">
          {navLinks.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="transition-colors hover:text-gold">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <a
          href="#ranking"
          className="rounded-full border border-gold/60 px-4 py-1.5 text-sm font-medium text-gold transition-colors hover:bg-gold hover:text-forest"
        >
          순위 보기
        </a>
      </nav>
    </header>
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
        <h1 className="mt-8 max-w-3xl font-display text-5xl leading-[1.1] font-bold md:text-7xl">
          건반 위에 남겨진
          <br />
          <span className="text-gold italic">영원한 선율</span>
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-8 text-cream/70">
          베토벤에서 이루마까지, 세대를 넘어 가장 많이 사랑받은 피아노 명곡을
          한곳에서 만나보세요.
        </p>
        <div className="mt-10 flex flex-wrap gap-4">
          <a
            href="#ranking"
            className="rounded-full bg-gold px-7 py-3.5 font-semibold text-forest shadow-lg shadow-black/20 transition-transform hover:-translate-y-0.5"
          >
            TOP 5 둘러보기
          </a>
          <a
            href="#featured"
            className="rounded-full border border-cream/30 px-7 py-3.5 font-medium text-cream transition-colors hover:bg-cream/10"
          >
            이번 주 추천곡
          </a>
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

function Footer() {
  return (
    <footer className="border-t border-forest/10 bg-cream px-6 py-12 md:px-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-display text-xl font-bold text-forest">
            Pianissimo
          </p>
          <p className="mt-1 text-sm text-ink/50">
            가장 사랑받는 피아노 명곡을 소개합니다.
          </p>
        </div>
        <ul className="flex gap-6 text-sm text-ink/60">
          {navLinks.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="hover:text-forest">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="text-xs text-ink/40">
          © 2026 Pianissimo. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
