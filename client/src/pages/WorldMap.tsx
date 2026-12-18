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
import { getMainProgress, getSectorStatus } from "@/lib/progression/rules";
import { getChallengeSkills, SKILLS } from "@/lib/progression/skills";
import { progressionStrings } from "@/lib/progression/strings";
import type { SectorStatus } from "@/lib/progression/types";
import { usePlayMode, useShowXp } from "@/lib/progression/preferences";
import { getLocalizedLevelTitle, getLocalizedWorld } from "@/lib/i18n/localize";
import { hasCyberSecLab, isDemoLocked, isSteamMode } from "@/lib/platform";
import { Codex } from "@/components/Codex";
import { DataScienceReadinessDialog } from "@/components/DataScienceReadinessDialog";
import { DocksRadio } from "@/components/DocksRadio";
import { DevPanel } from "@/components/DevPanel";
import { AchievementsModal } from "@/components/AchievementsModal";
import { SettingsModal } from "@/components/SettingsModal";
import TutorialTour, { TourStep } from "@/components/TutorialTour";
import { CityMap, StateGlyph, sectorDetail, type MapSector } from "@/components/CityMap";
import { useState, useEffect } from "react";
import { SECTOR_ROLES, SECTOR_SUMMARIES } from "@/lib/sectorSummaries";
import { MARKER_LABELS, getMarkerState, type MarkerState } from "@/lib/cityNetwork";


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

const SURFACE_SECTORS = WORLDS.filter((world) => !DS_WORLD_IDS.has(world.id));
const CORE_SECTORS = WORLDS.filter((world) => DS_WORLD_IDS.has(world.id));
/** Ordem da campanha: superfície, depois o Core. */
const ROUTE = [...SURFACE_SECTORS, ...CORE_SECTORS];
const RECOMMENDED_PYTHON_CHALLENGES = 20;

/** Cor do estado no painel: a mesma da placa do setor no mapa. */
const STATE_TONE: Record<MarkerState, string> = {
  restored: "text-[#e3a857]",
  available: "text-[#e5e6da]",
  "in-progress": "text-[#e5e6da]",
  blocked: "text-[#aeb7b2]",
  unknown: "text-[#8a918d]",
};

/**
 * Cabeçalho do mapa: o ato da história em que o jogador está (docs/historia.md).
 * A contagem técnica de desafios fica no perfil.
 */
const ACTS = {
  pt: [
    { label: "Ato I", title: "A Invasão", network: "Rede de serviço da superfície", unit: "setores restaurados" },
    { label: "Ato II", title: "A Mente da Máquina", network: "Rede do Core", unit: "instalações restauradas" },
  ],
  en: [
    { label: "Act I", title: "The Invasion", network: "Surface service grid", unit: "sectors restored" },
    { label: "Act II", title: "The Machine's Mind", network: "Core network", unit: "facilities restored" },
  ],
};

const PANEL_TEXT = {
  pt: {
    surface: "Superfície",
    situation: "Situação atual",
    evidence: "Última evidência",
    outcome: "Resultado",
    objective: "Próximo objetivo",
    concepts: "Conceitos",
    access: "Acesso",
    fullGameNote: "Este setor faz parte do jogo completo.",
    of: "de",
  },
  en: {
    surface: "Surface",
    situation: "Current situation",
    evidence: "Latest evidence",
    outcome: "Outcome",
    objective: "Next objective",
    concepts: "Concepts",
    access: "Access",
    fullGameNote: "This sector is part of the full game.",
    of: "of",
  },
};

/** Barra de missões principais em segmentos, um por missão. */
function MissionGauge({ done, total }: { done: number; total: number }) {
  if (total <= 0) return null;
  if (total > 24) {
    return (
      <div aria-hidden="true" className="mt-2 h-1.5 bg-[#252b29]">
        <div className="h-full bg-[#e5e6da]" style={{ width: `${(done / total) * 100}%` }} />
      </div>
    );
  }
  return (
    <div aria-hidden="true" className="mt-2 flex h-1.5 gap-[3px]">
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`flex-1 ${i < done ? "bg-[#e5e6da]" : "bg-[#252b29]"}`} />
      ))}
    </div>
  );
}

type Props = {
  onSelectWorld: (worldId: string) => void;
  onOpenProfile: () => void;
  onOpenGitSimulator: () => void;
  onOpenDockerSimulator: () => void;
  onOpenNetworkSimulator: () => void;
  onOpenCyberSecSimulator: () => void;
  /** Demo: o jogador clicou num setor do jogo completo. */
  onDemoLocked?: () => void;
  /** Logo: abre o menu principal (Steam). Na web o mapa já é o início. */
  onOpenMainMenu?: () => void;
};

export default function WorldMap({ onSelectWorld, onOpenProfile, onOpenGitSimulator, onOpenDockerSimulator, onOpenNetworkSimulator, onOpenCyberSecSimulator, onDemoLocked, onOpenMainMenu }: Props) {
  const {
    state,
    dispatch,
    getPlayerLevel,
    isWorldUnlocked,
    isChallengeCompleted,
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

  const statusById = new Map(sectors.map((sector) => [sector.world.id, sector.status]));
  const markerState = ({ status, plan }: SectorView): MarkerState =>
    getMarkerState(status, plan?.unlock.kind === "milestone" ? statusById.get(plan.unlock.worldId) : undefined);
  /** S-01 a S-08 na superfície, C-01 a C-08 no Core: o mesmo código no mapa e no painel. */
  const sectorCode = (rawWorld: World) => {
    const surfaceIndex = SURFACE_SECTORS.indexOf(rawWorld);
    const index = surfaceIndex >= 0 ? surfaceIndex : CORE_SECTORS.indexOf(rawWorld);
    return `${surfaceIndex >= 0 ? "S" : "C"}-${String(index + 1).padStart(2, "0")}`;
  };

  // Setor em andamento: o primeiro da rota que está aberto e ainda não foi restaurado.
  const currentSector =
    sectors.find((sector) => sector.unlocked && sector.status !== "restored") ??
    sectors.filter((sector) => sector.unlocked).pop() ??
    sectors[0];
  const selectedSector = sectors.find((sector) => sector.world.id === selectedId) ?? currentSector;
  const mapSectors: MapSector[] = sectors.map((sector) => ({
    id: sector.world.id,
    title: sector.world.title,
    code: sectorCode(sector.rawWorld),
    status: sector.status,
    state: markerState(sector),
    statusLabel: sector.statusLabel,
    progress: sector.main.total > 0 ? sector.main.done / sector.main.total : 0,
  }));

  // Ato da história: o Core só vira a frente principal depois da superfície.
  const inCore = CORE_SECTORS.includes(currentSector.rawWorld);
  const act = ACTS[lang][inCore ? 1 : 0];
  const actSectors = inCore ? CORE_SECTORS : SURFACE_SECTORS;
  const actRestored = sectors.filter(
    (sector) => actSectors.includes(sector.rawWorld) && sector.status === "restored",
  ).length;
  const text = PANEL_TEXT[lang];

  const renderPanel = (sector: SectorView) => {
    const { rawWorld, world, unlocked, demoLocked, plan, status, statusLabel, main } = sector;
    const state = markerState(sector);
    const surface = SURFACE_SECTORS.includes(rawWorld);
    const thumbnail = sectorDetail(world.id) ?? world.bgImage;
    const total = world.challenges.length;
    const completed = world.challenges.filter((challenge) => isChallengeCompleted(challenge.id)).length;
    const { latest, next } = getSectorStory(world.id, isChallengeCompleted);
    const restored = status === "restored";
    const role = SECTOR_ROLES[world.id]?.[lang];
    const nextChallenge = unlocked && !restored && next
      ? rawWorld.challenges.find(({ id }) => id === next.challengeId)
      : undefined;
    const skills = nextChallenge ? getChallengeSkills(nextChallenge) : [];
    const concepts = SKILLS.filter(({ id }) => skills.includes(id)).map(({ label }) => label[lang]);

    // Situação: o resultado quando restaurado, o último avanço da investigação
    // quando aberto, e a chamada do setor quando ainda fechado.
    const situation = restored && plan
      ? {
          label: text.outcome,
          headline: plan.milestone.title[lang],
          quote: plan.milestone.reward.text[lang],
          speaker: [plan.milestone.reward.speaker, plan.milestone.reward.title[lang]].filter(Boolean).join(" · "),
        }
      : unlocked && latest
        ? { label: text.evidence, headline: latest.text[lang].title, quote: latest.text[lang].reply, speaker: latest.speaker }
        : { label: text.situation, headline: null, quote: SECTOR_SUMMARIES[world.id]?.[lang] ?? world.lore, speaker: null };
    const objective = restored
      ? null
      : unlocked
        ? next && { label: text.objective, body: next.text[lang].objective }
        : demoLocked
          ? { label: text.access, body: text.fullGameNote }
          : { label: text.access, body: plan?.requirement[lang] ?? t("sealed") };

    return (
      <aside
        aria-labelledby="map-sector-title"
        className="flex min-w-0 flex-col border border-[#3c443d] bg-[#111716] xl:w-[clamp(320px,22vw,520px)] xl:shrink-0 xl:overflow-hidden xl:border-y-0 xl:border-r-0"
      >
        {/* 1. Identificação */}
        <div className="flex shrink-0 items-center gap-2.5 border-b border-[#3c443d] px-4 py-2.5 font-['Quest_Archive'] text-[13px] uppercase leading-none tracking-[0.08em]">
          <span className="bg-[#d1b076] px-1.5 py-1 tabular-nums text-[#111716]">{sectorCode(rawWorld)}</span>
          <span className="min-w-0 truncate text-[#aeb7b2]">
            {surface ? text.surface : "Core"}
            {role && <> · {role}</>}
          </span>
        </div>

        {/* 2. Ilustração do lugar */}
        <div className="aspect-[16/9] shrink-0 overflow-hidden border-b border-[#3c443d] bg-[#0b0d0d] xl:aspect-auto xl:h-[clamp(7.5rem,24vh,19rem)]">
          {thumbnail && (
            <img
              src={thumbnail}
              alt=""
              decoding="async"
              className={`size-full object-cover ${unlocked ? "opacity-100" : "opacity-80 saturate-50"}`}
            />
          )}
        </div>

        <div className="flex flex-col gap-3.5 px-4 py-3.5 xl:min-h-0 xl:flex-1 xl:overflow-y-auto">
          {/* 3. Nome e 4. estado operacional */}
          <div>
            <h2
              id="map-sector-title"
              className="font-['Quest_Archive'] text-[28px] uppercase leading-[0.95] tracking-[0.02em] text-[#e5e6da]"
            >
              {world.title}
            </h2>
            <p className={`mt-2 flex items-center gap-2 text-sm ${STATE_TONE[state]}`}>
              <StateGlyph state={state} className="size-3.5 shrink-0" />
              <span className="font-['Quest_Archive'] text-[13px] uppercase tracking-[0.08em]">
                {MARKER_LABELS[lang][state]}
              </span>
              {statusLabel && (
                <>
                  <span aria-hidden="true" className="text-[#3c443d]">/</span>
                  <span className="min-w-0">{statusLabel}</span>
                </>
              )}
            </p>
          </div>

          {/* 5. Situação narrativa */}
          <section className="border-t border-[#3c443d] pt-3">
            <h3 className="font-['Quest_Archive'] text-[12px] uppercase tracking-[0.14em] text-[#aeb7b2]">
              {situation.label}
            </h3>
            {situation.headline && (
              <p className="mt-1.5 text-[15px] font-medium leading-snug text-[#e5e6da]">{situation.headline}</p>
            )}
            <p
              className={`mt-1.5 text-sm leading-relaxed text-[#c9ccc4] ${situation.speaker ? "border-l-2 border-[#3c443d] pl-3" : ""}`}
            >
              {situation.quote}
            </p>
            {situation.speaker && <p className="mt-1 pl-3.5 text-xs text-[#aeb7b2]">{situation.speaker}</p>}
          </section>

          {/* 6. Objetivo disponível */}
          {objective && (
            <section>
              <h3 className="font-['Quest_Archive'] text-[12px] uppercase tracking-[0.14em] text-[#aeb7b2]">
                {objective.label}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#e5e6da]">{objective.body}</p>
              {concepts.length > 0 && (
                <p className="mt-2 text-xs text-[#aeb7b2]">
                  <span className="mr-1.5 font-['Quest_Archive'] text-[13px] uppercase tracking-[0.08em] text-[#d1b076]">{text.concepts}</span>
                  {concepts.join(" · ")}
                </p>
              )}
            </section>
          )}
        </div>

        {/* 7. Progresso essencial e 8. ação principal */}
        {(unlocked || (demoLocked && onDemoLocked)) && (
          <div className="shrink-0 border-t border-[#3c443d] bg-[#111716] px-4 pb-14 pt-3.5">
            {/* pb-14: faixa da barra do sistema (Pomodoro e, na Steam, os controles), fixa no canto. */}
            {unlocked && main.total > 0 && (
              <div className="mb-3.5">
                <p className="flex items-baseline justify-between gap-3 text-xs text-[#aeb7b2]">
                  <span>{ps.mainMissions}</span>
                  <span className="tabular-nums text-[#e5e6da]">
                    {main.done} {text.of} {main.total}
                  </span>
                </p>
                <MissionGauge done={main.done} total={main.total} />
              </div>
            )}
            {unlocked ? (
              <button
                type="button"
                onClick={() => openSector(rawWorld)}
                className="inline-flex w-full items-center justify-center gap-1.5 bg-[#e5e6da] px-4 py-2.5 text-sm font-semibold text-[#111716] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e5e6da]"
              >
                {completed === total ? t("revisit") : completed > 0 ? t("continueJourney") : t("openSector")}
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>
            ) : demoLocked && onDemoLocked ? (
              <button
                type="button"
                onClick={onDemoLocked}
                className="inline-flex w-full items-center justify-center gap-1.5 border border-[#d1b076]/70 px-4 py-2.5 text-sm font-semibold text-[#e9d3a6] transition-colors hover:bg-[#d1b076]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d1b076]"
              >
                <Lock className="size-3.5" aria-hidden="true" />
                {fullGameLabel}
              </button>
            ) : null}
          </div>
        )}
      </aside>
    );
  };

  return (
    // ops-theme: o volume, o tour e o foco dos botões (componentes compartilhados) seguem a paleta da cidade.
    <div className="ops-theme flex min-h-dvh flex-col overflow-x-hidden bg-[#0a0d0d] text-slate-100 xl:h-dvh xl:overflow-hidden">
      {/* z-50: acima dos cartões do mapa (z-40), para o volume e a barra fixa não ficarem por baixo deles. */}
      <header className="sticky top-0 z-50 shrink-0 border-b border-[#3c443d] bg-[#0c1010]">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2 md:px-5">
          <button
            className="group flex items-center gap-3"
            onClick={onOpenMainMenu}
            disabled={!onOpenMainMenu}
          >
            <img
              src="/assets/images/python-protocol-mark.png"
              alt=""
              className="size-8 shrink-0 object-contain"
            />
            <span className="font-['Quest_Archive'] text-[17px] uppercase tracking-[0.08em] text-[#e5e6da]">Python Quest</span>
          </button>

          <div className="flex flex-wrap items-center gap-2 md:gap-3">
            <div className="mr-2 hidden items-center border border-[#3c443d] bg-[#111716] p-0.5 sm:flex">
              <Button variant="ghost" size="icon" onClick={() => setShowTour(true)} className="h-8 w-8 rounded-sm text-[#aeb7b2] hover:bg-white/5 hover:text-[#e5e6da]" title={lang === "en" ? "Tutorial" : "Tutorial"}>
                <HelpCircle className="w-4 h-4" />
              </Button>
              <VolumeControl isMuted={state.isMuted} onToggleMute={() => dispatch({ type: "TOGGLE_MUTE" })} />
              <Button id="tutorial-codex" variant="ghost" size="icon" onClick={() => setIsCodexOpen(true)} className="h-8 w-8 rounded-sm text-[#aeb7b2] hover:bg-white/5 hover:text-[#e5e6da]" title={lang === "en" ? "Python Guide" : "Guia Python"}>
                <BookOpen className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => setIsSettingsOpen(true)} className="h-8 w-8 rounded-sm text-[#aeb7b2] hover:bg-white/5 hover:text-[#e5e6da]" title={t("settingsTooltip")}>
                <Settings className="w-4 h-4" />
              </Button>
            </div>

            <button
              onClick={() => setIsAchievementsOpen(true)}
              aria-label={t("achievementsTooltip")}
              className="flex items-center gap-2 border border-[#3c443d] bg-[#111716] px-3 py-1.5 transition-colors hover:border-[#8a918d]"
            >
              <AchievementIcon className="size-4 text-[#d1b076]" />
              <span className="text-xs font-semibold tabular-nums text-[#e5e6da]">{unlockedAchievements.length}/{listedAchievements.length}</span>
            </button>

            <div id="tutorial-simulators" className="flex items-center gap-2">
              <Button
                id="tutorial-git"
                variant="ghost"
                size="icon"
                onClick={onOpenGitSimulator}
                className="h-9 w-9 rounded-sm border border-[#3c443d] text-[#aeb7b2] transition-colors hover:bg-white/5 hover:text-[#e5e6da]"
                title={lang === "en" ? "Learn Git & GitHub" : "Aprender Git & GitHub"}
              >
                <GitBranch className="w-4 h-4" />
              </Button>

              <Button
                id="tutorial-docker"
                variant="ghost"
                size="icon"
                onClick={onOpenDockerSimulator}
                className="h-9 w-9 rounded-sm border border-[#3c443d] text-[#aeb7b2] transition-colors hover:bg-white/5 hover:text-[#e5e6da]"
                title={lang === "en" ? "Learn Docker" : "Aprender Docker"}
              >
                <Container className="w-4 h-4" />
              </Button>

              <Button
                id="tutorial-network"
                variant="ghost"
                size="icon"
                onClick={onOpenNetworkSimulator}
                className="h-9 w-9 rounded-sm border border-[#3c443d] text-[#aeb7b2] transition-colors hover:bg-white/5 hover:text-[#e5e6da]"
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
                  className="h-9 w-9 rounded-sm border border-[#3c443d] text-[#aeb7b2] transition-colors hover:bg-white/5 hover:text-[#e5e6da]"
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
                className="h-9 w-9 rounded-sm border border-[#3c443d] text-[#aeb7b2] transition-colors hover:bg-white/5 hover:text-[#e5e6da]"
                title={lang === "en" ? "Learn SQL (Query Quest)" : "Aprender SQL (Query Quest)"}
              >
                <a href="https://queryquest.com.br/" target="_blank" rel="noopener noreferrer">
                  <Database className="w-4 h-4" />
                </a>
              </Button>
            )}

            <div className="mx-1 hidden h-8 w-px bg-[#3c443d] md:block" />

            <button
              id="tutorial-profile"
              type="button"
              onClick={onOpenProfile}
              aria-label={lang === "en" ? "Open profile" : "Abrir perfil"}
              className="inline-flex items-center gap-2 rounded-sm px-1 py-0.5 text-[#e5e6da] transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-[#d1b076] sm:px-2"
            >
              {showXp && <span className="hidden text-right text-xs sm:block">
                <span className="block font-semibold">{localizedTitle}</span>
                <span className="block whitespace-nowrap text-[#aeb7b2] tabular-nums">
                  {lang === "en" ? "Level" : "Nível"} {level} · {formatNumber(state.totalXP, lang)} XP
                </span>
              </span>}
              <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-sm border border-[#3c443d] bg-[#1a201f] text-xs font-semibold">
                {user?.avatarUrl
                  ? <img src={user.avatarUrl} alt="" className="size-full object-cover" />
                  : user?.avatarEmoji?.startsWith("/")
                    ? <img src={user.avatarEmoji} alt="" className="size-full object-cover" />
                    : (state.playerName || t("operator")).charAt(0).toUpperCase()}
              </span>
            </button>

            {!isSteamMode() && (
              <Button variant="ghost" size="icon" onClick={logout} className="h-9 w-9 rounded-sm text-[#8a918d] transition-colors hover:bg-white/5 hover:text-[#e5e6da]">
                <LogOut className="w-4 h-4" />
              </Button>
            )}
            {import.meta.env.DEV && <DevPanel inToolbar />}
          </div>
        </div>
      </header>

      <main className="flex flex-1 flex-col gap-4 p-4 sm:p-5 xl:min-h-0 xl:flex-row xl:gap-0 xl:p-0">
        <CityMap
          id="tutorial-worlds"
          coreId="tutorial-ds"
          label={lang === "en" ? "City sectors" : "Setores da cidade"}
          sectors={mapSectors}
          selectedId={selectedSector.world.id}
          currentId={currentSector.world.id}
          onSelect={setSelectedId}
          fill
          className="xl:min-h-0 xl:flex-1"
        >
          <header
            id="tutorial-intro"
            className="z-40 border border-l-2 border-[#3c443d] border-l-[#d1b076] bg-[#0c1010]/90 px-4 pb-3 pt-2.5 sm:flex sm:items-center sm:gap-4 sm:py-2 lg:absolute lg:left-3 lg:top-3 lg:max-w-[52%]"
          >
            <h1 className="shrink-0">
              <span className="block font-['Quest_Archive'] text-[13px] uppercase tracking-[0.16em] text-[#d1b076]">
                {act.label}
              </span>
              <span className="mt-0.5 block font-['Quest_Archive'] text-[26px] uppercase leading-none tracking-[0.02em] text-[#e5e6da]">
                {act.title}
              </span>
            </h1>
            <p className="mt-2 text-[13px] text-[#aeb7b2] sm:mt-0 sm:max-w-60 sm:border-l sm:border-[#3c443d] sm:pl-4">
              {act.network} · <span className="tabular-nums text-[#e5e6da]">{actRestored}</span> {text.of}{" "}
              <span className="tabular-nums">{actSectors.length}</span> {act.unit}
            </p>
          </header>
          <div className="relative z-40 my-2 flex justify-end lg:absolute lg:right-3 lg:top-3 lg:my-0">
            <DocksRadio entries={docksLog} />
          </div>
        </CityMap>
        {renderPanel(selectedSector)}
      </main>
      <Codex isOpen={isCodexOpen} onClose={() => setIsCodexOpen(false)} />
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
