import type { AppLanguage } from "@/contexts/LanguageContext";
import type { Challenge, ChallengeType } from "@/lib/types";

type Text = Record<AppLanguage, string>;

export type ModalityConfig = {
  label: Text;
  /** "read": o editor mostra o código a ser lido e não aceita edição. */
  editor: "edit" | "read";
  /** false: a saída real só aparece depois da resposta certa (não entrega a previsão). */
  showOutputBeforeSuccess: boolean;
  /** Mostra a aba que compara o código original com a versão do jogador. */
  compareWithOriginal: boolean;
  /** Texto do botão de execução, quando difere de "Executar". */
  runLabel?: Text;
};

export const MODALITIES: Record<ChallengeType, ModalityConfig> = {
  coding: {
    label: { pt: "Programação", en: "Coding" },
    editor: "edit",
    showOutputBeforeSuccess: true,
    compareWithOriginal: false,
  },
  debugging: {
    label: { pt: "Depuração", en: "Debugging" },
    editor: "edit",
    showOutputBeforeSuccess: true,
    compareWithOriginal: true,
  },
  "log-analysis": {
    label: { pt: "Análise de logs", en: "Log analysis" },
    editor: "edit",
    showOutputBeforeSuccess: true,
    compareWithOriginal: false,
  },
  troubleshooting: {
    label: { pt: "Investigação de falha", en: "Troubleshooting" },
    editor: "edit",
    showOutputBeforeSuccess: true,
    compareWithOriginal: true,
  },
  "data-analysis": {
    label: { pt: "Análise de dados", en: "Data analysis" },
    editor: "edit",
    showOutputBeforeSuccess: true,
    compareWithOriginal: false,
  },
  refactoring: {
    label: { pt: "Refatoração", en: "Refactoring" },
    editor: "edit",
    showOutputBeforeSuccess: true,
    compareWithOriginal: true,
  },
  "code-reading": {
    label: { pt: "Leitura de código", en: "Code reading" },
    editor: "read",
    showOutputBeforeSuccess: false,
    compareWithOriginal: false,
    runLabel: { pt: "Enviar análise", en: "Submit analysis" },
  },
  testing: {
    label: { pt: "Testes de software", en: "Software testing" },
    editor: "edit",
    showOutputBeforeSuccess: true,
    compareWithOriginal: false,
  },
  performance: {
    label: { pt: "Otimização", en: "Performance" },
    editor: "edit",
    showOutputBeforeSuccess: true,
    compareWithOriginal: true,
  },
};

export function getChallengeType(challenge: Pick<Challenge, "challengeType">): ChallengeType {
  return challenge.challengeType ?? "coding";
}

export function getModality(challenge: Pick<Challenge, "challengeType">): ModalityConfig {
  return MODALITIES[getChallengeType(challenge)];
}

/** Desafios com respostas além do código (perguntas da aba Análise). */
export function hasQuestions(challenge: Pick<Challenge, "brief">): boolean {
  return (challenge.brief?.questions?.length ?? 0) > 0;
}

/**
 * Texto do Modo Estudo: a solução e, se houver perguntas, as respostas certas
 * em comentários.
 */
export function buildStudyAnswer(challenge: Challenge, lang: AppLanguage): string | undefined {
  const base = challenge.solution ?? challenge.hints[challenge.hints.length - 1]?.text ?? challenge.expectedOutput;
  const { questions = [], answerKey = {} } = challenge.brief ?? {};
  if (questions.length === 0) return base;
  const lines = questions.map((q) => {
    const answer = answerKey[q.id] ?? "";
    const label = q.options?.find((o) => o.id === answer)?.label ?? answer;
    return `# ${q.prompt}\n#   → ${label}`;
  });
  const header = lang === "en" ? "# Answers" : "# Respostas";
  return `${header}\n${lines.join("\n")}\n\n${base ?? ""}`.trimEnd();
}
