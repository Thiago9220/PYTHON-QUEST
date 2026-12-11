/**
 * Domínio de habilidades, calculado a partir de evidências. Só informa: nenhuma
 * regra de desbloqueio olha para ele.
 *
 * - Não explorado: nenhum desafio resolvido.
 * - Em aprendizado: pelo menos um.
 * - Praticado: três ou mais, em pelo menos dois níveis de dificuldade.
 * - Domínio demonstrado: avaliação de proficiência aprovada, chefe do setor
 *   vencido, ou praticado com dois desafios avançados resolvidos.
 */
import type { Challenge, Difficulty } from "../types";
import { WORLDS } from "../challenges";
import { getChallengeType } from "../modalities/registry";
import { ASSESSMENTS } from "./assessments";
import type { ProgressSnapshot } from "./rules";
import type { Localized, SkillId, SkillLevel, SkillProgress } from "./types";

export const SKILLS: { id: SkillId; label: Localized }[] = [
  { id: "python-basics", label: { pt: "Fundamentos de Python", en: "Python fundamentals" } },
  { id: "strings", label: { pt: "Manipulação de strings", en: "String handling" } },
  { id: "conditionals", label: { pt: "Estruturas condicionais", en: "Conditionals" } },
  { id: "loops", label: { pt: "Estruturas de repetição", en: "Loops" } },
  { id: "data-structures", label: { pt: "Estruturas de dados", en: "Data structures" } },
  { id: "functions", label: { pt: "Funções", en: "Functions" } },
  { id: "oop", label: { pt: "Orientação a objetos", en: "Object-oriented programming" } },
  { id: "exceptions", label: { pt: "Tratamento de exceções", en: "Exception handling" } },
  { id: "debugging", label: { pt: "Debugging", en: "Debugging" } },
  { id: "testing", label: { pt: "Testes de software", en: "Software testing" } },
  { id: "data-analysis", label: { pt: "Análise de dados", en: "Data analysis" } },
  { id: "machine-learning", label: { pt: "Machine learning", en: "Machine learning" } },
];

export const SKILL_LEVEL_LABELS: Record<SkillLevel, Localized> = {
  unexplored: { pt: "Não explorado", en: "Not explored" },
  learning: { pt: "Em aprendizado", en: "Learning" },
  practiced: { pt: "Praticado", en: "Practiced" },
  demonstrated: { pt: "Domínio demonstrado", en: "Mastery shown" },
};

const WORLD_SKILL: Record<string, SkillId> = {
  "vila-variaveis": "python-basics",
  "vale-condicoes": "conditionals",
  "ninho-listas": "data-structures",
  "montanha-loops": "loops",
  "floresta-funcoes": "functions",
  "cripta-dicionarios": "data-structures",
  "fortaleza-oop": "oop",
  "bunker-excecoes": "exceptions",
  "refinaria-dados": "data-analysis",
  "sala-comando-visual": "data-analysis",
  "laboratorio-neural": "machine-learning",
  "nucleo-sintetico": "machine-learning",
  "camara-probabilidades": "data-analysis",
  "cronograma-temporal": "data-analysis",
  "sintetizador-linguagem": "machine-learning",
  "oraculo-generativo": "machine-learning",
};

/** Desafios de string do Terminal Alpha (o resto do setor conta como fundamentos). */
const STRING_CHALLENGES = new Set([
  "py-04", "py-07", "py-15", "py-16", "py-17", "py-18", "py-19", "py-20", "py-21",
  "py-22", "py-23", "py-24", "py-25", "py-26", "py-27", "py-28", "py-30",
]);

const MODALITY_SKILL: Partial<Record<ReturnType<typeof getChallengeType>, SkillId>> = {
  debugging: "debugging",
  troubleshooting: "debugging",
  "log-analysis": "debugging",
  testing: "testing",
  "data-analysis": "data-analysis",
};

const ADVANCED: Difficulty[] = ["avancado", "epico", "lendario"];

/** Habilidades que um desafio exercita. */
export function getChallengeSkills(challenge: Challenge): SkillId[] {
  const skills = new Set<SkillId>();
  const worldSkill = WORLD_SKILL[challenge.worldId];
  if (worldSkill) skills.add(STRING_CHALLENGES.has(challenge.id) ? "strings" : worldSkill);
  const modalitySkill = MODALITY_SKILL[getChallengeType(challenge)];
  if (modalitySkill) skills.add(modalitySkill);
  return [...skills];
}

export function computeSkills(progress: ProgressSnapshot): SkillProgress[] {
  const solved = new Map<SkillId, Challenge[]>();
  for (const world of WORLDS) {
    for (const challenge of world.challenges) {
      if (!progress.challengeProgress[challenge.id]?.completed) continue;
      for (const skill of getChallengeSkills(challenge)) {
        solved.set(skill, [...(solved.get(skill) ?? []), challenge]);
      }
    }
  }

  const proven = new Set<SkillId>();
  for (const assessment of ASSESSMENTS) {
    if (progress.progression?.assessments?.[assessment.id]) assessment.skills.forEach((s) => proven.add(s));
  }
  for (const world of WORLDS) {
    const skill = WORLD_SKILL[world.id];
    if (skill && world.boss && progress.bossProgress?.[world.boss.id]?.defeated) proven.add(skill);
  }

  return SKILLS.map(({ id }) => {
    const challenges = solved.get(id) ?? [];
    const difficulties = new Set(challenges.map((c) => c.difficulty)).size;
    const advanced = challenges.filter((c) => ADVANCED.includes(c.difficulty)).length;
    const practiced = challenges.length >= 3 && difficulties >= 2;
    let level: SkillLevel = "unexplored";
    if (proven.has(id) || (practiced && advanced >= 2)) level = "demonstrated";
    else if (practiced) level = "practiced";
    else if (challenges.length > 0) level = "learning";
    return { id, level, completed: challenges.length, difficulties };
  });
}
