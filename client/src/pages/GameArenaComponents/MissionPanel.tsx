import { useState, useEffect } from "react";
import { BookOpen, ClipboardList, ChevronLeft, ChevronRight } from "lucide-react";
import { Challenge } from "@/lib/types";
import { ConceptExplanation } from "./ConceptExplanation";
import { useLanguage } from "@/contexts/LanguageContext";

interface Props {
  challenge: Challenge;
  activeTab: "mission" | "concept";
  setActiveTab: (tab: "mission" | "concept") => void;
  briefing?: { speaker: string; portrait: string; channel: string };
  themeColor?: string;
  hintsUsed?: number;
}

export function MissionPanel({ 
  challenge, 
  activeTab, 
  setActiveTab, 
  briefing,
  themeColor = "#0ea5e9", 
  hintsUsed = 0,
}: Props) {
  const { t } = useLanguage();
  return (
    <div id="arena-mission" className="flex flex-col glass-dark overflow-hidden rounded-[1.5rem] border border-white/10 shadow-2xl">
      <div className="flex bg-slate-900/60 border-b border-white/5 backdrop-blur-md">
        <button
          onClick={() => setActiveTab("mission")}
          className="flex items-center gap-2 px-5 py-3 text-sm font-medium transition-colors border-b-2"
          style={{ 
            borderColor: activeTab === "mission" ? themeColor : "transparent",
            color: activeTab === "mission" ? themeColor : "#94a3b8"
          }}
        >
          <ClipboardList size={14} className={activeTab === "mission" ? "" : "text-slate-600"} />
          {t("missionTab")}
        </button>
        <button
          onClick={() => setActiveTab("concept")}
          className="flex items-center gap-2 px-5 py-3 text-sm font-medium transition-colors border-b-2"
          style={{ 
            borderColor: activeTab === "concept" ? themeColor : "transparent",
            color: activeTab === "concept" ? themeColor : "#94a3b8"
          }}
        >
          <BookOpen size={14} className={activeTab === "concept" ? "" : "text-slate-600"} />
          {t("conceptTab")}
        </button>
      </div>

      <div className="overflow-y-auto max-h-[40vh] bg-slate-950/20 px-5 py-4 lg:max-h-[400px]">
        {activeTab === "mission" ? (
          <div className="space-y-4">
            {briefing ? (
              <div className="flex items-start gap-3 sm:gap-4">
                <img src={briefing.portrait} alt="" className="size-14 shrink-0 rounded-lg object-cover sm:size-16" />
                <div>
                  <p className="text-sm font-semibold text-slate-100">{briefing.speaker}</p>
                  <p className="mb-1 text-xs text-amber-200/80">{briefing.channel}</p>
                  <p className="text-sm leading-relaxed text-slate-300">{challenge.narrative}</p>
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

            {hintsUsed > 0 && (
              <HintCarousel hints={challenge.hints.slice(0, hintsUsed)} />
            )}
          </div>
        ) : (
          <ConceptExplanation
            concept={challenge.concept}
            text={challenge.conceptExplanation}
            themeColor={themeColor}
          />
        )}
      </div>
    </div>
  );
}

function HintCarousel({ hints }: { hints: { text: string }[] }) {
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
        <span className="text-sm font-semibold text-slate-200">{t("hintsHeader")} {currentIndex + 1} {t("of")} {hints.length}</span>
        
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
