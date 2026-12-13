import { AchievementIcon } from "@/components/AchievementIcon";
import { BookOpen, CheckCircle2, ChevronRight, GitBranch, Lock, LogOut, Settings, HelpCircle, Container, Database, Wifi, ShieldAlert } from "lucide-react";
import { VolumeControl } from "@/components/VolumeControl";
import { useGame } from "@/contexts/GameContext";
import { WORLDS } from "@/lib/challenges";
import type { World } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { formatNumber } from "@/lib/i18n/formatNumber";
import { getSectorStory } from "@/lib/campaignMilestones";
import { getDocksLog } from "@/lib/docksRelay";
import { isAchievementListed } from "@/lib/achievements";
import { getSectorPlan } from "@/lib/progression/plans";
import { getMainProgress, getSectorStatus } from "@/lib/progression/rules";
import { progressionStrings } from "@/lib/progression/strings";
import type { SectorStatus } from "@/lib/progression/types";
import { usePlayMode, useShowXp } from "@/lib/progression/preferences";
import { getLocalizedLevelTitle, getLocalizedWorld } from "@/lib/i18n/localize";
import { hasCyberSecLab, isDemoLocked, isSteamMode } from "@/lib/platform";
import { Codex } from "@/components/Codex";
import { DataScienceReadinessDialog } from "@/components/DataScienceReadinessDialog";
import { DocksRadio } from "@/components/DocksRadio";
import { AchievementsModal } from "@/components/AchievementsModal";
import { SettingsModal } from "@/components/SettingsModal";
import TutorialTour, { TourStep } from "@/components/TutorialTour";
import { CityMap, type MapSector } from "@/components/CityMap";
import { useState, useEffect } from "react";
import { SECTOR_ROLES, SECTOR_SUMMARIES } from "@/lib/sectorSummaries";


const DS_WORLD_IDS = new Set([
  "refinaria-dados",
  "sala-comando-visual",
  "laboratorio-neural",
  "nucleo-sintetico",
  "camara-probabilidades",
  "cronograma-temporal",
  "sintetizador-linguagem",
  "oraculo-generativo",
]);

const SECTOR_THUMBNAILS: Partial<Record<string, string>> = {
  "ninho-listas": "/assets/images/worlds/list_nest_map.webp",
  "floresta-funcoes": "/assets/images/worlds/function_repo_map.webp",
};

const SURFACE_SECTORS = WORLDS.filter((world) => !DS_WORLD_IDS.has(world.id));
const CORE_SECTORS = WORLDS.filter((world) => DS_WORLD_IDS.has(world.id));
/** Ordem da campanha: superfície, depois o Core. */
const ROUTE = [...SURFACE_SECTORS, ...CORE_SECTORS];
const RECOMMENDED_PYTHON_CHALLENGES = 20;

/** Cor do estado no painel: a mesma do nó do setor no mapa. */
const STATUS_TONE: Record<SectorStatus, string> = {
  locked: "text-[#aeb7b2]",
  available: "text-[#e5e6da]",
  "in-progress": "text-[#e5e6da]",
  restored: "text-[#e3a857]",
};

type Props = {
  onSelectWorld: (worldId: string) => void;
  onOpenProfile: () => void;
  onOpenGitSimulator: () => void;
  onOpenDockerSimulator: () => void;
  onOpenNetworkSimulator: () => void;
  onOpenCyberSecSimulator: () => void;
  /** Demo: o jogador clicou num setor do jogo completo. */
  onDemoLocked?: () => void;
};

export default function WorldMap({ onSelectWorld, onOpenProfile, onOpenGitSimulator, onOpenDockerSimulator, onOpenNetworkSimulator, onOpenCyberSecSimulator, onDemoLocked }: Props) {
  const {
    state,
    dispatch,
    getPlayerLevel,
    isWorldUnlocked,
    isChallengeCompleted,
    getCompletedCount,
    getTotalChallenges,
    hasHydrated,
  } = useGame();
  const { user, logout } = useAuth();
  const { t, lang } = useLanguage();
  const playMode = usePlayMode();
  const showXp = useShowXp();
  const ps = progressionStrings(lang);
  const { level, title } = getPlayerLevel();
  const localizedTitle = getLocalizedLevelTitle(title, lang);
  const listedAchievements = state.achievements.filter(isAchievementListed);
  const unlockedAchievements = listedAchievements.filter((a) => a.unlocked);
  const fullGameLabel = lang === "en" ? "Full game" : "Jogo completo";
  const dataScienceIntro = t(isDemoLocked("refinaria-dados") ? "dsDemoNotice" : "dsStart");
  const showCyberSec = hasCyberSecLab();
  const labNames = lang === "en"
    ? (showCyberSec ? "Git, Docker, network and CyberSec" : "Git, Docker and network")
    : (showCyberSec ? "Git, Docker, Redes e CyberSec" : "Git, Docker e Redes");
  const [isCodexOpen, setIsCodexOpen] = useState(false);
  const [isAchievementsOpen, setIsAchievementsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showTour, setShowTour] = useState(false);
  const [pendingDataScienceSector, setPendingDataScienceSector] = useState<World | null>(null);
  /** Setor aberto no painel; sem escolha, mostra o setor em andamento. */
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    if (hasHydrated && !state.hasSeenTutorial) {
      setShowTour(true);
    }
  }, [hasHydrated, state.hasSeenTutorial]);

  const TOUR_STEPS: TourStep[] = lang === "en"
    ? [
        {
          targetId: "tutorial-intro",
          title: "Python Quest",
          content: "This is the city map. Each sector is a set of Python challenges that brings part of the city back online.",
        },
        {
          targetId: "tutorial-worlds",
          title: "Sectors",
          content: "The first sectors cover the basics: variables, conditionals, loops and functions.",
        },
        {
          targetId: "tutorial-ds",
          title: "Data Science",
          content: dataScienceIntro,
        },
        {
          targetId: "tutorial-simulators",
          title: "Labs",
          content: `${labNames} simulators. You type the commands in a simulated terminal, with nothing to install.`,
        },
        {
          targetId: "tutorial-codex",
          title: "Codex",
          content: "The Codex has a reference for every command and concept in the game. Open it whenever you need.",
        },
        {
          targetId: "tutorial-profile",
          title: "Your level and XP",
          content: "XP raises your level. Select a locked sector on the map to see which part of the investigation opens it.",
        },
      ]
    : [
        {
          targetId: "tutorial-intro",
          title: "Python Quest",
          content: "Este é o mapa da cidade. Cada setor é um conjunto de desafios em Python que traz uma parte da cidade de volta.",
        },
        {
          targetId: "tutorial-worlds",
          title: "Setores",
          content: "Os primeiros setores cobrem o básico: variáveis, condições, loops e funções.",
        },
        {
          targetId: "tutorial-ds",
          title: "Ciência de Dados",
          content: dataScienceIntro,
        },
        {
          targetId: "tutorial-simulators",
          title: "Laboratórios",
          content: `Simuladores de ${labNames}. Você digita os comandos num terminal simulado, sem instalar nada.`,
        },
        {
          targetId: "tutorial-codex",
          title: "Codex",
          content: "O Codex reúne a referência de todos os comandos e conceitos do jogo. Abra quando precisar.",
        },
        {
          targetId: "tutorial-profile",
          title: "Seu nível e XP",
          content: "O XP faz seu nível subir. Selecione um setor bloqueado no mapa para ver qual parte da investigação abre o acesso.",
        },
      ];

  const handleFinishTour = () => {
    setShowTour(false);
    if (!state.hasSeenTutorial) dispatch({ type: "COMPLETE_TUTORIAL" });
  };

  const docksLog = getDocksLog(isChallengeCompleted);
  const pythonCompleted = SURFACE_SECTORS.reduce((count, sector) =>
    count + sector.challenges.filter(({ id }) => isChallengeCompleted(id)).length, 0);

  const enterSector = (worldId: string) => {
    setPendingDataScienceSector(null);
    onSelectWorld(worldId);
  };

  const openSector = (rawWorld: World) => {
    if (!isWorldUnlocked(rawWorld.id)) return;
    if (DS_WORLD_IDS.has(rawWorld.id) && pythonCompleted < RECOMMENDED_PYTHON_CHALLENGES) {
      setPendingDataScienceSector(rawWorld);
      return;
    }
    onSelectWorld(rawWorld.id);
  };

  const sectors = ROUTE.map((rawWorld) => {
    const world = getLocalizedWorld(rawWorld, lang);
    const unlocked = isWorldUnlocked(world.id);
    const demoLocked = isDemoLocked(world.id);
    const plan = getSectorPlan(world.id);
    const status: SectorStatus = unlocked
      ? getSectorStatus(world.id, state, { mode: playMode, devMode: state.isDevMode })
      : "locked";
    return {
      rawWorld,
      world,
      unlocked,
      demoLocked,
      plan,
      status,
      statusLabel: demoLocked ? fullGameLabel : plan?.states[status][lang] ?? "",
      main: getMainProgress(rawWorld, state),
    };
  });
  type SectorView = (typeof sectors)[number];

  // Setor em andamento: o primeiro da rota que está aberto e ainda não foi restaurado.
  const currentSector =
    sectors.find((sector) => sector.unlocked && sector.status !== "restored") ??
    sectors.filter((sector) => sector.unlocked).pop() ??
    sectors[0];
  const selectedSector = sectors.find((sector) => sector.world.id === selectedId) ?? currentSector;
  const mapSectors: MapSector[] = sectors.map((sector) => ({
    id: sector.world.id,
    title: sector.world.title,
    status: sector.status,
    statusLabel: sector.statusLabel,
    progress: sector.main.total > 0 ? sector.main.done / sector.main.total : 0,
  }));

  const renderPanel = ({ rawWorld, world, unlocked, demoLocked, plan, status, statusLabel, main }: SectorView) => {
    const surfaceIndex = SURFACE_SECTORS.indexOf(rawWorld);
    const number = surfaceIndex >= 0 ? surfaceIndex + 1 : CORE_SECTORS.indexOf(rawWorld) + 1;
    const region = surfaceIndex >= 0 ? (lang === "en" ? "Sector" : "Setor") : "Core";
    const thumbnail = SECTOR_THUMBNAILS[world.id] ?? world.bgImage;
    const total = world.challenges.length;
    const completed = world.challenges.filter((challenge) => isChallengeCompleted(challenge.id)).length;
    const { latest } = getSectorStory(world.id, isChallengeCompleted);
    const restored = status === "restored";
    const role = SECTOR_ROLES[world.id]?.[lang];

    return (
      <aside
        aria-labelledby="map-sector-title"
        className="flex min-w-0 flex-col overflow-hidden rounded-sm border border-l-2 border-[#3c443d] border-l-[#d1b076] bg-[#111716]"
      >
        <div className="relative h-36 shrink-0 overflow-hidden bg-[#0b0d0d] lg:h-40">
          {thumbnail && (
            <img
              src={thumbnail}
              alt=""
              className={`size-full object-cover ${unlocked ? "opacity-90 saturate-[0.8]" : "opacity-45 grayscale"}`}
            />
          )}
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#111716] via-[#111716]/10 to-transparent" />
        </div>
        <div className="flex flex-1 flex-col px-4 pb-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#aeb7b2]">
            {region} {String(number).padStart(2, "0")}
            {role && <> · {role}</>}
          </p>
          <h2
            id="map-sector-title"
            className="mt-1.5 font-['Quest_Archive'] text-[26px] uppercase leading-[0.95] tracking-[0.02em] text-[#e5e6da]"
          >
            {world.title}
          </h2>
          <p className={`mt-2 flex items-center gap-1.5 text-sm ${STATUS_TONE[status]}`}>
            {restored ? (
              <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
            ) : (
              <span
                aria-hidden="true"
                className={`size-2 shrink-0 ${status === "locked" ? "border border-current" : "bg-current"}`}
              />
            )}
            {statusLabel}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[#c9ccc4]">
            {unlocked && latest && !restored ? latest.text[lang].title : SECTOR_SUMMARIES[world.id]?.[lang] ?? world.lore}
          </p>
          <div className="mt-auto pt-4">
            <div className="border-t border-[#3c443d] pt-3">
              {unlocked ? (
                <>
                  <p className="font-mono text-xs tabular-nums text-[#aeb7b2]">
                    {main.done}/{main.total} {ps.mainMissions.toLowerCase()}
                  </p>
                  <button
                    type="button"
                    onClick={() => openSector(rawWorld)}
                    className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-sm bg-[#e5e6da] px-4 py-2 text-sm font-semibold text-[#111716] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e5e6da]"
                  >
                    {completed === total ? t("revisit") : completed > 0 ? t("continueJourney") : t("openSector")}
                    <ChevronRight className="size-4" aria-hidden="true" />
                  </button>
                </>
              ) : demoLocked && onDemoLocked ? (
                <button
                  type="button"
                  onClick={onDemoLocked}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-sm border border-[#d1b076]/70 px-4 py-2 text-sm font-semibold text-[#e9d3a6] transition-colors hover:bg-[#d1b076]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d1b076]"
                >
                  <Lock className="size-3.5" aria-hidden="true" />
                  {fullGameLabel}
                </button>
              ) : (
                <p className="flex items-start gap-1.5 text-sm text-[#c9ccc4]">
                  <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                  {plan?.requirement[lang] ?? t("sealed")}
                </p>
              )}
            </div>
          </div>
        </div>
      </aside>
    );
  };

  return (
    <div className="min-h-dvh overflow-x-hidden bg-[#0a0d0d] text-slate-100">      <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/60 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-4 md:px-6">
          <button
            className="group flex items-center gap-3"
            onClick={() => window.location.reload()}
          >
            <img
              src="/assets/images/python-protocol-mark.png"
              alt=""
              className="size-8 shrink-0 object-contain"
            />
            <span className="text-base font-semibold text-slate-100">Python Quest</span>
          </button>

          <div className="flex flex-wrap items-center gap-2 md:gap-3">
            <div className="hidden sm:flex items-center bg-white/5 border border-white/10 rounded-xl p-1 shadow-sm mr-2 backdrop-blur-md">
              <Button variant="ghost" size="icon" onClick={() => setShowTour(true)} className="h-8 w-8 text-slate-400 hover:text-sky-400 hover:bg-sky-500/10" title={lang === "en" ? "Tutorial" : "Tutorial"}>
                <HelpCircle className="w-4 h-4" />
              </Button>
              <VolumeControl isMuted={state.isMuted} onToggleMute={() => dispatch({ type: "TOGGLE_MUTE" })} />
              <Button id="tutorial-codex" variant="ghost" size="icon" onClick={() => setIsCodexOpen(true)} className="h-8 w-8 text-slate-400 hover:text-sky-400 hover:bg-sky-500/10" title={lang === "en" ? "Python Guide" : "Guia Python"}>
                <BookOpen className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => setIsSettingsOpen(true)} className="h-8 w-8 text-slate-400 hover:text-amber-400 hover:bg-amber-500/10" title={t("settingsTooltip")}>
                <Settings className="w-4 h-4" />
              </Button>
            </div>

            <button
              onClick={() => setIsAchievementsOpen(true)}
              aria-label={t("achievementsTooltip")}
              className="flex items-center gap-2 bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-xl transition-all border border-white/10 shadow-sm group backdrop-blur-md"
            >
              <AchievementIcon className="size-4 text-amber-400" />
              <span className="text-xs font-semibold text-white">{unlockedAchievements.length}/{listedAchievements.length}</span>
            </button>

            <div id="tutorial-simulators" className="flex items-center gap-2">
              <Button
                id="tutorial-git"
                variant="ghost"
                size="icon"
                onClick={onOpenGitSimulator}
                className="h-9 w-9 text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-xl transition-all border border-white/5 shadow-sm"
                title={lang === "en" ? "Learn Git & GitHub" : "Aprender Git & GitHub"}
              >
                <GitBranch className="w-4 h-4" />
              </Button>

              <Button
                id="tutorial-docker"
                variant="ghost"
                size="icon"
                onClick={onOpenDockerSimulator}
                className="h-9 w-9 text-slate-400 hover:text-sky-400 hover:bg-sky-500/10 rounded-xl transition-all border border-white/5 shadow-sm"
                title={lang === "en" ? "Learn Docker" : "Aprender Docker"}
              >
                <Container className="w-4 h-4" />
              </Button>

              <Button
                id="tutorial-network"
                variant="ghost"
                size="icon"
                onClick={onOpenNetworkSimulator}
                className="h-9 w-9 text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/10 rounded-xl transition-all border border-white/5 shadow-sm"
                title={lang === "en" ? "Learn Networking" : "Aprender Redes"}
              >
                <Wifi className="w-4 h-4" />
              </Button>

              {showCyberSec && (
                <Button
                  id="tutorial-cybersec"
                  variant="ghost"
                  size="icon"
                  onClick={onOpenCyberSecSimulator}
                  className="h-9 w-9 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all border border-white/5 shadow-sm"
                  title={lang === "en" ? "Learn CyberSecurity" : "Aprender CyberSegurança"}
                >
                  <ShieldAlert className="w-4 h-4" />
                </Button>
              )}
            </div>

            {!isSteamMode() && (
              <Button
                variant="ghost"
                size="icon"
                asChild
                className="h-9 w-9 text-slate-400 hover:text-amber-400 hover:bg-amber-500/10 rounded-xl transition-all border border-white/5 shadow-sm"
                title={lang === "en" ? "Learn SQL (Query Quest)" : "Aprender SQL (Query Quest)"}
              >
                <a href="https://queryquest.com.br/" target="_blank" rel="noopener noreferrer">
                  <Database className="w-4 h-4" />
                </a>
              </Button>
            )}

            <div className="h-8 w-px bg-white/10 mx-1 hidden md:block" />

            <button
              id="tutorial-profile"
              type="button"
              onClick={onOpenProfile}
              aria-label={lang === "en" ? "Open profile" : "Abrir perfil"}
              className="inline-flex items-center gap-2 rounded-md px-1 py-0.5 text-slate-200 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-sky-400 sm:px-2"
            >
              {showXp && <span className="hidden text-right text-xs sm:block">
                <span className="block font-semibold">{localizedTitle}</span>
                <span className="block whitespace-nowrap text-slate-400 tabular-nums">
                  {lang === "en" ? "Level" : "Nível"} {level} · {formatNumber(state.totalXP, lang)} XP
                </span>
              </span>}
              <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-full border border-slate-600 bg-slate-800 text-xs font-semibold">
                {user?.avatarUrl
                  ? <img src={user.avatarUrl} alt="" className="size-full object-cover" />
                  : user?.avatarEmoji?.startsWith("/")
                    ? <img src={user.avatarEmoji} alt="" className="size-full object-cover" />
                    : (state.playerName || t("operator")).charAt(0).toUpperCase()}
              </span>
            </button>

            {!isSteamMode() && (
              <Button variant="ghost" size="icon" onClick={logout} className="h-9 w-9 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors">
                <LogOut className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-20 pt-7 sm:px-6 sm:pt-10">
        <header id="tutorial-intro" className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-100 sm:text-4xl">{t("mapTitle")}</h1>
            <p className="mt-2 text-sm tabular-nums text-slate-300">
              {getCompletedCount()} {t("of")} {getTotalChallenges()} {t("mapChallengesCompleted")}
            </p>
          </div>
          <DocksRadio entries={docksLog} />
        </header>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem] xl:grid-cols-[minmax(0,1fr)_20rem]">
          <CityMap
            id="tutorial-worlds"
            coreId="tutorial-ds"
            label={lang === "en" ? "City sectors" : "Setores da cidade"}
            sectors={mapSectors}
            selectedId={selectedSector.world.id}
            currentId={currentSector.world.id}
            onSelect={setSelectedId}
          />
          {renderPanel(selectedSector)}
        </div>
      </main>      <Codex isOpen={isCodexOpen} onClose={() => setIsCodexOpen(false)} />
      <AchievementsModal isOpen={isAchievementsOpen} onClose={() => setIsAchievementsOpen(false)} />
      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
      <DataScienceReadinessDialog
        sectorTitle={pendingDataScienceSector ? getLocalizedWorld(pendingDataScienceSector, lang).title : null}
        completed={pythonCompleted}
        recommended={RECOMMENDED_PYTHON_CHALLENGES}
        onClose={() => setPendingDataScienceSector(null)}
        onPractice={() => enterSector(SURFACE_SECTORS[0].id)}
        onContinue={() => {
          if (pendingDataScienceSector) enterSector(pendingDataScienceSector.id);
        }}
      />
      <TutorialTour steps={TOUR_STEPS} isOpen={showTour} onClose={handleFinishTour} />
    </div>
  );
}
