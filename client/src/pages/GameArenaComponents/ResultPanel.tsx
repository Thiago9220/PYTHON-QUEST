import { CheckCircle2, XCircle, Terminal, Maximize2, Minimize2, ArrowRight, GraduationCap } from "lucide-react";
import type { Ref } from "react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import type { QaReport } from "@/lib/modalities/report";
import { modalityStrings } from "@/lib/modalities/strings";
import type { ChallengeBrief } from "@/lib/types";
import { ChecksPanel } from "./modalities/ChecksPanel";

interface Props {
  resultRef: Ref<HTMLDivElement>;
  isExpanded: boolean;
  setIsExpanded: (expanded: boolean) => void;
  isCorrect: boolean | null;
  feedback: string;
  expectedOutput?: string;
  executionFailed?: boolean;
  successNote?: string;
  signal?: { title: string; message: string; npc: string; portrait: string; reply: string };
  output: string;
  attempts: number;
  hintsUsed: number;
  xpEarned: number;
  onNext: () => void;
  onBack: () => void;
  hasNextChallenge: boolean;
  wasAlreadyCompleted?: boolean;
  /** Verificações da última execução (desafios que usam o harness _qa). */
  report?: QaReport;
  brief?: ChallengeBrief;
  /** Leitura de código: a saída só aparece depois da análise certa. */
  outputLocked?: boolean;
  onShowDebrief?: () => void;
}

export function ResultPanel({
  resultRef,
  isExpanded,
  setIsExpanded,
  isCorrect,
  feedback,
  expectedOutput,
  executionFailed,
  successNote,
  signal,
  output,
  attempts,
  hintsUsed,
  xpEarned,
  onNext,
  onBack,
  hasNextChallenge,
  wasAlreadyCompleted = false,
  report,
  brief,
  outputLocked = false,
  onShowDebrief,
}: Props) {
  const { t, lang } = useLanguage();
  const s = modalityStrings(lang);
  const showNextButton = isCorrect || wasAlreadyCompleted;
  const detail = feedback || (isCorrect ? successNote : undefined);
  const hideOutput = outputLocked && !isCorrect;
  const consequence = isCorrect && !signal ? brief?.consequence : undefined;

  return (
    <div ref={resultRef} id="arena-terminal" role="region" aria-label={t("consoleTerminal")} tabIndex={-1} className={`${isExpanded ? "flex-[2]" : "lg:w-[380px]"} flex flex-col bg-slate-900/40 border border-white/10 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-xl transition-all duration-500 focus-visible:outline-2 focus-visible:outline-sky-400`}>
      <div className="flex items-center justify-between px-4 py-3 bg-slate-950 text-sky-100 border-b border-white/5">
        <div className="flex items-center gap-2">
          <Terminal size={14} className="text-slate-400" aria-hidden="true" />
          <span className="text-sm font-medium text-slate-200">{t("consoleTerminal")}</span>
        </div>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-slate-500 hover:text-white transition-colors"
          title={t(isExpanded ? "shrinkTerminal" : "expandTerminal")}
          aria-label={t(isExpanded ? "shrinkTerminal" : "expandTerminal")}
        >
          {isExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
        </button>
      </div>

      <div className="min-h-[200px] flex-1 overflow-y-auto bg-slate-950/80 p-5 text-slate-100 scrollbar-thin scrollbar-thumb-white/10">
        {expectedOutput !== undefined && <p className="mb-1 text-sm font-medium text-slate-300">{t("actualOutputLabel")}</p>}
        <div className="code-text font-mono">
          {hideOutput ? (
            <div className="text-slate-400">{s.outputLocked}</div>
          ) : output ? (
            <pre className="whitespace-pre-wrap [overflow-wrap:anywhere]">{output}</pre>
          ) : (
            <div className="text-slate-400">{t(isCorrect === null ? "waitingExecutionOutput" : "noExecutionOutput")}</div>
          )}
        </div>
        {isCorrect && signal && (
          <p className="mt-3 font-mono text-xs tracking-wide text-emerald-300">{signal.message}</p>
        )}
        {consequence && (
          <p className="mt-3 font-mono text-xs tracking-wide text-emerald-300">{consequence.message}</p>
        )}
        {report && (
          <div className="mt-4 border-t border-slate-700 pt-3">
            <ChecksPanel report={report} brief={brief} />
          </div>
        )}
        {expectedOutput !== undefined && (
          <div className="mt-4 border-t border-slate-700 pt-3">
            <p className="mb-1 text-sm font-medium text-slate-300">{t("expectedOutputLabel")}</p>
            <pre className="code-text whitespace-pre-wrap font-mono [overflow-wrap:anywhere]">{expectedOutput}</pre>
            <p role="status" className="mt-3 text-sm leading-relaxed text-slate-300">{feedback}</p>
          </div>
        )}
      </div>

      <div className="p-4 bg-slate-900/60 border-t border-white/5">
        <div role="status">
          {isCorrect !== null && (
            <div className={"mb-4 border-l-2 py-1 pl-3 " + (isCorrect ? "border-emerald-400 text-emerald-300" : "border-red-400 text-red-300")}>
              <div className="flex items-center gap-2 text-sm font-semibold">
                {isCorrect ? <CheckCircle2 size={16} aria-hidden="true" /> : <XCircle size={16} aria-hidden="true" />}
                <span>{isCorrect && signal ? signal.title : isCorrect && consequence ? consequence.title : t(isCorrect ? "missionTestsPassed" : executionFailed ? "missionExecutionFailed" : "missionCheckFailed")}</span>
              </div>
              {detail && expectedOutput === undefined && <p className="mt-1 text-sm leading-relaxed text-slate-300">{detail}</p>}
            </div>
          )}
        </div>

        {(isCorrect || wasAlreadyCompleted) && brief?.debrief && onShowDebrief && (
          <Button
            type="button"
            variant="outline"
            onClick={onShowDebrief}
            className="mb-4 h-10 w-full rounded-lg border-slate-700 text-slate-200 hover:bg-white/5 hover:text-white"
          >
            <GraduationCap aria-hidden="true" />
            {s.debriefButton}
          </Button>
        )}

        {isCorrect && signal && (
          <div role="status" className="mb-4 flex items-start gap-3 rounded-lg border border-slate-700/70 bg-slate-950/55 p-3">
            <img src={signal.portrait} alt="" className="size-10 shrink-0 rounded-md object-cover" />
            <div>
              <p className="mb-0.5 text-sm font-semibold text-slate-100">{signal.npc}</p>
              <p className="text-sm leading-relaxed text-slate-300">{signal.reply}</p>
            </div>
          </div>
        )}

        <dl className="mb-4 flex items-center justify-between gap-3 text-sm">
          <div className="flex items-baseline gap-1.5">
            <dt className="text-slate-400">{t("attemptsCount")}</dt>
            <dd className="font-semibold tabular-nums text-slate-100">{attempts}</dd>
          </div>
          <div className="flex items-baseline gap-1.5">
            <dt className="text-slate-400">{t("hintsCount")}</dt>
            <dd className="font-semibold tabular-nums text-slate-100">{hintsUsed}</dd>
          </div>
          <div className="flex items-baseline gap-1.5">
            <dt className="text-slate-400">{t("rewardCount")}</dt>
            <dd className="font-semibold tabular-nums text-emerald-300">{xpEarned} XP</dd>
          </div>
        </dl>

        {showNextButton && (
          <Button 
            onClick={hasNextChallenge ? onNext : onBack} 
            className="h-11 w-full rounded-lg bg-emerald-300 font-semibold text-slate-950 hover:bg-emerald-200"
          >
            {hasNextChallenge ? t("nextMission") : t("backToListBtn")}
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        )}
      </div>
    </div>
  );
}
