import { AchievementIcon } from "@/components/AchievementIcon";
import { BookOpen, ChevronRight, GitBranch, Lock, LogOut, Settings, HelpCircle, Container, Database, Wifi, ShieldAlert } from "lucide-react";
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
import { getMainProgress, getMissionGroups, getSectorStatus } from "@/lib/progression/rules";
import { progressionStrings } from "@/lib/progression/strings";
import type { SectorStatus } from "@/lib/progression/types";
import { usePlayMode, useShowXp } from "@/lib/progression/preferences";
import { getLocalizedLevelTitle, getLocalizedWorld, getLocalizedWorldTag } from "@/lib/i18n/localize";
import { hasCyberSecLab, isDemoLocked, isSteamMode } from "@/lib/platform";
import { Codex } from "@/components/Codex";
import { DataScienceReadinessDialog } from "@/components/DataScienceReadinessDialog";
import { DocksRadio } from "@/components/DocksRadio";
import { AchievementsModal } from "@/components/AchievementsModal";
import { SettingsModal } from "@/components/SettingsModal";
import TutorialTour, { TourStep } from "@/components/TutorialTour";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { WORLD_TAGS } from "@/lib/worldTags";
import { SECTOR_SUMMARIES } from "@/lib/sectorSummaries";
import "./CampaignMap.css";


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
const RECOMMENDED_PYTHON_CHALLENGES = 20;
const LOCKED_SECTOR_TOAST_ID = "campaign-map-locked-sector";

/** Cor do indicador de estado no card do setor. */
const STATUS_TONE: Record<SectorStatus, string> = {
  locked: "text-amber-200/90",
  available: "text-sky-300",
  "in-progress": "text-sky-300",
  restored: "text-teal-300",
};

const DISTRICT_PANEL = "relative isolate overflow-hidden rounded-2xl border border-slate-700/80 bg-[#101924] p-4 sm:p-6";
const DISTRICT_BACKGROUND = "pointer-events-none absolute inset-0 -z-10 size-full object-cover opacity-25";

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
    isBossDefeated,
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
          content: "XP raises your level. A locked sector's card tells you which part of the investigation opens it.",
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
          content: "O XP faz seu nível subir. O cartão de um setor bloqueado mostra qual parte da investigação abre o acesso.",
        },
      ];

  const handleFinishTour = () => {
    setShowTour(false);
    if (!state.hasSeenTutorial) dispatch({ type: "COMPLETE_TUTORIAL" });
  };

  const showLockedToast = (requirement: string) => {
    toast.custom(
      (toastId) => (
        <div
          onClick={() => toast.dismiss(toastId)}
          className="flex min-w-[320px] cursor-pointer items-start gap-3 rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 shadow-xl"
        >
          <Lock className="mt-0.5 size-4 shrink-0 text-slate-400" aria-hidden="true" />
          <div className="flex-1 leading-snug">
            <div className="text-sm font-semibold text-white">
              {lang === "en" ? "Sector locked" : "Setor bloqueado"}
            </div>
            <div className="mt-0.5 text-sm text-slate-400">{requirement}</div>
          </div>
        </div>
      ),
      { id: LOCKED_SECTOR_TOAST_ID, duration: 3500 }
    );
  };

  const docksLog = getDocksLog(isChallengeCompleted);
  const pythonCompleted = SURFACE_SECTORS.reduce((count, sector) =>
    count + sector.challenges.filter(({ id }) => isChallengeCompleted(id)).length, 0);

  const enterSector = (worldId: string) => {
    setPendingDataScienceSector(null);
    onSelectWorld(worldId);
  };

  const renderSector = (rawWorld: World, index: number, route: World[]) => {
    const world = getLocalizedWorld(rawWorld, lang);
    const thumbnail = SECTOR_THUMBNAILS[world.id] ?? world.bgImage;
    const unlocked = isWorldUnlocked(world.id);
    const demoLocked = isDemoLocked(world.id);
    const total = world.challenges.length;
    const completed = world.challenges.filter((challenge) => isChallengeCompleted(challenge.id)).length;
    const { latest } = getSectorStory(world.id, isChallengeCompleted);
    const plan = getSectorPlan(world.id);
    const status = unlocked ? getSectorStatus(world.id, state, { mode: playMode, devMode: state.isDevMode }) : "locked";
    const restored = status === "restored";
    const mainProgress = getMainProgress(rawWorld, state);
    const groups = getMissionGroups(rawWorld);
    const bossDefeated = Boolean(world.boss && isBossDefeated(world.boss.id));
    const next = route[index + 1];
    const connected = unlocked && !!next && isWorldUnlocked(next.id);
    const titleId = "map-sector-" + world.id;

    const openSector = () => {
      if (!unlocked) {
        if (demoLocked && onDemoLocked) onDemoLocked();
        else showLockedToast(plan?.requirement[lang] ?? t("sealed"));
        return;
      }
      if (DS_WORLD_IDS.has(world.id) && pythonCompleted < RECOMMENDED_PYTHON_CHALLENGES) {
        setPendingDataScienceSector(rawWorld);
        return;
      }
      onSelectWorld(world.id);
    };

    return (
      <li key={world.id} className="relative min-w-0" data-connected={connected} data-restored={restored}>
        <article className={`relative z-10 flex h-full min-w-0 overflow-hidden rounded-xl border bg-[#0b1521] md:flex-col ${unlocked ? "border-teal-600/65" : "border-slate-600/75"}`}>
          <div className="relative w-[24%] shrink-0 overflow-hidden bg-slate-950 md:h-24 md:w-full lg:h-28">
            {thumbnail && (
              <img src={thumbnail} alt="" loading="lazy" className={`size-full object-cover ${unlocked ? "opacity-90" : "opacity-50"}`} />
            )}
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-l from-[#0b1521] via-[#0b1521]/10 to-transparent md:bg-gradient-to-t" />
          </div>
          <div className="flex min-w-0 flex-1 flex-col px-3.5 pb-3.5 pt-3 md:pt-0">
            <p className="mb-1 text-xs text-slate-400">
              {getLocalizedWorldTag(world.id, WORLD_TAGS[world.id] || "Python", lang)}
            </p>
            <h3 id={titleId} className="text-base font-semibold leading-snug text-slate-100">{world.title}</h3>
            <p className={`mt-1 flex items-center gap-1.5 text-xs ${STATUS_TONE[status]}`}>
              <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />
              {demoLocked ? fullGameLabel : plan?.states[status][lang]}
            </p>
            {unlocked && (
              <div className="mt-2.5">
                <p className="text-xs tabular-nums text-slate-300">
                  {ps.mainMissions}: {mainProgress.done}/{mainProgress.total}
                </p>
                <progress
                  aria-label={ps.mainMissions}
                  max={Math.max(mainProgress.total, 1)}
                  value={mainProgress.done}
                  className="mt-1 block h-1 w-full overflow-hidden rounded-full bg-slate-800 text-teal-400 [&::-moz-progress-bar]:bg-current [&::-webkit-progress-bar]:bg-slate-800 [&::-webkit-progress-value]:bg-current"
                />
                {(groups.side.length > 0 || groups.practice.length > 0) && (
                  <p className="mt-1.5 text-xs text-slate-400">
                    {ps.sideMissions(groups.side.length)} · {ps.practiceMissions(groups.practice.length)}
                  </p>
                )}
              </div>
            )}
            <p className="mb-3 mt-2.5 text-sm leading-relaxed text-slate-300">
              {unlocked && latest && !restored ? latest.text[lang].title : SECTOR_SUMMARIES[world.id]?.[lang] ?? world.lore}
              {unlocked && bossDefeated && (
                <span className="mt-1 block text-xs font-medium text-emerald-200">{t("bossDefeated")}</span>
              )}
            </p>
            <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-xs">
              {unlocked && <span className="tabular-nums text-slate-400">{completed}/{total} {t("mapChallengesCompleted")}</span>}
              <button
                type="button"
                aria-describedby={titleId}
                onClick={openSector}
                className="inline-flex items-center gap-1.5 font-medium text-[#f5e5c5] after:absolute after:inset-0 after:rounded-xl hover:underline focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-[#f5e5c5]"
              >
              {unlocked ? (
                <>
                  {completed === total ? t("revisit") : completed > 0 ? t("continueJourney") : t("openSector")}
                  <ChevronRight className="size-3.5" aria-hidden="true" />
                </>
              ) : (
                <span className="inline-flex items-start gap-1.5 text-left font-normal text-slate-200">
                  <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                  {demoLocked ? fullGameLabel : plan?.requirement[lang] ?? t("sealed")}
                </span>
              )}
              </button>
            </div>
          </div>
        </article>
      </li>
    );
  };

  return (
    <div className="min-h-dvh overflow-x-hidden bg-[#080f17] text-slate-100">      <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/60 backdrop-blur-md">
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
        <header id="tutorial-intro" className="mb-5">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-100 sm:text-4xl">{t("mapTitle")}</h1>
          <p className="mt-2 text-sm tabular-nums text-slate-300">
            {getCompletedCount()} {t("of")} {getTotalChallenges()} {t("mapChallengesCompleted")}
          </p>
        </header>
        <section id="tutorial-worlds" aria-labelledby="surface-route" className={DISTRICT_PANEL}>
          <img src="/assets/images/docks-city.webp" alt="" className={DISTRICT_BACKGROUND} />
          <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 id="surface-route" className="text-lg font-semibold text-slate-100">{lang === "en" ? "Surface sectors" : "Setores da superfície"}</h2>
            <DocksRadio entries={docksLog} />
          </header>
          <ol className="campaign-route" aria-label={lang === "en" ? "Surface route" : "Rota da superfície"}>
            {SURFACE_SECTORS.map(renderSector)}
          </ol>
        </section>

        <section
          id="tutorial-ds"
          aria-labelledby="data-science-title"
          className={`${DISTRICT_PANEL} mt-14 scroll-mt-28 sm:mt-16`}
        >
          <img src="/assets/images/mainframe.webp" alt="" loading="lazy" className={DISTRICT_BACKGROUND} />
          <header className="mb-6">
            <h2 id="data-science-title" className="text-2xl font-semibold tracking-tight text-slate-100 sm:text-3xl">
              {t("dsTitle")}
            </h2>
            <p className="mt-2 max-w-[64ch] text-sm leading-relaxed text-slate-300 sm:text-base">
              {dataScienceIntro}
            </p>
          </header>
          <ol className="campaign-route" aria-label={lang === "en" ? "Core route" : "Rota do Core"}>
            {CORE_SECTORS.map(renderSector)}
          </ol>
        </section>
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
