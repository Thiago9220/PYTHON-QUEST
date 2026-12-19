import { useState, useEffect, useCallback, lazy, Suspense } from "react";
import { Loader2 } from "lucide-react";
import { Toaster } from "@/components/ui/sonner";
import { GameProvider, useGame } from "./contexts/GameContext";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { LanguageProvider, useLanguage } from "./contexts/LanguageContext";
import AuthPage from "./pages/AuthPage";
import MainMenu from "./pages/MainMenu";
import Welcome from "./pages/Welcome";
import WorldMap from "./pages/WorldMap";
import { PomodoroProvider } from "./contexts/PomodoroContext";
import { PomodoroTimer } from "./components/PomodoroTimer";
import { DevPanel } from "./components/DevPanel";
import { SteamControls } from "./components/SteamControls";
import { BootSplash } from "./components/BootSplash";
import { PauseMenuModal } from "./components/PauseMenuModal";
import { hasCyberSecLab, isDemoBuild, isSteamMode, toggleDesktopFullscreen } from "./lib/platform";
import { DemoUpsellModal } from "./components/DemoUpsellModal";
import { soundManager, type MusicContext } from "./lib/sounds";
import { WORLDS } from "./lib/challenges";

// Code splitting for heavy screens & interactive simulators
const ChallengeList = lazy(() => import("./pages/ChallengeList"));
const GameArena = lazy(() => import("./pages/GameArena"));
const BossArena = lazy(() => import("./pages/BossArena"));
const AssessmentArena = lazy(() => import("./pages/AssessmentArena"));
const Profile = lazy(() => import("./pages/Profile"));
const GitSimulator = lazy(() =>
  import("./components/GitSimulator").then((m) => ({ default: m.GitSimulator }))
);
const DockerSimulator = lazy(() =>
  import("./components/DockerSimulator").then((m) => ({ default: m.DockerSimulator }))
);
const NetworkSimulator = lazy(() =>
  import("./components/NetworkSimulator").then((m) => ({ default: m.NetworkSimulator }))
);
// null quando o laboratório fica de fora. No build da Steam (VITE_PLATFORM=steam,
// também na demo) a condição é fixa e o Vite tira o laboratório do pacote.
const CyberSecSimulator =
  import.meta.env.VITE_PLATFORM !== "steam" && hasCyberSecLab()
    ? lazy(() =>
        import("./components/CyberSecSimulator").then((m) => ({ default: m.CyberSecSimulator }))
      )
    : null;

type View =
  | { name: "mainmenu" }
  | { name: "welcome" }
  | { name: "map" }
  | { name: "list"; worldId: string }
  | { name: "arena"; challengeId: string; worldId: string }
  | { name: "boss"; worldId: string }
  | { name: "assessment"; assessmentId: string; worldId: string }
  | { name: "profile" }
  | { name: "git-simulator" }
  | { name: "docker-simulator" }
  | { name: "network-simulator" }
  | { name: "cybersec-simulator" };

// Os mundos a partir da Refinaria de Dados formam o Ato 2 da campanha.
const ACT_TWO_START = WORLDS.findIndex((w) => w.id === "refinaria-dados");

/** Clima da trilha para cada tela. */
function musicFor(view: View): MusicContext {
  if (view.name === "boss") {
    const world = WORLDS.find((w) => w.id === view.worldId);
    return world?.boss?.isFinal ? "final" : "chefe";
  }
  if (view.name === "list" || view.name === "arena" || view.name === "assessment") {
    const index = WORLDS.findIndex((w) => w.id === view.worldId);
    return ACT_TWO_START >= 0 && index >= ACT_TWO_START ? "ato2" : "ato1";
  }
  if (view.name.endsWith("-simulator")) return "ato1";
  return "menu";
}

function ViewFallback() {
  const { t } = useLanguage();
  return (
    <div className="min-h-screen bg-ops-base flex flex-col items-center justify-center gap-3 text-ops-text">
      <Loader2 className="size-7 animate-spin text-ops-copper" />
      <span className="text-xs font-mono text-ops-graphite">
        {t("loadingModule")}
      </span>
    </div>
  );
}

function AppContent({
  bootDone,
  onBootComplete,
}: {
  bootDone: boolean;
  onBootComplete: () => void;
}) {
  const { state, hasHydrated } = useGame();
  const [pauseOpen, setPauseOpen] = useState(false);
  // Demo: "locked" ao tentar abrir conteúdo do jogo completo, "completed" ao terminar a demo.
  const [demoUpsell, setDemoUpsell] = useState<null | "locked" | "completed">(null);
  const guardDemo = (open: () => void) => (isDemoBuild() ? setDemoUpsell("locked") : open());
  const [view, setViewState] = useState<View>(() => {
    // Steam desktop always opens into Main Menu like a native PC game
    if (isSteamMode()) {
      return { name: "mainmenu" };
    }
    if (typeof window !== "undefined" && window.history.state?.pythonQuestView) {
      return window.history.state.pythonQuestView as View;
    }
    const saved = localStorage.getItem("python_quest_current_view");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return { name: "welcome" };
      }
    }
    return { name: "welcome" };
  });

  const navigate = useCallback((nextView: View, replace = false) => {
    setViewState(nextView);
    if (typeof window !== "undefined") {
      if (replace) {
        window.history.replaceState({ pythonQuestView: nextView }, "");
      } else {
        window.history.pushState({ pythonQuestView: nextView }, "");
      }
    }
  }, []);

  // Ensure initial history state is populated and listen for browser Back/Forward buttons
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window.history.state?.pythonQuestView) {
      window.history.replaceState({ pythonQuestView: view }, "");
    }
    const handlePopState = (event: PopStateEvent) => {
      if (event.state?.pythonQuestView) {
        setViewState(event.state.pythonQuestView as View);
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Global F11 fullscreen shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "F11") {
        e.preventDefault();
        void toggleDesktopFullscreen();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Persist view changes
  useEffect(() => {
    localStorage.setItem("python_quest_current_view", JSON.stringify(view));
    setPauseOpen(false);
    window.scrollTo(0, 0);
  }, [view]);

  // Trilha sonora acompanha a tela (mesmo clima não reinicia a música).
  useEffect(() => {
    soundManager.startAmbientMusic(musicFor(view));
  }, [view]);

  // Handle initial redirection se o usuario ja viu a introducao
  useEffect(() => {
    if (hasHydrated && state.hasSeenTutorial && view.name === "welcome") {
      navigate({ name: "map" }, true);
    }
  }, [hasHydrated, state.hasSeenTutorial, view.name, navigate]);

  const goMainMenu = () => navigate({ name: "mainmenu" });
  const goWelcome = () => navigate({ name: "welcome" });
  const goMap = () => navigate({ name: "map" });
  const goProfile = () => navigate({ name: "profile" });
  const goList = (worldId: string) => navigate({ name: "list", worldId });
  const goArena = (challengeId: string, worldId: string) =>
    navigate({ name: "arena", challengeId, worldId });
  const goBoss = (worldId: string) => navigate({ name: "boss", worldId });
  // Web: sem menu principal. Quem já viu a introdução volta direto ao mapa
  // (a tela de boas-vindas só redirecionaria, piscando no caminho).
  const goHome = isSteamMode() ? goMainMenu : state.hasSeenTutorial ? goMap : goWelcome;

  const isInGameplay =
    bootDone && view.name !== "mainmenu" && view.name !== "welcome";

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/30">
      {!bootDone && (
        <BootSplash isDataReady={hasHydrated} onComplete={onBootComplete} />
      )}

      {bootDone && (
        <Suspense fallback={<ViewFallback />}>
          {view.name === "mainmenu" && (
            <MainMenu
              onContinue={goMap}
              onStartNewGame={goWelcome}
            />
          )}

        {view.name === "welcome" && <Welcome onStart={goMap} />}

        {view.name === "map" && (
          <WorldMap
            onSelectWorld={goList}
            onSelectMission={goArena}
            onOpenProfile={goProfile}
            onOpenGitSimulator={() => guardDemo(() => navigate({ name: "git-simulator" }))}
            onOpenDockerSimulator={() => guardDemo(() => navigate({ name: "docker-simulator" }))}
            onOpenNetworkSimulator={() => guardDemo(() => navigate({ name: "network-simulator" }))}
            onOpenCyberSecSimulator={() => guardDemo(() => navigate({ name: "cybersec-simulator" }))}
            onDemoLocked={() => setDemoUpsell("locked")}
            onOpenMainMenu={isSteamMode() ? goMainMenu : undefined}
          />
        )}

        {view.name === "git-simulator" && <GitSimulator onBack={goMap} />}

        {view.name === "docker-simulator" && <DockerSimulator onBack={goMap} />}

        {view.name === "network-simulator" && <NetworkSimulator onBack={goMap} />}
        {view.name === "cybersec-simulator" && CyberSecSimulator && <CyberSecSimulator onBack={goMap} />}

        {view.name === "list" && (
          <ChallengeList
            worldId={view.worldId}
            onSelectChallenge={(id) => goArena(id, view.worldId)}
            onSelectBoss={() => goBoss(view.worldId)}
            onOpenAssessment={(assessmentId) =>
              navigate({ name: "assessment", assessmentId, worldId: view.worldId })
            }
            onBack={goMap}
            onBackToHome={goHome}
            onOpenProfile={goProfile}
          />
        )}

        {view.name === "boss" && (
          <BossArena
            worldId={view.worldId}
            onBack={() => goList(view.worldId)}
            onDemoComplete={() => {
              goList(view.worldId);
              setDemoUpsell("completed");
            }}
          />
        )}

        {view.name === "arena" && (
          <GameArena
            challengeId={view.challengeId}
            onBack={() => goList(view.worldId)}
            onBackToHome={goHome}
            onSelectSector={goList}
            onNext={(nextId) =>
              nextId ? goArena(nextId, view.worldId) : goList(view.worldId)
            }
          />
        )}

        {view.name === "assessment" && (
          <AssessmentArena
            assessmentId={view.assessmentId}
            onBack={() => goList(view.worldId)}
          />
        )}

        {view.name === "profile" && <Profile onBack={goMap} />}
        </Suspense>
      )}

      {/* Barra do sistema: Pomodoro e controles da Steam lado a lado, num canto só.
          As telas reservam a faixa de baixo (≈64px) para ela não cobrir botões. */}
      {isInGameplay && (
        <div className="fixed bottom-4 right-4 z-[9990] flex items-end gap-1.5">
          <PomodoroTimer />
          <SteamControls onOpenPause={() => setPauseOpen(true)} />
        </div>
      )}
      {isInGameplay && (
        <PauseMenuModal
          isOpen={pauseOpen}
          onClose={() => setPauseOpen(false)}
          onTogglePause={() => setPauseOpen((prev) => !prev)}
          canReturnToMap={view.name !== "map"}
          onGoToMap={goMap}
          onGoToMainMenu={goMainMenu}
        />
      )}

      {demoUpsell && (
        <DemoUpsellModal
          completed={demoUpsell === "completed"}
          onClose={() => setDemoUpsell(null)}
        />
      )}

      {import.meta.env.DEV && view.name !== "map" && <DevPanel />}
      <Toaster position="top-center" expand={false} theme="dark" />
    </div>
  );
}

function SessionLoading() {
  const { lang } = useLanguage();
  const [slow, setSlow] = useState(false);
  const en = lang === "en";

  useEffect(() => {
    const timer = window.setTimeout(() => setSlow(true), 6000);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <main className="min-h-screen bg-ops-base flex items-center justify-center px-6 text-ops-text">
      {!slow ? (
        <Loader2 className="size-6 animate-spin text-ops-graphite" aria-label={en ? "Loading" : "Carregando"} />
      ) : (
        <div className="max-w-sm space-y-4 text-center text-sm">
          <p role="status">
            {en
              ? "Your session is taking longer than usual to load. Check your connection and try again."
              : "A sessão está demorando para carregar. Confira sua conexão e tente de novo."}
          </p>
          <button className="bg-ops-text px-5 py-2 text-ops-base" onClick={() => window.location.reload()}>
            {en ? "Try again" : "Tentar novamente"}
          </button>
          {import.meta.env.DEV && !isSteamMode() && (
            <div className="space-y-1">
              <a className="text-ops-copper underline" href="/?steam=1" target="_blank" rel="noopener noreferrer">
                {en ? "Play locally in a new tab" : "Jogar localmente em outra aba"}
              </a>
              <p className="text-xs">
                {en ? "Local progress is separate from your online account." : "O progresso local fica separado da sua conta online."}
              </p>
            </div>
          )}
        </div>
      )}
    </main>
  );
}

function AppContentWrapper() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const [bootDone, setBootDone] = useState(() => !isSteamMode());

  if (isLoading) return <SessionLoading />;

  if (!isAuthenticated) {
    return (
      <>
        <AuthPage />
        <Toaster position="top-center" expand={false} theme="dark" />
      </>
    );
  }

  return (
    <GameProvider userId={user?.id}>
      <PomodoroProvider>
        <AppContent bootDone={bootDone} onBootComplete={() => setBootDone(true)} />
      </PomodoroProvider>
    </GameProvider>
  );
}

export default function App() {
  return (
    <ThemeProvider defaultTheme="dark">
      <LanguageProvider>
        <AuthProvider>
          <AppContentWrapper />
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
