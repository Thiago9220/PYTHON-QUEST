import type { CSSProperties, ReactNode } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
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
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function finish() {
    onFinish();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  return (
    <main
      aria-label={label}
      className="relative isolate min-h-dvh bg-slate-950 text-slate-100"
      style={{ "--tour-accent": accent } as CSSProperties}
    >
      <img src={background} alt="" className="pointer-events-none fixed inset-0 -z-10 h-full w-full object-cover opacity-[0.12]" />

      <div className={cn(
        "mx-auto flex min-h-dvh w-full max-w-5xl flex-col px-4 py-6 sm:px-8 sm:py-10 2xl:max-w-6xl",
        isSteamMode() && "max-2xl:pb-20",
      )}>
        <div className="my-auto rounded-2xl border border-slate-700/70 bg-slate-950/90 shadow-xl shadow-black/30">
          <header className="flex items-center justify-between gap-3 border-b border-slate-800 px-3 py-2 sm:px-7">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={isEn ? "Return to map" : "Voltar ao mapa"}
              onClick={onExit}
              className="text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <ArrowLeft className="size-5" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={finish}
              className="text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              {isEn ? "Skip tour" : "Pular tour"}
            </Button>
          </header>

          <div
            key={stepIndex}
            className="min-w-0 px-4 py-6 sm:px-7 sm:py-8 lg:px-9 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200"
          >
            {steps[stepIndex].content}
          </div>

          <nav
            aria-label={isEn ? "Tour navigation" : "Navegação do tour"}
            className="grid grid-cols-2 items-center gap-x-2 gap-y-1 rounded-b-2xl border-t border-slate-800 bg-slate-900/50 px-3 py-3 sm:grid-cols-[1fr_auto_1fr] sm:px-7"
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
