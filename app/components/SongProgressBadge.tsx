import { statusStyle, type SongProgress, type Status } from "../lib/store";

/** 곡 진행 단계 칩 (예: "● 다듬는 중") */
export function StatusChip({ status, className = "" }: { status: Status; className?: string }) {
  const st = statusStyle[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${st.chip} ${className}`}
    >
      <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
      {status}
    </span>
  );
}

/** 곡 진행률 막대. 계산할 재료(구간·목표 템포)가 없으면 아무것도 그리지 않는다 */
export function ProgressBar({
  progress,
  className = "",
  track = "bg-mist",
}: {
  progress: SongProgress;
  className?: string;
  /** 막대 바탕색. 배경이 bg-mist인 곳에서는 bg-white로 */
  track?: string;
}) {
  if (progress.percent === undefined && progress.status !== "완성") return null;
  const value = progress.status === "완성" ? 100 : progress.percent!;
  return (
    <div
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="곡 진행률"
      className={`h-1.5 overflow-hidden rounded-full ${track} ${className}`}
    >
      <div
        className={`h-full rounded-full transition-all ${statusStyle[progress.status].bar}`}
        style={{ width: `${value}%` }}
      />
    </div>
  );
}

/** "구간 2/4 · 템포 90/120" 처럼 진행률의 근거를 한 줄로 */
export function progressBasis(p: SongProgress) {
  const parts: string[] = [];
  if (p.sections) parts.push(`구간 ${p.sections.done}/${p.sections.total}`);
  if (p.tempo) parts.push(`템포 ${p.tempo.bpm}/${p.tempo.target}`);
  return parts.join(" · ");
}
