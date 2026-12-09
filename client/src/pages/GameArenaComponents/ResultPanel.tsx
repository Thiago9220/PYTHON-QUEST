import { CheckCircle2, XCircle, Terminal, Maximize2, Minimize2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";

interface Props {
  isExpanded: boolean;
  setIsExpanded: (expanded: boolean) => void;
  isCorrect: boolean | null;
  feedback: string;
  successNote?: string;
  output: string;
  attempts: number;
  hintsUsed: number;
  xpEarned: number;
  onNext: () => void;
  onBack: () => void;
  hasNextChallenge: boolean;
  wasAlreadyCompleted?: boolean;
}

export function ResultPanel({
  isExpanded,
  setIsExpanded,
  isCorrect,
  feedback,
  successNote,
  output,
  attempts,
  hintsUsed,
  xpEarned,
  onNext,
  onBack,
  hasNextChallenge,
  wasAlreadyCompleted = false,
}: Props) {
  const { t } = useLanguage();
  const showNextButton = isCorrect || wasAlreadyCompleted;
  const detail = feedback || (isCorrect ? successNote : undefined);

  return (
    <div id="arena-terminal" className={`${isExpanded ? "flex-[2]" : "lg:w-[380px]"} flex flex-col bg-slate-900/40 border border-white/10 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-xl transition-all duration-500`}>
      <div className="flex items-center justify-between px-4 py-3 bg-slate-950 text-sky-100 border-b border-white/5">
        <div className="flex items-center gap-2">
          <Terminal size={14} className="text-sky-400" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em]">{t("consoleTerminal")}</span>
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

      <div className="flex-1 p-5 font-mono text-sm overflow-y-auto bg-slate-950/80 text-slate-100 min-h-[200px] scrollbar-thin scrollbar-thumb-white/10">
        {output ? (
          <pre className="whitespace-pre-wrap leading-relaxed">{output}</pre>
        ) : (
          <div className="text-slate-400">{t(isCorrect === null ? "waitingExecutionOutput" : "noExecutionOutput")}</div>
        )}
      </div>

      <div className="p-4 bg-slate-900/60 border-t border-white/5">
        <div role="status">
          {isCorrect !== null && (
            <div className={"mb-4 border-l-2 py-1 pl-3 " + (isCorrect ? "border-emerald-400 text-emerald-300" : "border-red-400 text-red-300")}>
              <div className="flex items-center gap-2 text-sm font-semibold">
                {isCorrect ? <CheckCircle2 size={16} aria-hidden="true" /> : <XCircle size={16} aria-hidden="true" />}
                <span>{t(isCorrect ? "missionTestsPassed" : "missionCheckFailed")}</span>
              </div>
              {detail && <p className="mt-1 text-sm leading-relaxed text-slate-300">{detail}</p>}
            </div>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2 text-center mb-4">
          <div className="rounded-xl bg-white/5 border border-white/5 p-2.5 transition-colors hover:bg-white/10">
            <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">{t("attemptsCount")}</div>
            <div className="text-sm font-black text-white">{attempts}</div>
          </div>
          <div className="rounded-xl bg-white/5 border border-white/5 p-2.5 transition-colors hover:bg-white/10">
            <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">{t("hintsCount")}</div>
            <div className="text-sm font-black text-amber-400">{hintsUsed}</div>
          </div>
          <div className="rounded-xl bg-white/5 border border-white/5 p-2.5 transition-colors hover:bg-white/10">
            <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">{t("rewardCount")}</div>
            <div className="text-sm font-black text-emerald-400">{xpEarned} XP</div>
          </div>
        </div>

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
