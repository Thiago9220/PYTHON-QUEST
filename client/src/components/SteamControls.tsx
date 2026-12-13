import { useState } from "react";
import { Maximize2, Minimize2, Power, Globe, Settings } from "lucide-react";
import { isSteamMode, toggleDesktopFullscreen } from "@/lib/platform";
import { useLanguage } from "@/contexts/LanguageContext";
import { QuitGameDialog } from "./QuitGameDialog";
import { SettingsModal } from "./SettingsModal";

export function SteamControls({ onOpenPause }: { onOpenPause?: () => void }) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showQuitModal, setShowQuitModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const { lang, toggleLang, t } = useLanguage();

  if (!isSteamMode()) return null;

  const handleToggleFullscreen = async () => {
    await toggleDesktopFullscreen();
    setIsFullscreen((prev) => !prev);
  };

  return (
    <>
      {/* Posicionada pela barra do sistema no App, ao lado do Pomodoro. */}
      <div className="flex items-center gap-0.5 rounded-md border border-slate-700 bg-slate-950/95 px-1 py-1">
        <button
          onClick={toggleLang}
          title="Idioma / Language (PT-BR / EN-US)"
          className="flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-mono font-bold text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
        >
          <Globe className="w-3 h-3 text-emerald-400" />
          <span>{lang.toUpperCase()}</span>
        </button>

        {onOpenPause && (
          <button
            onClick={onOpenPause}
            title={lang === "en" ? "Pause Menu (ESC)" : "Menu de Pausa (ESC)"}
            className="flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-mono font-bold text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <span>ESC</span>
          </button>
        )}

        <button
          onClick={() => setShowSettings(true)}
          title={t("settingsTooltip")}
          className="flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-mono text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
        >
          <Settings className="w-3 h-3 text-amber-400" />
        </button>

        <button
          onClick={handleToggleFullscreen}
          title="Alternar Tela Cheia (F11)"
          className="flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-mono text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
        >
          {isFullscreen ? (
            <Minimize2 className="w-3 h-3 text-sky-400" />
          ) : (
            <Maximize2 className="w-3 h-3 text-sky-400" />
          )}
          <span className="hidden sm:inline">F11</span>
        </button>

        {typeof window !== "undefined" && window.steamBridge && (
          <button
            onClick={() => setShowQuitModal(true)}
            title={t("quitConfirm")}
            className="flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-mono text-rose-400 hover:text-rose-200 hover:bg-rose-500/20 transition-colors"
          >
            <Power className="w-3 h-3" />
          </button>
        )}
      </div>

      <SettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} />

      <QuitGameDialog isOpen={showQuitModal} onClose={() => setShowQuitModal(false)} />
    </>
  );
}
