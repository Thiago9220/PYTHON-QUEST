/**
 * Regras da progressão. Funções puras: recebem o progresso salvo e devolvem o
 * que está aberto. Nenhuma regra usa XP.
 *
 * - Um setor abre pelo marco narrativo do setor anterior (todas as missões
 *   principais dele), ou se já estava aberto antes (save antigo, progresso nele).
 * - Missões principais seguem em ordem. Secundárias e de prática abrem com a
 *   missão principal que vem antes delas no setor e nunca bloqueiam a história.
 * - Avaliação de proficiência aprovada dispensa missões principais, sem marcá-las
 *   como resolvidas.
 */
import type { Challenge, World } from "../types";
import type { GameState } from "../gameTypes";
import { WORLDS } from "../challenges";
import { getSectorPlan } from "./plans";
import { getAssessment } from "./assessments";
import type {
  MissionStatus,
  MissionType,
  NarrativeMilestone,
  PlayMode,
  SectorStatus,
} from "./types";

export type ProgressSnapshot = Pick<GameState, "challengeProgress" | "bossProgress"> & {
  progression?: GameState["progression"];
};

export type ProgressionOptions = {
  mode?: PlayMode;
  devMode?: boolean;
};

const WORLD_BY_ID = new Map(WORLDS.map((world) => [world.id, world]));

const MISSION_TYPES = new Map<string, MissionType>();
for (const world of WORLDS) {
  const missions = getSectorPlan(world.id)?.missions;
  if (!missions) continue;
  for (const type of ["main", "side", "practice"] as const) {
    for (const id of missions[type]) MISSION_TYPES.set(id, type);
  }
}

const opensEverything = (options: ProgressionOptions) =>
  options.devMode === true || options.mode === "explore";

const isCompleted = (progress: ProgressSnapshot, id: string) =>
  progress.challengeProgress[id]?.completed === true;

export function getWorld(worldId: string): World | undefined {
  return WORLD_BY_ID.get(worldId);
}

/** As missões do setor estão classificadas (piloto) ou ainda são todas principais. */
export function isSectorClassified(worldId: string): boolean {
  return getSectorPlan(worldId)?.missions !== undefined;
}

export function getMissionType(challengeId: string): MissionType {
  return MISSION_TYPES.get(challengeId) ?? "main";
}

/** Missões de cada tipo, na ordem do setor. */
export function getMissionGroups(world: World): Record<MissionType, Challenge[]> {
  const groups: Record<MissionType, Challenge[]> = { main: [], side: [], practice: [] };
  for (const challenge of world.challenges) groups[getMissionType(challenge.id)].push(challenge);
  return groups;
}

/** Missões principais dispensadas por avaliações aprovadas. */
export function getWaivedMissions(progress: ProgressSnapshot): Set<string> {
  const waived = new Set<string>();
  for (const id of Object.keys(progress.progression?.assessments ?? {})) {
    for (const missionId of getAssessment(id)?.waives ?? []) waived.add(missionId);
  }
  return waived;
}

export function isAssessmentPassed(progress: ProgressSnapshot, assessmentId: string): boolean {
  return Boolean(progress.progression?.assessments?.[assessmentId]);
}

const isMainDone = (progress: ProgressSnapshot, waived: Set<string>, id: string) =>
  isCompleted(progress, id) || waived.has(id);

export function getMainProgress(world: World, progress: ProgressSnapshot) {
  const waived = getWaivedMissions(progress);
  const { main } = getMissionGroups(world);
  const done = main.filter((challenge) => isMainDone(progress, waived, challenge.id)).length;
  return { done, total: main.length };
}

/** O marco do setor: todas as missões principais resolvidas ou dispensadas. */
export function isMilestoneReached(worldId: string, progress: ProgressSnapshot): boolean {
  const world = WORLD_BY_ID.get(worldId);
  if (!world) return false;
  const { done, total } = getMainProgress(world, progress);
  return total > 0 && done === total;
}

export function isSectorUnlocked(
  worldId: string,
  progress: ProgressSnapshot,
  options: ProgressionOptions = {},
): boolean {
  const world = WORLD_BY_ID.get(worldId);
  const plan = getSectorPlan(worldId);
  if (!world || !plan) return false;
  if (opensEverything(options) || plan.unlock.kind === "start") return true;
  if (progress.progression?.legacySectors?.includes(worldId)) return true;
  // Quem já resolveu algo aqui teve o setor aberto: ele não volta a fechar.
  if (world.challenges.some((challenge) => isCompleted(progress, challenge.id))) return true;
  return isMilestoneReached(plan.unlock.worldId, progress);
}

export function getSectorStatus(
  worldId: string,
  progress: ProgressSnapshot,
  options: ProgressionOptions = {},
): SectorStatus {
  if (!isSectorUnlocked(worldId, progress, options)) return "locked";
  if (isMilestoneReached(worldId, progress)) return "restored";
  const world = WORLD_BY_ID.get(worldId)!;
  const waived = getWaivedMissions(progress);
  const started = world.challenges.some(
    (challenge) => isCompleted(progress, challenge.id) || waived.has(challenge.id),
  );
  return started ? "in-progress" : "available";
}

/** Missão principal que precisa ser feita antes desta, ou undefined se nenhuma. */
export function getBlockingMission(
  challenge: Challenge,
  world: World,
  progress: ProgressSnapshot,
): Challenge | undefined {
  const waived = getWaivedMissions(progress);
  const index = world.challenges.findIndex(({ id }) => id === challenge.id);
  const earlierMains = world.challenges
    .slice(0, Math.max(index, 0))
    .filter(({ id }) => getMissionType(id) === "main");
  if (getMissionType(challenge.id) === "main") {
    return earlierMains.find(({ id }) => !isMainDone(progress, waived, id));
  }
  const previous = earlierMains[earlierMains.length - 1];
  return previous && !isMainDone(progress, waived, previous.id) ? previous : undefined;
}

export function getMissionStatus(
  challenge: Challenge,
  world: World,
  progress: ProgressSnapshot,
  options: ProgressionOptions = {},
): MissionStatus {
  if (isCompleted(progress, challenge.id)) return "completed";
  if (getMissionType(challenge.id) === "main" && getWaivedMissions(progress).has(challenge.id)) {
    return "waived";
  }
  if (!isSectorUnlocked(world.id, progress, options)) return "locked";
  if (opensEverything(options)) return "available";
  return getBlockingMission(challenge, world, progress) ? "locked" : "available";
}

/** Próxima missão a jogar: a principal pendente, senão a primeira opcional aberta. */
export function getNextMission(
  world: World,
  progress: ProgressSnapshot,
  options: ProgressionOptions = {},
): Challenge | undefined {
  const open = (challenge: Challenge) =>
    getMissionStatus(challenge, world, progress, options) === "available";
  const { main, side, practice } = getMissionGroups(world);
  return main.find(open) ?? side.find(open) ?? practice.find(open);
}

/** Chefe do setor: depois das missões principais (setores classificados). */
export function isBossUnlocked(
  world: World,
  progress: ProgressSnapshot,
  options: ProgressionOptions = {},
): boolean {
  if (!world.boss) return false;
  if (opensEverything(options)) return true;
  if (isSectorClassified(world.id)) return isMilestoneReached(world.id, progress);
  const total = world.challenges.length;
  if (total === 0) return false;
  const completed = world.challenges.filter((challenge) => isCompleted(progress, challenge.id)).length;
  return completed / total >= world.boss.unlockThreshold;
}

export type RecoveredReward = { worldId: string; milestone: NarrativeMilestone };

/** Recompensas narrativas já conquistadas, na ordem dos setores. */
export function getRecoveredRewards(progress: ProgressSnapshot): RecoveredReward[] {
  return WORLDS.flatMap((world) => {
    const plan = getSectorPlan(world.id);
    return plan && isMilestoneReached(world.id, progress)
      ? [{ worldId: world.id, milestone: plan.milestone }]
      : [];
  });
}
