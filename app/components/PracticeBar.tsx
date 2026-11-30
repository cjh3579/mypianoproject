"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  actions,
  dateKey,
  formatClock,
  lastBpm,
  newId,
  noteHref,
  timerElapsed,
  useHydrated,
  useStore,
  type ActiveTimer,
  type Song,
} from "../lib/store";
import { formatDuration, saveRecording } from "../lib/recordings";
import { isStrongBeat, metronome, MIN_BPM, MAX_BPM, useMetronome } from "../lib/metronome";

const MAX_RECORD_MS = 10 * 60 * 1000;

// ── 0.25초마다 갱신되는 시계 (렌더 중에 Date.now()를 부르지 않기 위해) ──
let clockNow = 0;
const clockListeners = new Set<() => void>();
let clockTimer: ReturnType<typeof setInterval> | null = null;

function subscribeClock(l: () => void) {
  clockListeners.add(l);
  if (!clockTimer) {
    clockTimer = setInterval(() => {
      clockNow = Date.now();
      clockListeners.forEach((x) => x());
    }, 250);
  }
  return () => {
    clockListeners.delete(l);
    if (clockListeners.size === 0 && clockTimer) {
      clearInterval(clockTimer);
      clockTimer = null;
    }
  };
}

function useNow() {
  return useSyncExternalStore(
    subscribeClock,
    () => (clockNow ||= Date.now()),
    () => 0,
  );
}

/** 진행 중인 연습을 화면 아래에 고정해서 보여준다. 페이지를 옮겨도 유지된다 */
export default function PracticeBar() {
  const hydrated = useHydrated();
  const { timer, songs } = useStore();
  if (!hydrated || !timer) return null;
  const song = songs.find((s) => s.id === timer.songId);
  if (!song) return null;
  return <Bar timer={timer} song={song} />;
}

/** 터치 기기(태블릿·휴대폰)에서는 보면대 너머로 팔을 뻗어 누르므로 버튼을 48px로 키운다 */
const touch = "pointer-coarse:min-h-12 pointer-coarse:min-w-12";

const ctrl =
  `rounded-lg border border-line bg-white px-3 py-2 text-sm font-semibold text-ink/80 transition-colors hover:border-ink/30 disabled:opacity-40 ${touch}`;

/** −/+ 버튼 한 번에 바뀌는 템포. '세 번 성공하면 +4' 연습 규칙에 맞춘 값 */
const BPM_STEP = 4;

function Bar({ timer, song }: { timer: ActiveTimer; song: Song }) {
  const now = useNow();
  const elapsed = timerElapsed(timer, now);
  const running = timer.startedAt !== null;
  const [finishing, setFinishing] = useState<{ resume: boolean } | null>(null);

  // ── 바 높이 (아래 여백을 같은 높이로 맞추기 위해) ──
  const barRef = useRef<HTMLDivElement>(null);
  const [barHeight, setBarHeight] = useState(0);
  useEffect(() => {
    const el = barRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBarHeight(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // ── 녹음 ──
  const [recStart, setRecStart] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const recRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef(timer);
  useEffect(() => {
    timerRef.current = timer;
  }, [timer]);

  const stopRecording = () => {
    if (recRef.current?.state === "recording") recRef.current.stop();
    recRef.current = null;
    setRecStart(null);
  };

  const startRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setMessage("이 브라우저에서는 녹음을 지원하지 않아요.");
      return;
    }
    let stream: MediaStream;
    try {
      // 피아노 소리가 깎이지 않도록 음성용 보정은 끈다
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
    } catch {
      setMessage("마이크 권한을 허용해야 녹음할 수 있어요.");
      return;
    }
    const type = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm"].find((t) =>
      MediaRecorder.isTypeSupported(t),
    );
    const rec = new MediaRecorder(stream, type ? { mimeType: type, audioBitsPerSecond: 64_000 } : undefined);
    const chunks: Blob[] = [];
    const startedAt = Date.now();
    const songId = song.id;

    rec.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data);
    };
    rec.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop());
      const durationSec = (Date.now() - startedAt) / 1000;
      if (durationSec < 1 || chunks.length === 0) return;
      const t = timerRef.current;
      try {
        await saveRecording({
          id: newId(),
          songId,
          sectionId: t?.songId === songId ? t.sectionId : undefined,
          bpm: t?.songId === songId ? t.bpm : undefined,
          date: dateKey(new Date(startedAt)),
          createdAt: startedAt,
          durationSec,
          blob: new Blob(chunks, { type: rec.mimeType || type || "audio/webm" }),
        });
        setMessage(`녹음 ${formatDuration(durationSec)} 저장됨 · 곡 노트에서 들을 수 있어요`);
      } catch {
        setMessage("녹음을 저장하지 못했어요. 브라우저 저장 공간을 확인해 주세요.");
      }
    };
    rec.start(1000);
    recRef.current = rec;
    setRecStart(startedAt);
    setMessage("");
  };

  // 녹음은 최대 10분, 세션 바가 사라질 때(연습 종료)도 멈춘다
  const recording = recStart !== null;
  const recElapsed = recording ? Math.max(0, now - recStart) : 0;
  useEffect(() => {
    if (recStart === null) return;
    const id = setTimeout(stopRecording, MAX_RECORD_MS - (Date.now() - recStart));
    return () => clearTimeout(id);
  }, [recStart]);
  useEffect(() => () => {
    if (recRef.current?.state === "recording") recRef.current.stop();
  }, []);

  useEffect(() => {
    if (!message) return;
    const id = setTimeout(() => setMessage(""), 5000);
    return () => clearTimeout(id);
  }, [message]);

  // ── 메트로놈 (메트로놈 페이지와 같은 소리를 함께 쓴다) ──
  const metro = useMetronome();
  const toggleMetronome = () => {
    if (metro.running) return metronome.stop();
    // 연습 템포가 있으면 그 템포로, 없으면 메트로놈의 마지막 템포로 시작하고 연습에도 적어 둔다
    const bpm = timer.bpm && timer.bpm >= MIN_BPM && timer.bpm <= MAX_BPM ? timer.bpm : metro.bpm;
    metronome.set({ bpm });
    if (timer.bpm !== bpm) actions.updateTimer({ bpm });
    void metronome.start();
  };
  /** 연습 템포를 바꾸고, 메트로놈이 켜져 있으면 박자에도 바로 반영한다 */
  const setBpm = (bpm: number | undefined) => {
    actions.updateTimer({ bpm });
    if (metro.running && bpm && bpm >= MIN_BPM && bpm <= MAX_BPM) metronome.set({ bpm });
  };
  const stepBpm = (dir: 1 | -1) => {
    const base = timer.bpm ?? metro.bpm;
    setBpm(Math.min(MAX_BPM, Math.max(MIN_BPM, base + dir * BPM_STEP)));
  };
  // 연습이 끝나 바가 사라지면 메트로놈도 멈춘다
  useEffect(() => () => metronome.stop(), []);

  // ── 화면 꺼짐 방지 ──
  // 보면대에 태블릿을 올려 두고 연습할 때 화면이 꺼지면 메트로놈·녹음이 멈추므로,
  // 타이머가 도는 동안만 화면을 켜 둔다. 다른 앱으로 갔다 오면 브라우저가 풀어 버리므로 다시 잡는다.
  useEffect(() => {
    if (!running || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let cancelled = false;
    const acquire = async () => {
      try {
        const next = await navigator.wakeLock.request("screen");
        if (cancelled) void next.release();
        else lock = next;
      } catch {
        // 배터리 절약 모드 등으로 거부되면 그냥 평소처럼 둔다
      }
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") void acquire();
    };
    void acquire();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisible);
      void lock?.release();
    };
  }, [running]);

  const pause = () => {
    actions.pauseTimer();
    metronome.stop();
  };

  const openFinish = () => {
    stopRecording();
    metronome.stop();
    setFinishing({ resume: running });
    actions.pauseTimer();
  };

  const sections = song.sections ?? [];

  return (
    <>
      {/* 고정 바가 페이지 끝 내용을 가리지 않도록 같은 높이만큼 비워 둔다.
          버튼 크기·줄바꿈에 따라 바 높이가 달라지므로 실제 높이를 잰다 */}
      <div aria-hidden style={{ height: barHeight }} className={barHeight ? "" : "h-36 sm:h-24"} />
      <div
        ref={barRef}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] backdrop-blur-md"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
        role="region"
        aria-label="진행 중인 연습"
      >
        {message && (
          <p role="status" className="bg-ink px-4 py-1.5 text-center text-xs text-white">
            {message}
          </p>
        )}
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 md:px-10">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span
              className={`h-2.5 w-2.5 shrink-0 rounded-full ${running ? "animate-pulse bg-rose-500" : "bg-ink/30"}`}
            />
            <div className="min-w-0">
              <Link
                href={noteHref(song.id)}
                className="block truncate font-bold text-ink hover:text-forest"
              >
                {song.title}
              </Link>
              {sections.length > 0 ? (
                <select
                  value={timer.sectionId ?? ""}
                  onChange={(e) => actions.updateTimer({ sectionId: e.target.value || undefined })}
                  aria-label="연습 구간"
                  className="max-w-48 truncate bg-transparent text-xs text-ink/60 outline-none"
                >
                  <option value="">곡 전체</option>
                  {sections.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.range}
                      {s.note && ` · ${s.note}`}
                    </option>
                  ))}
                </select>
              ) : (
                <p className="text-xs text-ink/50">{running ? "기록 중" : "일시정지"}</p>
              )}
            </div>
          </div>

          <p className="font-mono text-2xl font-bold tabular-nums text-ink" aria-label="연습 시간">
            {formatClock(elapsed)}
          </p>

          <div className="flex items-center gap-1.5 text-xs text-ink/50">
            <span>템포</span>
            <button
              type="button"
              onClick={() => stepBpm(-1)}
              disabled={(timer.bpm ?? metro.bpm) <= MIN_BPM}
              aria-label={`템포 ${BPM_STEP} 내리기`}
              className={`flex h-8 w-8 items-center justify-center rounded-md border border-line text-base font-semibold text-ink/70 hover:border-forest hover:text-forest disabled:opacity-40 ${touch}`}
            >
              −
            </button>
            <input
              type="number"
              inputMode="numeric"
              min={20}
              max={300}
              value={timer.bpm ?? ""}
              placeholder="—"
              aria-label="템포 (BPM)"
              onChange={(e) => {
                const v = parseInt(e.target.value, 10);
                // 입력하는 도중의 값(예: 92를 치다 만 9)으로 박자가 튀지 않도록 setBpm이 범위 안일 때만 반영
                setBpm(Number.isFinite(v) && v > 0 ? v : undefined);
              }}
              className="w-14 rounded-md border border-line px-1 py-1.5 text-center text-sm font-semibold text-ink outline-none focus:border-forest pointer-coarse:min-h-12 pointer-coarse:text-base [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />
            <button
              type="button"
              onClick={() => stepBpm(1)}
              disabled={(timer.bpm ?? metro.bpm) >= MAX_BPM}
              aria-label={`템포 ${BPM_STEP} 올리기`}
              className={`flex h-8 w-8 items-center justify-center rounded-md border border-line text-base font-semibold text-ink/70 hover:border-forest hover:text-forest disabled:opacity-40 ${touch}`}
            >
              +
            </button>
            <button
              type="button"
              onClick={toggleMetronome}
              aria-pressed={metro.running}
              aria-label={metro.running ? "메트로놈 끄기" : "메트로놈 켜기"}
              title={metro.running ? "메트로놈 끄기" : "이 템포로 메트로놈 켜기"}
              className={`flex h-8 min-w-12 items-center justify-center gap-1 rounded-md px-2 text-sm font-semibold tabular-nums transition-colors ${touch} ${
                metro.running
                  ? metro.beat >= 0 && isStrongBeat(metro.beat, metro.beats)
                    ? "bg-forest text-white"
                    : "bg-forest-light text-white"
                  : "border border-line text-forest hover:border-forest"
              }`}
            >
              ♩{metro.running && metro.beat >= 0 && <span className="text-xs">{metro.beat + 1}</span>}
            </button>
            <Link
              href={timer.bpm ? `/metronome?bpm=${timer.bpm}` : "/metronome"}
              className="text-ink/40 hover:text-forest hover:underline"
              title="박자·박 분할·소리 크기 설정"
            >
              설정
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={running ? pause : actions.resumeTimer}
              className={ctrl}
              aria-label={running ? "일시정지" : "이어서"}
            >
              {running ? "❚❚" : "▶"}
            </button>
            <button
              onClick={recording ? stopRecording : startRecording}
              className={
                recording
                  ? `rounded-lg bg-rose-600 px-3 py-2 text-sm font-semibold text-white tabular-nums hover:bg-rose-700 ${touch}`
                  : ctrl
              }
            >
              {recording ? `■ ${formatDuration(recElapsed / 1000)}` : (
                <>
                  <span className="text-rose-600">●</span> 녹음
                </>
              )}
            </button>
            <button
              onClick={openFinish}
              className={`rounded-lg bg-forest px-4 py-2 text-sm font-semibold text-white hover:bg-forest-light ${touch}`}
            >
              끝내기
            </button>
          </div>
        </div>
      </div>

      {finishing && (
        <FinishDialog
          timer={timer}
          song={song}
          elapsed={elapsed}
          onClose={() => {
            if (finishing.resume) actions.resumeTimer();
            setFinishing(null);
          }}
          onDone={() => setFinishing(null)}
        />
      )}
    </>
  );
}

function FinishDialog({
  timer,
  song,
  elapsed,
  onClose,
  onDone,
}: {
  timer: ActiveTimer;
  song: Song;
  elapsed: number;
  onClose: () => void;
  onDone: () => void;
}) {
  const [minutes, setMinutes] = useState(String(Math.max(1, Math.round(elapsed / 60000))));
  const [sectionId, setSectionId] = useState(timer.sectionId ?? "");
  const [bpm, setBpm] = useState(timer.bpm ? String(timer.bpm) : "");
  const [rating, setRating] = useState(0);
  const [memo, setMemo] = useState("");
  const [markDone, setMarkDone] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const bpmNum = parseInt(bpm, 10) || undefined;
  // 이번 기록으로 처음 목표 템포에 닿았는지 (곡 진행률은 저절로 올라가므로 축하만 한다)
  const { sessions } = useStore();
  const prevBpm = lastBpm(sessions, song.id);
  const reachedTarget =
    !!song.targetBpm && !!bpmNum && bpmNum >= song.targetBpm && !(prevBpm && prevBpm >= song.targetBpm);
  const section = song.sections?.find((s) => s.id === sectionId);

  const input =
    "w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-forest focus:ring-2 focus:ring-forest/15";

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/50 p-4 backdrop-blur-sm sm:items-center">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const m = parseInt(minutes, 10);
          if (!m || m < 1) return;
          actions.finishTimer({
            minutes: m,
            memo: memo.trim(),
            bpm: bpmNum,
            sectionId: sectionId || undefined,
            rating: rating || undefined,
          });
          if (section && markDone) {
            actions.updateSection(song.id, section.id, { state: "done" });
          }
          onDone();
        }}
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
      >
        <p className="text-sm font-semibold text-forest-light">연습 기록 남기기</p>
        <h2 className="mt-1 text-xl font-bold text-ink">{song.title}</h2>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-ink/60">연습 시간 (분)</span>
            <input
              type="number"
              min={1}
              max={600}
              required
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
              className={input}
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-ink/60">템포 (BPM)</span>
            <input
              type="number"
              min={20}
              max={300}
              value={bpm}
              onChange={(e) => setBpm(e.target.value)}
              placeholder={song.targetBpm ? `목표 ${song.targetBpm}` : "선택"}
              className={input}
            />
          </label>
          {(song.sections?.length ?? 0) > 0 && (
            <label className="col-span-2 block">
              <span className="mb-1 block text-xs font-semibold text-ink/60">연습한 구간</span>
              <select
                value={sectionId}
                onChange={(e) => setSectionId(e.target.value)}
                className={input}
              >
                <option value="">곡 전체</option>
                {song.sections!.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.range}
                    {s.note && ` · ${s.note}`}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        <div className="mt-4">
          <span className="mb-1 block text-xs font-semibold text-ink/60">오늘 연습 만족도</span>
          <StarInput value={rating} onChange={setRating} />
        </div>

        <label className="mt-4 block">
          <span className="mb-1 block text-xs font-semibold text-ink/60">메모 · 다음에 할 것</span>
          <textarea
            rows={2}
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            placeholder="예: 왼손 도약 안정적, 페달이 아직 지저분함"
            className={input}
          />
        </label>

        {reachedTarget && (
          <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">
            🎉 목표 템포 {song.targetBpm} 달성! 곡 진행률에 반영돼요.
          </p>
        )}
        {section && section.state !== "done" && (
          <label className="mt-4 flex items-start gap-2 rounded-xl bg-mist p-3 text-sm text-ink/80">
            <input
              type="checkbox"
              checked={markDone}
              onChange={(e) => setMarkDone(e.target.checked)}
              className="mt-0.5 accent-forest"
            />
            <span>
              <b>{section.range}</b> 구간을 완료로 표시
            </span>
          </label>
        )}

        <button
          type="submit"
          className="mt-6 w-full rounded-lg bg-forest py-3 text-sm font-semibold text-white hover:bg-forest-light"
        >
          기록 저장하고 끝내기
        </button>
        <div className="mt-3 flex items-center justify-between text-sm">
          <button type="button" onClick={onClose} className="font-medium text-forest hover:underline">
            ← 계속 연습하기
          </button>
          {confirmDiscard ? (
            <span className="flex items-center gap-2">
              <span className="text-ink/50">기록 없이 끝낼까요?</span>
              <button
                type="button"
                onClick={() => {
                  actions.cancelTimer();
                  onDone();
                }}
                className="font-semibold text-rose-600 hover:underline"
              >
                끝내기
              </button>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDiscard(true)}
              className="text-ink/40 hover:text-rose-600"
            >
              기록 안 하고 끝내기
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

export function StarInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex gap-1" role="radiogroup" aria-label="만족도">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n}점`}
          onClick={() => onChange(value === n ? 0 : n)}
          className={`text-2xl leading-none transition-colors ${n <= value ? "text-gold" : "text-line hover:text-gold/60"}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}
