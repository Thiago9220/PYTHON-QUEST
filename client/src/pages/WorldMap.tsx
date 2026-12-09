import { AchievementIcon } from "@/components/AchievementIcon";
import { motion } from "framer-motion";
import { AlertTriangle, BookOpen, ChevronRight, GitBranch, Lock, LogOut, Settings, Star, HelpCircle, Container, Database, Wifi, ShieldAlert } from "lucide-react";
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
  const { level, title, progress } = getPlayerLevel();
  const localizedTitle = getLocalizedLevelTitle(title, lang);
  const unlockedAchievements = state.achievements.filter((a) => a.unlocked);
  const fullGameLabel = lang === "en" ? "Full game" : "Jogo completo";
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
          content: "The data science and machine learning sectors are advanced. The first one is open from the start, but it's best to get there with the Python basics down.",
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
          title: "Access Level",
          content: "XP and achievements raise your Operator rank and open new sectors.",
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
          content: "Os setores de ciência de dados e machine learning são de nível avançado. O primeiro já está aberto, mas o ideal é chegar lá com o Python básico em dia.",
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
          title: "Nível de Acesso",
          content: "XP e conquistas sobem sua patente de Operador e abrem novos setores.",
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

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-sky-500/30 overflow-x-hidden">
      {/* Cinematic Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {/* Subtle Sharp Background Image Layer */}
        <div
          className="absolute inset-0 z-0 bg-cover bg-center opacity-[0.15] blur-[4px]"
          style={{ backgroundImage: 'url("/assets/images/docks-city.webp")' }}
        />

        <div className="absolute inset-0 z-10 bg-[radial-gradient(circle_at_20%_30%,rgba(14,165,233,0.1),transparent_50%),radial-gradient(circle_at_80%_70%,rgba(16,185,129,0.08),transparent_50%)]" />

        <motion.div
          animate={{ opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 8, repeat: Infinity }}
          className="absolute -left-[10%] top-0 h-[500px] w-[500px] rounded-full bg-sky-500/10 blur-[120px] z-10"
        />

        <div className="absolute inset-0 opacity-[0.03] [background-image:linear-gradient(rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.1)_1px,transparent_1px)] [background-size:60px_60px] z-20" />
      </div>

      <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/60 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 md:px-6">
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

          <div className="flex items-center gap-3 md:gap-4">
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

            <div
              id="tutorial-profile"
              onClick={onOpenProfile}
              className="hidden sm:flex bg-white/5 hover:bg-white/10 pl-4 py-1 rounded-full border border-white/10 items-center shadow-sm gap-4 cursor-pointer transition-all hover:shadow-[0_0_15px_rgba(255,255,255,0.1)] backdrop-blur-md"
            >
              <div className="text-right hidden md:flex flex-col justify-center">
                <div className="text-[9px] uppercase font-black text-slate-400 tracking-widest mb-0.5">
                  {localizedTitle}
                </div>
                <div className="flex items-center justify-end gap-3">
                  <span className="text-[12px] font-black text-white tracking-tighter">
                    {state.totalXP.toLocaleString()} <span className="text-[8px] text-sky-400">XP</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-black text-sky-400 uppercase">LVL {level}</span>
                    <div className="w-16 h-1 bg-white/10 rounded-full overflow-hidden border border-white/5">
                      <motion.div className="h-full bg-gradient-to-r from-sky-400 to-emerald-400 shadow-[0_0_8px_rgba(56,189,248,0.5)]" animate={{ width: `${progress}%` }} />
                    </div>
                  </div>
                </div>
              </div>
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sky-600 to-emerald-600 flex items-center justify-center text-white font-black text-xs shadow-inner overflow-hidden border border-white/20">
                {user?.avatarUrl ? <img src={user.avatarUrl} alt={state.playerName} className="w-full h-full object-cover" /> : state.playerName.charAt(0).toUpperCase()}
              </div>
            </div>

            {!isSteamMode() && (
              <Button variant="ghost" size="icon" onClick={logout} className="h-9 w-9 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors">
                <LogOut className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-6 py-8 md:py-10">
        <div id="tutorial-intro" className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/20 text-[10px] font-black uppercase tracking-widest text-sky-400 mb-6 backdrop-blur-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
              {t("mainProtocol")}
            </div>
            <h1 id="tutorial-intro" className="text-2xl md:text-3xl font-black text-white mb-1 leading-tight tracking-tight">
              {t("accessGranted")} <span className="bg-gradient-to-r from-sky-400 to-cyan-400 bg-clip-text text-transparent">{state.playerName || t("operator")}</span>.
            </h1>
            <p className="text-slate-400 text-xs md:text-sm font-mono uppercase tracking-[0.2em] opacity-80">
              {t("journeyStatusPrefix")} <span className="text-white font-bold">{getCompletedCount()}</span> {t("of")} {getTotalChallenges()} {t("systemsCompromised")}
            </p>
          </div>
        </div>

        <div id="tutorial-worlds" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {WORLDS.filter((w) => !DS_WORLD_IDS.has(w.id)).map((rawWorld, idx) => {
            const world = getLocalizedWorld(rawWorld, lang);
            const unlocked = isWorldUnlocked(world.id);
            const total = world.challenges.length;
            const completed = world.challenges.filter((c) => isChallengeCompleted(c.id)).length;
            const completedAll = completed === total && total > 0;
            const worldProgress = total > 0 ? Math.round((completed / total) * 100) : 0;
            const themeColor = world.color || "#0ea5e9";

            return (
              <motion.div
                key={world.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1, ease: "easeOut" }}
                onClick={() => {
                  if (unlocked) {
                    onSelectWorld(world.id);
                  } else if (isDemoLocked(world.id) && onDemoLocked) {
                    onDemoLocked();
                  } else {
                    showLockedToast(world.unlockRequirement);
                  }
                }}
                className={`group relative rounded-[2.5rem] overflow-hidden border transition-all duration-500 ${unlocked
                    ? "glass-dark hover:-translate-y-2 cursor-pointer"
                    : "border-white/5 opacity-50 hover:border-white/20 cursor-pointer bg-slate-900/50"
                  }`}
                style={{
                  borderColor: unlocked ? `${themeColor}40` : undefined,
                  boxShadow: unlocked ? `0 10px 30px -10px ${themeColor}20` : undefined
                }}
              >
                <div className="h-48 relative overflow-hidden">
                  {/* World Background Image */}
                  {world.bgImage ? (
                    <img
                      src={world.bgImage}
                      alt={world.title}
                      className="absolute inset-0 w-full h-full object-cover object-right opacity-60 group-hover:scale-110 transition-transform duration-700"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-slate-900" />
                  )}

                  {/* Glowing overlay */}
                  <div
                    className="absolute inset-0 opacity-40 mix-blend-overlay"
                    style={{ backgroundImage: `radial-gradient(circle at 50% 120%, ${themeColor}, transparent 70%)` }}
                  />
                  {/* Holographic Overlays */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 mix-blend-overlay" style={{ backgroundImage: `linear-gradient(to top right, transparent, ${themeColor})` }} />

                  <div className="absolute top-5 left-5 inline-flex items-center gap-2 bg-slate-950/60 backdrop-blur-md border border-white/10 rounded-full px-3 py-1 shadow-sm">
                    <span className="h-1.5 w-1.5 rounded-full animate-pulse" style={{ backgroundColor: themeColor, boxShadow: `0 0 10px ${themeColor}` }} />
                    <span className="text-[9px] font-black uppercase tracking-widest text-slate-300">
                      {getLocalizedWorldTag(world.id, WORLD_TAGS[world.id] || "Python", lang)}
                    </span>
                  </div>

                  {!unlocked && (
                    <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm flex flex-col items-center justify-center">
                      <div className="bg-white/5 border border-white/10 p-4 rounded-2xl shadow-xl backdrop-blur-md">
                        <Lock className="w-6 h-6 text-slate-400" />
                      </div>
                      <span className="mt-3 text-slate-300 font-black text-[10px] uppercase tracking-[0.2em] bg-slate-900/80 border border-white/10 px-4 py-1.5 rounded-full">{lockedLabel(world.id, world.unlockRequirement)}</span>
                    </div>
                  )}

                </div>

                <div className="p-8 space-y-5 bg-slate-950/40">
                  <div>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <p className="min-w-0 truncate text-[9px] font-black uppercase tracking-[0.3em]" style={{ color: themeColor }}>{world.subtitle}</p>
                      {completedAll && (
                        <span className="inline-flex h-6 shrink-0 items-center gap-1.5 rounded-md border border-emerald-400/25 bg-emerald-400/10 px-2 text-[8px] font-black uppercase tracking-widest text-emerald-300">
                          <Star className="h-3 w-3 fill-emerald-300" />
                          {t("masterBadge")}
                        </span>
                      )}
                    </div>
                    <h3 className="text-2xl font-black text-white leading-tight group-hover:text-sky-300 transition-colors">{world.title}</h3>
                  </div>

                  <p className="text-slate-400 text-sm leading-relaxed line-clamp-3 font-medium h-[4.2rem]">
                    {world.lore}
                  </p>

                  <div className="space-y-3 pt-4">
                    <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-500">
                      <span>{t("progressLabel")}</span>
                      <span className="text-white">{completed}/{total} - {worldProgress}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${worldProgress}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className="h-full rounded-full shadow-[0_0_10px_rgba(255,255,255,0.3)]"
                        style={{ backgroundColor: themeColor }}
                      />
                    </div>
                  </div>

                  <div className="pt-4">
                    {unlocked ? (
                      <Button
                        className="w-full h-12 text-white rounded-xl font-black text-[10px] uppercase tracking-[0.2em] shadow-lg transition-all border group-hover:-translate-y-0.5"
                        style={{
                          backgroundColor: `${themeColor}20`,
                          borderColor: `${themeColor}40`,
                          color: themeColor
                        }}
                      >
                        {completed === 0 ? t("startChallenge") : completedAll ? t("revisit") : t("continueJourney")}
                        <ChevronRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    ) : (
                      <div className="text-center text-[10px] text-slate-600 font-black uppercase tracking-[0.2em] border-2 border-dashed border-white/10 rounded-xl h-12 flex items-center justify-center bg-white/5">
                        <Lock className="w-3 h-3 mr-2" /> {t("sealed")}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Data Science & Machine Learning */}
        <section id="tutorial-ds" className="mt-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-fuchsia-500/10 border border-fuchsia-500/20 text-[10px] font-black uppercase tracking-widest text-fuchsia-400 mb-6 backdrop-blur-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-fuchsia-400 animate-pulse" />
                {t("advancedProtocol")}
              </div>
              <h2 className="text-2xl md:text-3xl font-black text-white mb-1 leading-tight tracking-tight">
                {t("dsTitle")} <span className="bg-gradient-to-r from-fuchsia-400 to-amber-400 bg-clip-text text-transparent">{t("dsTitleHighlight")}</span>
              </h2>
              <p className="text-slate-400 text-xs md:text-sm font-mono uppercase tracking-[0.2em] opacity-80">
                {t("dsSubtitle")} <span className="text-amber-300 font-bold">{t("dsAdvancedLevel")}</span>
              </p>
              <div className="flex max-w-3xl items-start gap-3 rounded-xl border border-amber-400/25 bg-amber-400/5 px-4 py-3 backdrop-blur-sm">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <p className="text-xs md:text-sm leading-relaxed text-slate-300">{t("dsAdvancedNotice")}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {WORLDS.filter((w) => DS_WORLD_IDS.has(w.id)).map((rawWorld, idx) => {
              const world = getLocalizedWorld(rawWorld, lang);
              const unlocked = isWorldUnlocked(world.id);
              const total = world.challenges.length;
              const completed = world.challenges.filter((c) => isChallengeCompleted(c.id)).length;
              const completedAll = completed === total && total > 0;
              const worldProgress = total > 0 ? Math.round((completed / total) * 100) : 0;
              const themeColor = world.color || "#a78bfa";

              return (
                <motion.div
                  key={world.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1, ease: "easeOut" }}
                  onClick={() => {
                    if (unlocked) {
                      onSelectWorld(world.id);
                    } else if (isDemoLocked(world.id) && onDemoLocked) {
                      onDemoLocked();
                    } else {
                      showLockedToast(world.unlockRequirement);
                    }
                  }}
                  className={`group relative rounded-[2.5rem] overflow-hidden border transition-all duration-500 ${unlocked
                      ? "glass-dark hover:-translate-y-2 cursor-pointer"
                      : "border-white/5 opacity-50 hover:border-white/20 cursor-pointer bg-slate-900/50"
                    }`}
                  style={{
                    borderColor: unlocked ? `${themeColor}40` : undefined,
                    boxShadow: unlocked ? `0 10px 30px -10px ${themeColor}20` : undefined,
                  }}
                >
                  <div className="h-48 relative overflow-hidden">
                    {world.bgImage ? (
                      <img
                        src={world.bgImage}
                        alt={world.title}
                        className="absolute inset-0 w-full h-full object-cover object-right opacity-60 group-hover:scale-110 transition-transform duration-700"
                      />
                    ) : (
                      <div className="absolute inset-0 bg-slate-900" />
                    )}

                    <div
                      className="absolute inset-0 opacity-40 mix-blend-overlay"
                      style={{ backgroundImage: `radial-gradient(circle at 50% 120%, ${themeColor}, transparent 70%)` }}
                    />
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 mix-blend-overlay" style={{ backgroundImage: `linear-gradient(to top right, transparent, ${themeColor})` }} />

                    <div className="absolute top-5 left-5 inline-flex items-center gap-2 bg-slate-950/60 backdrop-blur-md border border-white/10 rounded-full px-3 py-1 shadow-sm">
                      <span className="h-1.5 w-1.5 rounded-full animate-pulse" style={{ backgroundColor: themeColor, boxShadow: `0 0 10px ${themeColor}` }} />
                      <span className="text-[9px] font-black uppercase tracking-widest text-slate-300">
                        {getLocalizedWorldTag(world.id, WORLD_TAGS[world.id] || "Python", lang)}
                      </span>
                    </div>

                    <div className="absolute top-5 right-5 rounded-full border border-amber-400/30 bg-slate-950/70 px-2.5 py-1 text-[8px] font-black uppercase tracking-widest text-amber-300 backdrop-blur-md">
                      {t("advancedBadge")}
                    </div>

                    {!unlocked && (
                      <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm flex flex-col items-center justify-center">
                        <div className="bg-white/5 border border-white/10 p-4 rounded-2xl shadow-xl backdrop-blur-md">
                          <Lock className="w-6 h-6 text-slate-400" />
                        </div>
                        <span className="mt-3 text-slate-300 font-black text-[10px] uppercase tracking-[0.2em] bg-slate-900/80 border border-white/10 px-4 py-1.5 rounded-full">{lockedLabel(world.id, world.unlockRequirement)}</span>
                      </div>
                    )}

                  </div>

                  <div className="p-8 space-y-5 bg-slate-950/40">
                    <div>
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <p className="min-w-0 truncate text-[9px] font-black uppercase tracking-[0.3em]" style={{ color: themeColor }}>{world.subtitle}</p>
                        {completedAll && (
                          <span className="inline-flex h-6 shrink-0 items-center gap-1.5 rounded-md border border-emerald-400/25 bg-emerald-400/10 px-2 text-[8px] font-black uppercase tracking-widest text-emerald-300">
                            <Star className="h-3 w-3 fill-emerald-300" />
                            {t("masterBadge")}
                          </span>
                        )}
                      </div>
                      <h3 className="text-2xl font-black text-white leading-tight group-hover:text-sky-300 transition-colors">{world.title}</h3>
                    </div>

                    <p className="text-slate-400 text-sm leading-relaxed line-clamp-3 font-medium h-[4.2rem]">
                      {world.lore}
                    </p>

                    <div className="space-y-3 pt-4">
                      <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-500">
                        <span>{t("progressLabel")}</span>
                        <span className="text-white">{completed}/{total} - {worldProgress}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${worldProgress}%` }}
                          transition={{ duration: 1, ease: "easeOut" }}
                          className="h-full rounded-full shadow-[0_0_10px_rgba(255,255,255,0.3)]"
                          style={{ backgroundColor: themeColor }}
                        />
                      </div>
                    </div>

                    <div className="pt-4">
                      {unlocked ? (
                        <Button
                          className="w-full h-12 text-white rounded-xl font-black text-[10px] uppercase tracking-[0.2em] shadow-lg transition-all border group-hover:-translate-y-0.5"
                          style={{
                            backgroundColor: `${themeColor}20`,
                            borderColor: `${themeColor}40`,
                            color: themeColor,
                          }}
                        >
                          {completed === 0 ? t("startChallenge") : completedAll ? t("revisit") : t("continueJourney")}
                          <ChevronRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                        </Button>
                      ) : (
                        <div className="text-center text-[10px] text-slate-600 font-black uppercase tracking-[0.2em] border-2 border-dashed border-white/10 rounded-xl h-12 flex items-center justify-center bg-white/5">
                          <Lock className="w-3 h-3 mr-2" /> {t("sealed")}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>
      </main>

      <Codex isOpen={isCodexOpen} onClose={() => setIsCodexOpen(false)} />
      <AchievementsModal isOpen={isAchievementsOpen} onClose={() => setIsAchievementsOpen(false)} />
      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
      <TutorialTour steps={TOUR_STEPS} isOpen={showTour} onClose={handleFinishTour} />
    </div>
  );
}
