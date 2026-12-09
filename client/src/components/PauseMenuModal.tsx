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
            className="fixed inset-0 z-[9992] flex items-center justify-center bg-slate-950/85 p-4 select-none"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="pause-title"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-xl border border-slate-700 bg-slate-900 p-5 shadow-2xl"
            >
              <div className="mb-4 flex items-baseline justify-between gap-3">
                <h2 id="pause-title" className="text-lg font-semibold text-white">
                  {isEn ? "Paused" : "Jogo pausado"}
                </h2>
                <p className="text-xs text-slate-400">
                  {isEn ? "Esc to resume" : "Esc para continuar"}
                </p>
              </div>

              <div className="flex flex-col">
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    onClose();
                  }}
                  className="mb-2 flex min-h-11 items-center gap-3 rounded-md bg-[#f5e5c5] px-4 py-2 text-sm font-semibold text-[#16120b] transition-colors hover:bg-[#fff1d4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5e5c5]"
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
                    className="flex items-center gap-3 min-h-11 border-b border-white/10 px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
                  >
                    <Map className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    {isEn ? "Campaign map" : "Mapa da campanha"}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    setShowAchievements(true);
                  }}
                  className="flex items-center gap-3 min-h-11 border-b border-white/10 px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
                >
                  <AchievementIcon className="h-4 w-4 text-slate-400" />
                  {isEn ? "Achievements" : "Conquistas"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    setShowSettings(true);
                  }}
                  className="flex items-center gap-3 min-h-11 border-b border-white/10 px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
                >
                  <Settings className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  {isEn ? "Settings" : "Configurações"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    void toggleDesktopFullscreen();
                  }}
                  className="flex items-center justify-between min-h-11 border-b border-white/10 px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
                >
                  <span className="flex items-center gap-3">
                    <Maximize2 className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    {isEn ? "Fullscreen / window" : "Tela cheia / janela"}
                  </span>
                  <span className="text-xs text-slate-400">F11</span>
                </button>

                {onGoToMainMenu && (
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playClick();
                      onClose();
                      onGoToMainMenu();
                    }}
                    className="flex items-center gap-3 min-h-11 border-b border-white/10 px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
                  >
                    <Home className="h-4 w-4 text-slate-400" aria-hidden="true" />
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
                    className="flex min-h-11 items-center gap-3 px-4 py-2 text-sm font-medium text-rose-300 transition-colors hover:bg-rose-500/10 focus-visible:outline-2 focus-visible:outline-sky-400"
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

