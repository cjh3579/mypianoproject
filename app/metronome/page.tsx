import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "../components/PageHero";
import Metronome from "./Metronome";

export const metadata: Metadata = {
  title: "온라인 메트로놈 — Pianote",
  description:
    "설치 없이 바로 쓰는 무료 온라인 메트로놈. BPM 30~240, 2·3·4·6박, 탭 템포를 지원하는 피아노 연습용 메트로놈입니다.",
  alternates: { canonical: "/metronome" },
};

const guide = [
  {
    q: "메트로놈은 어떻게 사용하나요?",
    a: "BPM을 정하고 시작 버튼(또는 스페이스바)을 누르면 일정한 박자로 소리가 납니다. 첫 박은 높은 소리로 울려 마디의 시작을 알려 줍니다.",
  },
  {
    q: "피아노 연습은 몇 BPM으로 시작하나요?",
    a: "처음 보는 곡이나 어려운 구간은 목표 속도의 절반 정도에서 시작하세요. 틀리지 않고 세 번 연속 칠 수 있으면 BPM을 4~8씩 올리는 방식이 효과적입니다.",
  },
  {
    q: "탭 템포는 무엇인가요?",
    a: "좋아하는 곡을 들으며 박자에 맞춰 버튼을 여러 번 누르면 평균 간격으로 BPM을 계산해 줍니다. 악보에 빠르기가 없는 곡의 속도를 가늠할 때 유용합니다.",
  },
  {
    q: "빠르기말(Andante, Allegro)은 몇 BPM인가요?",
    a: "대략 Largo 40~60, Adagio 66~76, Andante 76~108, Moderato 108~120, Allegro 120~168, Presto 168~200 정도입니다. 화면의 BPM 위에 현재 속도에 해당하는 빠르기말이 표시됩니다.",
  },
];

export default function MetronomePage() {
  return (
    <main className="flex-1">
      <PageHero
        eyebrow="Metronome"
        title="온라인 메트로놈"
        description="피아노 연습에 바로 쓰는 무료 메트로놈. 설치도 가입도 필요 없습니다."
      />
      <div className="mx-auto max-w-6xl px-6 py-12 md:px-10">
        <Metronome />

        <section className="mx-auto mt-16 max-w-2xl">
          <h2 className="text-2xl font-bold text-ink">
            메트로놈 연습 가이드
          </h2>
          <dl className="mt-6 space-y-6">
            {guide.map((g) => (
              <div key={g.q}>
                <dt className="font-semibold text-ink">{g.q}</dt>
                <dd className="mt-2 leading-7 text-ink/70">{g.a}</dd>
              </div>
            ))}
          </dl>
        </section>
        <p className="mx-auto mt-10 max-w-2xl rounded-2xl border border-line bg-mist px-5 py-4 text-sm text-ink/70">
          더 알아보기:{" "}
          <Link href="/guide/metronome-tempo-practice" className="font-semibold text-forest hover:underline">
            메트로놈으로 템포 올리는 법 →
          </Link>
        </p>
      </div>
    </main>
  );
}
