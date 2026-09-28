"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteLinks } from "./siteLinks";

export default function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-forest/90 text-cream backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6 md:px-10">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold text-forest">
            ♪
          </span>
          <span className="hidden font-display text-xl font-bold tracking-wide sm:inline">
            Pianote
          </span>
        </Link>
        <ul className="flex items-center gap-1 overflow-x-auto text-sm md:gap-2">
          {siteLinks.map((l) => {
            const active = pathname === l.href;
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={`block rounded-full px-3 py-1.5 whitespace-nowrap transition-colors md:px-4 ${
                    active
                      ? "bg-gold font-semibold text-forest"
                      : "text-cream/80 hover:text-gold"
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
