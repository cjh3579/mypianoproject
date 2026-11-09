"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteLinks } from "./siteLinks";

export default function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/90 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6 md:px-10">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest text-white">
            ♪
          </span>
          <span className="hidden font-display text-xl font-bold text-forest sm:inline">
            Pianote
          </span>
        </Link>
        <ul className="flex items-center gap-1 overflow-x-auto text-sm">
          {siteLinks.map((l) => {
            const active =
              l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={`block rounded-lg px-3 py-1.5 whitespace-nowrap transition-colors md:px-4 ${
                    active
                      ? "bg-mist font-semibold text-forest"
                      : "text-ink/60 hover:text-ink"
                  }`}
                >
                  {l.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
