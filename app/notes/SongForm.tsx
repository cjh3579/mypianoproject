"use client";

import { useState } from "react";
import { genres, isPresetGenre, levels, type Level, type Song } from "../lib/store";

const CUSTOM = "__custom";

export type Draft = Omit<Song, "id">;

export const emptyDraft: Draft = {
  title: "",
  composer: "",
  genre: "뉴에이지",
  level: "중급",
  features: "",
  tips: "",
  sheetUrl: "",
  status: "연습 중",
};

const input =
  "w-full rounded-lg border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-forest focus:ring-2 focus:ring-forest/15";

/** 곡 등록·수정 창 */
export default function SongForm({
  initial,
  onSave,
  onCancel,
}: {
  initial: Draft;
  onSave: (d: Draft) => void;
  onCancel: () => void;
}) {
  const [draft, setDraft] = useState<Draft>(initial);
  const [customGenre, setCustomGenre] = useState(!isPresetGenre(initial.genre));
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) =>
    setDraft((d) => ({ ...d, [k]: v }));

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm"
      onClick={onCancel}
    >
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault();
          onSave({
            ...draft,
            title: draft.title.trim(),
            composer: draft.composer.trim(),
            genre: draft.genre.trim() || "기타",
          });
        }}
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl sm:p-8"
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
            <select
              value={customGenre ? CUSTOM : draft.genre}
              onChange={(e) => {
                const v = e.target.value;
                setCustomGenre(v === CUSTOM);
                set("genre", v === CUSTOM ? "" : v);
              }}
              className={input}
            >
              {genres.map((g) => <option key={g}>{g}</option>)}
              <option value={CUSTOM}>직접 입력…</option>
            </select>
            {customGenre && (
              <input
                required
                autoFocus={!initial.genre || isPresetGenre(initial.genre)}
                maxLength={20}
                value={draft.genre}
                onChange={(e) => set("genre", e.target.value)}
                aria-label="장르 직접 입력"
                placeholder="예: 찬송가, 동요, 게임 음악"
                className={`${input} mt-2`}
              />
            )}
          </Field>
          <Field label="난이도">
            <select value={draft.level} onChange={(e) => set("level", e.target.value as Level)} className={input}>
              {levels.map((l) => <option key={l}>{l}</option>)}
            </select>
          </Field>
          <Field label="목표 템포 (BPM)" className="sm:col-span-2">
            <input
              type="number"
              min={20}
              max={300}
              value={draft.targetBpm ?? ""}
              onChange={(e) => {
                const v = parseInt(e.target.value, 10);
                set("targetBpm", Number.isFinite(v) && v > 0 ? v : undefined);
              }}
              className={input}
              placeholder="예: 120 (원곡 템포, 비워 둬도 됩니다)"
            />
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
