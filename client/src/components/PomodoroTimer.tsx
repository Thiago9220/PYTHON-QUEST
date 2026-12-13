import { useState } from "react";
import { Timer, Play, Pause, RotateCcw, X, Coffee, Brain, Trophy } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  usePomodoro,
  formatPomodoroTime,
  POMODORO_DURATIONS,
  type PomodoroMode,
} from "@/contexts/PomodoroContext";
import { useLanguage } from "@/contexts/LanguageContext";

export function PomodoroTimer() {
  const { t } = useLanguage();
  const modeLabels: Record<PomodoroMode, string> = {
    focus: t("pomodoroFocus"),
    shortBreak: t("pomodoroShortBreak"),
    longBreak: t("pomodoroLongBreak"),
  };
  const [isOpen, setIsOpen] = useState(false);
  const {
    mode,
    secondsLeft,
    isRunning,
    completedFocus,
    justCompleted,
    toggleRun,
    reset,
    switchMode,
    dismissCompletion,
  } = usePomodoro();

  const progress = 1 - secondsLeft / POMODORO_DURATIONS[mode];
  const ModeIcon = mode === "focus" ? Brain : Coffee;
  const isBreak = mode !== "focus";

  const triggerTitle = justCompleted ? t("pomodoroDoneTooltip") : t("pomodoroOpenTooltip");

  // Botão na barra do sistema (App), com o mesmo formato dos controles da Steam.
  // O painel abre logo acima da barra.
  return (
    <>
      <div
        className={`border p-1 ${
          justCompleted ? "border-ops-signal/60 bg-ops-panel" : "border-ops-line bg-ops-bar"
        }`}
      >
        <button
          id="tutorial-pomodoro"
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          aria-expanded={isOpen}
          aria-controls="pomodoro-panel"
          aria-label={triggerTitle}
          title={triggerTitle}
          className={`flex items-center gap-1 px-2 py-1 font-mono text-[10px] font-bold transition-colors ${
            justCompleted
              ? "text-ops-signal animate-pulse"
              : isOpen
                ? "bg-white/[0.08] text-ops-ink"
                : "text-ops-muted hover:bg-white/[0.06] hover:text-ops-ink"
          }`}
        >
          <Timer className={`h-3 w-3 ${justCompleted ? "" : isRunning ? "text-ops-sodium" : "text-ops-graphite"}`} aria-hidden="true" />
          {(isRunning || justCompleted) && (
            <span className="tabular-nums">
              {justCompleted ? t("pomodoroRestLabel") : formatPomodoroTime(secondsLeft)}
            </span>
          )}
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="pomodoro-panel"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-[3.75rem] right-4 w-72 border border-ops-line bg-ops-panel p-5 text-ops-text"
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className={`border border-ops-line p-1.5 ${mode === "focus" ? "text-ops-copper" : "text-ops-signal"}`}>
                  <ModeIcon className="h-4 w-4" />
                </div>
                <span className="font-archive text-[14px] uppercase leading-none tracking-[0.12em] text-ops-ink">
                  Pomodoro
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-ops-graphite transition-colors hover:text-ops-ink"
                title={t("pomodoroCloseTooltip")}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {justCompleted ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-4 border border-ops-signal/30 border-l-2 border-l-ops-signal bg-ops-deep p-5 text-center"
              >
                <Trophy className="mx-auto mb-3 h-7 w-7 text-ops-signal" aria-hidden="true" />
                <p className="mb-1 text-base font-semibold tracking-tight text-ops-ink">
                  {t("pomodoroSessionDoneTitle")}
                </p>
                <p className="text-[11px] font-medium leading-relaxed text-ops-muted">
                  {isBreak
                    ? t("pomodoroBreakDoneMsg")
                    : t("pomodoroFocusDoneMsg")}
                </p>
                <button
                  type="button"
                  onClick={dismissCompletion}
                  className="mt-4 w-full bg-ops-ink py-2.5 text-xs font-semibold text-ops-panel transition-colors hover:bg-white"
                >
                  {t("pomodoroContinue")}
                </button>
              </motion.div>
            ) : (
              <>
                <div className="mb-4 flex gap-0.5 border border-ops-line bg-ops-deep p-0.5">
                  {(Object.keys(POMODORO_DURATIONS) as PomodoroMode[]).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => switchMode(m)}
                      className={`flex-1 px-2 py-1.5 text-xs font-semibold transition-colors ${
                        mode === m
                          ? "bg-ops-line text-ops-ink"
                          : "text-ops-graphite hover:text-ops-text"
                      }`}
                    >
                      {modeLabels[m]}
                    </button>
                  ))}
                </div>

                <div className="mb-5 text-center">
                  <div
                    className={`mb-2 font-mono text-5xl font-semibold tabular-nums tracking-tighter ${
                      mode === "focus" ? "text-ops-ink" : "text-ops-signal"
                    }`}
                  >
                    {formatPomodoroTime(secondsLeft)}
                  </div>
                  <div className="h-1 w-full overflow-hidden bg-ops-rule">
                    <motion.div
                      className={`h-full transition-all duration-500 ${
                        mode === "focus" ? "bg-ops-sodium" : "bg-ops-signal"
                      }`}
                      animate={{ width: `${progress * 100}%` }}
                    />
                  </div>
                </div>

                <div className="mb-4 flex gap-3">
                  <button
                    type="button"
                    onClick={toggleRun}
                    className={`flex flex-1 items-center justify-center gap-2 py-3 text-xs font-semibold transition-colors ${
                      isRunning
                        ? "border border-ops-line text-ops-ink hover:bg-white/[0.06]"
                        : "bg-ops-ink text-ops-panel hover:bg-white"
                    }`}
                  >
                    {isRunning ? (
                      <>
                        <Pause className="h-3.5 w-3.5" /> {t("pomodoroPause")}
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" /> {t("pomodoroStart")}
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={reset}
                    className="flex items-center justify-center border border-ops-line px-4 text-ops-muted transition-colors hover:bg-white/[0.06] hover:text-ops-ink"
                    title={t("pomodoroResetTooltip")}
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                </div>
              </>
            )}

            <div className="flex items-center justify-between border-t border-ops-rule pt-3">
              <span className="text-xs font-semibold text-ops-graphite">{t("pomodoroFocusSessions")}</span>
              <span className="font-mono text-[11px] font-semibold tabular-nums text-ops-sodium">{completedFocus}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
