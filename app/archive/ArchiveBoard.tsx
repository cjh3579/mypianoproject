"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  actions,
  formatMinutes,
  genres,
  levels,
  levelStyle,
  practiceHref,
  relativeDay,
  sampleSongIds,
  sheetLink,
  songStats,
  statuses,
  statusStyle,
  useHydrated,
  useStore,
  type Genre,
  type Level,
  type Song,
  type SongStat,
  type Status,
} from "../lib/store";

const sorts = {
  added: "최근 등록순",
  recent: "최근 연습순",
  time: "연습 시간순",
  title: "제목순",
} as const;
type SortKey = keyof typeof sorts;

const control =
  "rounded-lg border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-forest focus:ring-2 focus:ring-forest/15";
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
  const { songs, sessions } = useStore();
  const [genre, setGenre] = useState<"전체" | Genre>("전체");
  const [level, setLevel] = useState<"전체" | Level>("전체");
  const [status, setStatus] = useState<"전체" | Status>("전체");
  const [sort, setSort] = useState<SortKey>("added");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Song | "new" | null>(null);

  const stats = useMemo(() => songStats(sessions), [sessions]);

  const q = query.trim().toLowerCase();
  const filtered = songs.filter(
    (s) =>
      (genre === "전체" || s.genre === genre) &&
      (level === "전체" || s.level === level) &&
      (status === "전체" || s.status === status) &&
      (!q || `${s.title} ${s.composer}`.toLowerCase().includes(q)),
  );
  // 저장 순서가 곧 등록 역순이라 'added'는 그대로 둔다
  const visible =
    sort === "added"
      ? filtered
      : [...filtered].sort((a, b) => {
          if (sort === "title") return a.title.localeCompare(b.title, "ko");
          const sa = stats.get(a.id);
          const sb = stats.get(b.id);
          if (sort === "time") return (sb?.minutes ?? 0) - (sa?.minutes ?? 0);
          return (sb?.last ?? "").localeCompare(sa?.last ?? "");
        });

  const unusedSamples = songs.filter(
    (s) => sampleSongIds.has(s.id) && !stats.has(s.id),
  ).length;
  const [confirmSamples, setConfirmSamples] = useState(false);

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
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  genre === g
                    ? "bg-forest text-white"
                    : "border border-line text-ink/70 hover:border-ink/30"
                }`}
              >
                {g} <span className="ml-1 opacity-60">{count}</span>
              </button>
            );
          })}
        </div>
        <button
          onClick={() => setEditing("new")}
          className="rounded-lg bg-forest px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-forest-light"
        >
          + 새 곡 등록
        </button>
      </div>

      <div className="mt-4 flex flex-col gap-3 md:flex-row">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="곡 제목이나 작곡가 검색"
          className={`${control} flex-1`}
        />
        <div className="grid grid-cols-3 gap-3 md:flex">
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value as typeof level)}
            aria-label="난이도"
            className={control}
          >
            <option value="전체">모든 난이도</option>
            {levels.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as typeof status)}
            aria-label="진행 상태"
            className={control}
          >
            <option value="전체">모든 상태</option>
            {statuses.map((st) => (
              <option key={st}>{st}</option>
            ))}
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            aria-label="정렬"
            className={control}
          >
            {Object.entries(sorts).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {unusedSamples > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-mist px-5 py-3 text-sm text-ink/70">
          <p>
            처음부터 들어 있던 <b className="text-ink">예시 곡 {unusedSamples}개</b>가
            있어요. 연습 기록이 없는 예시 곡은 한 번에 지울 수 있습니다.
          </p>
          {confirmSamples ? (
            <span className="flex gap-2">
              <button
                onClick={() => {
                  actions.removeUnusedSampleSongs();
                  setConfirmSamples(false);
                }}
                className="rounded-lg bg-rose-600 px-4 py-1.5 font-semibold text-white hover:bg-rose-700"
              >
                지우기
              </button>
              <button
                onClick={() => setConfirmSamples(false)}
                className="rounded-lg px-3 py-1.5 font-medium text-ink/60 hover:bg-white"
              >
                취소
              </button>
            </span>
          ) : (
            <button
              onClick={() => setConfirmSamples(true)}
              className="font-semibold text-forest hover:underline"
            >
              예시 곡 정리하기
            </button>
          )}
        </div>
      )}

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
        <div className="mt-10 rounded-2xl border border-dashed border-line p-16 text-center text-ink/50">
          조건에 맞는 곡이 없어요. 새 곡을 등록해 보세요!
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((song) => (
            <SongCard
              key={song.id}
              song={song}
              stat={stats.get(song.id)}
              onEdit={() => setEditing(song)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function SongCard({
  song,
  stat,
  onEdit,
}: {
  song: Song;
  stat?: SongStat;
  onEdit: () => void;
}) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition-colors hover:border-ink/25">
      <div className="px-6 pt-6">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <span className="rounded-full bg-mist px-3 py-1 text-xs font-medium text-ink/70">
              {song.genre}
            </span>
            {sampleSongIds.has(song.id) && (
              <span className="rounded-full border border-dashed border-line px-2.5 py-0.5 text-[11px] text-ink/50">
                예시
              </span>
            )}
          </span>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${levelStyle[song.level]}`}>
            {song.level}
          </span>
        </div>
        <h3 className="mt-4 font-display text-2xl font-bold text-ink">{song.title}</h3>
        <p className="mt-1 text-sm text-ink/50">
          {song.composer || "작곡가 미입력"}
        </p>
        <p className="mt-3 flex items-center gap-2 text-xs text-ink/60">
          <span aria-hidden>◷</span>
          {stat ? (
            <>
              <span>
                누적 <b className="font-semibold text-forest">{formatMinutes(stat.minutes)}</b>
              </span>
              <span className="text-ink/30">·</span>
              <span>마지막 연습 {relativeDay(stat.last)}</span>
            </>
          ) : (
            <span className="text-ink/40">아직 연습 기록이 없어요</span>
          )}
        </p>
      </div>

      <div className="flex flex-1 flex-col gap-4 px-6 pt-5 pb-6">
        {song.features && (
          <div>
            <p className="text-xs font-semibold text-ink/40">주요 특징</p>
            <p className="mt-1 text-sm leading-6 text-ink/80">{song.features}</p>
          </div>
        )}
        {song.tips && (
          <div className="rounded-xl bg-mist p-4">
            <p className="text-xs font-semibold text-forest-light">💡 연주 팁</p>
            <p className="mt-1 text-sm leading-6 text-ink/80">{song.tips}</p>
          </div>
        )}

        <div className="mt-auto">
          <p className="mb-2 text-xs font-semibold text-ink/40">진행 상태</p>
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-mist p-1">
            {statuses.map((st) => (
              <button
                key={st}
                onClick={() => actions.updateSong(song.id, { status: st })}
                className={`rounded-md px-2 py-1.5 text-xs font-medium transition-colors ${
                  song.status === st
                    ? `${statusStyle[st].chip} ring-1`
                    : "text-ink/50 hover:text-ink"
                }`}
              >
                {statusStyle[st].icon} {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-line px-6 py-4 text-sm">
        <div className="flex items-center gap-4">
          <Link
            href={practiceHref(song.id)}
            className="rounded-lg bg-forest px-3.5 py-1.5 font-semibold text-white transition-colors hover:bg-forest-light"
          >
            ▶ 연습
          </Link>
          <a
            href={sheetLink(song)}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-forest hover:underline"
          >
            🎼 {song.sheetUrl ? "악보" : "악보 찾기"}
          </a>
        </div>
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
    "w-full rounded-lg border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-forest focus:ring-2 focus:ring-forest/15";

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
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-8 shadow-xl"
      >
        <h2 className="text-xl font-bold text-ink">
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
          <button type="button" onClick={onCancel} className="rounded-lg px-5 py-2.5 text-sm font-medium text-ink/60 hover:bg-mist">
            취소
          </button>
          <button type="submit" className="rounded-lg bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-light">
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
      <span className="mb-1.5 block text-xs font-semibold text-ink/60">{label}</span>
      {children}
    </label>
  );
}
