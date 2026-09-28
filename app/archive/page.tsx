import type { Metadata } from "next";
import PageHero from "../components/PageHero";
import ArchiveBoard from "./ArchiveBoard";

export const metadata: Metadata = {
  title: "곡 아카이브 — Pianote",
};

export default function ArchivePage() {
  return (
    <main className="flex-1">
      <PageHero
        eyebrow="My Archive"
        title="취향 맞춤 곡 아카이브"
        description="뉴에이지, OST, 클래식까지. 좋아하는 곡을 등록하고 난이도·특징·연주 팁·악보를 카드로 모아보세요."
      />
      <div className="mx-auto max-w-6xl px-6 py-12 md:px-10">
        <ArchiveBoard />
      </div>
    </main>
  );
}
