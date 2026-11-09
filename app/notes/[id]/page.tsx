import type { Metadata } from "next";
import SongNote from "./SongNote";

// 곡 노트는 각자의 브라우저에만 있는 개인 기록이라 검색 엔진에 올리지 않는다
export const metadata: Metadata = {
  title: "곡 노트 — Pianote",
  robots: { index: false, follow: true },
};

export default async function SongNotePage({ params }: PageProps<"/notes/[id]">) {
  const { id } = await params;
  return (
    <main className="flex-1">
      <div className="mx-auto max-w-6xl px-6 py-8 md:px-10 md:py-10">
        <SongNote id={id} />
      </div>
    </main>
  );
}
