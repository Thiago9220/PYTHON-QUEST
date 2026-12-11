import { CheckCircle2, XCircle } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { describeCase, formatCaseError, type QaMetric, type QaReport } from "@/lib/modalities/report";
import { modalityStrings } from "@/lib/modalities/strings";
import type { ChallengeBrief } from "@/lib/types";

/**
 * Resultado das verificações: casos visíveis com observado x esperado, casos
 * ocultos só com o status, testes do jogador e métricas de desempenho.
 */
export function ChecksPanel({ report, brief }: { report: QaReport; brief?: ChallengeBrief }) {
  const { lang } = useLanguage();
  const s = modalityStrings(lang);
  const number = (n: number) => n.toLocaleString(lang === "en" ? "en-US" : "pt-BR");

  return (
    <div className="space-y-4">
      {report.metrics.length > 0 && (
        <section aria-label={s.metricsTitle} className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-200">{s.metricsTitle}</h3>
          {report.metrics.map((metric) => (
            <MetricBar key={metric.key} metric={metric} label={describeCase({ key: metric.key, passed: metric.passed }, brief).label} format={number} />
          ))}
        </section>
      )}

      {report.tests.length > 0 && (
        <section className="space-y-1">
          <h3 className="text-sm font-semibold text-slate-200">{s.testsTitle}</h3>
          <ul className="space-y-1">
            {report.tests.map((test) => (
              <li key={test.name} className="font-mono text-xs">
                <span className={"inline-flex items-center gap-1.5 " + (test.passed ? "text-emerald-300" : "text-red-300")}>
                  {test.passed ? <CheckCircle2 size={13} aria-hidden="true" /> : <XCircle size={13} aria-hidden="true" />}
                  {test.name}
                </span>
                {!test.passed && test.error && <span className="ml-5 block text-slate-400">{formatCaseError(test.error, lang)}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="space-y-1">
        <h3 className="text-sm font-semibold text-slate-200">{s.checksTitle}</h3>
        <ul className="space-y-2">
          {report.cases.map((item) => {
            const { label, hint } = describeCase(item, brief);
            const error = formatCaseError(item.error, lang);
            const showData = !item.passed && !item.hidden && !item.secret && item.expected != null;
            return (
              <li key={item.key} className="text-sm leading-snug">
                <span className={"flex items-start gap-1.5 " + (item.passed ? "text-emerald-300" : "text-red-300")}>
                  {item.passed ? (
                    <CheckCircle2 size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <XCircle size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                  )}
                  <span>
                    <span className="sr-only">{item.passed ? "✓ " : "✗ "}</span>
                    <span className="text-slate-200">{label}</span>
                    {item.hidden && <span className="ml-1.5 rounded bg-white/5 px-1 text-[11px] text-slate-400">{s.checksHidden}</span>}
                  </span>
                </span>
                {showData && (
                  <dl className="ml-5 mt-1 grid grid-cols-[auto_1fr] gap-x-2 font-mono text-xs">
                    <dt className="text-slate-500">{s.checksExpected}</dt>
                    <dd className="whitespace-pre-wrap text-slate-200 [overflow-wrap:anywhere]">{item.expected}</dd>
                    <dt className="text-slate-500">{s.checksObserved}</dt>
                    <dd className="whitespace-pre-wrap text-red-200 [overflow-wrap:anywhere]">{error ?? item.observed ?? "—"}</dd>
                  </dl>
                )}
                {!item.passed && !showData && error && <p className="ml-5 mt-1 font-mono text-xs text-red-200">{error}</p>}
                {!item.passed && hint && <p className="ml-5 mt-1 text-xs text-slate-400">{hint}</p>}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

function MetricBar({ metric, label, format }: { metric: QaMetric; label: string; format: (n: number) => string }) {
  const { lang } = useLanguage();
  const s = modalityStrings(lang);
  // Escala logarítmica: a versão original costuma ser dezenas de vezes mais cara.
  const top = Math.max(metric.value, metric.budget, metric.baseline ?? 0, 1);
  const pos = (n: number) => `${Math.min(100, (Math.log10(n + 1) / Math.log10(top + 1)) * 100)}%`;
  return (
    <div>
      <p className="mb-1 text-xs text-slate-300">{label}</p>
      <div className="relative h-2.5 rounded-sm bg-slate-800" aria-hidden="true">
        <div
          className={"absolute inset-y-0 left-0 rounded-sm " + (metric.passed ? "bg-emerald-400/80" : "bg-red-400/80")}
          style={{ width: pos(metric.value) }}
        />
        <div className="absolute -top-0.5 h-3.5 w-0.5 bg-amber-300" style={{ left: pos(metric.budget) }} />
      </div>
      <p className="mt-1 font-mono text-xs text-slate-400">
        <span className={metric.passed ? "text-emerald-300" : "text-red-300"}>
          {format(metric.value)} {s.metricOps}
        </span>
        {" · "}
        <span className="text-amber-200">
          {s.metricBudget} {format(metric.budget)}
        </span>
        {metric.baseline != null && (
          <>
            {" · "}
            {s.metricBaseline} {format(metric.baseline)}
          </>
        )}
      </p>
    </div>
  );
}
