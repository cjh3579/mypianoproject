"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Piece } from "../data/pieces";
import { actions, noteHref, toNoteGenre, useStore } from "../lib/store";

const primary =
  "rounded-lg bg-forest px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-forest-light";

/**
 * 곡 소개 페이지에서 이 곡을 연습 노트에 바로 등록한다.
 * 이미 같은 제목의 곡이 있으면 그 곡 노트로 보낸다.
 */
export default function AddToNotesButton({ piece }: { piece: Piece }) {
  const router = useRouter();
  const { songs } = useStore();

  const names = [piece.title, piece.koreanTitle].map((t) => t.trim().toLowerCase());
  const existing = songs.find((s) => names.includes(s.title.trim().toLowerCase()));

  if (existing) {
    return (
      <Link href={noteHref(existing.id)} className={primary}>
        연습 노트에서 보기
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        const id = actions.addSong({
          // 악보 검색이 원제로 더 잘 되므로 원제를 제목으로 쓴다
          title: piece.title,
          composer: piece.composer,
          genre: toNoteGenre(piece.genre),
          level: piece.difficulty,
          features: piece.note,
          tips: "",
          sheetUrl: "",
          status: "연습 중",
        });
        router.push(noteHref(id));
      }}
      className={primary}
    >
      + 연습 노트에 추가
    </button>
  );
}
