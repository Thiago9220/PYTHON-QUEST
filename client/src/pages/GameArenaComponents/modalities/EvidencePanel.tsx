import { CheckCircle2, XCircle } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { extractSetupFiles, setupSourceWithoutFiles } from "@/lib/modalities/evidence";
import { modalityStrings } from "@/lib/modalities/strings";
import type { ChallengeEvidence } from "@/lib/types";
import { CodeView, plainLines } from "./CodeView";
import { DataTable } from "./DataTable";
import { LogViewer } from "./LogViewer";

type Props = { evidence: ChallengeEvidence[]; setupCode: string };

/**
 * Evidências de um desafio: relatos, histórico de execuções, logs, tabelas e
 * o código sob teste. Arquivos de log e CSV vêm do próprio setupCode, então o
 * jogador vê exatamente o que o código dele vai abrir.
 */
export function EvidencePanel({ evidence, setupCode }: Props) {
  const files = extractSetupFiles(setupCode);
  return (
    <div className="space-y-5">
      {evidence.map((item) => (
        <section key={item.id} aria-labelledby={`evidence-${item.id}`}>
          <h3 id={`evidence-${item.id}`} className="mb-1.5 text-sm font-semibold text-slate-100">
            {item.title}
            {item.kind === "report" && <span className="font-normal text-slate-400"> · {item.author}</span>}
          </h3>
          <EvidenceBody item={item} files={files} setupCode={setupCode} />
        </section>
      ))}
    </div>
  );
}

function EvidenceBody({ item, files, setupCode }: { item: ChallengeEvidence; files: Record<string, string>; setupCode: string }) {
  const { lang } = useLanguage();
  const s = modalityStrings(lang);
  switch (item.kind) {
    case "report":
      return (
        <p className="whitespace-pre-line border-l-2 border-slate-600 pl-3 text-sm leading-relaxed text-slate-300">
          {item.text}
        </p>
      );
    case "runs":
      return (
        <div className="overflow-auto rounded-md border border-slate-700 bg-slate-950/70">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/80">
                {item.columns.map((column) => (
                  <th key={column} scope="col" className="px-3 py-1.5 text-left font-semibold text-slate-200">
                    {column}
                  </th>
                ))}
                <th scope="col" className="w-8 px-2 py-1.5">
                  <span className="sr-only">Status</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {item.rows.map((row, i) => (
                <tr key={i} className={"border-b border-slate-800/70 last:border-0 " + (row.ok ? "" : "bg-red-500/5")}>
                  {row.cells.map((cell, j) => (
                    <td key={j} className="px-3 py-1 font-mono text-slate-200">{cell}</td>
                  ))}
                  <td className="px-2 py-1">
                    {row.ok ? (
                      <CheckCircle2 size={14} className="text-emerald-400" aria-label={s.runOk} />
                    ) : (
                      <XCircle size={14} className="text-red-400" aria-label={s.runFail} />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "logs":
      return <LogViewer text={files[item.file] ?? ""} />;
    case "table":
      return <DataTable csv={files[item.file] ?? ""} caption={item.file} />;
    case "source":
      return <CodeView lines={plainLines(setupSourceWithoutFiles(setupCode))} label={s.sourceTitle} />;
  }
}
