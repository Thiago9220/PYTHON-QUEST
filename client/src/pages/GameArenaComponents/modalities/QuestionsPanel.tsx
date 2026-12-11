import { CheckCircle2, XCircle } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import type { QaReport } from "@/lib/modalities/report";
import { modalityStrings } from "@/lib/modalities/strings";
import type { ChallengeQuestion } from "@/lib/types";

type Props = {
  questions: ChallengeQuestion[];
  answers: Record<string, string>;
  onAnswer: (questionId: string, value: string) => void;
  report?: QaReport;
  disabled?: boolean;
};

/**
 * Perguntas de análise (hipótese, classificação, previsão). Depois de uma
 * execução, cada resposta mostra se está certa; a resposta certa nunca aparece.
 */
export function QuestionsPanel({ questions, answers, onAnswer, report, disabled }: Props) {
  const { lang } = useLanguage();
  const s = modalityStrings(lang);
  const groups: ChallengeQuestion[][] = [];
  for (const question of questions) {
    const last = groups[groups.length - 1];
    if (question.group && last?.[0].group === question.group) last.push(question);
    else groups.push([question]);
  }

  /** Resultado da última execução, só enquanto a resposta continua a mesma. */
  const verdict = (question: ChallengeQuestion) => {
    const item = report?.cases.find((c) => c.key === question.id);
    if (!item || (item.observed ?? "") !== (answers[question.id] ?? "").trim()) return undefined;
    const chosen = question.options?.find((o) => o.id === item.observed);
    return { passed: item.passed, feedback: item.passed ? undefined : chosen?.feedback };
  };

  return (
    <div className="space-y-5">
      {groups.map((group) =>
        group[0].group ? (
          <fieldset key={group[0].id} className="space-y-2" disabled={disabled}>
            <legend className="mb-1 text-sm font-semibold text-slate-100">{s.classifyTitle}</legend>
            {group.map((question) => (
              <div key={question.id} className="rounded-md border border-slate-800 bg-slate-950/40 p-2.5">
                <p id={`q-${question.id}`} className="mb-2 text-sm text-slate-200">{question.prompt}</p>
                <div role="radiogroup" aria-labelledby={`q-${question.id}`} className="flex flex-wrap gap-1.5">
                  {question.options?.map((option) => {
                    const checked = answers[question.id] === option.id;
                    return (
                      <label
                        key={option.id}
                        className={
                          "cursor-pointer rounded border px-2.5 py-1 text-xs transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-sky-400 " +
                          (checked ? "border-sky-400 bg-sky-500/15 text-sky-100" : "border-slate-700 text-slate-300 hover:border-slate-500")
                        }
                      >
                        <input
                          type="radio"
                          className="sr-only"
                          name={question.id}
                          value={option.id}
                          checked={checked}
                          onChange={() => onAnswer(question.id, option.id)}
                        />
                        {option.label}
                      </label>
                    );
                  })}
                </div>
                <Verdict result={verdict(question)} />
              </div>
            ))}
          </fieldset>
        ) : (
          group.map((question) => (
            <fieldset key={question.id} className="space-y-2" disabled={disabled}>
              <legend className="mb-1 text-sm font-semibold text-slate-100">{question.prompt}</legend>
              {question.kind === "text" ? (
                <input
                  type="text"
                  value={answers[question.id] ?? ""}
                  onChange={(e) => onAnswer(question.id, e.target.value)}
                  placeholder={s.answerPlaceholder}
                  aria-label={question.prompt}
                  className="w-full max-w-xs rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                />
              ) : (
                <div className="space-y-1.5">
                  {question.options?.map((option) => {
                    const checked = answers[question.id] === option.id;
                    return (
                      <label
                        key={option.id}
                        className={
                          "flex cursor-pointer items-start gap-2.5 rounded-md border px-3 py-2 text-sm leading-snug transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-sky-400 " +
                          (checked ? "border-sky-400 bg-sky-500/10 text-slate-100" : "border-slate-800 text-slate-300 hover:border-slate-600")
                        }
                      >
                        <input
                          type="radio"
                          name={question.id}
                          value={option.id}
                          checked={checked}
                          onChange={() => onAnswer(question.id, option.id)}
                          className="mt-0.5 accent-sky-400"
                        />
                        <span>{option.label}</span>
                      </label>
                    );
                  })}
                </div>
              )}
              <Verdict result={verdict(question)} />
            </fieldset>
          ))
        )
      )}
    </div>
  );
}

function Verdict({ result }: { result?: { passed: boolean; feedback?: string } }) {
  const { lang } = useLanguage();
  const s = modalityStrings(lang);
  if (!result) return null;
  return (
    <p role="status" className={"mt-1.5 flex items-start gap-1.5 text-xs " + (result.passed ? "text-emerald-300" : "text-red-300")}>
      {result.passed ? <CheckCircle2 size={14} aria-hidden="true" /> : <XCircle size={14} aria-hidden="true" />}
      <span>
        {result.passed ? s.answerCorrect : s.answerWrong}
        {result.feedback && <span className="text-slate-300">: {result.feedback}</span>}
      </span>
    </p>
  );
}
