import type { Metadata } from "next";
import { Suspense } from "react";
import PageHero from "../components/PageHero";
import LoadingPanel from "../components/LoadingPanel";
import PracticeTracker from "./PracticeTracker";

export const metadata: Metadata = {
  title: "연습 일지 — Pianote",
};

export default function PracticePage() {
  return (
    <main className="flex-1">
      <PageHero
        eyebrow="Practice Tracker"
        title="오늘의 연습 일지"
        description="타이머로 연습 시간을 재고, 오늘 연습한 곡과 메모를 기록하세요. 곡마다 진행 상태도 관리할 수 있어요."
      />
      <div className="mx-auto max-w-6xl px-6 py-12 md:px-10">
        <Suspense fallback={<LoadingPanel />}>
          <PracticeTracker />
        </Suspense>
      </div>
    </main>
  );
}
