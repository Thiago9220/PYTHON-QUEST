export type Difficulty = "iniciante" | "intermediario" | "avancado" | "epico" | "lendario";

export type Hint = {
  text: string;
  cost: number;
};

/**
 * Modalidade do desafio. Sem o campo, o desafio é "coding": escrever o código
 * a partir do enunciado. As outras modalidades trazem um `brief`.
 */
export type ChallengeType =
  | "coding"
  | "debugging"
  | "log-analysis"
  | "troubleshooting"
  | "data-analysis"
  | "refactoring"
  | "code-reading"
  | "testing"
  | "performance";

/**
 * Evidência mostrada na aba Evidências. Arquivos (`logs`, `table`) e o código
 * sob teste (`source`) são lidos do setupCode já traduzido, então o jogador vê
 * exatamente os dados que o código dele recebe.
 */
export type ChallengeEvidence =
  | { kind: "report"; id: string; title: string; author: string; text: string }
  | {
      kind: "runs";
      id: string;
      title: string;
      columns: string[];
      rows: { cells: string[]; ok: boolean }[];
    }
  | { kind: "logs"; id: string; title: string; file: string }
  | { kind: "table"; id: string; title: string; file: string }
  | { kind: "source"; id: string; title: string };

export type ChallengeQuestion = {
  id: string;
  prompt: string;
  /** "choice": uma opção; "text": resposta curta digitada. */
  kind: "choice" | "text";
  /** `feedback` explica por que a opção está errada quando o jogador a escolhe. */
  options?: { id: string; label: string; feedback?: string }[];
  /** Reúne perguntas na mesma caixa (ex.: classificar sintoma, causa e consequência). */
  group?: string;
};

/** Texto de uma verificação do testCode (`_qa.case`, `_qa.check`...), pela chave. */
export type ChallengeCheck = {
  label: string;
  /** Mostrado quando a verificação falha. */
  hint?: string;
  /** Conceito a revisar quando a verificação falha. */
  review?: string;
};

/** Conteúdo próprio das modalidades além de "coding". */
export type ChallengeBrief = {
  learningObjectives: string[];
  /** IDs dos desafios que ensinam o que este desafio exige. */
  prerequisites: string[];
  evidence?: ChallengeEvidence[];
  questions?: ChallengeQuestion[];
  /** Respostas certas, por pergunta: usadas no Modo Estudo e na suíte de testes. */
  answerKey?: Record<string, string>;
  checks: Record<string, ChallengeCheck>;
  /** O que muda no mundo do jogo quando o desafio é resolvido. */
  consequence: { title: string; message: string };
  /** Explicação técnica liberada depois da conclusão: boas práticas e alternativas. */
  debrief: string;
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
  challengeType?: ChallengeType;
  brief?: ChallengeBrief;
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
