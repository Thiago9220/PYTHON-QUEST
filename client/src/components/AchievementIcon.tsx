import { cn } from "@/lib/utils";

export function AchievementIcon({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("pointer-events-none relative inline-block size-5 shrink-0", className)}>
      <span className="absolute inset-0 bg-current [clip-path:polygon(16%_70%,35%_70%,35%_44%,60%_44%,60%_19%,84%_19%,84%_28%,69%_28%,69%_53%,44%_53%,44%_79%,16%_79%)]" />
      <span className="absolute left-[16%] top-[74%] size-[24%] -translate-1/2 rounded-[19%] bg-current" />
      <span className="absolute left-[52%] top-[49%] size-[24%] -translate-1/2 rounded-[19%] bg-current" />
      <span className="absolute left-[84%] top-[24%] size-[24%] -translate-1/2 rotate-45 rounded-[19%] bg-current" />
    </span>
  );
}
