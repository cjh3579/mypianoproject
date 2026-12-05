import type { Metadata } from "next";
import PageHero from "../components/PageHero";
import { operator } from "../components/siteLinks";

export const metadata: Metadata = {
  title: "개인정보처리방침 — Pianote",
  description: "Pianote가 어떤 정보를 수집하고 어떻게 사용하는지 안내합니다.",
  alternates: { canonical: "/privacy" },
};

const effective = "2026년 12월 5일";

const history = [
  { date: "2026년 12월 5일", note: "연습 노트·연습 녹음 기능 종료, 악보 읽기 트레이너 기록 저장과 전자피아노(MIDI) 연결에 관한 내용으로 변경" },
  { date: "2026년 11월 23일", note: "방문 분석(Google 애널리틱스) 사용, 메트로놈 설정 저장에 관한 내용 추가" },
  { date: "2026년 11월 16일", note: "광고(Google 애드센스)와 쿠키 사용에 관한 내용 추가" },
  { date: "2026년 11월 9일", note: "최초 시행" },
];

type Section = {
  title: string;
  body: string[];
  links?: { href: string; label: string }[];
};

const sections: Section[] = [
  {
    title: "1. 수집하는 개인정보",
    body: [
      "Pianote는 회원가입과 로그인 기능이 없으며, 이용자의 이름, 연락처, 이메일 등 개인정보를 서버로 수집하거나 저장하지 않습니다.",
    ],
  },
  {
    title: "2. 브라우저에 저장되는 정보",
    body: [
      "악보 읽기 트레이너를 사용하면 고른 연습 설정(음자리표, 음역 등), 1분 도전 결과(일시, 정답 수, 정확도)와 자주 틀리는 음 목록이 이용자의 브라우저(localStorage)에만 저장됩니다. 이 정보는 운영자의 서버로 전송되지 않으며 운영자는 내용을 볼 수 없습니다. 트레이너 화면의 '기록 지우기'로 언제든 삭제할 수 있습니다.",
      "악보 읽기 트레이너에서 '전자피아노 연결'을 누르면 브라우저가 MIDI 장치 사용 권한을 요청할 수 있습니다. 연결한 전자피아노에서 누른 건반 정보는 정답 확인에만 쓰이며 저장하거나 서버로 전송하지 않습니다. 권한은 브라우저 설정에서 언제든 거둘 수 있습니다.",
      "메트로놈을 사용하면 마지막으로 쓴 템포, 박자, 박 분할, 소리 크기 설정이 다음 방문 때 그대로 시작되도록 브라우저(localStorage)에 저장됩니다. 이 설정도 서버로 전송되지 않습니다.",
      "저장된 정보는 브라우저의 사이트 데이터를 삭제하면 함께 지워지고, 다른 기기나 브라우저와는 공유되지 않습니다.",
    ],
  },
  {
    title: "3. 광고 및 쿠키",
    body: [
      "Pianote는 무료 운영을 위해 Google 애드센스 광고를 게재합니다. 쿠키는 웹사이트가 이용자의 브라우저에 저장하는 작은 텍스트 파일입니다.",
      "Google을 비롯한 제3자 광고 업체는 쿠키를 사용하여 이용자가 Pianote 또는 다른 웹사이트를 방문한 기록을 바탕으로 광고를 게재합니다.",
      "Google은 광고 쿠키를 사용하여 Google과 그 파트너가 Pianote 및 인터넷의 다른 사이트 방문 기록을 바탕으로 이용자에게 적합한 광고를 게재할 수 있게 합니다. 이 과정에서 수집되는 정보는 Google의 방침에 따라 처리되며, 운영자는 이 정보로 개별 이용자를 식별하지 않습니다.",
      "이용자는 Google 광고 설정에서 맞춤 광고를 거부할 수 있으며, aboutads.info에서 다른 제3자 업체의 맞춤 광고 쿠키 사용도 거부할 수 있습니다. 또한 브라우저 설정에서 쿠키 저장을 차단하거나 삭제할 수 있습니다. 이 경우 맞춤 광고 대신 일반 광고가 표시될 수 있습니다.",
      "Pianote는 Google 애널리틱스로 방문 기록을 모읍니다. Google 애널리틱스는 쿠키를 사용해 방문한 페이지, 머문 시간, 브라우저와 기기 종류 같은 이용 통계를 수집하며, 운영자는 이를 사이트 개선을 위한 통계로만 보고 개별 이용자를 식별하지 않습니다. 수집을 원하지 않으시면 Google 애널리틱스 차단 부가기능을 설치하거나 브라우저에서 쿠키를 차단할 수 있습니다.",
    ],
    links: [
      { href: "https://adssettings.google.com", label: "Google 광고 설정 (맞춤 광고 거부)" },
      { href: "https://www.aboutads.info/choices/", label: "aboutads.info (제3자 업체 맞춤 광고 거부)" },
      {
        href: "https://policies.google.com/technologies/partner-sites",
        label: "Google이 파트너 사이트의 정보를 사용하는 방법",
      },
      { href: "https://policies.google.com/technologies/ads", label: "Google의 광고 쿠키 사용 방식" },
      { href: "https://tools.google.com/dlpage/gaoptout", label: "Google 애널리틱스 차단 브라우저 부가기능" },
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
        description={`Pianote는 이용자의 개인정보를 서버에 수집하지 않으며, 광고 게재와 방문 분석을 위해 Google 애드센스·Google 애널리틱스 쿠키가 사용됩니다. 시행일: ${effective}`}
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
              {s.links && (
                <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm">
                  {s.links.map((l) => (
                    <li key={l.href}>
                      <a
                        href={l.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-forest underline"
                      >
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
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

          <div className="border-t border-line pt-6 text-sm text-ink/50">
            <p>시행일: {effective}</p>
            <ul className="mt-2 space-y-1">
              {history.map((h) => (
                <li key={h.date}>
                  {h.date} — {h.note}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </main>
  );
}
