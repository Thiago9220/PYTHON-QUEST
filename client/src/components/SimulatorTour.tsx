import type { CSSProperties, ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { isSteamMode } from "@/lib/platform";
import { cn } from "@/lib/utils";

type SimulatorTourProps = {
  label: string;
  background: string;
  accent: string;
  steps: { title: string; content: ReactNode }[];
  stepIndex: number;
  onStepChange: (index: number) => void;
  onExit: () => void;
  onFinish: () => void;
  finishLabel: string;
};

export function SimulatorTour({
  label,
  background,
  accent,
  steps,
  stepIndex,
  onStepChange,
  onExit,
  onFinish,
  finishLabel,
}: SimulatorTourProps) {
  const { lang } = useLanguage();
  const isEn = lang === "en";
  const isLast = stepIndex === steps.length - 1;

  function goToStep(index: number) {
    if (stepIndex === index) return;
    onStepChange(index);
  }

  function finish() {
    onFinish();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  return (
    <main
      aria-label={label}
      className="relative isolate h-dvh overflow-hidden bg-slate-950 text-slate-100"
      style={{ "--tour-accent": accent } as CSSProperties}
    >
      <img src={background} alt="" className="pointer-events-none fixed inset-0 -z-10 h-full w-full object-cover opacity-[0.12]" />

      <div className={cn(
        "mx-auto flex h-full w-full max-w-5xl flex-col justify-center px-3 py-3 sm:px-8 sm:py-8 2xl:max-w-6xl",
        isSteamMode() && "pb-16 sm:pb-16",
      )}>
        <div className="flex max-h-full min-h-0 flex-col overflow-hidden rounded-xl border border-slate-700/70 bg-slate-950/90">
          <header className="flex shrink-0 flex-wrap items-center justify-between gap-x-2 border-b border-slate-800 px-2 py-1.5 sm:px-6">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onExit}
              className="text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              {isEn ? "Leave tour" : "Sair do tour"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={finish}
              className="text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              {isEn ? "Open simulator" : "Abrir simulador"}
            </Button>
          </header>

          <div
            key={stepIndex}
            role="region"
            aria-label={steps[stepIndex].title}
            tabIndex={0}
            className="min-h-0 min-w-0 overflow-y-auto overscroll-contain px-4 py-5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--tour-accent)] sm:px-7 sm:py-8 lg:px-9"
          >
            {steps[stepIndex].content}
          </div>

          <nav
            aria-label={isEn ? "Tour navigation" : "Navegação do tour"}
            className="grid shrink-0 grid-cols-2 items-center gap-x-2 rounded-b-xl border-t border-slate-800 bg-slate-900/50 px-2 py-1.5 sm:grid-cols-[1fr_auto_1fr] sm:px-6 sm:py-2"
          >
            <Button
              type="button"
              variant="ghost"
              className="col-start-1 row-start-2 justify-self-start text-slate-300 sm:row-start-1 hover:bg-slate-800 hover:text-white"
              disabled={stepIndex === 0}
              onClick={() => goToStep(stepIndex - 1)}
            >
              <ChevronLeft />
              {isEn ? "Back" : "Voltar"}
            </Button>

            <div className="col-span-2 col-start-1 row-start-1 flex flex-col items-center sm:col-span-1 sm:col-start-2">
              <p className="text-xs font-medium text-slate-300" aria-live="polite">
                {isEn
                  ? `Step ${stepIndex + 1} of ${steps.length}`
                  : `Etapa ${stepIndex + 1} de ${steps.length}`}
              </p>
              <div className="flex items-center">
                {steps.map(({ title }, index) => (
                  <button
                    key={index}
                    type="button"
                    className="group grid size-7 place-items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[var(--tour-accent)]"
                    aria-label={isEn ? `Step ${index + 1} — ${title}` : `Etapa ${index + 1} — ${title}`}
                    aria-current={stepIndex === index ? "step" : undefined}
                    onClick={() => goToStep(index)}
                  >
                    <span aria-hidden="true" className={cn(
                      "h-1.5 w-3 rounded-full bg-slate-600 group-hover:bg-slate-400",
                      index < stepIndex && "bg-slate-400",
                      index === stepIndex && "w-5 bg-[var(--tour-accent)] group-hover:bg-[var(--tour-accent)]",
                    )} />
                  </button>
                ))}
              </div>
            </div>

            <Button
              type="button"
              className="col-start-2 row-start-2 h-auto min-h-9 whitespace-normal justify-self-end sm:col-start-3 sm:row-start-1 bg-[var(--tour-accent)] font-semibold text-slate-950 hover:bg-[var(--tour-accent)] hover:brightness-110"
              onClick={isLast ? finish : () => goToStep(stepIndex + 1)}
            >
              {isLast ? finishLabel : (isEn ? "Next" : "Próximo")}
              <ChevronRight />
            </Button>
          </nav>
        </div>
      </div>
    </main>
  );
}
