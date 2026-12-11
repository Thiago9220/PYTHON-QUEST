/**
 * Modelos da progressão narrativa. As regras ficam em rules.ts; a interface só
 * lê o resultado delas.
 */
import type { AppLanguage } from "@/contexts/LanguageContext";
import type { Challenge } from "../types";

export type Localized = Record<AppLanguage, string>;

/** Principal: conduz a história. Secundária: expande. Prática: consolida. */
export type MissionType = "main" | "side" | "practice";

export type MissionStatus = "locked" | "available" | "completed" | "waived";

export type SectorStatus = "locked" | "available" | "in-progress" | "restored";

/**
 * História: missões principais e secundárias; a prática fica recolhida.
 * Aprendizado: tudo à vista. Exploração livre: nenhum setor ou missão trancado.
 */
export type PlayMode = "story" | "learning" | "explore";

/** O que abre um setor. Nunca depende de XP. */
export type UnlockCondition =
  | { kind: "start" }
  /** Marco narrativo de outro setor: todas as missões principais dele. */
  | { kind: "milestone"; worldId: string };

export type NarrativeReward = {
  kind: "transmission" | "document";
  title: Localized;
  /** Personagem que fala, como em campaignStory.ts. */
  speaker?: string;
  text: Localized;
};

export type NarrativeMilestone = {
  title: Localized;
  reward: NarrativeReward;
};

export type SectorPlan = {
  worldId: string;
  unlock: UnlockCondition;
  /** Como abrir o setor, quando bloqueado. */
  requirement: Localized;
  states: Record<SectorStatus, Localized>;
  milestone: NarrativeMilestone;
  /**
   * Classificação revisada das missões, na ordem do setor. Sem ela, todas as
   * missões do setor são principais, como antes da reformulação.
   */
  missions?: Record<MissionType, string[]>;
  assessmentId?: string;
};

export type SkillId =
  | "python-basics"
  | "strings"
  | "conditionals"
  | "loops"
  | "data-structures"
  | "functions"
  | "oop"
  | "exceptions"
  | "debugging"
  | "testing"
  | "data-analysis"
  | "machine-learning";

export type SkillLevel = "unexplored" | "learning" | "practiced" | "demonstrated";

export type SkillProgress = {
  id: SkillId;
  level: SkillLevel;
  completed: number;
  /** Níveis de dificuldade diferentes entre os desafios resolvidos. */
  difficulties: number;
};

/**
 * Avaliação opcional de um setor. É um desafio validado pelo harness _qa, com o
 * código nos dois idiomas; quem passa dispensa as missões de `waives`.
 */
export type ProficiencyAssessment = {
  id: string;
  worldId: string;
  skills: SkillId[];
  competencies: Localized[];
  /** Missões principais dispensadas. As que carregam a história ficam de fora. */
  waives: string[];
  /** O que aconteceu nas missões dispensadas, para quem pular. */
  summary: Localized;
  challenge: Record<AppLanguage, Challenge>;
};

/** Parte do save que pertence à progressão. */
export type ProgressionState = {
  version: number;
  /** Setores que o XP já tinha aberto antes da reformulação. Continuam abertos. */
  legacySectors: string[];
  /** Avaliações aprovadas. */
  assessments: Record<string, { passedAt: number }>;
};
