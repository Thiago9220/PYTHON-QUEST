import { AchievementIcon } from "@/components/AchievementIcon";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Map,
  Settings,
  Maximize2,
  Home,
  Power,
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { isSteamMode, quitDesktopGame, toggleDesktopFullscreen } from "@/lib/platform";
import { SettingsModal } from "@/components/SettingsModal";
import { AchievementsModal } from "@/components/AchievementsModal";
import { soundManager } from "@/lib/sounds";

// Linhas do menu no estilo do mapa: superfície fosca, divisória grafite, foco em cobre.
const ROW =
  "flex min-h-11 items-center gap-3 border-b border-ops-rule last:border-b-0 px-4 py-2 text-sm font-medium text-ops-text transition-colors hover:bg-white/[0.04] hover:text-ops-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ops-copper";
const ROW_ICON = "h-4 w-4 text-ops-graphite";

type PauseMenuModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onTogglePause: () => void;
  canReturnToMap: boolean;
  onGoToMap: () => void;
  onGoToMainMenu?: () => void;
};

export function PauseMenuModal({
  isOpen,
  onClose,
  onTogglePause,
  canReturnToMap,
  onGoToMap,
  onGoToMainMenu,
}: PauseMenuModalProps) {
  const { lang } = useLanguage();
  const isEn = lang === "en";

  const [showSettings, setShowSettings] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);

  // Close submodals cleanly when Pause closes
  useEffect(() => {
    if (!isOpen) {
      setShowSettings(false);
      setShowAchievements(false);
    }
  }, [isOpen]);

  // Global ESC listener to toggle pause menu
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;

      if (showSettings) {
        e.preventDefault();
        setShowSettings(false);
        return;
      }
      if (showAchievements) {
        e.preventDefault();
        setShowAchievements(false);
        return;
      }
      // Do not hijack ESC if another external dialog is open
      if (!isOpen && document.querySelector('[role="dialog"]')) {
        return;
      }

      e.preventDefault();
      soundManager.playClick();
      onTogglePause();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, showSettings, showAchievements, onTogglePause]);

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="ops-theme fixed inset-0 z-[9992] flex items-center justify-center bg-ops-base/85 p-4 select-none"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="pause-title"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm border border-ops-line bg-ops-panel text-ops-text"
            >
              <div className="flex items-baseline justify-between gap-3 border-b border-ops-line bg-ops-deep px-5 py-3.5">
                <h2 id="pause-title" className="font-archive text-[20px] uppercase leading-none tracking-[0.08em] text-ops-ink">
                  {isEn ? "Paused" : "Jogo pausado"}
                </h2>
                <p className="text-xs text-ops-muted">
                  {isEn ? "Esc to resume" : "Esc para continuar"}
                </p>
              </div>

              <div className="flex flex-col p-3">
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    onClose();
                  }}
                  className="mb-2 flex min-h-11 items-center gap-3 bg-ops-ink px-4 py-2 text-sm font-semibold text-ops-panel transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ops-copper"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  {isEn ? "Resume" : "Continuar"}
                </button>

                {canReturnToMap && (
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playClick();
                      onClose();
                      onGoToMap();
                    }}
                    className={ROW}
                  >
                    <Map className={ROW_ICON} aria-hidden="true" />
                    {isEn ? "Campaign map" : "Mapa da campanha"}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    setShowAchievements(true);
                  }}
                  className={ROW}
                >
                  <AchievementIcon className={ROW_ICON} />
                  {isEn ? "Achievements" : "Conquistas"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    setShowSettings(true);
                  }}
                  className={ROW}
                >
                  <Settings className={ROW_ICON} aria-hidden="true" />
                  {isEn ? "Settings" : "Configurações"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    void toggleDesktopFullscreen();
                  }}
                  className={`${ROW} justify-between`}
                >
                  <span className="flex items-center gap-3">
                    <Maximize2 className={ROW_ICON} aria-hidden="true" />
                    {isEn ? "Fullscreen / window" : "Tela cheia / janela"}
                  </span>
                  <kbd className="border border-ops-line px-1.5 py-0.5 font-mono text-[11px] leading-none text-ops-muted">F11</kbd>
                </button>

                {onGoToMainMenu && (
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playClick();
                      onClose();
                      onGoToMainMenu();
                    }}
                    className={ROW}
                  >
                    <Home className={ROW_ICON} aria-hidden="true" />
                    {isEn ? "Main menu" : "Menu principal"}
                  </button>
                )}

                {(isSteamMode() || (typeof window !== "undefined" && window.steamBridge)) && (
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playClick();
                      void quitDesktopGame();
                    }}
                    className="flex min-h-11 items-center gap-3 px-4 py-2 text-sm font-medium text-[#e2937a] transition-colors hover:bg-ops-oxide/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ops-copper"
                  >
                    <Power className="h-4 w-4" aria-hidden="true" />
                    {isEn ? "Quit to desktop" : "Sair para a área de trabalho"}
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <SettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} />
      <AchievementsModal isOpen={showAchievements} onClose={() => setShowAchievements(false)} />
    </>
  );
}

