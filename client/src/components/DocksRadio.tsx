import { useId, useRef } from "react";
import { ChevronRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { LIA_PORTRAIT } from "@/lib/campaignStory";
import type { CampaignMilestone } from "@/lib/campaignMilestones";
import { CampaignLog } from "./CampaignLog";

export function DocksRadio({ entries }: { entries: readonly CampaignMilestone[] }) {
  const { t, lang } = useLanguage();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const label = t("docksRadio");
  const latest = entries[entries.length - 1];
  const status = latest?.text[lang].title ?? t("docksAwaitingSignal");

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
        className="flex items-center gap-2.5 rounded-lg border border-slate-600/80 bg-[#0b1521] px-2.5 py-1.5 text-left hover:border-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
      >
        <img src={LIA_PORTRAIT} alt="" className="size-9 rounded object-cover" />
        <span>
          <span className="block text-xs font-medium text-slate-200">{label}</span>
          <span className={latest ? "block text-xs text-emerald-200" : "block text-xs text-amber-200"}>
            {status}
          </span>
        </span>
        <ChevronRight size={14} className="ml-1 text-slate-400" aria-hidden="true" />
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        onKeyDown={(event) => {
          if (event.key !== "F11") event.stopPropagation();
        }}
        className="m-auto max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-lg overflow-y-auto rounded-xl border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl backdrop:bg-slate-950/80"
      >
        <header className="flex items-center justify-between gap-3 border-b border-slate-700 px-5 py-3">
          <h2 id={titleId} className="font-semibold">{label}</h2>
          <form method="dialog">
            <Button type="submit" variant="ghost" size="icon" aria-label={t("close")}>
              <X aria-hidden="true" />
            </Button>
          </form>
        </header>
        <div className="px-5 py-2">
          {latest ? <CampaignLog entries={entries} /> : (
            <p className="py-3 text-sm text-slate-300">{t("docksRadioFirstContact")}</p>
          )}
        </div>
      </dialog>
    </>
  );
}
