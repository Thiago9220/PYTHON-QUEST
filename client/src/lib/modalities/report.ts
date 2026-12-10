import type { AppLanguage } from "@/contexts/LanguageContext";
import type { ChallengeBrief } from "@/lib/types";

/**
 * Relatório produzido pelo harness `_qa` (client/src/lib/python/qaHarness.ts)
 * ao rodar o testCode. Os textos vêm do `brief` do desafio, pela chave.
 */
export type QaCase = {
  key: string;
  passed: boolean;
  /** Caso oculto: o jogador vê se passou, não os dados. */
  hidden?: boolean;
  /** Resposta de leitura/investigação: o valor esperado nunca é mostrado. */
  secret?: boolean;
  observed?: string | null;
  expected?: string | null;
  /** Exceção do código do jogador, ou "StepLimit" quando o caso passou do limite de passos. */
  error?: string | null;
};

export type QaMetric = {
  key: string;
  value: number;
  budget: number;
  baseline?: number | null;
  passed: boolean;
};

export type QaTest = { name: string; passed: boolean; error?: string | null };

export type QaReport = { cases: QaCase[]; metrics: QaMetric[]; tests: QaTest[] };

/** Aceita só o formato esperado; o JSON vem do Python. */
export function parseQaReport(raw: unknown): QaReport | undefined {
  if (typeof raw === "string") {
    try {
      return parseQaReport(JSON.parse(raw));
    } catch {
      return undefined;
    }
  }
  if (!raw || typeof raw !== "object") return undefined;
  const value = raw as Partial<QaReport>;
  const cases = Array.isArray(value.cases) ? value.cases.filter((c) => c && typeof c.key === "string") : [];
  const metrics = Array.isArray(value.metrics) ? value.metrics.filter((m) => m && typeof m.key === "string") : [];
  const tests = Array.isArray(value.tests) ? value.tests.filter((t) => t && typeof t.name === "string") : [];
  if (cases.length === 0 && metrics.length === 0 && tests.length === 0) return undefined;
  return { cases, metrics, tests };
}

const TEXT = {
  pt: {
    passed: (ok: number, total: number) => `${ok} de ${total} verificações passaram.`,
    failed: "Falhou",
    expected: "esperado",
    observed: "obtido",
    review: "Revise",
    stepLimit: "o código não terminou: provável loop infinito",
  },
  en: {
    passed: (ok: number, total: number) => `${ok} of ${total} checks passed.`,
    failed: "Failed",
    expected: "expected",
    observed: "got",
    review: "Review",
    stepLimit: "the code did not finish: likely an infinite loop",
  },
} as const;

/** Rótulo, dica e conceito de uma verificação; perguntas usam o feedback da opção escolhida. */
export function describeCase(item: QaCase, brief: ChallengeBrief | undefined) {
  const check = brief?.checks[item.key];
  const question = brief?.questions?.find((q) => q.id === item.key);
  const chosen = question?.options?.find((o) => o.id === item.observed);
  return {
    label: check?.label ?? question?.prompt ?? item.key,
    hint: (!item.passed && chosen?.feedback) || check?.hint,
    review: check?.review,
  };
}

export function formatCaseError(error: string | null | undefined, lang: AppLanguage): string | undefined {
  if (!error) return undefined;
  return error === "StepLimit" ? TEXT[lang].stepLimit : error;
}

/**
 * Resumo curto para o painel de resultado: quantas verificações passaram e o
 * que observar na primeira que falhou (observado x esperado, dica e conceito).
 */
export function summarizeReport(report: QaReport, brief: ChallengeBrief | undefined, lang: AppLanguage): string {
  const t = TEXT[lang];
  const total = report.cases.length;
  const ok = report.cases.filter((c) => c.passed).length;
  const parts: string[] = [t.passed(ok, total)];
  const first = report.cases.find((c) => !c.passed);
  if (first) {
    const { label, hint, review } = describeCase(first, brief);
    let line = `${t.failed}: ${label}`;
    const error = formatCaseError(first.error, lang);
    if (!first.hidden && !first.secret && (first.observed != null || error) && first.expected != null) {
      line += ` (${t.expected} ${first.expected}, ${t.observed} ${error ?? first.observed})`;
    } else if (error) {
      line += ` (${error})`;
    }
    parts.push(line + ".");
    if (hint) parts.push(hint);
    if (review) parts.push(`${t.review}: ${review}.`);
  }
  return parts.join(" ");
}
