import Link from "next/link";
import { siteLinks } from "./siteLinks";

export default function SiteFooter() {
  return (
    <footer className="border-t border-forest/10 bg-cream px-6 py-12 md:px-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-display text-xl font-bold text-forest">
            Pianote
          </p>
          <p className="mt-1 text-sm text-ink/50">
            나만의 피아노 곡 아카이브 & 연습 트래커
          </p>
        </div>
        <ul className="flex flex-wrap gap-6 text-sm text-ink/60">
          {siteLinks.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="hover:text-forest">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <p className="text-xs text-ink/40">
          © 2026 Pianote. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
