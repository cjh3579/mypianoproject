import Link from "next/link";
import { infoLinks, operator, siteLinks } from "./siteLinks";

export default function SiteFooter() {
  return (
    <footer className="border-t border-line px-6 py-10 md:px-10">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="font-display text-lg font-bold text-forest">Pianote</p>
            <p className="mt-1 text-sm text-ink/50">
              피아노 연습을 돕는 무료 온라인 도구 모음
            </p>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink/60">
            {siteLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-ink">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-3 border-t border-line pt-6 text-xs text-ink/50 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <p>
              운영자 {operator.name} ·{" "}
              <a
                href={`mailto:${operator.email}`}
                className="underline underline-offset-2 hover:text-ink"
              >
                {operator.email}
              </a>
            </p>
            <p className="text-ink/40">© 2026 Pianote. All rights reserved.</p>
          </div>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {infoLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-ink">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
