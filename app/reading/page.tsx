import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "../components/PageHero";
import SightReading from "./SightReading";

export const metadata: Metadata = {
  title: "악보 읽기 트레이너 — Pianote",
  description:
    "오선 위에 나오는 음표를 보고 건반을 눌러 맞히는 무료 악보 읽기 연습. 높은음자리표·낮은음자리표, 덧줄 음, 샵·플랫까지 1분 도전과 자유 연습으로 익히세요.",
  alternates: { canonical: "/reading" },
};

const guide = [
  {
    q: "어떻게 하나요?",
    a: "오선 위에 음표 네 개가 나옵니다. 진하게 표시된 음표의 건반을 화면에서 누르거나, 컴퓨터 키보드 가운데 줄(A S D F G H J K L)과 윗줄(W E T Y U O P)로 누르세요. 맞히면 다음 음표로 넘어가고, 네 개를 다 맞히면 새 줄이 나옵니다.",
  },
  {
    q: "옥타브도 맞혀야 하나요?",
    a: "아니요. 음 이름만 맞으면 정답입니다. 예를 들어 높은 '솔'이 나왔을 때 어느 옥타브의 솔을 눌러도 됩니다. 악보를 보고 음 이름을 바로 떠올리는 것이 이 연습의 목표입니다.",
  },
  {
    q: "틀리면 어떻게 되나요?",
    a: "음표가 빨갛게 바뀌고 정답 건반이 금색으로 표시됩니다. 그 건반을 눌러야 다음으로 넘어가며, 틀린 음은 정답 수에 들어가지 않습니다. 틀린 음은 이어지는 줄에 다시 나와 한 번 더 확인하게 됩니다.",
  },
  {
    q: "어떤 설정부터 시작하면 좋을까요?",
    a: "처음이라면 높은음자리표 · 오선 안 · 건반에 계이름 켜기로 시작하세요. 1분에 20개 이상을 거의 틀리지 않고 맞히면 계이름을 끄고, 그다음 덧줄 1개, 낮은음자리표, 둘 다 순서로 넓혀 가면 됩니다. 1분 도전 최고 기록은 설정마다 따로 저장됩니다.",
  },
  {
    q: "기록은 어디에 저장되나요?",
    a: "고른 설정과 1분 도전 최고 기록은 지금 쓰는 브라우저에만 저장되고 서버로 보내지 않습니다. 다른 기기에서는 처음부터 시작합니다.",
  },
];

export default function ReadingPage() {
  return (
    <main className="flex-1">
      <PageHero
        eyebrow="Sight Reading"
        title="악보 읽기 트레이너"
        description="오선 위 음표를 보고 건반을 눌러 맞혀 보세요. 매일 1분이면 악보를 펼쳤을 때 음을 세지 않고 바로 읽게 됩니다."
      />
      <div className="mx-auto max-w-4xl px-6 py-12 md:px-10">
        <SightReading />

        <section className="mx-auto mt-16 max-w-2xl">
          <h2 className="text-2xl font-bold text-ink">악보 읽기 트레이너 사용법</h2>
          <dl className="mt-6 space-y-6">
            {guide.map((g) => (
              <div key={g.q}>
                <dt className="font-semibold text-ink">{g.q}</dt>
                <dd className="mt-2 leading-7 text-ink/70">{g.a}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-10 rounded-xl bg-mist px-5 py-4 text-sm leading-7 text-ink/70">
            악보에서 읽은 음을 실제 소리로 확인하고 싶다면{" "}
            <Link href="/piano" className="font-semibold text-forest hover:underline">
              온라인 피아노
            </Link>
            , 매일 연습을 어떻게 짜면 좋을지는{" "}
            <Link href="/guide/practice-routine" className="font-semibold text-forest hover:underline">
              하루 30분 연습 루틴
            </Link>
            을 참고하세요.
          </p>
        </section>
      </div>
    </main>
  );
}
