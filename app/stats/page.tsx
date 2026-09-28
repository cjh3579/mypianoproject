import type { Metadata } from "next";
import PageHero from "../components/PageHero";
import StatsDashboard from "./StatsDashboard";

export const metadata: Metadata = {
  title: "연습 통계 — Pianote",
};

export default function StatsPage() {
  return (
    <main className="flex-1">
      <PageHero
        eyebrow="Statistics"
        title="연습 통계"
        description="최근 연습 흐름과 장르별·곡별 연습 시간, 곡 진행 현황을 한눈에 확인하세요."
      />
      <div className="mx-auto max-w-6xl px-6 py-12 md:px-10">
        <StatsDashboard />
      </div>
    </main>
  );
}
