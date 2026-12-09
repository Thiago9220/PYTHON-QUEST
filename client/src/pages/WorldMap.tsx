import { AchievementIcon } from "@/components/AchievementIcon";
import { motion } from "framer-motion";
import { BookOpen, ChevronRight, GitBranch, Lock, LogOut, Settings, Star, HelpCircle, Container, Database, Wifi, ShieldAlert } from "lucide-react";
import { VolumeControl } from "@/components/VolumeControl";
import { useGame } from "@/contexts/GameContext";
import { WORLDS } from "@/lib/challenges";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { getLocalizedLevelTitle, getLocalizedWorld, getLocalizedWorldTag } from "@/lib/i18n/localize";
import { isDemoLocked, isSteamMode } from "@/lib/platform";
import { Codex } from "@/components/Codex";
import { AchievementsModal } from "@/components/AchievementsModal";
import { SettingsModal } from "@/components/SettingsModal";
import TutorialTour, { TourStep } from "@/components/TutorialTour";
import { useState, useEffect } from "react";
import { toast } from "sonner";

const WORLD_TAGS: Record<string, string> = {
  "vila-variaveis": "print, variáveis, strings",
  "vale-condicoes": "if, else",
  "montanha-loops": "for, range",
  "floresta-funcoes": "def, parâmetros",
  "ninho-listas": "listas, matrizes",
  "cripta-dicionarios": "dicionários, chave-valor",
  "fortaleza-oop": "classes, objetos, POO",
  "bunker-excecoes": "try, except, módulos",
  "refinaria-dados": "pandas, numpy",
  "sala-comando-visual": "matplotlib, seaborn",
  "laboratorio-neural": "scikit-learn, ml",
  "nucleo-sintetico": "tensorflow, pytorch",
  "camara-probabilidades": "scipy, statsmodels",
  "cronograma-temporal": "arima, prophet",
  "sintetizador-linguagem": "nltk, spacy, transformers",
  "oraculo-generativo": "openai, langchain, rag",
};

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
  const { level, title } = getPlayerLevel();
  const localizedTitle = getLocalizedLevelTitle(title, lang);
  const unlockedAchievements = state.achievements.filter((a) => a.unlocked);
  const fullGameLabel = lang === "en" ? "Full game" : "Jogo completo";
  const dataScienceIntro = t(isDemoLocked("refinaria-dados") ? "dsDemoNotice" : "dsStart");
  const lockedLabel = (worldId: string, xpRequired: number) =>
    isDemoLocked(worldId) ? fullGameLabel : `${xpRequired.toLocaleString()} ${t("xpRequired")}`;
  const [isCodexOpen, setIsCodexOpen] = useState(false);
  const [isAchievementsOpen, setIsAchievementsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showTour, setShowTour] = useState(false);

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
          content: "Git, Docker, network and CyberSec simulators. You type the commands in a simulated terminal, with nothing to install.",
        },
        {
          targetId: "tutorial-codex",
          title: "Codex",
          content: "The Codex has a reference for every command and concept in the game. Open it whenever you need.",
        },
        {
          targetId: "tutorial-profile",
          title: "Your level and XP",
          content: "XP raises your level. If a sector is locked by XP, its card shows how much you need.",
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
          content: "Simuladores de Git, Docker, Redes e CyberSec. Você digita os comandos num terminal simulado, sem instalar nada.",
        },
        {
          targetId: "tutorial-codex",
          title: "Codex",
          content: "O Codex reúne a referência de todos os comandos e conceitos do jogo. Abra quando precisar.",
        },
        {
          targetId: "tutorial-profile",
          title: "Seu nível e XP",
          content: "O XP faz seu nível subir. Se um setor estiver bloqueado por XP, o mapa mostra quanto você precisa acumular.",
        },
      ];

  const handleFinishTour = () => {
    setShowTour(false);
    if (!state.hasSeenTutorial) dispatch({ type: "COMPLETE_TUTORIAL" });
  };

  const showLockedToast = (xpRequired: number) => {
    toast.custom(
      (toastId) => (
        <div
          onClick={() => toast.dismiss(toastId)}
          className="flex min-w-[320px] cursor-pointer items-start gap-3 rounded-xl border border-rose-400/40 bg-slate-950/95 px-4 py-3 shadow-[0_0_30px_rgba(244,63,94,0.2)] backdrop-blur-xl"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-rose-400/30 bg-rose-400/10">
            <Lock className="w-4 h-4 text-rose-400" />
          </div>
          <div className="flex-1 leading-tight">
            <div className="text-[10px] font-black uppercase tracking-[0.25em] text-rose-400 mb-1">
              {lang === "en" ? "// Access Denied" : "// Acesso Negado"}
            </div>
            <div className="text-sm font-black text-white mb-0.5">
              {lang === "en" ? "Sector Locked" : "Setor Bloqueado"}
            </div>
            <div className="text-[11px] font-mono text-slate-400">
              {lang === "en" ? (
                <>Requires <span className="text-rose-300 font-bold">{xpRequired.toLocaleString()} XP</span> to breach this core.</>
              ) : (
                <>Requer <span className="text-rose-300 font-bold">{xpRequired.toLocaleString()} XP</span> para invadir este núcleo.</>
              )}
            </div>
          </div>
        </div>
      ),
      { duration: 3500 }
    );
  };

  const renderSector = (rawWorld: World) => {
    const world = getLocalizedWorld(rawWorld, lang);
    const unlocked = isWorldUnlocked(world.id);
    const demoLocked = isDemoLocked(world.id);
    const total = world.challenges.length;
    const completed = world.challenges.filter((challenge) => isChallengeCompleted(challenge.id)).length;
    const titleId = "map-sector-" + world.id;

    const openSector = () => {
      if (unlocked) onSelectWorld(world.id);
      else if (demoLocked && onDemoLocked) onDemoLocked();
      else showLockedToast(world.unlockRequirement);
    };

    return (
      <article key={world.id} className="relative flex min-w-0 flex-col overflow-hidden rounded-lg border border-slate-700/80 bg-slate-900">
        <div className="aspect-video overflow-hidden bg-slate-800">
          {world.bgImage && (
            <img src={world.bgImage} alt="" loading="lazy" className={unlocked ? "size-full object-cover" : "size-full object-cover opacity-65"} />
          )}
        </div>
        <div className="flex flex-1 flex-col px-4 pb-4 pt-3">
          <p className="mb-1 text-xs text-slate-400">
            {getLocalizedWorldTag(world.id, WORLD_TAGS[world.id] || "Python", lang)}
          </p>
          <h3 id={titleId} className="text-lg font-semibold leading-snug text-slate-100">{world.title}</h3>
          <p className="mb-4 mt-2 line-clamp-3 text-sm leading-relaxed text-slate-300">{world.lore}</p>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-slate-700/70 pt-3 text-xs">
            <span className="tabular-nums text-slate-400">{completed}/{total} {t("mapChallengesCompleted")}</span>
            <button
              type="button"
              aria-describedby={titleId}
              onClick={openSector}
              className="inline-flex items-center gap-1.5 font-medium text-[#f5e5c5] after:absolute after:inset-0 after:rounded-lg hover:underline focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-[#f5e5c5]"
            >
              {unlocked ? (
                <>
                  {completed === total ? t("revisit") : completed > 0 ? t("continueJourney") : t("openSector")}
                  <ChevronRight className="size-3.5" aria-hidden="true" />
                </>
              ) : (
                <>
                  <Lock className="size-3.5" aria-hidden="true" />
                  {lockedLabel(world.id, world.unlockRequirement)}
                </>
              )}
            </button>
          </div>
        </div>
      </article>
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
              alt="Python Quest"
              className="h-9 w-9 shrink-0 rounded-xl object-cover shadow-[0_0_20px_rgba(14,165,233,0.45)] ring-1 ring-cyan-300/25 transition-all duration-300 group-hover:scale-110 group-hover:shadow-[0_0_30px_rgba(14,165,233,0.8)]"
            />
            <div className="flex flex-col items-start leading-none">
              <span className="text-[8px] font-black uppercase tracking-[0.35em] text-sky-400/80">// initd</span>
              <span className="text-xl font-black tracking-tight bg-gradient-to-r from-white via-sky-100 to-cyan-300 bg-clip-text text-transparent group-hover:from-sky-300 group-hover:to-emerald-300 transition-all mt-0.5">Python Quest</span>
            </div>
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
              <span className="text-xs font-black text-white">{unlockedAchievements.length}/{state.achievements.length}</span>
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
              <span className="hidden text-right text-xs sm:block">
                <span className="block font-semibold">{localizedTitle}</span>
                <span className="block whitespace-nowrap text-slate-400 tabular-nums">
                  {lang === "en" ? "Level" : "Nível"} {level} · {state.totalXP.toLocaleString()} XP
                </span>
              </span>
              <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-full border border-slate-600 bg-slate-800 text-xs font-semibold">
                {user?.avatarUrl
                  ? <img src={user.avatarUrl} alt="" className="size-full object-cover" />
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
        <header id="tutorial-intro" className="mb-6">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-100 sm:text-4xl">{t("mapTitle")}</h1>
          <p className="mt-2 text-sm tabular-nums text-slate-300">
            {getCompletedCount()} {t("of")} {getTotalChallenges()} {t("mapChallengesCompleted")}
          </p>
        </header>
        <div id="tutorial-worlds" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {WORLDS.filter((world) => !DS_WORLD_IDS.has(world.id)).map(renderSector)}
        </div>

        <section
          id="tutorial-ds"
          aria-labelledby="data-science-title"
          className="mt-14 scroll-mt-28 border-t border-slate-800 pt-7 sm:mt-16 sm:pt-9"
        >
          <header className="mb-6">
            <h2 id="data-science-title" className="text-2xl font-semibold tracking-tight text-slate-100 sm:text-3xl">
              {t("dsTitle")}
            </h2>
            <p className="mt-2 max-w-[64ch] text-sm leading-relaxed text-slate-300 sm:text-base">
              {dataScienceIntro}
            </p>
          </header>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {WORLDS.filter((world) => DS_WORLD_IDS.has(world.id)).map(renderSector)}
          </div>
        </section>
      </main>      <Codex isOpen={isCodexOpen} onClose={() => setIsCodexOpen(false)} />
      <AchievementsModal isOpen={isAchievementsOpen} onClose={() => setIsAchievementsOpen(false)} />
      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
      <TutorialTour steps={TOUR_STEPS} isOpen={showTour} onClose={handleFinishTour} />
    </div>
  );
}
