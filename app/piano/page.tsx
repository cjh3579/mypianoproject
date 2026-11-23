import type { Metadata } from "next";
import PageHero from "../components/PageHero";
import OnlinePiano from "./OnlinePiano";

export const metadata: Metadata = {
  title: "온라인 피아노 — Pianote",
  description:
    "설치 없이 마우스, 터치, 컴퓨터 키보드로 바로 치는 무료 온라인 피아노. 3옥타브 건반과 옥타브 이동(피아노 전체 음역)을 지원하고, 누른 화음의 코드 이름을 알려줍니다.",
  alternates: { canonical: "/piano" },
};

const guide = [
  {
    q: "컴퓨터 키보드로 어떻게 치나요?",
    a: "가운데 줄 A S D F G H J K L 이 도·레·미·파·솔·라·시·도·레 흰 건반이고, 윗줄 W E T Y U O P 가 검은 건반입니다. 건반 위에 각 키의 글자가 표시됩니다.",
  },
  {
    q: "더 높거나 낮은 음은 어떻게 치나요?",
    a: "화면의 ◀ 낮게 / 높게 ▶ 버튼(또는 Z, X 키)을 누르면 건반 전체가 한 옥타브씩 이동합니다. 위쪽 지도에서 실제 피아노 88건반 중 지금 어느 범위를 보고 있는지 확인할 수 있고, 한 화면에서는 3옥타브를 칠 수 있습니다.",
  },
  {
    q: "여러 음을 동시에 칠 수 있나요?",
    a: "네. 키보드는 여러 키를 동시에 누르면 화음이 되고, 터치 화면에서는 여러 손가락으로 칠 수 있습니다. 마우스로는 한 번에 한 건반만 눌리므로 ‘화음 쌓기’를 켜고 음을 하나씩 눌러 화음을 만들 수 있습니다.",
  },
  {
    q: "누른 화음의 코드 이름을 알 수 있나요?",
    a: "네. 세 음 이상을 함께 누르면 건반 위에 코드 이름이 나옵니다. 예를 들어 미·솔·도를 누르면 C/E(C 메이저 1전위)로 표시되고, 같은 음으로 여러 이름이 가능한 경우(C6와 Am7/C 등)에는 다른 이름도 함께 보여줍니다. 두 음만 누르면 ‘완전5도’처럼 음정을 알려줍니다. ‘자세히 보기’를 누르면 코드 찾기 페이지에서 운지와 대표 진행을 볼 수 있습니다.",
  },
  {
    q: "피아노 연습에 어떻게 활용하나요?",
    a: "악보의 음이 어떤 소리인지 확인하거나, 피아노가 없을 때 계이름과 건반 위치를 익히는 데 쓸 수 있습니다. 실제 피아노의 터치감을 대신하지는 못하므로 손가락 연습은 실제 건반으로 하는 것이 좋습니다.",
  },
];

export default function PianoPage() {
  return (
    <main className="flex-1">
      <PageHero
        eyebrow="Online Piano"
        title="온라인 피아노"
        description="마우스, 터치, 컴퓨터 키보드로 바로 치는 무료 피아노. 누른 화음의 코드 이름도 알려줍니다. 가입도 설치도 필요 없습니다."
      />
      <div className="mx-auto max-w-6xl px-6 py-12 md:px-10">
        <OnlinePiano />

        <section className="mx-auto mt-16 max-w-2xl">
          <h2 className="text-2xl font-bold text-ink">온라인 피아노 사용법</h2>
          <dl className="mt-6 space-y-6">
            {guide.map((g) => (
              <div key={g.q}>
                <dt className="font-semibold text-ink">{g.q}</dt>
                <dd className="mt-2 leading-7 text-ink/70">{g.a}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </main>
  );
}
