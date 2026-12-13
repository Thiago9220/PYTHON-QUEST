import type { AppLanguage } from "@/contexts/LanguageContext";
import { PYTHON_TRACK, WORLDS } from "@/lib/challenges";
import { getMissionGroups, getWaivedMissions, type ProgressSnapshot } from "@/lib/progression/rules";
import type { Challenge, World } from "@/lib/types";

/**
 * Missões apresentadas como operações da cidade: cada uma tem um código de
 * ordem de serviço, um estado e um registro do que mudou quando foi concluída.
 */

const SURFACE_IDS = PYTHON_TRACK.map((world) => world.id);
const CORE_IDS = WORLDS.filter((world) => !SURFACE_IDS.includes(world.id)).map((world) => world.id);

/** S-01 a S-08 na superfície (trilha de Python), C-01 a C-08 no Core: o mesmo código das placas do mapa. */
export function getSectorCode(worldId: string): string {
  const surface = SURFACE_IDS.indexOf(worldId);
  const index = surface >= 0 ? surface : CORE_IDS.indexOf(worldId);
  return `${surface >= 0 ? "S" : "C"}-${String(index + 1).padStart(2, "0")}`;
}

/** Código da operação: setor e posição da missão, como S-03.14. */
export function getOperationCode(worldId: string, index: number): string {
  return `${getSectorCode(worldId)}.${String(index + 1).padStart(2, "0")}`;
}

/** O que a operação mudou na cidade: a consequência do briefing ou o relato de sucesso. */
export function getOperationLog(challenge: Pick<Challenge, "brief" | "successStory">): string | undefined {
  return challenge.brief?.consequence?.message ?? challenge.successStory;
}

/** Estado de uma operação na lista do setor. */
export type OperationState = "done" | "waived" | "next" | "open" | "sealed";

export function getOperationState(status: {
  completed: boolean;
  waived: boolean;
  isLocked: boolean;
  isNext: boolean;
}): OperationState {
  if (status.completed) return "done";
  if (status.waived) return "waived";
  if (status.isLocked) return "sealed";
  return status.isNext ? "next" : "open";
}

/** Segmento da malha do setor: restaurado, restaurado agora, próximo ou pendente. */
export type GridSegment = "done" | "new" | "next" | "open";

/**
 * Malha do setor: um circuito por missão principal, na ordem do setor. Acende
 * com a missão concluída ou dispensada, como a contagem de missões principais
 * do mapa (getMainProgress).
 */
export function getSectorGrid(
  world: World,
  progress: ProgressSnapshot,
  { nextId, justRestored }: { nextId?: string; justRestored?: string } = {},
): GridSegment[] {
  const waived = getWaivedMissions(progress);
  return getMissionGroups(world).main.map(({ id }) => {
    if (id === justRestored) return "new";
    if (progress.challengeProgress[id]?.completed === true || waived.has(id)) return "done";
    return id === nextId ? "next" : "open";
  });
}

/** Rede da cidade: um segmento por setor, na ordem das placas do mapa (S-01…S-08, C-01…C-08). */
export function getCityGrid(restoredIds: Iterable<string>): GridSegment[] {
  const restored = new Set(restoredIds);
  return [...SURFACE_IDS, ...CORE_IDS].map((id) => (restored.has(id) ? "done" : "open"));
}

const STRINGS = {
  pt: {
    surface: "Superfície",
    states: {
      done: "Concluída",
      waived: "Dispensada",
      next: "Próxima",
      open: "Disponível",
      sealed: "Bloqueada",
    } satisfies Record<OperationState, string>,
    grid: "Malha do setor",
    gridCount: (done: number, total: number) => `${done} de ${total} circuitos restaurados`,
    gridRestored: "Circuito restaurado",
    log: "Registro",
    operationLog: "Registro da operação",
    situation: "Situação",
    technique: "Técnica",
    sectorFile: "Arquivo visual do setor",
    achievements: "Conquistas",
    operatorFile: "Ficha do operador",
  },
  en: {
    surface: "Surface",
    states: {
      done: "Completed",
      waived: "Waived",
      next: "Next",
      open: "Available",
      sealed: "Locked",
    } satisfies Record<OperationState, string>,
    grid: "Sector grid",
    gridCount: (done: number, total: number) => `${done} of ${total} circuits restored`,
    gridRestored: "Circuit restored",
    log: "Log",
    operationLog: "Operation log",
    situation: "Situation",
    technique: "Technique",
    sectorFile: "Sector visual file",
    achievements: "Achievements",
    operatorFile: "Operator file",
  },
};

export function operationStrings(lang: AppLanguage) {
  return STRINGS[lang];
}
