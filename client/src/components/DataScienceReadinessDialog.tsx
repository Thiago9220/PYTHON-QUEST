import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { AI7_PORTRAIT } from "@/lib/campaignStory";

type Props = {
  sectorTitle: string | null;
  completed: number;
  recommended: number;
  onClose: () => void;
  onPractice: () => void;
  onContinue: () => void;
};

export function DataScienceReadinessDialog({ sectorTitle, completed, recommended, onClose, onPractice, onContinue }: Props) {
  const { lang, t } = useLanguage();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const isOpen = sectorTitle !== null;
  const isEnglish = lang === "en";

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onKeyDown={(event) => {
        if (event.key !== "F11") event.stopPropagation();
      }}
      className="m-auto max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-lg overflow-y-auto rounded-xl border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl backdrop:bg-slate-950/80"
    >
      <header className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-3">
        <h2 id={titleId} className="text-lg font-semibold">{sectorTitle}</h2>
        <Button type="button" variant="ghost" size="icon" onClick={onClose} aria-label={t("close")}>
          <X aria-hidden="true" />
        </Button>
      </header>

      <div className="px-5 py-5">
        <div className="flex items-start gap-3 sm:gap-4">
          <img src={AI7_PORTRAIT} alt="" width={64} height={64} className="size-14 shrink-0 rounded-lg object-cover sm:size-16" />
          <div>
            <p className="mb-1 font-semibold text-sky-200">AI-7</p>
            <p id={descriptionId} className="text-sm leading-relaxed text-slate-200">
              {isEnglish
                ? "Operator, Data Science is an advanced track. I recommend practicing variables, conditionals and loops in Python before you start working with data."
                : "Operador, Ciência de Dados é uma trilha avançada. Recomendo praticar variáveis, condições e laços em Python antes de começar a trabalhar com dados."}
            </p>
          </div>
        </div>
        <p className="mt-4 rounded-lg border border-slate-700 bg-slate-950/60 px-3 py-2 text-sm text-slate-300">
          {isEnglish
            ? `Python practice · ${completed} of ${recommended} recommended challenges`
            : `Prática de Python · ${completed} de ${recommended} desafios recomendados`}
        </p>
      </div>

      <footer className="flex flex-col gap-2 border-t border-white/10 px-5 py-4 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onContinue} className="h-10">
          {isEnglish ? "Enter anyway" : "Entrar mesmo assim"}
        </Button>
        <Button type="button" autoFocus onClick={onPractice} className="h-10 bg-sky-200 font-semibold text-slate-950 hover:bg-sky-100">
          {isEnglish ? "Practice Python" : "Praticar Python"}
        </Button>
      </footer>
    </dialog>
  );
}
