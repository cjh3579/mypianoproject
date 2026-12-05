"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteLinks } from "./siteLinks";

export default function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/90 backdrop-blur-md">
      {/* 휴대폰에서는 로고 아래 한 줄에 메뉴를 펼쳐 잘리지 않게 한다 */}
      <nav className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-2 sm:h-16 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-6 sm:py-0 md:px-10">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest text-white">
            ♪
          </span>
          <span className="font-display text-xl font-bold text-forest">
            Pianote
          </span>
        </Link>
        <ul className="flex items-center justify-between gap-0.5 overflow-x-auto text-sm sm:justify-start sm:gap-1">
          {siteLinks.map((l) => {
            const active =
              l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <li key={l.href} className={l.href === "/" ? "hidden sm:block" : undefined}>
                <Link
                  href={l.href}
                  className={`block rounded-lg px-2.5 py-1.5 whitespace-nowrap transition-colors sm:px-3 md:px-4 ${
                    active
                      ? "bg-mist font-semibold text-forest"
                      : "text-ink/60 hover:text-ink"
                  }`}
                >
                  <span className="sm:hidden">{l.short ?? l.label}</span>
                  <span className="hidden sm:inline">{l.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
