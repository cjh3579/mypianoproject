"use client";

import Link from "next/link";
import { useState } from "react";
import { pieces, listenUrl, type Difficulty } from "../data/pieces";

const filters: ("전체" | Difficulty)[] = ["전체", "초급", "중급", "고급"];

const difficultyStyle: Record<Difficulty, string> = {
  초급: "bg-emerald-100 text-emerald-800",
  중급: "bg-amber-100 text-amber-800",
  고급: "bg-rose-100 text-rose-800",
};

export default function RankingList() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("전체");
  const visible =
    filter === "전체" ? pieces : pieces.filter((p) => p.difficulty === filter);

  return (
    <div>
      <div className="mb-8 flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              filter === f
                ? "bg-forest text-white"
                : "border border-line text-ink/70 hover:border-ink/30"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <ol className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
        {visible.map((piece) => (
          <li
            key={piece.rank}
            className="group grid grid-cols-[auto_1fr] items-center gap-x-5 gap-y-3 p-5 transition-colors hover:bg-mist md:grid-cols-[auto_1fr_auto_auto] md:p-6"
          >
            <span className="font-display text-3xl font-bold text-ink/20 transition-colors group-hover:text-forest md:w-12 md:text-4xl">
              {String(piece.rank).padStart(2, "0")}
            </span>

            <div className="min-w-0">
              <p className="text-xs font-medium text-ink/50">
                {piece.composer} · {piece.year}
              </p>
              <h3 className="mt-1 font-display text-xl font-bold text-ink md:text-2xl">
                <Link href={`/pieces/${piece.slug}`} className="hover:text-forest">
                  {piece.title}
                </Link>
              </h3>
              <p className="mt-1 text-sm text-ink/60">
                {piece.note}{" "}
                <Link
                  href={`/pieces/${piece.slug}`}
                  className="font-semibold whitespace-nowrap text-forest hover:underline"
                >
                  해설 보기 →
                </Link>
              </p>
            </div>

            <div className="col-span-2 flex flex-wrap items-center gap-2 md:col-span-1 md:flex-col md:items-end">
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${difficultyStyle[piece.difficulty]}`}
              >
                {piece.difficulty}
              </span>
              <span className="text-xs text-ink/50">
                {piece.era} · {piece.duration}
              </span>
            </div>

            <a
              href={listenUrl(piece)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${piece.title} 듣기`}
              className="col-span-2 inline-flex items-center justify-center gap-2 rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-forest hover:text-forest md:col-span-1"
            >
              <PlayIcon />
              듣기
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden>
      <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l10.9-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" />
    </svg>
  );
}
