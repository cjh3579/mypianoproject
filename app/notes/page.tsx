import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import PageHero from "../components/PageHero";
import LoadingPanel from "../components/LoadingPanel";
import NotesView from "./NotesView";

export const metadata: Metadata = {
  title: "연습 노트 — Pianote",
  description:
    "곡마다 어려운 구간, 템포 변화, 연습 기록과 녹음을 한곳에 모으는 피아노 연습 노트. 연습 시간 달력과 통계도 함께 확인하세요.",
  alternates: { canonical: "/notes" },
};

export default function NotesPage() {
  return (
    <main className="flex-1">
      <PageHero
        eyebrow="Practice Notes"
        title="연습 노트"
        description="곡을 고르고 ▶ 연습을 누르면 화면 아래에 타이머가 떠요. 메트로놈이나 피아노 페이지로 옮겨도 계속 이어지고, 끝낼 때 템포와 메모를 남기면 곡 노트에 쌓입니다."
      />
      <div className="mx-auto max-w-6xl px-6 py-10 md:px-10">
        <Suspense fallback={<LoadingPanel />}>
          <NotesView />
        </Suspense>
        <p className="mx-auto mt-10 max-w-2xl rounded-2xl border border-line bg-mist px-5 py-4 text-sm text-ink/70">
          더 알아보기:{" "}
          <Link href="/guide/practice-routine" className="font-semibold text-forest hover:underline">
            하루 30분 피아노 연습 루틴 →
          </Link>
        </p>
      </div>
    </main>
  );
}
