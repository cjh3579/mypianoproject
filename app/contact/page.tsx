import type { Metadata } from "next";
import PageHero from "../components/PageHero";
import { operator } from "../components/siteLinks";

export const metadata: Metadata = {
  title: "문의 — Pianote",
  description: "Pianote 이용 중 오류 제보, 개선 제안, 기타 문의를 이메일로 보내 주세요.",
  alternates: { canonical: "/contact" },
};

const topics = [
  {
    title: "오류 제보",
    desc: "소리가 나지 않거나 화면이 깨지는 등의 문제는 사용하신 브라우저와 기기, 어떤 페이지에서 발생했는지 함께 알려 주시면 확인이 빠릅니다.",
  },
  {
    title: "정보 정정",
    desc: "코드 구성음이나 설명에 틀린 부분이 있다면 알려 주세요. 확인 후 바로잡겠습니다.",
  },
  {
    title: "기능 제안",
    desc: "연습할 때 있으면 좋겠다고 생각한 도구나 기능을 자유롭게 제안해 주세요.",
  },
  {
    title: "기타 문의",
    desc: "제휴, 저작권 관련 요청 등 그 외의 문의도 같은 주소로 받습니다.",
  },
];

export default function ContactPage() {
  return (
    <main className="flex-1">
      <PageHero
        eyebrow="Contact"
        title="문의하기"
        description="궁금한 점이나 불편한 점이 있다면 이메일로 알려 주세요."
      />
      <div className="mx-auto max-w-3xl px-6 py-12 md:px-10">
        <div className="rounded-2xl border border-line bg-mist p-6 md:p-8">
          <p className="text-xs font-semibold text-ink/50">이메일</p>
          <a
            href={`mailto:${operator.email}`}
            className="mt-2 block text-2xl font-bold break-all text-forest hover:underline"
          >
            {operator.email}
          </a>
          <p className="mt-3 text-sm text-ink/60">
            운영자 {operator.name} · 한 명이 운영하는 사이트라 답변까지 시간이
            걸릴 수 있습니다.
          </p>
        </div>

        <section className="mt-12">
          <h2 className="text-2xl font-bold text-ink">어떤 문의를 받나요?</h2>
          <dl className="mt-6 space-y-6">
            {topics.map((t) => (
              <div key={t.title}>
                <dt className="font-semibold text-ink">{t.title}</dt>
                <dd className="mt-2 leading-7 text-ink/70">{t.desc}</dd>
              </div>
            ))}
          </dl>
        </section>

        <p className="mt-12 text-sm leading-6 text-ink/50">
          보내 주신 이메일 주소와 내용은 문의에 답변하는 목적으로만 사용합니다.
        </p>
      </div>
    </main>
  );
}
