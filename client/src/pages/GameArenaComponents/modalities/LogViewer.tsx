import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { LOG_LEVELS, parseLog, type LogLevel } from "@/lib/modalities/evidence";
import { modalityStrings } from "@/lib/modalities/strings";

const LEVEL_STYLE: Record<LogLevel, string> = {
  DEBUG: "text-slate-400",
  INFO: "text-sky-300",
  WARN: "text-amber-300",
  ERROR: "text-red-300",
};

/** Visualizador de log com filtro por nível e busca de texto. */
export function LogViewer({ text }: { text: string }) {
  const { lang } = useLanguage();
  const s = modalityStrings(lang);
  const lines = useMemo(() => parseLog(text), [text]);
  const [levels, setLevels] = useState<Set<LogLevel>>(() => new Set(LOG_LEVELS));
  const [query, setQuery] = useState("");

  const needle = query.trim().toLowerCase();
  const visible = lines.filter(
    (line) => (!line.level || levels.has(line.level)) && (!needle || line.raw.toLowerCase().includes(needle))
  );

  const toggle = (level: LogLevel) =>
    setLevels((prev) => {
      const next = new Set(prev);
      if (next.has(level)) next.delete(level);
      else next.add(level);
      return next;
    });

  return (
    <div className="rounded-md border border-slate-700 bg-slate-950/70">
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 px-3 py-2">
        <div role="group" aria-label={s.logFilter} className="flex flex-wrap gap-1">
          {LOG_LEVELS.map((level) => (
            <button
              key={level}
              type="button"
              aria-pressed={levels.has(level)}
              onClick={() => toggle(level)}
              className={
                "rounded px-2 py-0.5 font-mono text-xs transition-colors " +
                (levels.has(level)
                  ? `bg-white/10 ${LEVEL_STYLE[level]}`
                  : "text-slate-500 line-through hover:text-slate-300")
              }
            >
              {level}
            </button>
          ))}
        </div>
        <label className="ml-auto flex min-w-[10rem] flex-1 items-center gap-1.5 rounded border border-slate-700 bg-slate-900 px-2 py-1 sm:flex-none">
          <Search size={12} className="shrink-0 text-slate-500" aria-hidden="true" />
          <span className="sr-only">{s.logSearch}</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={s.logSearch}
            className="w-full bg-transparent font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
          />
        </label>
      </div>
      <p className="px-3 pt-2 text-xs text-slate-500" aria-live="polite">
        {s.logShowing(visible.length, lines.length)}
      </p>
      <ol className="max-h-72 overflow-auto px-3 pb-3 pt-1 font-mono text-xs leading-relaxed">
        {visible.length === 0 && <li className="text-slate-500">{s.logEmpty}</li>}
        {visible.map((line) => (
          <li key={line.number} className="flex gap-3 whitespace-pre">
            <span className="w-6 shrink-0 select-none text-right text-slate-600">{line.number}</span>
            {line.time && <span className="shrink-0 text-slate-500">{line.time}</span>}
            {line.level && <span className={`w-11 shrink-0 ${LEVEL_STYLE[line.level]}`}>{line.level}</span>}
            <span className={line.level === "ERROR" ? "text-red-100" : "text-slate-200"}>{line.message}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
