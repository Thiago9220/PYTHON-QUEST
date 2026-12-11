import { useEffect, useId, useRef } from "react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { quitDesktopGame } from "@/lib/platform";

type Props = {
  isOpen: boolean;
  onClose: () => void;
};

export function QuitGameDialog({ isOpen, onClose }: Props) {
  const { t } = useLanguage();
  const id = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      role={isOpen ? "dialog" : undefined}
      aria-labelledby={id + "-title"}
      aria-describedby={id + "-description"}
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
      className="m-auto max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-md overflow-y-auto rounded-lg border border-slate-700 bg-[#0d1721] text-slate-100 shadow-xl backdrop:bg-[#050a12]/65"
    >
      <div className="px-5 py-5 sm:px-6">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id={id + "-title"} className="text-lg font-semibold">{t("quitTitle")}</h2>
          <kbd className="rounded-sm border border-slate-700 px-1.5 py-0.5 font-mono text-xs text-slate-400">Esc</kbd>
        </div>
        <p id={id + "-description"} className="mt-2 text-sm leading-relaxed text-slate-300">{t("quitDesc")}</p>
      </div>
      <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-700/80 px-5 py-3 sm:px-6">
        <Button
          type="button"
          autoFocus
          onClick={onClose}
          className="h-10 rounded-md bg-[#f5e5c5] font-semibold text-[#16120b] hover:bg-[#fff1d4] focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5e5c5]"
        >
          {t("quitResume")}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => void quitDesktopGame()}
          className="h-10 rounded-md border-slate-600 bg-transparent text-slate-200 hover:bg-slate-800 hover:text-white"
        >
          {t("quitConfirm")}
        </Button>
      </footer>
    </dialog>
  );
}
