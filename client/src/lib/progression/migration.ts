/**
 * Migração dos saves feitos quando os setores abriam por XP.
 *
 * Roda ao carregar o save e é idempotente: um save já migrado (version atual)
 * volta igual. Não mexe em desafios concluídos, conquistas, chefes nem no XP.
 * Setores que o XP já tinha aberto ficam em legacySectors e continuam abertos.
 */
import { WORLDS } from "../challenges";
import type { GameState } from "../gameTypes";
import type { ProgressionState } from "./types";

export const PROGRESSION_VERSION = 1;

export const INITIAL_PROGRESSION: ProgressionState = {
  version: PROGRESSION_VERSION,
  legacySectors: [],
  assessments: {},
};

/**
 * XP total que abria cada setor na regra antiga (90% do XP dos setores
 * anteriores da trilha, arredondado a 500). Congelado: só serve para migrar.
 */
export const LEGACY_UNLOCK_XP: Readonly<Record<string, number>> = {
  "vale-condicoes": 8500,
  "ninho-listas": 27500,
  "montanha-loops": 38000,
  "floresta-funcoes": 59000,
  "cripta-dicionarios": 72500,
  "fortaleza-oop": 81500,
  "bunker-excecoes": 96500,
  "sala-comando-visual": 17000,
  "laboratorio-neural": 35000,
  "nucleo-sintetico": 58500,
  "camara-probabilidades": 87500,
  "cronograma-temporal": 109500,
  "sintetizador-linguagem": 134000,
  "oraculo-generativo": 158000,
};

export function legacyUnlockedSectors(totalXP: number): string[] {
  return Object.entries(LEGACY_UNLOCK_XP)
    .filter(([, xp]) => totalXP >= xp)
    .map(([worldId]) => worldId);
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * Lê a progressão de uma fonte livre (coluna jsonb, cache local, save Steam).
 * Devolve undefined se não houver nada aproveitável.
 */
export function readProgression(raw: unknown): ProgressionState | undefined {
  if (!isRecord(raw)) return undefined;
  const legacySectors = Array.isArray(raw.legacySectors)
    ? raw.legacySectors.filter((id): id is string => typeof id === "string")
    : [];
  const assessments: ProgressionState["assessments"] = {};
  if (isRecord(raw.assessments)) {
    for (const [id, entry] of Object.entries(raw.assessments)) {
      const passedAt = isRecord(entry) ? Number(entry.passedAt) : NaN;
      if (Number.isFinite(passedAt)) assessments[id] = { passedAt };
    }
  }
  const version = typeof raw.version === "number" ? raw.version : 0;
  return { version, legacySectors, assessments };
}

/**
 * Junta a progressão de várias fontes: setores abertos e avaliações aprovadas
 * em qualquer fonte continuam valendo (fica a aprovação mais antiga).
 */
export function mergeProgression(...sources: unknown[]): ProgressionState | undefined {
  const read = sources.map(readProgression).filter((p): p is ProgressionState => p !== undefined);
  if (read.length === 0) return undefined;
  const legacy = new Set<string>();
  const assessments: ProgressionState["assessments"] = {};
  for (const progression of read) {
    progression.legacySectors.forEach((id) => legacy.add(id));
    for (const [id, { passedAt }] of Object.entries(progression.assessments)) {
      const previous = assessments[id]?.passedAt;
      assessments[id] = { passedAt: previous === undefined ? passedAt : Math.min(previous, passedAt) };
    }
  }
  return {
    version: Math.max(...read.map((p) => p.version)),
    legacySectors: [...legacy].sort(),
    assessments,
  };
}

export function migrateProgression(state: GameState): GameState {
  const current = readProgression(state.progression);
  if (current && current.version >= PROGRESSION_VERSION) {
    return { ...state, progression: current };
  }

  const legacy = new Set(current?.legacySectors ?? []);
  legacyUnlockedSectors(state.totalXP ?? 0).forEach((id) => legacy.add(id));
  // Quem já tem progresso num setor teve o setor aberto.
  for (const world of WORLDS) {
    if (world.challenges.some(({ id }) => state.challengeProgress?.[id]?.completed)) legacy.add(world.id);
  }

  return {
    ...state,
    progression: {
      version: PROGRESSION_VERSION,
      legacySectors: [...legacy].sort(),
      assessments: { ...(current?.assessments ?? {}) },
    },
  };
}
