"use client";

import { useEffect, useMemo, useReducer, useRef } from "react";
import PianoKeyboard from "../components/PianoKeyboard";
import { keyHints, keyMap } from "../lib/keyboardMap";
import { isBlack, playNote } from "../lib/pianoAudio";
import {
  clefOptions,
  isCorrect,
  keyboardFrom,
  letterName,
  loadSaved,
  makeLine,
  noteKey,
  rangeOptions,
  recordKey,
  save,
  solfegeName,
  type BestRecord,
  type Clef,
  type Note,
  type QuizSettings,
} from "../lib/sightReading";
import { useHydrated } from "../lib/useHydrated";
import Staff from "./Staff";

const LINE_LENGTH = 4;
const CHALLENGE_MS = 60_000;
const REVIEW_LIMIT = 6;
const solfegeOfPitch = ["도", "", "레", "", "미", "파", "", "솔", "", "라", "", "시"];

type Mode = "challenge" | "free";
type Phase = "idle" | "playing" | "result";

type State = {
  settings: QuizSettings;
  noteNames: boolean;
  best: Record<string, BestRecord>;
  mode: Mode;
  phase: Phase;
  line: Note[];
  index: number;
  /** 지금 음을 이미 한 번 틀렸는지 (틀린 횟수는 음마다 한 번만 센다) */
  missed: boolean;
  /** 틀려서 다시 낼 음 */
  review: Note[];
  correct: number;
  wrong: number;
  streak: number;
  bestStreak: number;
  /** 한 번에 맞힌 음들에 걸린 시간의 합 (ms) */
  answerMs: number;
  misses: Record<string, { note: Note; count: number }>;
  startedAt: number;
  questionAt: number;
  now: number;
  newBest: boolean;
};

type Action =
  | { type: "settings"; patch: Partial<QuizSettings> }
  | { type: "mode"; mode: Mode }
  | { type: "noteNames" }
  | { type: "start"; now: number }
  | { type: "press"; midi: number; now: number }
  | { type: "tick"; now: number }
  | { type: "finish"; now: number }
  | { type: "reset" };

function init(): State {
  const saved = loadSaved();
  return {
    ...saved,
    mode: "challenge",
    phase: "idle",
    line: makeLine(saved.settings, LINE_LENGTH, []),
    index: 0,
    missed: false,
    review: [],
    correct: 0,
    wrong: 0,
    streak: 0,
    bestStreak: 0,
    answerMs: 0,
    misses: {},
    startedAt: 0,
    questionAt: 0,
    now: 0,
    newBest: false,
  };
}

/** 설정은 그대로 두고 처음 화면으로 */
function toIdle(s: State, settings = s.settings): State {
  return {
    ...s,
    settings,
    phase: "idle",
    line: makeLine(settings, LINE_LENGTH, []),
    index: 0,
    missed: false,
    review: [],
  };
}

function finish(s: State, now: number): State {
  const result = { ...s, phase: "result" as const, now, newBest: false };
  if (s.mode !== "challenge" || s.correct === 0) return result;
  const key = recordKey(s.settings);
  const prev = s.best[key];
  if (prev && prev.score >= s.correct) return result;
  return {
    ...result,
    newBest: true,
    best: { ...s.best, [key]: { score: s.correct, accuracy: accuracyOf(s) } },
  };
}

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "settings":
      return toIdle(s, { ...s.settings, ...a.patch });
    case "mode":
      return { ...toIdle(s), mode: a.mode };
    case "noteNames":
      return { ...s, noteNames: !s.noteNames };
    case "reset":
      return toIdle(s);
    case "start":
      return {
        ...toIdle(s),
        phase: "playing",
        correct: 0,
        wrong: 0,
        streak: 0,
        bestStreak: 0,
        answerMs: 0,
        misses: {},
        startedAt: a.now,
        questionAt: a.now,
        now: a.now,
        newBest: false,
      };
    case "tick":
      if (s.phase !== "playing") return s;
      if (s.mode === "challenge" && a.now - s.startedAt >= CHALLENGE_MS) return finish(s, a.now);
      return { ...s, now: a.now };
    case "finish":
      return s.phase === "playing" ? finish(s, a.now) : s;
    case "press": {
      if (s.phase !== "playing") return s;
      const note = s.line[s.index];

      if (!isCorrect(note, a.midi)) {
        if (s.missed) return s;
        const key = noteKey(note);
        const inReview = s.review.some((n) => noteKey(n) === key);
        return {
          ...s,
          missed: true,
          wrong: s.wrong + 1,
          streak: 0,
          review: inReview ? s.review : [...s.review, note].slice(-REVIEW_LIMIT),
          misses: { ...s.misses, [key]: { note, count: (s.misses[key]?.count ?? 0) + 1 } },
        };
      }

      const first = !s.missed;
      const streak = first ? s.streak + 1 : s.streak;
      const next = {
        ...s,
        correct: first ? s.correct + 1 : s.correct,
        streak,
        bestStreak: Math.max(s.bestStreak, streak),
        answerMs: first ? s.answerMs + (a.now - s.questionAt) : s.answerMs,
        missed: false,
        questionAt: a.now,
        now: a.now,
      };
      if (s.index + 1 < s.line.length) return { ...next, index: s.index + 1 };

      // 한 줄을 다 맞히면 새 줄. 틀렸던 음을 섞어 다시 낸다
      const line = makeLine(s.settings, LINE_LENGTH, s.review);
      const used = new Set(line.map(noteKey));
      return { ...next, line, index: 0, review: s.review.filter((n) => !used.has(noteKey(n))) };
    }
  }
}

const accuracyOf = (s: Pick<State, "correct" | "wrong">) =>
  s.correct + s.wrong === 0 ? 0 : Math.round((s.correct / (s.correct + s.wrong)) * 100);

const seconds = (ms: number) => (ms / 1000).toFixed(1);
const clock = (ms: number) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};

/** 저장된 설정과 기록을 읽어야 하므로 브라우저에서 준비된 뒤에 그린다 */
export default function SightReading() {
  if (!useHydrated()) {
    return <div className="h-[720px] animate-pulse rounded-2xl bg-mist" />;
  }
  return <Trainer />;
}

const segment = (on: boolean) =>
  `rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
    on ? "bg-mist text-forest ring-2 ring-forest/30" : "border border-line text-ink/50 hover:text-ink"
  }`;

function Trainer() {
  const [s, dispatch] = useReducer(reducer, undefined, init);
  const { settings, phase } = s;
  const clef: Clef = s.line[0]?.clef ?? (settings.clef === "bass" ? "bass" : "treble");
  const from = keyboardFrom[clef];
  const to = from + 23;
  const current = s.line[s.index];

  // 설정·기록 저장
  useEffect(() => {
    save({ settings: s.settings, noteNames: s.noteNames, best: s.best });
  }, [s.settings, s.noteNames, s.best]);

  // 남은 시간·경과 시간 갱신
  useEffect(() => {
    if (phase !== "playing") return;
    const id = window.setInterval(() => dispatch({ type: "tick", now: Date.now() }), 200);
    return () => window.clearInterval(id);
  }, [phase]);

  // 소리: 누른 건반을 울리고, 뗄 때 멈춘다
  const releasers = useRef(new Map<string, () => void>());
  const press = (id: string, midi: number) => {
    releasers.current.get(id)?.();
    releasers.current.set(id, playNote(midi));
    dispatch({ type: "press", midi, now: Date.now() });
  };
  const release = (id: string) => {
    releasers.current.get(id)?.();
    releasers.current.delete(id);
  };
  const pressRef = useRef(press);
  const fromRef = useRef(from);
  useEffect(() => {
    pressRef.current = press;
    fromRef.current = from;
  });

  // 컴퓨터 키보드 입력
  useEffect(() => {
    const map = releasers.current;
    const down = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if ((e.target as HTMLElement).closest("input, select, textarea")) return;
      const offset = keyMap[e.code];
      if (offset === undefined) return;
      e.preventDefault();
      pressRef.current(e.code, fromRef.current + offset);
    };
    const up = (e: KeyboardEvent) => {
      map.get(e.code)?.();
      map.delete(e.code);
    };
    const allOff = () => {
      map.forEach((r) => r());
      map.clear();
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", allOff);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", allOff);
      allOff();
    };
  }, []);

  const hints = useMemo(() => {
    const map = keyHints(from);
    if (s.noteNames) {
      for (let m = from; m <= to; m++) if (!isBlack(m)) map.set(m, solfegeOfPitch[m % 12]);
    }
    return map;
  }, [from, to, s.noteNames]);

  // 틀렸을 때 정답 건반을 금색으로 보여준다
  const answerKeys = useMemo(() => {
    const set = new Set<number>();
    if (phase === "playing" && s.missed && current) {
      for (let m = from; m <= to; m++) if (isCorrect(current, m)) set.add(m);
    }
    return set;
  }, [phase, s.missed, current, from, to]);

  const best = s.best[recordKey(settings)];
  const elapsed = s.now - s.startedAt;

  return (
    <div className="rounded-2xl border border-line bg-white p-4 md:p-6">
      {/* 설정 */}
      <div className="grid gap-4 border-b border-line pb-5 md:grid-cols-2">
        <Field label="음자리표">
          {clefOptions.map((o) => (
            <button
              key={o.value}
              onClick={() => dispatch({ type: "settings", patch: { clef: o.value } })}
              aria-pressed={settings.clef === o.value}
              className={segment(settings.clef === o.value)}
            >
              {o.label}
            </button>
          ))}
        </Field>
        <Field label="음역">
          {rangeOptions.map((o) => (
            <button
              key={o.value}
              onClick={() => dispatch({ type: "settings", patch: { range: o.value } })}
              aria-pressed={settings.range === o.value}
              className={segment(settings.range === o.value)}
            >
              {o.label}
            </button>
          ))}
        </Field>
        <Field label="연습 방식">
          <button
            onClick={() => dispatch({ type: "mode", mode: "challenge" })}
            aria-pressed={s.mode === "challenge"}
            className={segment(s.mode === "challenge")}
          >
            1분 도전
          </button>
          <button
            onClick={() => dispatch({ type: "mode", mode: "free" })}
            aria-pressed={s.mode === "free"}
            className={segment(s.mode === "free")}
          >
            자유 연습
          </button>
        </Field>
        <Field label="옵션">
          <button
            onClick={() => dispatch({ type: "settings", patch: { accidentals: !settings.accidentals } })}
            aria-pressed={settings.accidentals}
            className={segment(settings.accidentals)}
          >
            ♯ ♭ 포함
          </button>
          <button
            onClick={() => dispatch({ type: "noteNames" })}
            aria-pressed={s.noteNames}
            className={segment(s.noteNames)}
          >
            건반에 계이름
          </button>
        </Field>
      </div>

      {/* 현황 */}
      <div className="mt-5 grid grid-cols-4 gap-2 text-center">
        <Stat
          label={s.mode === "challenge" ? "남은 시간" : "연습 시간"}
          value={
            phase !== "playing"
              ? s.mode === "challenge"
                ? "1:00"
                : "0:00"
              : s.mode === "challenge"
                ? clock(CHALLENGE_MS - elapsed + 999)
                : clock(elapsed)
          }
          warn={phase === "playing" && s.mode === "challenge" && CHALLENGE_MS - elapsed < 10_000}
        />
        <Stat label="정답" value={String(s.correct)} />
        <Stat label="정확도" value={s.correct + s.wrong ? `${accuracyOf(s)}%` : "-"} />
        <Stat label="연속" value={String(s.streak)} />
      </div>

      {/* 오선 */}
      <div className="relative mt-5 rounded-xl border border-line px-2 py-3 md:px-6">
        {phase === "result" ? (
          <Result
            state={s}
            best={best}
            onRestart={() => dispatch({ type: "start", now: Date.now() })}
            onBack={() => dispatch({ type: "reset" })}
          />
        ) : (
          <>
            <div className={phase === "idle" ? "opacity-30" : ""}>
              <Staff clef={clef} notes={s.line} current={s.index} missed={phase === "playing" && s.missed} />
            </div>
            {phase === "idle" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                <button
                  onClick={() => dispatch({ type: "start", now: Date.now() })}
                  className="rounded-lg bg-forest px-8 py-3 font-semibold text-white transition-colors hover:bg-forest-light"
                >
                  ▶ {s.mode === "challenge" ? "1분 도전 시작" : "연습 시작"}
                </button>
                {s.mode === "challenge" && (
                  <p className="text-sm text-ink/60">
                    {best ? `이 설정 최고 기록: ${best.score}개 (정확도 ${best.accuracy}%)` : "이 설정의 첫 기록에 도전해 보세요"}
                  </p>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* 안내 */}
      <div className="mt-4 flex min-h-10 flex-wrap items-center justify-between gap-3">
        <p className="text-sm" aria-live="polite">
          {phase === "playing" && s.missed && current ? (
            <span className="font-semibold text-red-700">
              정답은 {solfegeName(current)} ({letterName(current)}) — 금색 건반을 눌러 넘어가세요
            </span>
          ) : phase === "playing" ? (
            <span className="text-ink/60">진하게 표시된 음표의 건반을 누르세요. 옥타브는 상관없어요.</span>
          ) : (
            <span className="text-ink/60">화면 건반을 누르거나 컴퓨터 키보드(A S D F …)로 답하세요.</span>
          )}
        </p>
        {phase === "playing" && (
          <button
            onClick={() => dispatch({ type: "finish", now: Date.now() })}
            className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink/70 transition-colors hover:border-ink/30 hover:text-ink"
          >
            그만하기
          </button>
        )}
      </div>

      {/* 건반 */}
      <div className="mt-3">
        <PianoKeyboard
          from={from}
          to={to}
          highlighted={answerKeys}
          hints={hints}
          onNoteDown={(midi) => press(`pointer:${midi}`, midi)}
          onNoteUp={(midi) => release(`pointer:${midi}`)}
        />
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-2 text-xs font-semibold text-ink/60">{label}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Stat({ label, value, warn = false }: { label: string; value: string; warn?: boolean }) {
  return (
    <div className="rounded-xl bg-mist px-2 py-3">
      <p className="text-[11px] font-semibold text-ink/50">{label}</p>
      <p className={`mt-1 text-xl font-bold tabular-nums md:text-2xl ${warn ? "text-red-700" : "text-ink"}`}>
        {value}
      </p>
    </div>
  );
}

function Result({
  state: s,
  best,
  onRestart,
  onBack,
}: {
  state: State;
  best?: BestRecord;
  onRestart: () => void;
  onBack: () => void;
}) {
  const avg = s.correct ? seconds(s.answerMs / s.correct) : "-";
  const often = Object.values(s.misses)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return (
    <div className="px-2 py-4 text-center">
      {s.newBest && (
        <p className="mb-2 inline-block rounded-full bg-gold/30 px-3 py-1 text-xs font-bold text-ink">
          🎉 최고 기록!
        </p>
      )}
      <p className="text-sm font-semibold text-forest-light">
        {s.mode === "challenge" ? "1분 도전 결과" : "연습 결과"}
      </p>
      <p className="mt-1 text-5xl font-bold tabular-nums text-ink">
        {s.correct}
        <span className="ml-1 text-xl text-ink/50">개</span>
      </p>
      <dl className="mx-auto mt-5 grid max-w-md grid-cols-3 gap-2 text-sm">
        <div>
          <dt className="text-ink/50">정확도</dt>
          <dd className="font-bold text-ink">{accuracyOf(s)}%</dd>
        </div>
        <div>
          <dt className="text-ink/50">한 음 평균</dt>
          <dd className="font-bold text-ink">{avg}초</dd>
        </div>
        <div>
          <dt className="text-ink/50">최고 연속</dt>
          <dd className="font-bold text-ink">{s.bestStreak}개</dd>
        </div>
      </dl>
      {s.mode === "challenge" && best && !s.newBest && (
        <p className="mt-3 text-xs text-ink/50">이 설정 최고 기록 {best.score}개</p>
      )}
      {often.length > 0 && (
        <div className="mt-5">
          <p className="text-xs font-semibold text-ink/60">이번에 틀린 음</p>
          <ul className="mt-2 flex flex-wrap justify-center gap-2">
            {often.map(({ note, count }) => (
              <li key={noteKey(note)} className="rounded-lg bg-red-50 px-3 py-1.5 text-sm text-red-800">
                {note.clef === "treble" ? "높은음" : "낮은음"} · {solfegeName(note)} ({letterName(note)})
                {count > 1 && <span className="ml-1 text-xs">×{count}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="mt-6 flex justify-center gap-3">
        <button
          onClick={onRestart}
          className="rounded-lg bg-forest px-6 py-2.5 font-semibold text-white transition-colors hover:bg-forest-light"
        >
          다시 하기
        </button>
        <button
          onClick={onBack}
          className="rounded-lg border border-line px-6 py-2.5 font-medium text-ink/70 transition-colors hover:border-ink/30 hover:text-ink"
        >
          설정 바꾸기
        </button>
      </div>
    </div>
  );
}
