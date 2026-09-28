"use client";

import { useState } from "react";
import {
  actions,
  genres,
  levels,
  levelStyle,
  sheetLink,
  statuses,
  statusStyle,
  useHydrated,
  useStore,
  type Genre,
  type Level,
  type Song,
} from "../lib/store";
import LoadingPanel from "../components/LoadingPanel";

type Draft = Omit<Song, "id">;

const emptyDraft: Draft = {
  title: "",
  composer: "",
  genre: "뉴에이지",
  level: "중급",
  features: "",
  tips: "",
  sheetUrl: "",
  status: "연습 중",
};

export default function ArchiveBoard() {
  if (!useHydrated()) return <LoadingPanel />;
  return <ArchiveBoardInner />;
}

function ArchiveBoardInner() {
  const { songs } = useStore();
  const [genre, setGenre] = useState<"전체" | Genre>("전체");
  const [level, setLevel] = useState<"전체" | Level>("전체");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Song | "new" | null>(null);

  const q = query.trim().toLowerCase();
  const visible = songs.filter(
    (s) =>
      (genre === "전체" || s.genre === genre) &&
      (level === "전체" || s.level === level) &&
      (!q || `${s.title} ${s.composer}`.toLowerCase().includes(q)),
  );

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {(["전체", ...genres] as const).map((g) => {
            const count =
              g === "전체" ? songs.length : songs.filter((s) => s.genre === g).length;
            return (
              <button
                key={g}
                onClick={() => setGenre(g)}
                className={`rounded-full px-5 py-2 text-sm font-medium transition-colors ${
                  genre === g
                    ? "bg-forest text-cream shadow-md"
                    : "bg-white text-forest ring-1 ring-forest/15 hover:bg-forest/5"
                }`}
              >
                {g} <span className="ml-1 opacity-60">{count}</span>
              </button>
            );
          })}
        </div>
        <button
          onClick={() => setEditing("new")}
          className="rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-forest shadow-md transition-transform hover:-translate-y-0.5"
        >
          + 새 곡 등록
        </button>
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="곡 제목이나 작곡가 검색"
          className="flex-1 rounded-full bg-white px-5 py-2.5 text-sm ring-1 ring-forest/15 outline-none focus:ring-2 focus:ring-forest"
        />
        <select
          value={level}
          onChange={(e) => setLevel(e.target.value as typeof level)}
          className="rounded-full bg-white px-5 py-2.5 text-sm ring-1 ring-forest/15 outline-none focus:ring-2 focus:ring-forest"
        >
          <option value="전체">모든 난이도</option>
          {levels.map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
      </div>

      {editing && (
        <SongForm
          initial={editing === "new" ? emptyDraft : editing}
          onCancel={() => setEditing(null)}
          onSave={(draft) => {
            if (editing === "new") actions.addSong(draft);
            else actions.updateSong(editing.id, draft);
            setEditing(null);
          }}
        />
      )}

      {visible.length === 0 ? (
        <div className="mt-10 rounded-3xl border-2 border-dashed border-forest/15 p-16 text-center text-ink/50">
          조건에 맞는 곡이 없어요. 새 곡을 등록해 보세요!
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((song) => (
            <SongCard key={song.id} song={song} onEdit={() => setEditing(song)} />
          ))}
        </div>
      )}
    </div>
  );
}

function SongCard({ song, onEdit }: { song: Song; onEdit: () => void }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-3xl bg-white shadow-lg shadow-forest/5 ring-1 ring-forest/10 transition-shadow hover:shadow-xl">
      <div className="relative bg-forest px-6 pt-5 pb-6 text-cream">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_90%_0%,rgba(201,164,92,0.35),transparent_60%)]" />
        <div className="relative flex items-center justify-between">
          <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium ring-1 ring-white/20">
            {song.genre}
          </span>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${levelStyle[song.level]}`}>
            {song.level}
          </span>
        </div>
        <h3 className="relative mt-4 font-display text-2xl font-bold">{song.title}</h3>
        <p className="relative mt-1 text-sm text-cream/60">
          {song.composer || "작곡가 미입력"}
        </p>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-6">
        {song.features && (
          <div>
            <p className="text-xs font-semibold tracking-wider text-forest/60">주요 특징</p>
            <p className="mt-1 text-sm leading-6 text-ink/80">{song.features}</p>
          </div>
        )}
        {song.tips && (
          <div className="rounded-2xl bg-gold/10 p-4">
            <p className="text-xs font-semibold tracking-wider text-[#8a6a2c]">💡 연주 팁</p>
            <p className="mt-1 text-sm leading-6 text-ink/80">{song.tips}</p>
          </div>
        )}

        <div className="mt-auto">
          <p className="mb-2 text-xs font-semibold tracking-wider text-forest/60">진행 상태</p>
          <div className="grid grid-cols-3 gap-1 rounded-full bg-cream p-1">
            {statuses.map((st) => (
              <button
                key={st}
                onClick={() => actions.updateSong(song.id, { status: st })}
                className={`rounded-full px-2 py-1.5 text-xs font-medium transition-colors ${
                  song.status === st
                    ? `${statusStyle[st].chip} shadow-sm ring-1`
                    : "text-ink/50 hover:text-ink"
                }`}
              >
                {statusStyle[st].icon} {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-forest/10 px-6 py-4 text-sm">
        <a
          href={sheetLink(song)}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-forest hover:text-gold"
        >
          🎼 {song.sheetUrl ? "추천 악보" : "악보 찾기"} →
        </a>
        <div className="flex gap-3 text-ink/50">
          <button onClick={onEdit} className="hover:text-forest">
            수정
          </button>
          <button
            onClick={() => {
              if (confirm(`'${song.title}'을(를) 삭제할까요? 연습 기록도 함께 삭제됩니다.`))
                actions.removeSong(song.id);
            }}
            className="hover:text-rose-600"
          >
            삭제
          </button>
        </div>
      </div>
    </article>
  );
}

function SongForm({
  initial,
  onSave,
  onCancel,
}: {
  initial: Draft;
  onSave: (d: Draft) => void;
  onCancel: () => void;
}) {
  const [draft, setDraft] = useState<Draft>(initial);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) =>
    setDraft((d) => ({ ...d, [k]: v }));

  const input =
    "w-full rounded-xl bg-cream/60 px-4 py-2.5 text-sm ring-1 ring-forest/15 outline-none focus:ring-2 focus:ring-forest";

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm"
      onClick={onCancel}
    >
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault();
          onSave({ ...draft, title: draft.title.trim(), composer: draft.composer.trim() });
        }}
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-8 shadow-2xl"
      >
        <h2 className="font-display text-2xl font-bold text-forest">
          {initial.title ? "곡 정보 수정" : "새 곡 등록"}
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Field label="곡 제목 *" className="sm:col-span-2">
            <input required value={draft.title} onChange={(e) => set("title", e.target.value)} className={input} placeholder="예: Flower Dance" />
          </Field>
          <Field label="작곡가 / 출처" className="sm:col-span-2">
            <input value={draft.composer} onChange={(e) => set("composer", e.target.value)} className={input} placeholder="예: DJ Okawari" />
          </Field>
          <Field label="장르">
            <select value={draft.genre} onChange={(e) => set("genre", e.target.value as Genre)} className={input}>
              {genres.map((g) => <option key={g}>{g}</option>)}
            </select>
          </Field>
          <Field label="난이도">
            <select value={draft.level} onChange={(e) => set("level", e.target.value as Level)} className={input}>
              {levels.map((l) => <option key={l}>{l}</option>)}
            </select>
          </Field>
          <Field label="주요 특징" className="sm:col-span-2">
            <textarea rows={2} value={draft.features} onChange={(e) => set("features", e.target.value)} className={input} />
          </Field>
          <Field label="연주 팁" className="sm:col-span-2">
            <textarea rows={2} value={draft.tips} onChange={(e) => set("tips", e.target.value)} className={input} />
          </Field>
          <Field label="추천 악보 링크" className="sm:col-span-2">
            <input type="url" value={draft.sheetUrl} onChange={(e) => set("sheetUrl", e.target.value)} className={input} placeholder="https:// (비워두면 악보 검색 링크로 연결)" />
          </Field>
        </div>
        <div className="mt-8 flex justify-end gap-3">
          <button type="button" onClick={onCancel} className="rounded-full px-6 py-2.5 text-sm font-medium text-ink/60 hover:bg-cream">
            취소
          </button>
          <button type="submit" className="rounded-full bg-forest px-6 py-2.5 text-sm font-semibold text-cream hover:bg-forest-light">
            저장
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({
  label,
  className = "",
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-xs font-semibold text-forest/70">{label}</span>
      {children}
    </label>
  );
}
