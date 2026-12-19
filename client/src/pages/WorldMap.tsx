import { AchievementIcon } from "@/components/AchievementIcon";
import { ArrowUp, BookOpen, ChevronRight, List, Play, GitBranch, Lock, LogOut, Settings, HelpCircle, Container, Database, Wifi, ShieldAlert } from "lucide-react";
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
import { getOperationCode, getSectorCode } from "@/lib/operations";
import { getSectorPlan } from "@/lib/progression/plans";
import { getMainProgress, getMissionType, getNextMission, getSectorStatus, getWaivedMissions } from "@/lib/progression/rules";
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
import { useState, useEffect, useRef } from "react";
import { SECTOR_ROLES, SECTOR_SUMMARIES } from "@/lib/sectorSummaries";
import { MARKER_LABELS, getAccessiblePrerequisite, getMarkerState, type MarkerState } from "@/lib/cityNetwork";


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
    objective: "Objetivo da história",
    concepts: "Conceitos",
    access: "Como liberar",
    mission: "Próxima missão",
    start: "Iniciar missão",
    resume: "Continuar missão",
    list: "Ver todas as missões",
    locate: "Ir para",
    back: "Voltar ao mapa",
    route: "Retomar rota",
    opens: "Ao concluir, libera",
    fullGameNote: "Este setor faz parte do jogo completo.",
    of: "de",
  },
  en: {
    surface: "Surface",
    situation: "Current situation",
    evidence: "Latest evidence",
    outcome: "Outcome",
    objective: "Story objective",
    concepts: "Concepts",
    access: "How to unlock",
    mission: "Next mission",
    start: "Start mission",
    resume: "Resume mission",
    list: "View all missions",
    locate: "Go to",
    back: "Back to map",
    route: "Resume route",
    opens: "Completing this sector unlocks",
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
  onSelectMission: (challengeId: string, worldId: string) => void;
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

export default function WorldMap({ onSelectWorld, onSelectMission, onOpenProfile, onOpenGitSimulator, onOpenDockerSimulator, onOpenNetworkSimulator, onOpenCyberSecSimulator, onDemoLocked, onOpenMainMenu }: Props) {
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
  const [pendingEntry, setPendingEntry] = useState<{ world: World; missionId?: string } | null>(null);
  const panel = useRef<HTMLElement>(null);
  const panelBody = useRef<HTMLDivElement>(null);
  /** Setor aberto no painel; sem escolha, mostra o setor em andamento. */
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectSector = (id: string) => {
    setSelectedId(id);
    panelBody.current?.scrollTo(0, 0);
    if (window.matchMedia("(max-width: 1279px)").matches) {
      requestAnimationFrame(() => {
        panel.current?.focus({ preventScroll: true });
        panel.current?.scrollIntoView({ block: "start" });
      });
    }
  };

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
          content: "Select a building or its sign to inspect it. Start the suggested mission or open the full mission list.",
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
          content: "Selecione um prédio ou sua placa para ver o setor. Você pode iniciar a missão sugerida ou abrir a lista completa.",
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

  const enterSector = (worldId: string, missionId?: string) => {
    setPendingEntry(null);
    if (missionId) onSelectMission(missionId, worldId);
    else onSelectWorld(worldId);
  };

  const openSector = (world: World, missionId?: string) => {
    if (!isWorldUnlocked(world.id)) return;
    if (DS_WORLD_IDS.has(world.id) && pythonCompleted < RECOMMENDED_PYTHON_CHALLENGES) {
      setPendingEntry({ world, missionId });
      return;
    }
    enterSector(world.id, missionId);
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
  // Setor em andamento: o primeiro da rota que está aberto e ainda não foi restaurado.
  const currentSector =
    sectors.find((sector) => sector.unlocked && sector.status !== "restored") ??
    sectors.filter((sector) => sector.unlocked).pop() ??
    sectors[0];
  const selectedSector = sectors.find((sector) => sector.world.id === selectedId) ?? currentSector;
  const mapSectors: MapSector[] = sectors.map((sector) => ({
    id: sector.world.id,
    title: sector.world.title,
    code: getSectorCode(sector.world.id),
    status: sector.status,
    started: sector.status === "in-progress" || sector.world.challenges.some(
      ({ id }) => state.challengeProgress[id]?.attempts > 0,
    ),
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

  const recommended = currentSector.status !== "restored" ? currentSector : undefined;
  const waived = getWaivedMissions(state);
  const prerequisiteId = !selectedSector.unlocked && !selectedSector.demoLocked
    ? getAccessiblePrerequisite(selectedSector.world.id, isWorldUnlocked)
    : undefined;
  const prerequisite = sectors.find(({ world }) => world.id === prerequisiteId);
  const renderPanel = (sector: SectorView) => {
    const { rawWorld, world, unlocked, demoLocked, plan, status, statusLabel, main } = sector;
    const marker = markerState(sector);
    const surface = SURFACE_SECTORS.includes(rawWorld);
    const thumbnail = sectorDetail(world.id) ?? world.bgImage;
    const restored = status === "restored";
    const role = SECTOR_ROLES[world.id]?.[lang];
    const { latest, next } = getSectorStory(world.id, isChallengeCompleted, (id) =>
      getMissionType(id) === "main" && !waived.has(id),
    );
    const nextChallenge = unlocked && !restored
      ? getNextMission(world, state, { mode: playMode, devMode: state.isDevMode })
      : undefined;
    const attempted = nextChallenge && state.challengeProgress[nextChallenge.id]?.attempts > 0;
    const successor = sectors.find(({ plan }) =>
      plan?.unlock.kind === "milestone" && plan.unlock.worldId === world.id && !isDemoLocked(plan.worldId),
    );
    const progress = unlocked ? main : prerequisite?.main;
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
        ref={panel}
        tabIndex={-1}
        id="map-sector-panel"
        aria-labelledby="map-sector-title"
        className="city-sector-panel flex min-w-0 flex-col border border-[#3c443d] bg-[#111716] xl:w-[clamp(336px,22vw,520px)] xl:shrink-0 xl:overflow-hidden xl:border-y-0 xl:border-r-0"
      >
        {/* Identificação do setor */}
        <div className="flex shrink-0 items-center gap-2.5 border-b border-[#3c443d] px-4 py-2.5 font-['Quest_Archive'] text-[13px] uppercase leading-none tracking-[0.08em]">
          <span className="shrink-0 whitespace-nowrap bg-[#d1b076] px-1.5 py-1 tabular-nums text-[#111716]">{getSectorCode(world.id)}</span>
          <span className="min-w-0 truncate text-[#aeb7b2]">
            {surface ? text.surface : "Core"}
            {role && <> · {role}</>}
          </span>
          <button type="button" className="ml-auto flex shrink-0 items-center gap-1 text-[#e3bd81] xl:hidden"
            onClick={() => {
              const active = document.querySelector<HTMLButtonElement>(".city-marker button[aria-pressed=true]");
              active?.focus({ preventScroll: true });
              document.getElementById("tutorial-worlds")?.scrollIntoView({ block: "center" });
            }}>
            <ArrowUp size={14} aria-hidden="true" /> {text.back}
          </button>
        </div>

        {/* 2. Ilustração do lugar */}
        <div className="city-sector-photo shrink-0 overflow-hidden border-b border-[#3c443d] bg-[#0b0d0d]">
          {thumbnail && (
            <img
              src={thumbnail}
              alt=""
              decoding="async"
              className={`size-full object-cover ${unlocked ? "opacity-100" : "opacity-80 saturate-50"}`}
            />
          )}
        </div>

        <div ref={panelBody} className="city-sector-body flex flex-col gap-3.5 px-4 py-3.5 xl:min-h-0 xl:flex-1 xl:overflow-y-auto">
          {/* 3. Nome e 4. estado operacional */}
          <div>
            <h2
              id="map-sector-title"
              className="font-['Quest_Archive'] text-[28px] uppercase leading-[0.95] tracking-[0.02em] text-[#e5e6da]"
            >
              <span aria-live="polite">{world.title}</span>
            </h2>
            <p className={`mt-2 flex items-center gap-2 text-sm ${STATE_TONE[marker]}`}>
              <StateGlyph state={marker} className="size-3.5 shrink-0" />
              <span className="font-['Quest_Archive'] text-[13px] uppercase tracking-[0.08em]">
                {MARKER_LABELS[lang][marker]}
              </span>
              {statusLabel && (
                <>
                  <span aria-hidden="true" className="text-[#3c443d]">/</span>
                  <span className="min-w-0">{statusLabel}</span>
                </>
              )}
            </p>
          </div>

          {nextChallenge && (
            <section className="city-brief" aria-labelledby="map-mission">
              <div className="flex items-center justify-between gap-2">
                <span className="city-caption">{text.mission}</span>
                <span className="font-mono text-xs text-[#cfbb96]">{getOperationCode(world.id, world.challenges.indexOf(nextChallenge))}</span>
              </div>
              <h3 id="map-mission" className="mt-1 text-base font-semibold leading-tight text-[#fff4dc]">
                {nextChallenge.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#e5e6da]">{nextChallenge.description}</p>
            </section>
          )}

          {objective && (
            <section className={unlocked ? "" : "city-brief"}>
              <h3 className="city-caption">
                {objective.label}{unlocked && next && <span className="text-[#c8cec8]"> · {next.speaker}</span>}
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
          <details key={world.id} open={!nextChallenge} className="city-story border-t border-[#3c443d] pt-2">
            <summary className="cursor-pointer py-1 font-['Quest_Archive'] text-[13px] uppercase tracking-[0.1em] text-[#c6cec9]">
              {situation.label}
            </summary>
            {situation.headline && (
              <p className="mt-1.5 text-[15px] font-medium leading-snug text-[#e5e6da]">{situation.headline}</p>
            )}
            <p
              className={`mt-1.5 text-sm leading-relaxed text-[#c9ccc4] ${situation.speaker ? "border-l-2 border-[#3c443d] pl-3" : ""}`}
            >
              {situation.quote}
            </p>
            {situation.speaker && <p className="mt-1 pl-3.5 text-xs text-[#aeb7b2]">{situation.speaker}</p>}
          </details>
        </div>

        <div className="city-sector-actions">
          {progress && progress.total > 0 && (
            <div className="mb-3">
              <p className="flex items-baseline justify-between gap-3 text-xs text-[#c4cdc7]">
                <span>{prerequisite && getSectorCode(prerequisite.world.id) + " · "}{ps.mainMissions}</span>
                <span className="tabular-nums text-[#e5e6da]">{progress.done} {text.of} {progress.total}</span>
              </p>
              <MissionGauge done={progress.done} total={progress.total} />
            </div>
          )}
          {unlocked ? (
            <>
              {nextChallenge && (
                <button type="button" className="city-action" onClick={() => openSector(rawWorld, nextChallenge.id)}>
                  <Play size={15} fill="currentColor" aria-hidden="true" />
                  {attempted ? text.resume : text.start}
                </button>
              )}
              <button type="button" className={nextChallenge ? "city-action city-action--secondary" : "city-action"}
                onClick={() => openSector(rawWorld)}>
                <List size={16} aria-hidden="true" />{restored ? t("revisit") : text.list}
              </button>
              {successor && !restored && !successor.unlocked && (
                <p className="mt-2 text-center text-xs leading-4 text-[#bcc9c2]">
                  {text.opens} {getSectorCode(successor.world.id)} · {successor.world.title}
                </p>
              )}
            </>
          ) : demoLocked && onDemoLocked ? (
            <button type="button" onClick={onDemoLocked} className="city-action">
              <Lock size={15} aria-hidden="true" />{fullGameLabel}
            </button>
          ) : prerequisite && (
            <button type="button" className="city-action" onClick={() => selectSector(prerequisite.world.id)}>
              {text.locate} {getSectorCode(prerequisite.world.id)} · {prerequisite.world.title}
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          )}
        </div>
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
          currentId={recommended?.world.id}
          onSelect={selectSector}
          fill
          className="xl:min-h-0 xl:flex-1"
        >
          {recommended && selectedSector !== recommended && prerequisite !== recommended && (
            <button type="button" className="city-return" onClick={() => selectSector(recommended.world.id)}>
              <Play size={12} fill="currentColor" aria-hidden="true" />
              {text.route} · {getSectorCode(recommended.world.id)}
            </button>
          )}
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
          {recommended && selectedSector === recommended && recommended.status === "available" && (
            <p className="pointer-events-none absolute bottom-4 right-4 z-10 hidden bg-[#0c1010]/90 px-3 py-2 text-[13px] text-[#e5e6da] xl:block">
              {lang === "en" ? "Select a building or its sign to see the missions." : "Selecione um prédio ou sua placa para ver as missões."}
            </p>
          )}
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
        sectorTitle={pendingEntry ? getLocalizedWorld(pendingEntry.world, lang).title : null}
        completed={pythonCompleted}
        recommended={RECOMMENDED_PYTHON_CHALLENGES}
        onClose={() => setPendingEntry(null)}
        onPractice={() => enterSector(SURFACE_SECTORS[0].id)}
        onContinue={() => {
          if (pendingEntry) enterSector(pendingEntry.world.id, pendingEntry.missionId);
        }}
      />
      <TutorialTour steps={TOUR_STEPS} isOpen={showTour} onClose={handleFinishTour} />
    </div>
  );
}
