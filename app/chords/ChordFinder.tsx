"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import PianoKeyboard from "../components/PianoKeyboard";
import { playNote } from "../lib/pianoAudio";
import {
  buildChord,
  chordTypes,
  enharmonic,
  findType,
  fingering,
  inversionLabels,
  parseRoot,
  progressionsFor,
  rootPc,
  rootToken,
  roots,
} from "../lib/chords";

const FROM = 48; // C3
const TO = 84; // C6
const ARPEGGIO_STEP_MS = 320;
const HOLD_MS = 1800;

const accText = (acc: number) => (acc === 1 ? "♯" : acc === -1 ? "♭" : "");
const letterOf = (s: { letter: number }) => "CDEFGAB"[s.letter];
const rootText = (s: { letter: number; acc: number }) => letterOf(s) + accText(s.acc);

const chip = (on: boolean) =>
  `rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
    on
      ? "bg-forest text-white"
      : "border border-line text-ink/70 hover:border-ink/30 hover:text-ink"
  }`;

export default function ChordFinder() {
  const router = useRouter();
  const params = useSearchParams();

  // 선택 상태는 주소(?root=C&type=maj7&inv=1)가 기준이라 그대로 공유할 수 있다
  const root = parseRoot(params.get("root"));
  const type = findType(params.get("type"));
  const invParam = parseInt(params.get("inv") ?? "", 10);
  const inv = Math.min(Math.max(Number.isFinite(invParam) ? invParam : 0, 0), type.intervals.length - 1);

  const chord = useMemo(() => buildChord(root, type, inv), [root, type, inv]);
  const alt = enharmonic(root);

  const select = (next: { root?: string; type?: string; inv?: number }) => {
    const q = new URLSearchParams(params.toString());
    if (next.root) q.set("root", next.root);
    if (next.type) q.set("type", next.type);
    if (next.inv !== undefined) {
      if (next.inv > 0) q.set("inv", String(next.inv));
      else q.delete("inv");
    }
    router.replace(`/chords?${q}`, { scroll: false });
  };

  // ── 소리 ──
  const [active, setActive] = useState<ReadonlySet<number>>(new Set());
  const releasers = useRef(new Map<number, () => void>());
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const noteOn = useCallback((midi: number) => {
    if (releasers.current.has(midi)) return;
    releasers.current.set(midi, playNote(midi));
    setActive((s) => new Set(s).add(midi));
  }, []);

  const noteOff = useCallback((midi: number) => {
    releasers.current.get(midi)?.();
    releasers.current.delete(midi);
    setActive((s) => {
      const next = new Set(s);
      next.delete(midi);
      return next;
    });
  }, []);

  const stopAll = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    [...releasers.current.keys()].forEach(noteOff);
  }, [noteOff]);

  const play = (arpeggio: boolean) => {
    stopAll();
    const step = arpeggio ? ARPEGGIO_STEP_MS : 0;
    chord.notes.forEach((n, i) => {
      timers.current.push(setTimeout(() => noteOn(n.midi), i * step));
    });
    timers.current.push(
      setTimeout(stopAll, (chord.notes.length - 1) * step + HOLD_MS),
    );
  };

  // 코드가 바뀌면 이전 소리를 끊고, 화면을 떠날 때도 정리한다
  const chordKey = `${chord.symbol}-${inv}`;
  useEffect(() => stopAll, [chordKey, stopAll]);

  const highlighted = useMemo(() => new Set(chord.notes.map((n) => n.midi)), [chord]);
  const hints = useMemo(
    () => new Map(chord.notes.map((n) => [n.midi, n.name])),
    [chord],
  );

  const finger = fingering(chord.notes);
  const progressions = progressionsFor(root, type);
  const currentPc = rootPc(root);

  return (
    <div className="space-y-8">
      {/* 선택 */}
      <div className="rounded-2xl border border-line bg-white p-5 md:p-6">
        <p className="mb-2 text-xs font-semibold text-ink/60">근음</p>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-12">
          {roots.map((r) => (
            <button
              key={r.pc}
              onClick={() => select({ root: rootToken(r.main) })}
              aria-pressed={r.pc === currentPc}
              className={chip(r.pc === currentPc)}
            >
              {rootText(r.main)}
              {r.alt && <span className="opacity-60">/{rootText(r.alt)}</span>}
            </button>
          ))}
        </div>
        {alt && (
          <button
            onClick={() => select({ root: rootToken(alt) })}
            className="mt-3 text-xs font-medium text-forest underline underline-offset-2"
          >
            {rootText(root)} 대신 {rootText(alt)} 표기로 보기
          </button>
        )}

        <p className="mt-6 mb-2 text-xs font-semibold text-ink/60">코드 종류</p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {chordTypes.map((t) => (
            <button
              key={t.id}
              onClick={() => select({ type: t.id })}
              aria-pressed={t.id === type.id}
              className={chip(t.id === type.id)}
            >
              <span className="block">{t.suffix || "maj"}</span>
              <span className="block text-[11px] font-medium opacity-70">{t.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 결과 */}
      <div className="rounded-2xl border border-line bg-white p-5 md:p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-forest-light">
              {rootText(root)} {type.name} · {type.feel}
            </p>
            <h2 className="mt-1 font-display text-5xl font-bold text-ink">
              {chord.display}
            </h2>
            <p className="mt-2 text-lg text-ink/70">
              {chord.notes.map((n) => n.name).join(" – ")}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => play(false)}
              className="rounded-lg bg-forest px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-forest-light"
            >
              ▶ 화음 듣기
            </button>
            <button
              onClick={() => play(true)}
              className="rounded-lg border border-forest px-5 py-3 text-sm font-semibold text-forest transition-colors hover:bg-mist"
            >
              펼쳐서 듣기
            </button>
          </div>
        </div>

        <div className="mt-6 overflow-x-auto pb-2">
          <div className="min-w-[760px]">
            <PianoKeyboard
              from={FROM}
              to={TO}
              active={active}
              highlighted={highlighted}
              hints={hints}
              onNoteDown={noteOn}
              onNoteUp={noteOff}
            />
          </div>
        </div>
        <p className="mt-2 text-xs text-ink/40">
          노란 건반이 구성음입니다. 건반을 직접 눌러 소리를 확인할 수도 있어요.
        </p>
        <p className="mt-1 text-xs text-ink/50">
          반대로 건반을 눌러서 코드 이름을 찾고 싶다면{" "}
          <Link href="/piano" className="font-semibold text-forest hover:underline">
            온라인 피아노 →
          </Link>
        </p>

        <div className="mt-6 border-t border-line pt-5">
          <p className="mb-2 text-xs font-semibold text-ink/60">전위</p>
          <div className="flex flex-wrap gap-2">
            {type.intervals.map((_, i) => (
              <button
                key={i}
                onClick={() => select({ inv: i })}
                aria-pressed={i === inv}
                className={chip(i === inv)}
              >
                {inversionLabels[i]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 설명 */}
      <div className="grid gap-8 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-white p-5 md:p-6">
          <h3 className="text-lg font-bold text-ink">
            {chord.symbol}는 어떤 코드인가요?
          </h3>
          <p className="mt-3 leading-7 text-ink/70">{type.usage}</p>

          <table className="mt-5 w-full text-sm">
            <thead className="text-left text-xs text-ink/50">
              <tr>
                <th className="pb-2 font-semibold">음</th>
                <th className="pb-2 font-semibold">근음에서</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {[...chord.notes]
                .sort((a, b) => a.midi - b.midi)
                .map((n) => (
                  <tr key={n.midi}>
                    <td className="py-2 font-semibold text-ink">{n.name}</td>
                    <td className="py-2 text-ink/60">{n.interval}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </section>

        <section className="rounded-2xl border border-line bg-white p-5 md:p-6">
          <h3 className="text-lg font-bold text-ink">
            추천 운지법 <span className="text-sm font-medium text-ink/50">· {inversionLabels[inv]}</span>
          </h3>
          <dl className="mt-3 space-y-3 text-sm">
            <div>
              <dt className="text-xs font-semibold text-ink/50">오른손</dt>
              <dd className="mt-1 text-lg font-bold text-ink">{finger.right}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-ink/50">왼손</dt>
              <dd className="mt-1 text-lg font-bold text-ink">{finger.left}</dd>
            </div>
          </dl>
          {finger.note && <p className="mt-3 text-sm leading-6 text-ink/70">{finger.note}</p>}
          <p className="mt-3 text-xs leading-5 text-ink/50">
            1은 엄지, 5는 새끼손가락입니다. 낮은 음부터 순서대로이며, 전위를 바꾸면
            운지도 바뀝니다. 일반적인 기본 운지이고 곡의 흐름에 따라 달라질 수 있습니다.
          </p>

          {progressions.length > 0 && (
            <>
              <h3 className="mt-8 text-lg font-bold text-ink">
                {rootText(root)}을(를) 으뜸으로 한 대표 진행
              </h3>
              <ul className="mt-3 space-y-4">
                {progressions.map((p) => (
                  <li key={p.label}>
                    <p className="text-xs text-ink/50">{p.label}</p>
                    <p className="mt-1 font-semibold text-ink">
                      {p.chords.join(" → ")}
                    </p>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
