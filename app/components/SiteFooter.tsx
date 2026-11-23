import Link from "next/link";
import { infoLinks, operator, siteLinks } from "./siteLinks";

/** 패밀리 사이트 목록. 새 사이트가 생기면 여기에 추가한다 */
const familySites = [{ href: "https://oneclickai.co.kr", label: "원클릭에이아이" }];

export default function SiteFooter() {
  return (
    <footer className="border-t border-line bg-white px-6 py-10 md:px-10">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* 사이트 메뉴 */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink/60">
            {siteLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-ink">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {infoLinks.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={
                    l.href === "/privacy"
                      ? "font-semibold text-ink/80 hover:text-ink"
                      : "text-ink/60 hover:text-ink"
                  }
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* 회사 정보 + 패밀리 사이트 */}
        <div className="flex flex-col gap-6 border-t border-line pt-6 md:flex-row md:items-end md:justify-between">
          <div className="space-y-1.5 text-xs leading-5 text-ink/50">
            <p className="font-display text-lg font-bold text-forest">Pianote</p>
            <p>
              <span className="text-ink/40">만든 사람</span>{" "}
              <span className="font-medium text-ink/70">{operator.name}</span>
              <span className="mx-2 text-line">|</span>
              <a
                href={`mailto:${operator.email}`}
                className="underline underline-offset-2 hover:text-ink"
              >
                {operator.email}
              </a>
            </p>
            <p>2026 웹페이지 만들기 수업</p>
            <p className="text-ink/40">© 2026 Pianote. All rights reserved.</p>
          </div>

          {/*
            <details>는 접혀 있어도 목록이 HTML에 그대로 남고, 자바스크립트 없이 열고 닫힌다.
            목록은 버튼 위쪽으로 펼쳐진다.
          */}
          <details className="group relative w-full md:w-56">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-md border border-line bg-white px-4 py-2.5 text-xs font-semibold tracking-widest text-ink/70 transition-colors select-none hover:border-ink/30 hover:text-ink [&::-webkit-details-marker]:hidden">
              FAMILY SITE
              <span
                aria-hidden
                className="text-base leading-none transition-transform group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <ul className="absolute right-0 bottom-full z-10 mb-2 w-full overflow-hidden rounded-md border border-line bg-white py-1 text-sm shadow-lg">
              {familySites.map((s) => (
                <li key={s.href}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between px-4 py-2.5 text-ink/70 hover:bg-mist hover:text-forest"
                  >
                    {s.label}
                    <span aria-hidden className="text-xs text-ink/30">
                      ↗
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </details>
        </div>
      </div>
    </footer>
  );
}
