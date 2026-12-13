import { useState, useEffect } from "react";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileSearch,
  GitCompare,
  GraduationCap,
  ListChecks,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Challenge } from "@/lib/types";
import { getChallengeById } from "@/lib/challenges";
import { getLocalizedChallenge } from "@/lib/i18n/localize";
import { diffLines } from "@/lib/modalities/diff";
import { getChallengeType, getModality, hasQuestions } from "@/lib/modalities/registry";
import type { QaReport } from "@/lib/modalities/report";
import { modalityStrings } from "@/lib/modalities/strings";
import { ConceptExplanation } from "./ConceptExplanation";
import { CodeView } from "./modalities/CodeView";
import { EvidencePanel } from "./modalities/EvidencePanel";
import { QuestionsPanel } from "./modalities/QuestionsPanel";
import { useLanguage } from "@/contexts/LanguageContext";

export type ArenaTab = "mission" | "evidence" | "analysis" | "compare" | "concept" | "debrief";

/** Abas da missão: as das modalidades aparecem só quando o desafio tem esse conteúdo. */
export function getArenaTabs(challenge: Challenge, solved: boolean): ArenaTab[] {
  const tabs: ArenaTab[] = ["mission"];
  if (challenge.brief?.evidence?.length) tabs.push("evidence");
  if (hasQuestions(challenge)) tabs.push("analysis");
  if (getModality(challenge).compareWithOriginal) tabs.push("compare");
  tabs.push("concept");
  if (solved && challenge.brief?.debrief) tabs.push("debrief");
  return tabs;
}

const TAB_ICONS: Record<ArenaTab, LucideIcon> = {
  mission: ClipboardList,
  evidence: FileSearch,
  analysis: ListChecks,
  compare: GitCompare,
  concept: BookOpen,
  debrief: GraduationCap,
};

interface Props {
  challenge: Challenge;
  activeTab: ArenaTab;
  setActiveTab: (tab: ArenaTab) => void;
  briefing?: { speaker: string; portrait: string; objective: string; channel?: string };
  themeColor?: string;
  hintsUsed?: number;
  /** Código atual do editor, para a aba Comparar. */
  code?: string;
  answers?: Record<string, string>;
  onAnswer?: (questionId: string, value: string) => void;
  report?: QaReport;
  /** Desafio resolvido: libera a explicação técnica. */
  solved?: boolean;
  answersDisabled?: boolean;
  className?: string;
}

export function MissionPanel({
  challenge,
  activeTab,
  setActiveTab,
  briefing,
  themeColor = "#0ea5e9",
  hintsUsed = 0,
  code = "",
  answers = {},
  onAnswer = () => {},
  report,
  solved = false,
  answersDisabled = false,
  className = "",
}: Props) {
  const { t, lang } = useLanguage();
  const s = modalityStrings(lang);
  const tabs = getArenaTabs(challenge, solved);
  const brief = challenge.brief;
  const tabLabel: Record<ArenaTab, string> = {
    mission: t("missionTab"),
    evidence: s.tabEvidence,
    analysis: s.tabAnalysis,
    compare: s.tabCompare,
    concept: t("conceptTab"),
    debrief: s.tabDebrief,
  };
  const isModality = getChallengeType(challenge) !== "coding";
  const prerequisiteConcepts = (brief?.prerequisites ?? [])
    .map((id) => getChallengeById(id))
    .filter((c): c is Challenge => Boolean(c))
    .map((c) => getLocalizedChallenge(c, lang).concept);

  return (
    <div id="arena-mission" className={`flex flex-col glass-dark overflow-hidden rounded-[1.5rem] border border-white/10 shadow-2xl ${className}`}>
      <div role="tablist" className="flex shrink-0 overflow-x-auto bg-slate-900/60 border-b border-white/5 backdrop-blur-md">
        {tabs.map((tab) => {
          const Icon = TAB_ICONS[tab];
          const active = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab)}
              className="flex shrink-0 items-center gap-2 whitespace-nowrap px-4 py-3 text-sm font-medium transition-colors border-b-2"
              style={{
                borderColor: active ? themeColor : "transparent",
                color: active ? themeColor : "#94a3b8",
              }}
            >
              <Icon size={14} className={active ? "" : "text-slate-600"} aria-hidden="true" />
              {tabLabel[tab]}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" className="overflow-y-auto max-h-[40vh] bg-slate-950/20 px-5 py-4 lg:max-h-[400px] xl:max-h-none xl:flex-1">
        {activeTab === "mission" && (
          <div className="space-y-4">
            {isModality && (
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                {s.modality}: <span style={{ color: themeColor }}>{getModality(challenge).label[lang]}</span>
              </p>
            )}
            {briefing ? (
              <div className="flex items-start gap-3 sm:gap-4">
                <img src={briefing.portrait} alt="" className="size-14 shrink-0 rounded-lg object-cover sm:size-16" />
                <div>
                  <p className="text-sm font-semibold text-slate-100">{briefing.speaker}</p>
                  {briefing.channel && <p className="text-xs text-amber-200/80">{briefing.channel}</p>}
                  <p className="mt-1 text-sm leading-relaxed text-slate-300">{briefing.objective}</p>
                </div>
              </div>
            ) : (
              <p className="text-sm leading-relaxed text-slate-300">{challenge.narrative}</p>
            )}
            <div className="border-t border-slate-800 pt-3">
              <h3 className="mb-1 text-sm font-semibold text-slate-100">{t("operatorDirectiveLabel")}</h3>
              <p className="text-sm leading-relaxed text-slate-100">{challenge.description}</p>
              {challenge.simulatedLibrary && (
                <p className="mt-3 text-sm leading-relaxed text-slate-300">{t("simulatedLibraryNotice")}</p>
              )}
            </div>

            {brief && brief.learningObjectives.length > 0 && (
              <div className="border-t border-slate-800 pt-3">
                <h3 className="mb-1 text-sm font-semibold text-slate-100">{s.objectives}</h3>
                <ul className="list-disc space-y-0.5 pl-5 text-sm leading-relaxed text-slate-300 marker:text-slate-600">
                  {brief.learningObjectives.map((objective) => (
                    <li key={objective}>{objective}</li>
                  ))}
                </ul>
                {prerequisiteConcepts.length > 0 && (
                  <p className="mt-2 text-xs text-slate-400">
                    {s.prerequisites}: {prerequisiteConcepts.join(" · ")}
                  </p>
                )}
              </div>
            )}

            {hintsUsed > 0 && (
              <HintCarousel
                hints={challenge.hints.slice(0, hintsUsed)}
                levels={brief && challenge.hints.length === s.hintLevels.length ? s.hintLevels : undefined}
              />
            )}
          </div>
        )}

        {activeTab === "evidence" && brief?.evidence && (
          <EvidencePanel evidence={brief.evidence} setupCode={challenge.setupCode} />
        )}

        {activeTab === "analysis" && brief?.questions && (
          <QuestionsPanel
            questions={brief.questions}
            answers={answers}
            onAnswer={onAnswer}
            report={report}
            disabled={answersDisabled}
          />
        )}

        {activeTab === "compare" && <CompareView original={challenge.starterCode} current={code} />}

        {activeTab === "concept" && (
          <ConceptExplanation
            concept={challenge.concept}
            text={challenge.conceptExplanation}
            themeColor={themeColor}
          />
        )}

        {activeTab === "debrief" && brief?.debrief && (
          <ConceptExplanation concept={challenge.concept} text={brief.debrief} themeColor={themeColor} />
        )}
      </div>
    </div>
  );
}

function CompareView({ original, current }: { original: string; current: string }) {
  const { lang } = useLanguage();
  const s = modalityStrings(lang);
  const lines = diffLines(original, current);
  const changed = lines.some((line) => line.kind !== "same");
  return (
    <div className="space-y-2">
      <p className="text-xs text-slate-400">
        {changed ? s.compareLegend : s.compareSame}
      </p>
      <CodeView lines={lines} label={`${s.compareOriginal} → ${s.compareCurrent}`} />
    </div>
  );
}

function HintCarousel({ hints, levels }: { hints: { text: string }[]; levels?: readonly string[] }) {
  const { t } = useLanguage();
  const [currentIndex, setCurrentIndex] = useState(hints.length - 1);

  // Update index when new hint arrives
  useEffect(() => {
    if (hints.length > 0) {
      setCurrentIndex(hints.length - 1);
    }
  }, [hints.length]);

  if (!hints || hints.length === 0) return null;

  const currentHint = hints[currentIndex];

  return (
    <div className="rounded-md border border-slate-700 bg-slate-900/70 p-3">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-semibold text-slate-200">
          {t("hintsHeader")} {currentIndex + 1} {t("of")} {hints.length}
          {levels?.[currentIndex] && <span className="font-normal text-slate-400"> · {levels[currentIndex]}</span>}
        </span>
        
        {hints.length > 1 && (
          <div className="flex gap-1">
            <button 
              type="button"
              aria-label={t("tourPrev")}
              onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
              disabled={currentIndex === 0}
              className="p-1 hover:bg-white/5 rounded-md disabled:opacity-30 text-slate-400"
            >
              <ChevronLeft size={16} />
            </button>
            <button 
              type="button"
              aria-label={t("tourContinue")}
              onClick={() => setCurrentIndex(Math.min(hints.length - 1, currentIndex + 1))}
              disabled={currentIndex === hints.length - 1}
              className="p-1 hover:bg-white/5 rounded-md disabled:opacity-30 text-slate-400"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>

      <p className="whitespace-pre-line text-sm leading-relaxed text-slate-300">{currentHint.text}</p>
    </div>
  );
}
