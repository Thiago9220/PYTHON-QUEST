import { highlightPythonLine } from "@/components/PythonEditor";
import type { DiffLine } from "@/lib/modalities/diff";

const ROW_STYLE: Record<DiffLine["kind"], string> = {
  same: "",
  added: "bg-emerald-500/10",
  removed: "bg-red-500/10",
};

const MARK: Record<DiffLine["kind"], string> = { same: " ", added: "+", removed: "-" };

/** Código Python com realce, linha a linha; em modo diff, marca linhas novas e removidas. */
export function CodeView({ lines, label }: { lines: DiffLine[]; label: string }) {
  return (
    <pre
      aria-label={label}
      className="code-text max-h-72 overflow-auto rounded-md border border-slate-700 bg-slate-950/70 py-2 font-mono text-xs leading-relaxed"
    >
      {lines.map((line, i) => (
        <div key={i} className={`flex px-3 ${ROW_STYLE[line.kind]}`}>
          <span
            aria-hidden={line.kind === "same" || undefined}
            className={
              "w-4 shrink-0 select-none " +
              (line.kind === "added" ? "text-emerald-300" : line.kind === "removed" ? "text-red-300" : "text-slate-600")
            }
          >
            {MARK[line.kind]}
          </span>
          <span
            className={line.kind === "removed" ? "opacity-70" : undefined}
            dangerouslySetInnerHTML={{ __html: highlightPythonLine(line.text) || " " }}
          />
        </div>
      ))}
    </pre>
  );
}

export function plainLines(code: string): DiffLine[] {
  return code.replace(/\s+$/, "").split("\n").map((text) => ({ kind: "same" as const, text }));
}
