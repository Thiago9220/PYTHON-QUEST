import type { GridSegment } from "@/lib/operations";

const SEGMENT_TONE: Record<GridSegment, string> = {
  done: "bg-ops-sodium",
  new: "bg-ops-ink",
  next: "border border-ops-ink",
  open: "bg-ops-rule",
};

/** Malha do setor: um circuito por missão principal, aceso em sódio quando restaurado. */
export function SectorGrid({
  segments,
  label,
  className = "",
}: {
  segments: GridSegment[];
  label: string;
  className?: string;
}) {
  return (
    <div role="img" aria-label={label} className={`flex h-2 gap-[2px] ${className}`}>
      {segments.map((segment, index) => (
        <span key={index} className={`min-w-0 flex-1 ${SEGMENT_TONE[segment]}`} />
      ))}
    </div>
  );
}
