import { CheckCircle2, XCircle, Terminal, Maximize2, Minimize2, ArrowRight, GraduationCap } from "lucide-react";
import type { Ref } from "react";
import { Button } from "@/components/ui/button";
import { useLanguage, type TranslationKey } from "@/contexts/LanguageContext";
import type { QaReport } from "@/lib/modalities/report";
import { modalityStrings } from "@/lib/modalities/strings";
import { useShowXp } from "@/lib/progression/preferences";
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
  completedInDevMode: boolean;
  successNote?: string;
  signal?: { title: string; message?: string; npc: string; portrait?: string; reply: string };
  output: string;
  attempts: number;
  hintsUsed: number;
  xpEarned: number;
  onNext: () => void;
  onBack: () => void;
  hasNextChallenge: boolean;
  nextLabel?: string;
  wasAlreadyCompleted?: boolean;
  /** Verificações da última execução (desafios que usam o harness _qa). */
  report?: QaReport;
  brief?: ChallengeBrief;
  /** Leitura de código: a saída só aparece depois da análise certa. */
  outputLocked?: boolean;
  onShowDebrief?: () => void;
  /** Nome do terminal no cabeçalho do console (o setor atual). */
  channel?: string;
  isRunning?: boolean;
  pythonReady?: boolean;
  className?: string;
}

const LINK_STATES = {
  loading: { label: "terminalLinkLoading", tone: "text-amber-300" },
  ready: { label: "terminalLinkReady", tone: "text-emerald-300" },
  running: { label: "terminalLinkRunning", tone: "text-amber-300" },
  confirmed: { label: "terminalLinkConfirmed", tone: "text-emerald-300" },
  error: { label: "terminalLinkError", tone: "text-red-300" },
  review: { label: "terminalLinkReview", tone: "text-red-300" },
} satisfies Record<string, { label: TranslationKey; tone: string }>;

export function ResultPanel({
  resultRef,
  isExpanded,
  setIsExpanded,
  isCorrect,
  feedback,
  expectedOutput,
  executionFailed,
  completedInDevMode,
  successNote,
  signal,
  output,
  attempts,
  hintsUsed,
  xpEarned,
  onNext,
  onBack,
  hasNextChallenge,
  nextLabel,
  wasAlreadyCompleted = false,
  report,
  brief,
  outputLocked = false,
  onShowDebrief,
  channel,
  isRunning = false,
  pythonReady = true,
  className = "",
}: Props) {
  const { t, lang } = useLanguage();
  const showXp = useShowXp();
  const s = modalityStrings(lang);
  const showNextButton = isCorrect || wasAlreadyCompleted;
  const detail = feedback || (isCorrect && !completedInDevMode && !signal ? successNote : undefined);
  const hideOutput = outputLocked && !isCorrect;
  const consequence = isCorrect ? brief?.consequence : undefined;
  const worldFeedback = isCorrect ? signal?.message ?? consequence?.message : undefined;
  const successStatus = completedInDevMode
    ? t("devMissionCleared")
    : signal?.title ?? consequence?.title ?? t("missionRunCompleted");
  const failureStatus = t(executionFailed ? "missionExecutionFailed" : "missionCheckFailed");
  const emptyOutput = t(isCorrect === null ? "waitingExecutionOutput" : "noExecutionOutput");
  const StatusIcon = completedInDevMode ? Terminal : isCorrect ? CheckCircle2 : XCircle;
  const showFooterStatus = isCorrect !== null && (!isCorrect || !signal || completedInDevMode);
  const checks = report && <ChecksPanel report={report} brief={brief} />;
  const showNextInStory = Boolean(nextLabel && isCorrect && signal);
  const link = LINK_STATES[
    !pythonReady ? "loading"
      : isRunning ? "running"
      : isCorrect === null ? "ready"
      : isCorrect ? "confirmed"
      : executionFailed ? "error"
      : "review"
  ];
  const nextButton = showNextButton && (
    <Button
      type="button"
      variant="outline"
      onClick={hasNextChallenge ? onNext : onBack}
      className="h-auto min-h-10 w-full justify-between whitespace-normal border-slate-600 bg-slate-800/60 px-3 text-left text-slate-100 hover:bg-slate-700/70 hover:text-white"
    >
      {nextLabel ?? t(hasNextChallenge ? "nextMission" : "backToListBtn")}
      <ArrowRight aria-hidden="true" />
    </Button>
  );

  return (
    <div ref={resultRef} id="arena-terminal" role="region" aria-label={t("consoleTerminal")} tabIndex={-1} className={`${isExpanded ? "flex-[2]" : "lg:w-[380px]"} flex flex-col bg-slate-900/40 border border-white/10 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-xl transition-all duration-500 focus-visible:outline-2 focus-visible:outline-sky-400 ${className}`}>
      <div className="flex items-center justify-between gap-3 px-4 py-3 bg-slate-950 text-sky-100 border-b border-white/5">
        <p className="flex min-w-0 items-center gap-2 font-mono text-xs uppercase tracking-wider">
          {channel ? (
            <>
              <span className="text-slate-500" aria-hidden="true">&gt;</span>
              <span className="truncate text-slate-200">{channel}</span>
              <span className="text-slate-600" aria-hidden="true">//</span>
              <span className={`shrink-0 ${link.tone}`}>{t(link.label)}</span>
            </>
          ) : (
            <>
              <Terminal size={14} className="text-slate-400" aria-hidden="true" />
              <span className="font-sans text-sm font-medium normal-case tracking-normal text-slate-200">{t("consoleTerminal")}</span>
            </>
          )}
        </p>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="shrink-0 text-slate-500 hover:text-white transition-colors"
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
            <div className="text-slate-400">
              {channel && <span className="mr-2 text-slate-500" aria-hidden="true">&gt;</span>}
              {completedInDevMode ? t("devExecutionSkipped") : emptyOutput}
              {channel && <span className="ml-1 inline-block h-[1.1em] w-[0.55em] translate-y-[0.2em] bg-slate-500" aria-hidden="true" />}
            </div>
          )}
        </div>
        {worldFeedback && (
          <p className="mt-3 font-mono text-xs tracking-wide text-emerald-300">{worldFeedback}</p>
        )}
        {isCorrect && signal && (
          <div className="mt-4 rounded-lg border border-slate-700 bg-slate-900/70 p-3">
            <div role="status">
              {!completedInDevMode && (
                <p className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-100">
                  <CheckCircle2 size={15} className="shrink-0 text-emerald-300" aria-hidden="true" />
                  {signal.title}
                </p>
              )}
              <div className="flex items-start gap-3">
                {signal.portrait && <img src={signal.portrait} alt="" className="size-10 shrink-0 rounded-md object-cover" />}
                <div>
                  <p className="mb-0.5 text-sm font-medium text-slate-100">{signal.npc}</p>
                  <p className="text-sm leading-relaxed text-slate-300">{signal.reply}</p>
                </div>
              </div>
            </div>
            {showNextInStory && <div className="mt-3">{nextButton}</div>}
          </div>
        )}
        {checks && (isCorrect && signal ? (
          <details className="mt-4 border-t border-slate-700 pt-3">
            <summary className="cursor-pointer text-sm font-medium text-slate-300">{t("missionCheckDetails")}</summary>
            <div className="mt-3">{checks}</div>
          </details>
        ) : (
          <div className="mt-4 border-t border-slate-700 pt-3">{checks}</div>
        ))}
        {expectedOutput !== undefined && (
          <div className="mt-4 border-t border-slate-700 pt-3">
            <p className="mb-1 text-sm font-medium text-slate-300">{t("expectedOutputLabel")}</p>
            <pre className="code-text whitespace-pre-wrap font-mono [overflow-wrap:anywhere]">{expectedOutput}</pre>
            <p role="status" className="mt-3 text-sm leading-relaxed text-slate-300">{feedback}</p>
          </div>
        )}
      </div>

      <div className="space-y-3 border-t border-slate-700/60 bg-slate-900/80 px-4 py-3">
        <div role="status" className={showFooterStatus ? undefined : "sr-only"}>
          {showFooterStatus && (
            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-slate-100">
                <StatusIcon
                  size={15}
                  className={completedInDevMode ? "text-slate-400" : isCorrect ? "text-emerald-300" : "text-red-300"}
                  aria-hidden="true"
                />
                <span>{isCorrect ? successStatus : failureStatus}</span>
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
            className="h-10 w-full rounded-lg border-slate-700 text-slate-200 hover:bg-white/5 hover:text-white"
          >
            <GraduationCap aria-hidden="true" />
            {s.debriefButton}
          </Button>
        )}

        <dl className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
          <div className="flex items-baseline gap-1.5">
            <dt className="text-slate-400">{t("attemptsCount")}</dt>
            <dd className="font-semibold tabular-nums text-slate-100">{attempts}</dd>
          </div>
          <div className="flex items-baseline gap-1.5">
            <dt className="text-slate-400">{t("hintsCount")}</dt>
            <dd className="font-semibold tabular-nums text-slate-100">{hintsUsed}</dd>
          </div>
          {showXp && (
            <div className="flex items-baseline gap-1.5">
              <dt className="text-slate-400">{t("rewardCount")}</dt>
              <dd className="font-semibold tabular-nums text-slate-100">{xpEarned} XP</dd>
            </div>
          )}
        </dl>

        {!showNextInStory && nextButton}
      </div>
    </div>
  );
}
