"use client";

import { useState } from "react";
import { actions, useStore } from "../lib/store";

/** 연습 세션을 시작한다. 진행 중인 연습은 화면 아래 세션 바에 나타난다 */
export default function StartPracticeButton({
  songId,
  sectionId,
  label = "▶ 연습 시작",
  className = "rounded-lg bg-forest px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-forest-light",
  activeClassName = "rounded-lg bg-mist px-5 py-2.5 text-sm font-semibold text-forest ring-1 ring-forest/30",
}: {
  songId: string;
  sectionId?: string;
  label?: string;
  className?: string;
  activeClassName?: string;
}) {
  const { timer, songs } = useStore();
  const [blocked, setBlocked] = useState(false);

  const isActive =
    timer?.songId === songId && (sectionId === undefined || timer.sectionId === sectionId);

  if (isActive) {
    return (
      <span className={activeClassName}>
        <span className="mr-1.5 inline-block h-2 w-2 animate-pulse rounded-full bg-rose-500" />
        연습 중
      </span>
    );
  }

  const current = songs.find((s) => s.id === timer?.songId);

  return (
    <span className="relative inline-flex">
      <button
        type="button"
        onClick={() => setBlocked(!actions.startPractice(songId, sectionId))}
        onBlur={() => setBlocked(false)}
        className={className}
      >
        {label}
      </button>
      {blocked && (
        <span
          role="status"
          className="absolute top-full left-0 z-20 mt-2 w-60 rounded-lg bg-ink px-3 py-2 text-xs leading-5 text-white shadow-lg"
        >
          진행 중인 연습({current?.title ?? "다른 곡"})을 화면 아래에서 먼저 끝내 주세요.
        </span>
      )}
    </span>
  );
}
