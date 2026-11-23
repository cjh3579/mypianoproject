"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  actions,
  formatMinutes,
  genreCounts,
  levels,
  levelStyle,
  noteHref,
  relativeDay,
  sampleSongIds,
  songStats,
  statuses,
  statusStyle,
  useStore,
  type Level,
  type Song,
  type SongStat,
  type Status,
} from "../lib/store";
import StartPracticeButton from "../components/StartPracticeButton";
import SongForm, { emptyDraft } from "./SongForm";

const sorts = {
  added: "최근 등록순",
  recent: "최근 연습순",
  time: "연습 시간순",
  title: "제목순",
} as const;
type SortKey = keyof typeof sorts;

const control =
  "rounded-lg border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-forest focus:ring-2 focus:ring-forest/15";
/** 연습 노트의 곡 목록 (예전 곡 아카이브). hydration 이후에만 렌더링된다 */
export default function SongBoard() {
  const router = useRouter();
  const { songs, sessions } = useStore();
  const [selectedGenre, setGenre] = useState("전체");
  const [level, setLevel] = useState<"전체" | Level>("전체");
  const [status, setStatus] = useState<"전체" | Status>("전체");
  const [sort, setSort] = useState<SortKey>("added");
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);

  const stats = useMemo(() => songStats(sessions), [sessions]);
  // 실제로 곡이 있는 장르만 필터 버튼으로 보여준다
  const genreList = useMemo(() => genreCounts(songs), [songs]);
  // 고른 장르의 곡이 모두 지워졌으면 '전체'로 돌아간다
  const genre = genreList.some(([g]) => g === selectedGenre) ? selectedGenre : "전체";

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
          {[["전체", songs.length] as const, ...genreList].map(([g, count]) => {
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
          onClick={() => setAdding(true)}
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

      {adding && (
        <SongForm
          initial={emptyDraft}
          onCancel={() => setAdding(false)}
          onSave={(draft) => {
            // 등록하면 바로 곡 노트로 가서 구간과 목표 템포를 정할 수 있게 한다
            const id = actions.addSong(draft);
            setAdding(false);
            router.push(noteHref(id));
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
            />
          ))}
        </div>
      )}
    </div>
  );
}

function SongCard({ song, stat }: { song: Song; stat?: SongStat }) {
  const sections = song.sections ?? [];
  const done = sections.filter((x) => x.state === "done").length;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition-colors hover:border-forest/40">
      <div className="flex-1 px-6 pt-6 pb-5">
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
        <h3 className="mt-4 font-display text-2xl font-bold text-ink">
          {/* 카드 전체가 곡 노트로 가는 링크 (버튼은 위에 겹쳐서 따로 동작) */}
          <Link href={noteHref(song.id)} className="after:absolute after:inset-0 group-hover:text-forest">
            {song.title}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-ink/50">{song.composer || "작곡가 미입력"}</p>

        <dl className="mt-4 space-y-1.5 text-xs text-ink/60">
          <div className="flex items-center gap-2">
            <dt aria-hidden>◷</dt>
            <dd>
              {stat ? (
                <>
                  누적 <b className="font-semibold text-forest">{formatMinutes(stat.minutes)}</b>
                  <span className="mx-1.5 text-ink/30">·</span>마지막 연습 {relativeDay(stat.last)}
                </>
              ) : (
                <span className="text-ink/40">아직 연습 기록이 없어요</span>
              )}
            </dd>
          </div>
          {sections.length > 0 && (
            <div className="flex items-center gap-2">
              <dt aria-hidden>🎯</dt>
              <dd>
                어려운 구간 {done}/{sections.length} 완료
              </dd>
            </div>
          )}
          {song.targetBpm && (
            <div className="flex items-center gap-2">
              <dt aria-hidden>♩</dt>
              <dd>
                템포 {stat?.bpm ?? "—"} / 목표 {song.targetBpm}
              </dd>
            </div>
          )}
        </dl>
      </div>

      <div className="relative flex items-center justify-between gap-3 border-t border-line px-6 py-4 text-sm">
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${statusStyle[song.status].chip}`}
        >
          {statusStyle[song.status].icon} {song.status}
        </span>
        <StartPracticeButton
          songId={song.id}
          label="▶ 연습"
          className="relative rounded-lg bg-forest px-3.5 py-1.5 font-semibold text-white transition-colors hover:bg-forest-light"
          activeClassName="relative rounded-lg bg-mist px-3.5 py-1.5 font-semibold text-forest ring-1 ring-forest/30"
        />
      </div>
    </article>
  );
}
