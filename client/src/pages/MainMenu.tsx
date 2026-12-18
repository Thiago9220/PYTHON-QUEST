import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Maximize2, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AchievementsModal } from "@/components/AchievementsModal";
import { preloadCityMap } from "@/components/CityMap";
import { QuitGameDialog } from "@/components/QuitGameDialog";
import { SettingsModal } from "@/components/SettingsModal";
import { useGame } from "@/contexts/GameContext";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  isSteamMode,
  STEAM_DEFAULT_PLAYER_NAME,
  toggleDesktopFullscreen,
} from "@/lib/platform";
import { soundManager } from "@/lib/sounds";
import { cn } from "@/lib/utils";

type MainMenuProps = {
  onContinue: () => void;
  onStartNewGame: () => void;
};

type MenuAction = {
  id: "continue" | "new" | "achievements" | "settings" | "quit";
  label: string;
  sublabel?: string;
  primary?: boolean;
  onSelect: () => void;
};

const utilityButton = "rounded-md text-stone-200 hover:bg-white/10 hover:text-white";

/** Se o mapa ainda não carregou, "Continuar" espera no máximo isto antes de abrir. */
const MAP_PRELOAD_WAIT_MS = 1500;

export default function MainMenu({ onContinue, onStartNewGame }: MainMenuProps) {
  const { state, dispatch, getCompletedCount, resetAllProgress } = useGame();
  const { lang, toggleLang } = useLanguage();
  const isEn = lang === "en";

  const [showAchievements, setShowAchievements] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [confirmNewGame, setConfirmNewGame] = useState(false);
  const [isRestarting, setIsRestarting] = useState(false);
  const [confirmQuit, setConfirmQuit] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(0);
  const restartDialogRef = useRef<HTMLDialogElement>(null);
  const menuRef = useRef<HTMLElement>(null);
  const openingMapRef = useRef(false);

  // O mapa carrega enquanto o jogador está no menu: abre inteiro, sem tela preta.
  useEffect(() => {
    void preloadCityMap();
  }, []);

  const continueToMap = useCallback(() => {
    if (openingMapRef.current) return;
    openingMapRef.current = true;
    const timeout = new Promise((resolve) => window.setTimeout(resolve, MAP_PRELOAD_WAIT_MS));
    void Promise.race([preloadCityMap(), timeout]).then(onContinue);
  }, [onContinue]);

  const completedCount = getCompletedCount();
  const hasDefeatedBoss = Object.values(state.bossProgress ?? {}).some((boss) => boss.defeated);
  const hasExistingSave =
    state.hasStartedCampaign ||
    state.hasSeenTutorial ||
    state.totalXP > 0 ||
    Object.keys(state.challengeProgress).length > 0 ||
    hasDefeatedBoss ||
    (Boolean(state.playerName) &&
      state.playerName !== "Operador" &&
      state.playerName !== "Scriptweaver" &&
      state.playerName !== STEAM_DEFAULT_PLAYER_NAME);

  const hasAnyModalOpen = showAchievements || showSettings || confirmNewGame || confirmQuit;

  const menuActions = useMemo<MenuAction[]>(() => {
    const items: MenuAction[] = [];

    if (hasExistingSave) {
      const resumeDetails = [state.playerName || (isEn ? "Operator" : "Operador")];
      if (completedCount > 0) {
        const progressLabel = isEn
          ? (completedCount === 1 ? "challenge completed" : "challenges completed")
          : (completedCount === 1 ? "desafio concluído" : "desafios concluídos");
        resumeDetails.push(completedCount + " " + progressLabel);
      }
      items.push({
        id: "continue",
        label: isEn ? "Continue" : "Continuar",
        sublabel: resumeDetails.join(" · "),
        primary: true,
        onSelect: continueToMap,
      });
    }

    items.push(
      {
        id: "new",
        label: hasExistingSave
          ? (isEn ? "Restart campaign" : "Recomeçar campanha")
          : (isEn ? "Start campaign" : "Iniciar campanha"),
        primary: !hasExistingSave,
        onSelect: () => {
          if (hasExistingSave) setConfirmNewGame(true);
          else onStartNewGame();
        },
      },
      {
        id: "achievements",
        label: isEn ? "Achievements" : "Conquistas",
        onSelect: () => setShowAchievements(true),
      },
      {
        id: "settings",
        label: isEn ? "Settings" : "Configurações",
        onSelect: () => setShowSettings(true),
      },
    );

    if (isSteamMode() || (typeof window !== "undefined" && window.steamBridge)) {
      items.push({
        id: "quit",
        label: isEn ? "Quit game" : "Sair do jogo",
        onSelect: () => setConfirmQuit(true),
      });
    }

    return items;
  }, [hasExistingSave, isEn, state.playerName, completedCount, continueToMap, onStartNewGame]);

  useEffect(() => {
    if (focusedIndex >= menuActions.length) setFocusedIndex(0);
  }, [focusedIndex, menuActions.length]);

  useEffect(() => {
    const dialog = restartDialogRef.current;
    if (!confirmNewGame || !dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, [confirmNewGame]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (hasAnyModalOpen) {
        if (event.key === "Escape") {
          setShowAchievements(false);
          setShowSettings(false);
          setConfirmQuit(false);
        }
        return;
      }

      const isNext = event.key === "ArrowDown" || event.key.toLowerCase() === "s";
      const isPrevious = event.key === "ArrowUp" || event.key.toLowerCase() === "w";
      if (isNext || isPrevious) {
        event.preventDefault();
        const offset = isNext ? 1 : -1;
        const nextIndex = (focusedIndex + offset + menuActions.length) % menuActions.length;
        soundManager.playClick();
        setFocusedIndex(nextIndex);
        menuRef.current?.querySelectorAll("button")[nextIndex]?.focus();
      } else if (event.key === "Enter") {
        // Let the browser activate a button that already has keyboard focus.
        if (event.target instanceof HTMLElement && event.target.closest("button, a")) return;
        event.preventDefault();
        soundManager.playClick();
        menuActions[focusedIndex]?.onSelect();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [focusedIndex, menuActions, hasAnyModalOpen]);

  const handleConfirmResetAndStart = async () => {
    if (isRestarting) return;
    setIsRestarting(true);
    soundManager.playClick();
    try {
      await resetAllProgress();
      setConfirmNewGame(false);
      onStartNewGame();
    } finally {
      setIsRestarting(false);
    }
  };

  const languageLabel = isEn ? "Switch language to Portuguese" : "Mudar idioma para inglês";
  const audioLabel = state.isMuted
    ? (isEn ? "Enable game audio" : "Ativar som do jogo")
    : (isEn ? "Mute game audio" : "Silenciar som do jogo");
  const fullscreenLabel = isEn ? "Toggle fullscreen (F11)" : "Alternar tela cheia (F11)";

  return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-hidden bg-[#080f17] text-stone-100">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[24rem] sm:inset-y-0 sm:left-auto sm:h-full sm:w-[74%]">
        <img
          src="/assets/images/mainframe.webp"
          alt=""
          fetchPriority="high"
          className="size-full object-cover object-[58%_40%] saturate-[.82] sm:object-[54%_center]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080f17] via-[#080f17]/45 to-[#080f17]/35 sm:bg-gradient-to-r sm:from-[#080f17] sm:via-[#080f17]/35 sm:to-[#080f17]/10" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#080f17]/50 via-transparent to-[#080f17]/40" />
      </div>

      <header className="mx-auto flex w-full max-w-[96rem] justify-end gap-1 px-5 pt-4 sm:px-10 sm:pt-6 lg:px-16 xl:px-20">
        <Button
          type="button"
          variant="ghost"
          onClick={toggleLang}
          aria-label={languageLabel}
          title={languageLabel}
          className={utilityButton}
        >
          {isEn ? "EN-US" : "PT-BR"}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => dispatch({ type: "TOGGLE_MUTE" })}
          aria-label={audioLabel}
          title={audioLabel}
          className={utilityButton}
        >
          {state.isMuted ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => void toggleDesktopFullscreen()}
          aria-label={fullscreenLabel}
          title={fullscreenLabel}
          aria-keyshortcuts="F11"
          className={utilityButton}
        >
          <Maximize2 aria-hidden="true" />
        </Button>
      </header>

      <main className="mx-auto flex w-full max-w-[96rem] flex-1 items-center px-5 py-10 sm:px-10 sm:py-12 lg:px-16 xl:px-20">
        <section className="w-full max-w-[40rem]" aria-labelledby="main-menu-title">
          <img
            src="/assets/images/python-protocol-mark.png"
            alt=""
            className="mb-4 size-9 object-contain sm:size-11"
          />
          <h1
            id="main-menu-title"
            className="text-balance text-[clamp(2.75rem,5.65vw,5.75rem)] font-semibold leading-[1.03] tracking-tight text-stone-50"
          >
            Python Quest
          </h1>
          <p className="mt-2 text-base text-[#e1d4bb] sm:text-lg">
            {isEn ? "The Rise of the Scriptweaver" : "A Ascensão do Scriptweaver"}
          </p>
          {!hasExistingSave && (
            <p className="mt-5 max-w-[27rem] text-sm leading-relaxed text-stone-200 sm:text-base">
              {isEn
                ? "Lia is carrying insulin for the clinic. The gate at the Docks is stuck shut."
                : "Lia leva insulina para a enfermaria. O portão das Docas travou."}
            </p>
          )}

          <nav
            ref={menuRef}
            aria-label={isEn ? "Main menu" : "Menu principal"}
            className="mt-7 w-full max-w-[24rem] sm:mt-9"
          >
            {menuActions.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onFocus={() => setFocusedIndex(index)}
                onClick={() => {
                  soundManager.playClick();
                  item.onSelect();
                }}
                className={cn(
                  "flex min-h-12 w-full items-center justify-between gap-4 px-3 py-2 text-left font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5e5c5] sm:px-4",
                  item.primary
                    ? "mb-3 rounded-md bg-[#f5e5c5] text-[#16120b] hover:bg-[#fff1d4]"
                    : "border-b border-white/15 text-stone-200 hover:bg-white/10 hover:text-white",
                  !item.primary && focusedIndex === index && "border-l-2 border-l-[#f5e5c5] bg-white/10 text-white",
                )}
              >
                <span className="min-w-0">
                  <span className={cn("block", item.primary && "font-semibold")}>{item.label}</span>
                  {item.sublabel && (
                    <span className="mt-0.5 block break-words text-xs leading-relaxed text-stone-700">{item.sublabel}</span>
                  )}
                </span>
                {item.primary && <ArrowRight className="size-4 shrink-0" aria-hidden="true" />}
              </button>
            ))}
          </nav>
        </section>
      </main>

      <footer className="mx-auto hidden w-full max-w-[96rem] gap-5 px-10 pb-6 text-xs text-stone-300 sm:flex lg:px-16 xl:px-20">
        <span><kbd>↑ ↓</kbd> {isEn ? "Navigate" : "Navegar"}</span>
        <span><kbd>Enter</kbd> {isEn ? "Select" : "Selecionar"}</span>
      </footer>
      {/* Existing Achievements & Settings Modals */}
      <AchievementsModal isOpen={showAchievements} onClose={() => setShowAchievements(false)} />
      <SettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} />

      <dialog
        ref={restartDialogRef}
        role="alertdialog"
        aria-labelledby="restart-campaign-title"
        aria-describedby="restart-campaign-description"
        onCancel={(event) => {
          event.preventDefault();
          if (!isRestarting) setConfirmNewGame(false);
        }}
        onKeyDown={(event) => {
          if (event.key !== "F11") event.stopPropagation();
        }}
        className="m-auto max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-md overflow-y-auto rounded-xl border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl backdrop:bg-slate-950/75"
      >
        <div className="space-y-2 px-5 py-5 sm:px-6">
          <h2 id="restart-campaign-title" className="text-lg font-semibold">
            {isEn ? "Restart the campaign?" : "Recomeçar a campanha?"}
          </h2>
          <p id="restart-campaign-description" className="text-sm leading-relaxed text-slate-300">
            {isEn
              ? "Your current campaign progress will be erased. You’ll start from the beginning."
              : "Seu progresso na campanha será apagado e você voltará ao início."}
          </p>
        </div>
        <div className="flex flex-wrap justify-end gap-2 border-t border-slate-700 px-5 py-3 sm:px-6">
          <Button
            type="button"
            variant="ghost"
            disabled={isRestarting}
            onClick={() => setConfirmNewGame(false)}
            className="text-slate-200 hover:bg-white/5 hover:text-white"
          >
            {isEn ? "Keep my progress" : "Manter partida"}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={isRestarting}
            onClick={handleConfirmResetAndStart}
            className="border-rose-400/45 bg-transparent text-rose-200 hover:bg-rose-500/15 hover:text-rose-100"
          >
            {isRestarting
              ? isEn ? "Erasing…" : "Apagando…"
              : isEn ? "Erase progress" : "Apagar progresso"}
          </Button>
        </div>
      </dialog>

      <QuitGameDialog isOpen={confirmQuit} onClose={() => setConfirmQuit(false)} />
    </div>
  );
}
