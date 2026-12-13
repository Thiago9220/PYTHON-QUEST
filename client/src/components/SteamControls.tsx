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
      <div className="flex items-center gap-0.5 border border-ops-line bg-ops-bar px-1 py-1">
        <button
          onClick={toggleLang}
          title="Idioma / Language (PT-BR / EN-US)"
          className="flex items-center gap-1 px-2 py-1 font-mono text-[10px] text-ops-muted transition-colors hover:bg-white/[0.06] hover:text-ops-ink font-bold"
        >
          <Globe className="w-3 h-3 text-ops-graphite" />
          <span>{lang.toUpperCase()}</span>
        </button>

        {onOpenPause && (
          <button
            onClick={onOpenPause}
            title={lang === "en" ? "Pause Menu (ESC)" : "Menu de Pausa (ESC)"}
            className="flex items-center gap-1 px-2 py-1 font-mono text-[10px] text-ops-muted transition-colors hover:bg-white/[0.06] hover:text-ops-ink font-bold"
          >
            <span>ESC</span>
          </button>
        )}

        <button
          onClick={() => setShowSettings(true)}
          title={t("settingsTooltip")}
          className="flex items-center gap-1 px-2 py-1 font-mono text-[10px] text-ops-muted transition-colors hover:bg-white/[0.06] hover:text-ops-ink"
        >
          <Settings className="w-3 h-3 text-ops-graphite" />
        </button>

        <button
          onClick={handleToggleFullscreen}
          title="Alternar Tela Cheia (F11)"
          className="flex items-center gap-1 px-2 py-1 font-mono text-[10px] text-ops-muted transition-colors hover:bg-white/[0.06] hover:text-ops-ink"
        >
          {isFullscreen ? (
            <Minimize2 className="w-3 h-3 text-ops-graphite" />
          ) : (
            <Maximize2 className="w-3 h-3 text-ops-graphite" />
          )}
          <span className="hidden sm:inline">F11</span>
        </button>

        {typeof window !== "undefined" && window.steamBridge && (
          <button
            onClick={() => setShowQuitModal(true)}
            title={t("quitConfirm")}
            className="flex items-center gap-1 px-2 py-1 font-mono text-[10px] text-[#e2937a] transition-colors hover:bg-ops-oxide/15 hover:text-ops-ink"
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
