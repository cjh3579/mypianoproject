"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import LoadingPanel from "../../components/LoadingPanel";
import StartPracticeButton from "../../components/StartPracticeButton";
import { StarInput } from "../../components/PracticeBar";
import {
  actions,
  dateKey,
  formatDate,
  formatMinutes,
  levelStyle,
  relativeDay,
  sampleSongIds,
  sectionLabel,
  sectionStateStyle,
  sectionStates,
  sessionsByRecent,
  sheetLink,
  songProgress,
  songStats,
  useHydrated,
  useStore,
  type Section,
  type Session,
  type Song,
} from "../../lib/store";
import {
  deleteRecording,
  deleteSongRecordings,
  formatDuration,
  playRecordings,
  stopPlayback,
  usePlayingId,
  useRecordings,
  type Recording,
} from "../../lib/recordings";
import SongForm from "../SongForm";
import TempoChart from "./TempoChart";
import { ProgressBar, progressBasis, StatusChip } from "../../components/SongProgressBadge";

const card = "rounded-2xl border border-line bg-white p-5 md:p-6";
const input =
  "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-forest focus:ring-2 focus:ring-forest/15";
const smallBtn =
  "rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-ink/70 transition-colors hover:border-ink/30 hover:text-ink";

export default function SongNote({ id }: { id: string }) {
  if (!useHydrated()) return <LoadingPanel />;
  return <Note id={id} />;
}

function Note({ id }: { id: string }) {
  const router = useRouter();
  const { songs, sessions } = useStore();
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const song = songs.find((s) => s.id === id);
  if (!song) {
    return (
      <div className="rounded-2xl border border-dashed border-line p-16 text-center">
        <p className="text-lg font-semibold text-ink">곡을 찾을 수 없어요</p>
        <p className="mt-2 text-sm text-ink/50">
          삭제했거나 다른 브라우저에서 등록한 곡일 수 있어요. 연습 노트는 브라우저마다 따로 저장됩니다.
        </p>
        <Link
          href="/notes"
          className="mt-6 inline-block rounded-lg bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-light"
        >
          연습 노트로 가기
        </Link>
      </div>
    );
  }

  const mine = sessionsByRecent(sessions.filter((s) => s.songId === id));
  const stat = songStats(mine).get(id);
  const target = song.targetBpm;
  const progress = target && stat?.bpm ? Math.min(100, Math.round((stat.bpm / target) * 100)) : 0;
  const songProg = songProgress(song, stat);

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div>
        <Link href="/notes" className="text-sm text-ink/50 hover:text-forest">
          ← 연습 노트
        </Link>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-full bg-mist px-3 py-1 text-xs font-medium text-ink/70">{song.genre}</span>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${levelStyle[song.level]}`}>
                {song.level}
              </span>
              {sampleSongIds.has(song.id) && (
                <span className="rounded-full border border-dashed border-line px-2.5 py-0.5 text-[11px] text-ink/50">
                  예시
                </span>
              )}
            </div>
            <h1 className="mt-3 font-display text-4xl font-bold break-words text-ink md:text-5xl">{song.title}</h1>
            <p className="mt-1 text-ink/50">{song.composer || "작곡가 미입력"}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StartPracticeButton songId={song.id} />
            <a href={sheetLink(song)} target="_blank" rel="noopener noreferrer" className={smallBtn}>
              🎼 {song.sheetUrl ? "악보" : "악보 찾기"}
            </a>
            <button onClick={() => setEditing(true)} className={smallBtn}>
              수정
            </button>
          </div>
        </div>

        <ProgressPanel song={song} progress={songProg} />
      </div>

      {/* 요약 */}
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <dl className={`${card} grid grid-cols-2 gap-4 sm:grid-cols-4`}>
          <Tile label="누적 연습" value={stat ? formatMinutes(stat.minutes) : "0분"} />
          <Tile label="연습 횟수" value={`${stat?.count ?? 0}회`} />
          <Tile label="처음 연습" value={stat ? formatDate(stat.first).replace(/ \(.\)$/, "") : "—"} />
          <Tile label="마지막 연습" value={stat ? relativeDay(stat.last) : "—"} />
        </dl>
        <div className={card}>
          <div className="flex items-baseline justify-between">
            <p className="text-xs text-ink/50">템포 (최근 기록 / 목표)</p>
            <TargetEditor song={song} />
          </div>
          <p className="mt-1 text-2xl font-bold text-ink tabular-nums">
            {stat?.bpm ?? "—"}
            <span className="text-base font-medium text-ink/40"> / {target ?? "—"} BPM</span>
          </p>
          {target ? (
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-mist" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="목표 템포 진행률">
              <div className="h-full rounded-full bg-forest-light transition-all" style={{ width: `${progress}%` }} />
            </div>
          ) : (
            <p className="mt-2 text-xs text-ink/40">목표 템포를 정하면 진행률이 표시돼요.</p>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionsPanel song={song} sessions={mine} />
        <section className={card}>
          <h2 className="text-lg font-bold text-ink">📈 템포 변화</h2>
          <p className="text-sm text-ink/50">날짜별로 가장 빠르게 친 템포</p>
          <TempoChart sessions={mine} target={target} />
        </section>
      </div>

      <RecordingsPanel song={song} />
      <Timeline song={song} sessions={mine} />

      {(song.features || song.tips) && (
        <section className={`${card} grid gap-5 md:grid-cols-2`}>
          {song.features && (
            <div>
              <h2 className="text-sm font-semibold text-ink/50">주요 특징</h2>
              <p className="mt-2 leading-7 text-ink/80">{song.features}</p>
            </div>
          )}
          {song.tips && (
            <div className="rounded-xl bg-mist p-4">
              <h2 className="text-sm font-semibold text-forest-light">💡 연주 팁</h2>
              <p className="mt-2 leading-7 text-ink/80">{song.tips}</p>
            </div>
          )}
        </section>
      )}

      <div className="flex justify-end text-sm">
        {confirmDelete ? (
          <span className="flex flex-wrap items-center justify-end gap-3">
            <span className="text-ink/60">연습 기록과 녹음까지 모두 삭제할까요?</span>
            <button
              onClick={() => {
                void deleteSongRecordings(song.id).catch(() => {});
                actions.removeSong(song.id);
                router.push("/notes");
              }}
              className="rounded-lg bg-rose-600 px-4 py-1.5 font-semibold text-white hover:bg-rose-700"
            >
              삭제
            </button>
            <button onClick={() => setConfirmDelete(false)} className="text-ink/50 hover:text-ink">
              취소
            </button>
          </span>
        ) : (
          <button onClick={() => setConfirmDelete(true)} className="text-ink/40 hover:text-rose-600">
            이 곡 삭제
          </button>
        )}
      </div>

      {editing && (
        <SongForm
          initial={song}
          onCancel={() => setEditing(false)}
          onSave={(draft) => {
            actions.updateSong(song.id, draft);
            setEditing(false);
          }}
        />
      )}
    </div>
  );
}

/** 곡 진행 단계와 진행률. 구간 완료·템포에서 저절로 계산된다 */
function ProgressPanel({ song, progress }: { song: Song; progress: ReturnType<typeof songProgress> }) {
  const basis = progressBasis(progress);
  const hasBasis = progress.percent !== undefined;
  return (
    <div className="mt-5 max-w-xl rounded-xl bg-mist p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <StatusChip status={progress.status} />
          {hasBasis && (
            <span className="text-sm font-bold text-ink tabular-nums">{progress.percent}%</span>
          )}
        </div>
        {/* 저절로 완성된 곡은 되돌릴 것이 없다. 그 밖에는 직접 완성 표시를 켜고 끌 수 있다 */}
        {!progress.autoComplete && (
          <button
            onClick={() => actions.updateSong(song.id, { completed: !song.completed })}
            className="text-xs font-semibold text-forest hover:underline"
          >
            {song.completed ? "완성 표시 취소" : "✓ 완성으로 표시"}
          </button>
        )}
      </div>
      <ProgressBar progress={progress} className="mt-3" track="bg-white" />
      <p className="mt-2 text-xs leading-5 text-ink/50">
        {hasBasis
          ? `${basis} — 어려운 구간을 완료하고 목표 템포에 가까워질수록 저절로 올라가요.`
          : "아래에 어려운 구간이나 목표 템포를 정하면 진행률이 저절로 계산돼요."}
      </p>
    </div>
  );
}

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-ink/50">{label}</dt>
      <dd className="mt-1 text-xl font-bold whitespace-nowrap text-ink">{value}</dd>
    </div>
  );
}

function TargetEditor({ song }: { song: Song }) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(song.targetBpm ? String(song.targetBpm) : "");
  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="text-xs font-semibold text-forest hover:underline">
        {song.targetBpm ? "목표 변경" : "+ 목표 템포"}
      </button>
    );
  }
  return (
    <form
      className="flex items-center gap-1.5"
      onSubmit={(e) => {
        e.preventDefault();
        const v = parseInt(value, 10);
        actions.updateSong(song.id, { targetBpm: v > 0 ? v : undefined });
        setOpen(false);
      }}
    >
      <input
        autoFocus
        type="number"
        min={20}
        max={300}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="120"
        aria-label="목표 템포"
        className="w-20 rounded-md border border-line px-2 py-1 text-sm outline-none focus:border-forest"
      />
      <button className="text-xs font-semibold text-forest">저장</button>
    </form>
  );
}

// ── 어려운 구간 ──
function SectionsPanel({ song, sessions }: { song: Song; sessions: Session[] }) {
  const sections = song.sections ?? [];
  const [range, setRange] = useState("");
  const [note, setNote] = useState("");
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const done = sections.filter((s) => s.state === "done").length;

  const statOf = (sec: Section) => {
    const list = sessions.filter((s) => s.sectionId === sec.id);
    return {
      minutes: list.reduce((n, s) => n + s.minutes, 0),
      bpm: list.find((s) => s.bpm)?.bpm,
    };
  };
  const next = (st: Section["state"]) =>
    sectionStates[(sectionStates.indexOf(st) + 1) % sectionStates.length];

  return (
    <section className={card}>
      <div className="flex items-baseline justify-between">
        <h2 className="text-lg font-bold text-ink">🎯 어려운 구간</h2>
        {sections.length > 0 && (
          <p className="text-sm text-ink/50">
            완료 {done}/{sections.length}
          </p>
        )}
      </div>
      {sections.length > 0 && (
        <>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-mist">
            <div className="h-full bg-forest-light transition-all" style={{ width: `${(done / sections.length) * 100}%` }} />
          </div>
          <p className="mt-2 text-xs text-ink/45">상태 칩을 누르면 할 일 → 연습 중 → 완료로 바뀌어요.</p>
        </>
      )}

      {sections.length === 0 ? (
        <p className="mt-4 text-sm leading-6 text-ink/50">
          곡 전체를 반복하기보다 막히는 부분만 떼어 연습하는 게 효과적이에요. 악보를 보고 어려운 마디를 등록해 보세요.
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-line">
          {sections.map((sec) => {
            const st = statOf(sec);
            const style = sectionStateStyle[sec.state];
            return (
              <li key={sec.id} className="flex items-center gap-3 py-3">
                <button
                  onClick={() => actions.updateSection(song.id, sec.id, { state: next(sec.state) })}
                  title="눌러서 상태 바꾸기"
                  className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${style.chip}`}
                >
                  {style.icon} {style.label}
                </button>
                <div className="min-w-0 flex-1">
                  <p className={`truncate font-semibold ${sec.state === "done" ? "text-ink/40 line-through" : "text-ink"}`}>
                    {sec.range}
                  </p>
                  {(sec.note || st.minutes > 0) && (
                    <p className="truncate text-xs text-ink/50">
                      {sec.note}
                      {sec.note && st.minutes > 0 && " · "}
                      {st.minutes > 0 && `${formatMinutes(st.minutes)}${st.bpm ? ` · 최근 ${st.bpm} BPM` : ""}`}
                    </p>
                  )}
                </div>
                <StartPracticeButton
                  songId={song.id}
                  sectionId={sec.id}
                  label="▶"
                  className="rounded-lg border border-forest/40 px-3 py-1.5 text-sm font-semibold text-forest hover:bg-mist"
                  activeClassName="rounded-lg bg-mist px-3 py-1.5 text-xs font-semibold text-forest"
                />
                {confirmId === sec.id ? (
                  <button
                    onClick={() => actions.removeSection(song.id, sec.id)}
                    onBlur={() => setConfirmId(null)}
                    className="text-xs font-semibold text-rose-600"
                  >
                    삭제?
                  </button>
                ) : (
                  <button
                    onClick={() => setConfirmId(sec.id)}
                    aria-label={`${sec.range} 구간 삭제`}
                    className="text-ink/30 hover:text-rose-600"
                  >
                    ✕
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <form
        className="mt-4 flex flex-col gap-2 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          if (!range.trim()) return;
          actions.addSection(song.id, { range: range.trim(), note: note.trim() });
          setRange("");
          setNote("");
        }}
      >
        <input
          value={range}
          onChange={(e) => setRange(e.target.value)}
          placeholder="구간 (예: 17~24마디)"
          aria-label="구간"
          className={`${input} sm:w-40`}
        />
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="무엇이 어려운지 (예: 양손 교차)"
          aria-label="설명"
          className={`${input} flex-1`}
        />
        <button className="rounded-lg bg-forest px-4 py-2 text-sm font-semibold text-white hover:bg-forest-light">
          추가
        </button>
      </form>
    </section>
  );
}

// ── 녹음 ──
function RecordingsPanel({ song }: { song: Song }) {
  const { recordings, loading, error } = useRecordings(song.id);
  const playingId = usePlayingId();
  const [confirmId, setConfirmId] = useState<string | null>(null);

  // 페이지를 떠나면 재생을 멈춘다
  useEffect(() => stopPlayback, []);

  const sections = song.sections ?? [];
  const groups = [
    ...sections.map((s) => ({ key: s.id, label: `${s.range}${s.note ? ` · ${s.note}` : ""}` })),
    { key: "", label: "곡 전체" },
  ]
    .map((g) => ({
      ...g,
      list: recordings.filter((r) =>
        g.key ? r.sectionId === g.key : !r.sectionId || !sections.some((s) => s.id === r.sectionId),
      ),
    }))
    .filter((g) => g.list.length > 0);

  return (
    <section className={card}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-bold text-ink">🎙 녹음</h2>
        <p className="text-xs text-ink/40">녹음은 이 브라우저에만 저장돼요</p>
      </div>

      {error ? (
        <p className="mt-4 text-sm text-rose-700">이 브라우저에서는 녹음을 불러올 수 없어요.</p>
      ) : loading ? (
        <div className="mt-4 h-16 animate-pulse rounded-xl bg-mist" />
      ) : groups.length === 0 ? (
        <p className="mt-4 rounded-xl bg-mist p-5 text-sm leading-6 text-ink/60">
          ▶ 연습을 시작한 뒤 화면 아래의 <b className="text-rose-600">●</b> 녹음 버튼을 누르면 이 곡의 녹음이
          구간별로 모여요. 일주일 전 녹음과 비교해 들으면 연주할 때 놓친 부분이 잘 들립니다.
        </p>
      ) : (
        <div className="mt-4 grid gap-6 md:grid-cols-2">
          {groups.map((g) => (
            <div key={g.key || "all"}>
              <p className="truncate text-sm font-semibold text-ink">{g.label}</p>
              {g.list.length >= 2 ? (
                <CompareCard first={g.list[0]} last={g.list[g.list.length - 1]} playingId={playingId} />
              ) : (
                <p className="mt-2 rounded-xl bg-mist px-3 py-2.5 text-xs leading-5 text-ink/60">
                  다음에 이 구간을 한 번 더 녹음하면 <b className="text-ink/80">처음과 최근</b>을 나란히 비교할 수 있어요.
                </p>
              )}
              <ul className="mt-2 divide-y divide-line rounded-xl border border-line">
                {[...g.list].reverse().map((r) => (
                  <RecordingRow
                    key={r.id}
                    rec={r}
                    playing={playingId === r.id}
                    first={g.list.length >= 2 && r.id === g.list[0].id}
                    confirming={confirmId === r.id}
                    onConfirm={setConfirmId}
                  />
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/** 같은 구간의 처음 녹음과 최근 녹음을 나란히 놓고, 그 사이 템포 변화를 보여 준다 */
function CompareCard({ first, last, playingId }: { first: Recording; last: Recording; playingId: string | null }) {
  const days = daysBetween(first.date, last.date);
  const bpmDiff = first.bpm && last.bpm ? last.bpm - first.bpm : undefined;
  const bpmPct = bpmDiff !== undefined && first.bpm ? Math.round((bpmDiff / first.bpm) * 100) : undefined;
  const bothPlaying = playingId === first.id || playingId === last.id;

  return (
    <div className="mt-2 rounded-xl border border-forest/20 bg-mist p-3">
      <div className="grid grid-cols-2 gap-2">
        <CompareSide rec={first} label="처음" playing={playingId === first.id} />
        <CompareSide rec={last} label="최근" playing={playingId === last.id} diff={bpmDiff} />
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-ink/60">
          {days > 0 ? `${days}일 동안` : "같은 날"}
          {bpmPct !== undefined && bpmDiff !== 0 && (
            <>
              {" "}템포{" "}
              <b className={bpmDiff! > 0 ? "text-forest" : "text-rose-700"}>
                {bpmPct > 0 ? "+" : ""}
                {bpmPct}%
              </b>
            </>
          )}
          {bpmDiff === 0 && " 템포 그대로"}
          {bpmPct === undefined && " · 템포를 적어 두면 변화도 보여요"}
        </p>
        <button
          onClick={() => (bothPlaying ? stopPlayback() : playRecordings([first, last]))}
          className="rounded-lg bg-forest px-3 py-1.5 text-xs font-semibold text-white hover:bg-forest-light"
        >
          {bothPlaying ? "■ 정지" : "⇄ 이어 듣기"}
        </button>
      </div>
    </div>
  );
}

function CompareSide({
  rec,
  label,
  playing,
  diff,
}: {
  rec: Recording;
  label: string;
  playing: boolean;
  diff?: number;
}) {
  return (
    <div className="rounded-lg bg-white p-3">
      <p className="text-[11px] font-semibold text-ink/50">{label}</p>
      <p className="mt-0.5 text-sm font-semibold text-ink">{relativeDay(rec.date) === "오늘" ? "오늘" : formatDate(rec.date).replace(/ \(.\)$/, "")}</p>
      <p className="text-xs text-ink/60 tabular-nums">
        {rec.bpm ? `${rec.bpm} BPM` : "템포 —"}
        {diff !== undefined && diff !== 0 && (
          <span className={`ml-1 font-semibold ${diff > 0 ? "text-forest" : "text-rose-700"}`}>
            ({diff > 0 ? "+" : ""}
            {diff})
          </span>
        )}
      </p>
      <button
        onClick={() => (playing ? stopPlayback() : playRecordings([rec]))}
        aria-label={`${label} 녹음 ${playing ? "정지" : "재생"}`}
        className={`mt-2 flex h-9 w-full items-center justify-center rounded-md text-sm font-semibold ${
          playing ? "bg-forest text-white" : "bg-mist text-forest hover:bg-forest/10"
        }`}
      >
        {playing ? "■ 정지" : "▶ 듣기"}
      </button>
    </div>
  );
}

/** "2026-11-07", "2026-11-30" → 23 */
function daysBetween(a: string, b: string) {
  const toDay = (k: string) => {
    const [y, m, d] = k.split("-").map(Number);
    return Date.UTC(y, m - 1, d) / 86_400_000;
  };
  return Math.round(toDay(b) - toDay(a));
}

function RecordingRow({
  rec,
  playing,
  first,
  confirming,
  onConfirm,
}: {
  rec: Recording;
  playing: boolean;
  first: boolean;
  confirming: boolean;
  onConfirm: (id: string | null) => void;
}) {
  const time = new Date(rec.createdAt).toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" });
  return (
    <li className="flex items-center gap-3 px-3 py-2.5">
      <button
        onClick={() => (playing ? stopPlayback() : playRecordings([rec]))}
        aria-label={playing ? "정지" : "재생"}
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm ${
          playing ? "bg-forest text-white" : "bg-mist text-forest hover:bg-forest/10"
        }`}
      >
        {playing ? "■" : "▶"}
      </button>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-ink">
          {formatDate(rec.date)} <span className="text-ink/40">{time}</span>
          {first && <span className="ml-1.5 rounded bg-mist px-1.5 py-0.5 text-[10px] text-ink/50">처음</span>}
        </p>
        <p className="text-xs text-ink/50">
          {formatDuration(rec.durationSec)}
          {rec.bpm ? ` · ${rec.bpm} BPM` : ""}
        </p>
      </div>
      {confirming ? (
        <button
          onClick={() => void deleteRecording(rec.id)}
          onBlur={() => onConfirm(null)}
          className="text-xs font-semibold text-rose-600"
        >
          삭제?
        </button>
      ) : (
        <button onClick={() => onConfirm(rec.id)} aria-label="녹음 삭제" className="text-ink/30 hover:text-rose-600">
          ✕
        </button>
      )}
    </li>
  );
}

// ── 연습 타임라인 ──
type SessionDraft = Omit<Session, "id" | "songId">;

function Timeline({ song, sessions }: { song: Song; sessions: Session[] }) {
  const [showAll, setShowAll] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const list = showAll ? sessions : sessions.slice(0, 8);

  return (
    <section className={card}>
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-lg font-bold text-ink">📝 연습 기록</h2>
        {!adding && (
          <button onClick={() => setAdding(true)} className="text-sm font-semibold text-forest hover:underline">
            + 직접 기록
          </button>
        )}
      </div>

      {adding && (
        <SessionEditor
          song={song}
          initial={{ date: dateKey(new Date()), minutes: 30, memo: "" }}
          submitLabel="기록 추가"
          onCancel={() => setAdding(false)}
          onSave={(d) => {
            actions.addSession({ ...d, songId: song.id });
            setAdding(false);
          }}
        />
      )}

      {sessions.length === 0 ? (
        !adding && (
          <p className="mt-4 text-sm text-ink/50">
            아직 기록이 없어요. ▶ 연습 시작으로 연습하거나, 피아노 앞에서 따로 연습했다면 직접 기록해 보세요.
          </p>
        )
      ) : (
        <ol className="mt-3 divide-y divide-line">
          {list.map((s) =>
            editId === s.id ? (
              <li key={s.id}>
                <SessionEditor
                  song={song}
                  initial={s}
                  submitLabel="저장"
                  onCancel={() => setEditId(null)}
                  onSave={(d) => {
                    actions.updateSession(s.id, d);
                    setEditId(null);
                  }}
                />
              </li>
            ) : (
              <li key={s.id} className="group py-4">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="font-semibold text-ink">{formatDate(s.date)}</p>
                  <p className="text-sm font-semibold text-forest tabular-nums">{formatMinutes(s.minutes)}</p>
                </div>
                {(s.bpm || s.sectionId || s.rating) && (
                  <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-ink/60">
                    {s.bpm && <span>♩ {s.bpm} BPM</span>}
                    {s.sectionId && <span>🎯 {sectionLabel(song, s.sectionId)}</span>}
                    {s.rating && (
                      <span className="text-gold" aria-label={`만족도 ${s.rating}점`}>
                        {"★".repeat(s.rating)}
                        <span className="text-line">{"★".repeat(5 - s.rating)}</span>
                      </span>
                    )}
                  </p>
                )}
                {s.memo && <p className="mt-1.5 text-sm leading-6 whitespace-pre-wrap text-ink/80">{s.memo}</p>}
                <div className="mt-2 flex gap-3 text-xs text-ink/40 md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100">
                  <button onClick={() => setEditId(s.id)} className="hover:text-forest">
                    수정
                  </button>
                  {confirmId === s.id ? (
                    <button
                      onClick={() => actions.removeSession(s.id)}
                      onBlur={() => setConfirmId(null)}
                      className="font-semibold text-rose-600"
                    >
                      정말 삭제
                    </button>
                  ) : (
                    <button onClick={() => setConfirmId(s.id)} className="hover:text-rose-600">
                      삭제
                    </button>
                  )}
                </div>
              </li>
            ),
          )}
        </ol>
      )}

      {sessions.length > list.length && (
        <button onClick={() => setShowAll(true)} className="mt-2 w-full rounded-lg py-2 text-sm font-medium text-forest hover:bg-mist">
          이전 기록 {sessions.length - list.length}개 더 보기
        </button>
      )}
    </section>
  );
}

function SessionEditor({
  song,
  initial,
  submitLabel,
  onSave,
  onCancel,
}: {
  song: Song;
  initial: SessionDraft;
  submitLabel: string;
  onSave: (d: SessionDraft) => void;
  onCancel: () => void;
}) {
  const [date, setDate] = useState(initial.date);
  const [minutes, setMinutes] = useState(String(initial.minutes));
  const [bpm, setBpm] = useState(initial.bpm ? String(initial.bpm) : "");
  const [sectionId, setSectionId] = useState(initial.sectionId ?? "");
  const [rating, setRating] = useState(initial.rating ?? 0);
  const [memo, setMemo] = useState(initial.memo);
  const sections = song.sections ?? [];

  return (
    <form
      className="my-3 grid gap-3 rounded-xl bg-mist p-4 sm:grid-cols-3"
      onSubmit={(e) => {
        e.preventDefault();
        const m = parseInt(minutes, 10);
        if (!m || m < 1) return;
        onSave({
          date,
          minutes: m,
          memo: memo.trim(),
          bpm: parseInt(bpm, 10) || undefined,
          sectionId: sectionId || undefined,
          rating: rating || undefined,
        });
      }}
    >
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-ink/60">날짜</span>
        <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className={input} />
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-ink/60">시간 (분)</span>
        <input type="number" min={1} max={600} required value={minutes} onChange={(e) => setMinutes(e.target.value)} className={input} />
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-ink/60">템포 (BPM)</span>
        <input type="number" min={20} max={300} value={bpm} onChange={(e) => setBpm(e.target.value)} placeholder="선택" className={input} />
      </label>
      {sections.length > 0 && (
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-xs font-semibold text-ink/60">구간</span>
          <select value={sectionId} onChange={(e) => setSectionId(e.target.value)} className={input}>
            <option value="">곡 전체</option>
            {sections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.range}
                {s.note && ` · ${s.note}`}
              </option>
            ))}
          </select>
        </label>
      )}
      <div className={sections.length > 0 ? "" : "sm:col-span-3"}>
        <span className="mb-1 block text-xs font-semibold text-ink/60">만족도</span>
        <StarInput value={rating} onChange={setRating} />
      </div>
      <label className="block sm:col-span-3">
        <span className="mb-1 block text-xs font-semibold text-ink/60">메모</span>
        <textarea rows={2} value={memo} onChange={(e) => setMemo(e.target.value)} className={input} />
      </label>
      <div className="flex justify-end gap-2 sm:col-span-3">
        <button type="button" onClick={onCancel} className="rounded-lg px-4 py-2 text-sm text-ink/60 hover:bg-white">
          취소
        </button>
        <button className="rounded-lg bg-forest px-4 py-2 text-sm font-semibold text-white hover:bg-forest-light">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
