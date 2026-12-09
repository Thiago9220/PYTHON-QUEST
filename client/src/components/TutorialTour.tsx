import { useId, useLayoutEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";

export type TourStep = {
  targetId: string;
  title: string;
  content: string;
  position?: "top" | "bottom" | "left" | "right";
};

type Props = {
  steps: TourStep[];
  isOpen: boolean;
  onClose: () => void;
};

const VIEWPORT_MARGIN = 16;
const TARGET_GAP = 12;
const HIGHLIGHT_PADDING = 5;

function measureLayout(panel: HTMLElement, target: HTMLElement | null, preferredSide: TourStep["position"]) {
  const width = document.documentElement.clientWidth;
  const height = window.innerHeight;
  const panelWidth = panel.offsetWidth;
  const panelHeight = panel.offsetHeight;
  const maxLeft = Math.max(VIEWPORT_MARGIN, width - panelWidth - VIEWPORT_MARGIN);
  const maxTop = Math.max(VIEWPORT_MARGIN, height - panelHeight - VIEWPORT_MARGIN);
  const clampLeft = (left: number) => Math.max(VIEWPORT_MARGIN, Math.min(left, maxLeft));
  const clampTop = (top: number) => Math.max(VIEWPORT_MARGIN, Math.min(top, maxTop));

  const rect = target?.getBoundingClientRect();
  if (!rect || !rect.height || !rect.width ||
      rect.right <= 0 || rect.left >= width || rect.bottom <= 0 || rect.top >= height) {
    return {
      panel: { top: clampTop((height - panelHeight) / 2), left: clampLeft((width - panelWidth) / 2) },
      highlight: null,
    };
  }

  const left = Math.max(0, rect.left - HIGHLIGHT_PADDING);
  const top = Math.max(0, rect.top - HIGHLIGHT_PADDING);
  const right = Math.min(width, rect.right + HIGHLIGHT_PADDING);
  const bottom = Math.min(height, rect.bottom + HIGHLIGHT_PADDING);
  const centeredLeft = clampLeft((left + right - panelWidth) / 2);
  const centeredTop = clampTop((top + bottom - panelHeight) / 2);
  const positions = {
    bottom: { top: bottom + TARGET_GAP, left: centeredLeft },
    top: { top: top - panelHeight - TARGET_GAP, left: centeredLeft },
    right: { top: centeredTop, left: right + TARGET_GAP },
    left: { top: centeredTop, left: left - panelWidth - TARGET_GAP },
  };
  const sides = [preferredSide ?? "bottom", "bottom", "top", "right", "left"] as const;
  const fitting = sides.map((side) => positions[side]).find((position) =>
    position.left >= VIEWPORT_MARGIN && position.left <= maxLeft &&
    position.top >= VIEWPORT_MARGIN && position.top <= maxTop,
  );

  return {
    panel: fitting ?? { top: maxTop, left: centeredLeft },
    highlight: { top, left, width: right - left, height: bottom - top },
  };
}

export default function TutorialTour({ steps, isOpen, onClose }: Props) {
  const { lang, t } = useLanguage();
  const id = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const nextButtonRef = useRef<HTMLButtonElement>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [layout, setLayout] = useState<ReturnType<typeof measureLayout> | null>(null);

  const currentStep = steps[currentStepIndex];
  const targetId = currentStep?.targetId;
  const preferredSide = currentStep?.position;
  const isLastStep = currentStepIndex === steps.length - 1;

  useLayoutEffect(() => {
    if (!isOpen) {
      setCurrentStepIndex(0);
      return;
    }
    const dialog = dialogRef.current;
    if (!dialog) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    nextButtonRef.current?.focus({ preventScroll: true });

    return () => {
      document.body.style.overflow = previousOverflow;
      dialog.close();
    };
  }, [isOpen]);

  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!isOpen || !panel || !targetId) return;

    const target = document.getElementById(targetId);
    const rect = target?.getBoundingClientRect();
    if (target && rect?.width && rect.height && (rect.top < 0 || rect.top >= window.innerHeight)) {
      target.scrollIntoView({ block: "start", inline: "nearest", behavior: "instant" });
    }

    const update = () => setLayout(measureLayout(panel, target, preferredSide));
    const observer = new ResizeObserver(update);
    observer.observe(panel);
    if (target) observer.observe(target);

    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [isOpen, targetId, preferredSide]);

  if (!currentStep) return null;

  return (
    <dialog
      ref={dialogRef}
      role={isOpen ? "dialog" : undefined}
      aria-labelledby={id + "-title"}
      aria-describedby={id + "-content"}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={(event) => {
        if (event.key !== "F11") event.stopPropagation();
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-dvw max-w-none overflow-hidden bg-transparent text-slate-100 backdrop:bg-transparent"
    >
      {layout?.highlight ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute rounded-lg border border-sky-300/70"
          style={{ ...layout.highlight, boxShadow: "0 0 0 100vmax rgb(2 6 23 / 72%)" }}
        />
      ) : (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-slate-950/80" />
      )}

      <section
        ref={panelRef}
        style={layout?.panel ?? { top: VIEWPORT_MARGIN, left: VIEWPORT_MARGIN }}
        className="absolute max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-[21rem] overflow-y-auto rounded-xl border border-slate-700 bg-slate-900 shadow-lg"
      >
        <div className="px-4 pb-4 pt-2 sm:px-5">
          <header className="mb-1 flex items-center justify-between gap-2">
            <p aria-live="polite" className="text-xs text-slate-400 tabular-nums">
              {lang === "en"
                ? "Step " + (currentStepIndex + 1) + " of " + steps.length
                : "Etapa " + (currentStepIndex + 1) + " de " + steps.length}
            </p>
            <Button type="button" variant="ghost" size="icon" onClick={onClose} aria-label={t("close")}>
              <X aria-hidden="true" />
            </Button>
          </header>
          <h2 id={id + "-title"} className="text-base font-semibold">{currentStep.title}</h2>
          <p id={id + "-content"} className="mt-2 text-sm leading-relaxed text-slate-300">
            {currentStep.content}
          </p>
        </div>
        <div className="flex flex-wrap justify-end gap-2 border-t border-slate-700 px-4 py-2.5 sm:px-5">
          {currentStepIndex > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                if (currentStepIndex === 1) nextButtonRef.current?.focus();
                setCurrentStepIndex(currentStepIndex - 1);
              }}
            >
              {t("tourPrev")}
            </Button>
          )}
          <button
            ref={nextButtonRef}
            type="button"
            onClick={isLastStep ? onClose : () => setCurrentStepIndex(currentStepIndex + 1)}
            className="min-h-8 rounded-md bg-[#f5e5c5] px-3 text-sm font-semibold text-[#16120b] hover:bg-[#fff1d4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5e5c5]"
          >
            {t(isLastStep ? "tourFinish" : "tourContinue")}
          </button>
        </div>
      </section>
    </dialog>
  );
}
