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
        className="flex items-center gap-3 border border-[#3c443d] bg-[#0c1010]/90 py-1.5 pl-1.5 pr-2.5 text-left transition-colors hover:border-[#8a918d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d1b076]"
      >
        <img src={LIA_PORTRAIT} alt="" className="size-10 border border-[#3c443d] object-cover" />
        <span className="min-w-0">
          <span className="block font-['Quest_Archive'] text-[13px] uppercase leading-tight tracking-[0.08em] text-[#e5e6da]">
            {label}
          </span>
          <span className={`block max-w-[15rem] truncate text-xs ${latest ? "text-[#a7c7b0]" : "text-[#e3a857]"}`}>
            {status}
          </span>
        </span>
        <ChevronRight size={14} className="ml-1 shrink-0 text-[#8a918d]" aria-hidden="true" />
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
        className="m-auto max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-lg overflow-y-auto border border-l-2 border-[#3c443d] border-l-[#d1b076] bg-[#111716] text-[#e5e6da] shadow-2xl backdrop:bg-[#060808]/80"
      >
        <header className="flex items-center justify-between gap-3 border-b border-[#3c443d] px-5 py-3">
          <h2 id={titleId} className="font-['Quest_Archive'] text-lg uppercase tracking-[0.08em]">{label}</h2>
          <form method="dialog">
            <Button type="submit" variant="ghost" size="icon" aria-label={t("close")}>
              <X aria-hidden="true" />
            </Button>
          </form>
        </header>
        <div className="px-5 py-2">
          {latest ? <CampaignLog entries={entries} /> : (
            <p className="py-3 text-sm text-[#c9ccc4]">{t("docksRadioFirstContact")}</p>
          )}
        </div>
      </dialog>
    </>
  );
}
