import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "../components/PageHero";
import { operator } from "../components/siteLinks";

export const metadata: Metadata = {
  title: "소개 — Pianote",
  description:
    "Pianote는 악보 읽기 트레이너, 메트로놈, 온라인 피아노, 코드 찾기 등 피아노 연습을 돕는 무료 온라인 도구 모음입니다.",
  alternates: { canonical: "/about" },
};

const tools = [
  {
    href: "/reading",
    title: "악보 읽기 트레이너",
    desc: "오선 위 음표를 보고 건반으로 맞히며 높은음자리표·낮은음자리표 읽기 연습",
  },
  {
    href: "/metronome",
    title: "온라인 메트로놈",
    desc: "BPM 30~240, 박 분할, 탭 템포를 지원하는 연습용 메트로놈",
  },
  {
    href: "/piano",
    title: "온라인 피아노",
    desc: "마우스, 터치, 컴퓨터 키보드로 치는 3옥타브 건반",
  },
  {
    href: "/chords",
    title: "코드 찾기",
    desc: "코드를 고르면 건반에 구성음이 표시되고 소리로 확인",
  },
];

export default function AboutPage() {
  return (
    <main className="flex-1">
      <PageHero
        eyebrow="About"
        title="Pianote 소개"
        description="피아노 연습할 때 옆에 켜두는 무료 온라인 도구 모음입니다."
      />
      <div className="mx-auto max-w-3xl px-6 py-12 md:px-10">
        <section>
          <h2 className="text-2xl font-bold text-ink">만든 이유</h2>
          <p className="mt-4 leading-8 text-ink/70">
            피아노를 연습하다 보면 박자를 맞추고, 음을 확인하고, 코드를 찾아보는
            일이 계속 반복됩니다. 그때마다 앱을 설치하거나 가입하지 않고 브라우저
            탭 하나로 바로 쓸 수 있으면 좋겠다는 생각에서 Pianote를 만들었습니다.
            모든 도구는 로그인 없이 무료로 사용할 수 있습니다.
          </p>
        </section>

        <section className="mt-12">
          <h2 className="text-2xl font-bold text-ink">제공하는 도구</h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {tools.map((t) => (
              <li key={t.href}>
                <Link
                  href={t.href}
                  className="block h-full rounded-2xl border border-line bg-white p-5 transition-colors hover:border-forest/40"
                >
                  <p className="font-bold text-ink">{t.title}</p>
                  <p className="mt-2 text-sm leading-6 text-ink/60">{t.desc}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-12">
          <h2 className="text-2xl font-bold text-ink">알아두세요</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 leading-7 text-ink/70">
            <li>
              온라인 피아노의 소리는 브라우저에서 합성한 소리라 실제 피아노와
              음색과 터치감이 다릅니다. 연습의 보조 도구로 활용해 주세요.
            </li>
            <li>
              코드 설명과 운지법은 일반적인 기본 정보입니다. 곡에 따라 연주 방법은
              달라질 수 있습니다.
            </li>
            <li>
              잘못된 정보나 오류를 발견하시면{" "}
              <Link href="/contact" className="font-semibold text-forest underline">
                문의 페이지
              </Link>
              로 알려 주세요.
            </li>
          </ul>
        </section>

        <section className="mt-12">
          <h2 className="text-2xl font-bold text-ink">운영자</h2>
          <p className="mt-4 leading-8 text-ink/70">
            {operator.name}가 혼자 만들고 운영하고 있습니다. 문의와 제안은{" "}
            <a
              href={`mailto:${operator.email}`}
              className="font-semibold text-forest underline"
            >
              {operator.email}
            </a>
            로 보내 주세요.
          </p>
        </section>
      </div>
    </main>
  );
}
