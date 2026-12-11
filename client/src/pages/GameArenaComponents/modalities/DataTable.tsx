import { useMemo } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { parseCsv } from "@/lib/modalities/evidence";
import { modalityStrings } from "@/lib/modalities/strings";

/** Tabela de um arquivo CSV do desafio, mostrando células vazias como o pandas as veria (NaN). */
export function DataTable({ csv, caption }: { csv: string; caption: string }) {
  const { lang } = useLanguage();
  const s = modalityStrings(lang);
  const table = useMemo(() => parseCsv(csv), [csv]);

  return (
    <div className="overflow-auto rounded-md border border-slate-700 bg-slate-950/70">
      <table className="w-full border-collapse font-mono text-xs">
        <caption className="px-3 py-2 text-left font-sans text-xs text-slate-400">
          {caption} · {s.tableRows(table.rows.length)}
        </caption>
        <thead>
          <tr className="border-y border-slate-800 bg-slate-900/80">
            <th scope="col" className="w-8 px-2 py-1.5 text-right font-normal text-slate-600">#</th>
            {table.columns.map((column) => (
              <th key={column} scope="col" className="px-3 py-1.5 text-left font-semibold text-slate-200">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, i) => (
            <tr key={i} className="border-b border-slate-800/70 last:border-0">
              <td className="px-2 py-1 text-right text-slate-600">{i}</td>
              {row.map((cell, j) => (
                <td key={j} className="px-3 py-1 text-slate-200">
                  {cell === null ? <span className="italic text-amber-300/80">{s.tableNull}</span> : cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
