import type { Metadata } from "next";
import PageHero from "../components/PageHero";
import { operator } from "../components/siteLinks";

export const metadata: Metadata = {
  title: "개인정보처리방침 — Pianote",
  description: "Pianote가 어떤 정보를 수집하고 어떻게 사용하는지 안내합니다.",
  alternates: { canonical: "/privacy" },
};

const effective = "2026년 11월 9일";

const sections = [
  {
    title: "1. 수집하는 개인정보",
    body: [
      "Pianote는 회원가입과 로그인 기능이 없으며, 이용자의 이름, 연락처, 이메일 등 개인정보를 서버로 수집하거나 저장하지 않습니다.",
    ],
  },
  {
    title: "2. 브라우저에 저장되는 정보",
    body: [
      "연습 노트 기능을 사용하면 입력하신 곡 목록, 어려운 구간, 연습 기록과 진행 중인 연습 타이머가 이용자의 브라우저(localStorage)에만 저장됩니다. 이 정보는 운영자의 서버로 전송되지 않으며 운영자는 내용을 볼 수 없습니다.",
      "연습 녹음 기능을 사용하면 녹음할 때에만 브라우저가 마이크 사용 권한을 요청합니다. 녹음한 소리는 이용자의 브라우저(IndexedDB)에만 저장되며 서버로 전송되지 않습니다. 마이크 권한은 브라우저 설정에서 언제든 거둘 수 있습니다.",
      "저장된 정보는 브라우저의 사이트 데이터를 삭제하면 함께 지워지고, 다른 기기나 브라우저와는 공유되지 않습니다.",
    ],
  },
  {
    title: "3. 쿠키 및 방문 분석",
    body: [
      "Pianote는 현재 광고용·분석용 쿠키를 사용하지 않습니다.",
      "향후 방문 통계(예: Google Analytics)나 광고(예: Google 애드센스)를 도입하게 되면 쿠키 사용 여부와 수집 항목, 거부 방법을 이 방침에 먼저 반영하여 안내하겠습니다.",
    ],
  },
  {
    title: "4. 검색 서비스 도구",
    body: [
      "운영자는 사이트 소유 확인과 검색 노출 관리를 위해 Google Search Console과 네이버 서치어드바이저를 이용합니다. 이 도구들은 운영자가 검색 엔진에서의 사이트 상태를 확인하는 용도이며, 방문자의 개인정보를 수집하는 기능이 아닙니다.",
    ],
  },
  {
    title: "5. 접속 기록",
    body: [
      "웹사이트를 제공하는 호스팅 서비스는 서비스 운영과 보안을 위해 접속 IP 주소, 접속 시간, 브라우저 정보 등 일반적인 접속 기록을 자동으로 남길 수 있습니다. 운영자는 이 기록으로 개별 이용자를 식별하려 하지 않습니다.",
    ],
  },
  {
    title: "6. 외부 사이트 링크",
    body: [
      "Pianote에는 곡 감상(YouTube)이나 악보 검색(MuseScore) 등 외부 사이트로 연결되는 링크가 있습니다. 외부 사이트에서의 개인정보 처리는 해당 사이트의 방침을 따르며, Pianote는 그에 대한 책임을 지지 않습니다.",
    ],
  },
  {
    title: "7. 문의 이메일 처리",
    body: [
      "문의하기 페이지로 이메일을 보내시면 답변을 위해 보내신 이메일 주소와 내용을 확인합니다. 이 정보는 문의 응대 목적으로만 사용하며, 응대가 끝나면 필요한 기간이 지난 뒤 삭제합니다.",
    ],
  },
  {
    title: "8. 방침의 변경",
    body: [
      "이 방침의 내용이 바뀔 때에는 이 페이지에 변경 내용과 시행일을 게시합니다.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <main className="flex-1">
      <PageHero
        eyebrow="Privacy Policy"
        title="개인정보처리방침"
        description={`Pianote는 이용자의 개인정보를 서버에 수집하지 않습니다. 시행일: ${effective}`}
      />
      <div className="mx-auto max-w-3xl px-6 py-12 md:px-10">
        <div className="space-y-10">
          {sections.map((s) => (
            <section key={s.title}>
              <h2 className="text-xl font-bold text-ink">{s.title}</h2>
              <div className="mt-3 space-y-3 leading-7 text-ink/70">
                {s.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </section>
          ))}

          <section>
            <h2 className="text-xl font-bold text-ink">9. 문의처</h2>
            <p className="mt-3 leading-7 text-ink/70">
              개인정보와 관련한 문의는 운영자({operator.name})에게 이메일로 보내
              주세요.
            </p>
            <p className="mt-2">
              <a
                href={`mailto:${operator.email}`}
                className="font-semibold text-forest underline"
              >
                {operator.email}
              </a>
            </p>
          </section>

          <p className="border-t border-line pt-6 text-sm text-ink/50">
            시행일: {effective}
          </p>
        </div>
      </div>
    </main>
  );
}
