export type Difficulty = "iniciante" | "intermediario" | "avancado" | "epico" | "lendario";

export type Hint = {
  text: string;
  cost: number;
};

export type Challenge = {
  id: string;
  worldId: string;
  title: string;
  description: string;
  narrative: string;
  difficulty: Difficulty;
  setupCode: string;
  expectedOutput: string;
  simulatedLibrary?: boolean;
  testCode: string;
  /** Explicações por mensagem de assert. Use compare-output quando o enunciado já informa a saída. */
  checkFeedback?: Record<string, "compare-output" | { pt: string; en: string }>;
  starterCode: string;
  hints: Hint[];
  xpReward: number;
  concept: string;
  conceptExplanation: string;
  successStory?: string;
  successDisplay?: "note" | "transmission";
  successNpc?: string;
  successAvatar?: string;
  introStory?: string;
  introNpc?: string;
  introAvatar?: string;
  solution?: string;
};

export type BossObjective = {
  label: string;
  check: string;
};

export type BossAct = {
  id: string;
  title: string;
  narrative: string;
  setupCode: string;
  starterHint?: string;
  objectives: BossObjective[];
  hints: Hint[];
};

export type BossChallenge = {
  id: string;
  worldId: string;
  title: string;
  codename: string;
  intro: string;
  finalStory: string;
  unlockThreshold: number;
  xpReward: number;
  acts: BossAct[];
  isMini?: boolean;
  /** Chefe final da campanha: a vitória abre a escolha de final e os créditos. */
  isFinal?: boolean;
};

export type World = {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  color: string;
  bgImage?: string;
  lore?: string;
  challenges: Challenge[];
  unlockRequirement: number;
  boss?: BossChallenge;
};
