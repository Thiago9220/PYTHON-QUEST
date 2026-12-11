import type { AppLanguage } from "@/contexts/LanguageContext";

const pt = {
  assessmentTitle: "Certificação de acesso",
  assessmentPitch: (n: number) =>
    `Já sabe programar? Uma avaliação prática dispensa ${n} missões introdutórias deste setor. Sem limite de tentativas.`,
  assessmentPassed: (n: number) =>
    `Aprovada. ${n} missões introdutórias dispensadas; elas continuam abertas se quiser praticar.`,
  assessmentStart: "Fazer a avaliação",
  assessmentRetake: "Refazer",
  assessmentCovers: "O que a avaliação cobre",
  assessmentWaives: (n: number) => `Se passar, ${n} missões principais ficam dispensadas`,
  assessmentKeeps: "As missões que carregam a história continuam com você. Missões dispensadas não contam como resolvidas.",
  assessmentSkipped: "O que aconteceu nas missões dispensadas",
  assessmentAlreadyPassed: "Você já passou nesta avaliação. Pode refazer quando quiser.",
  assessmentBack: "Voltar ao setor",
  assessmentRun: "Enviar avaliação",
  assessmentRunning: "Avaliando...",
  assessmentLoading: "Carregando o Python...",
  assessmentPending: "Responda à pergunta de leitura de código antes de enviar.",
  assessmentDebrief: "Explicação técnica",
  hint: "Dica",
  hintNext: (shown: number, total: number) => `Ver dica (${shown + 1}/${total})`,
  hintLevels: ["conceitual", "onde olhar", "específica"],
  questionsTitle: "Leitura de código",
  output: "Saída",
  skillsTitle: "Domínio de habilidades",
  skillsIntro: "Calculado a partir do que você resolveu, das avaliações e dos chefes vencidos. Não bloqueia nada.",
  skillsSolved: (n: number) => (n === 1 ? "1 desafio" : `${n} desafios`),
  archivesTitle: "Arquivos recuperados",
  archivesEmpty: "Restaure um setor para recuperar o primeiro arquivo.",
  mainMissions: "Missões principais",
  sideMissions: (n: number) => (n === 1 ? "1 missão secundária" : `${n} missões secundárias`),
  practiceMissions: (n: number) => (n === 1 ? "1 desafio opcional" : `${n} desafios opcionais`),
  requires: "Requisito",
  sectorsRestored: "Setores restaurados",
};

type ProgressionStrings = typeof pt;

const en: ProgressionStrings = {
  assessmentTitle: "Access certification",
  assessmentPitch: (n) =>
    `Already know how to code? A hands-on assessment waives ${n} introductory missions in this sector. Unlimited attempts.`,
  assessmentPassed: (n) =>
    `Passed. ${n} introductory missions waived; they stay open if you want to practice.`,
  assessmentStart: "Take the assessment",
  assessmentRetake: "Retake",
  assessmentCovers: "What the assessment covers",
  assessmentWaives: (n) => `Pass it and ${n} main missions are waived`,
  assessmentKeeps: "The missions that carry the story stay with you. Waived missions don't count as solved.",
  assessmentSkipped: "What happened in the waived missions",
  assessmentAlreadyPassed: "You already passed this assessment. You can retake it any time.",
  assessmentBack: "Back to the sector",
  assessmentRun: "Submit assessment",
  assessmentRunning: "Checking...",
  assessmentLoading: "Loading Python...",
  assessmentPending: "Answer the code reading question before submitting.",
  assessmentDebrief: "Technical explanation",
  hint: "Hint",
  hintNext: (shown, total) => `Show hint (${shown + 1}/${total})`,
  hintLevels: ["concept", "where to look", "specific"],
  questionsTitle: "Code reading",
  output: "Output",
  skillsTitle: "Skill mastery",
  skillsIntro: "Based on what you solved, the assessments you passed and the bosses you beat. It doesn't lock anything.",
  skillsSolved: (n) => (n === 1 ? "1 challenge" : `${n} challenges`),
  archivesTitle: "Recovered archives",
  archivesEmpty: "Restore a sector to recover the first archive.",
  mainMissions: "Main missions",
  sideMissions: (n) => (n === 1 ? "1 side mission" : `${n} side missions`),
  practiceMissions: (n) => (n === 1 ? "1 optional challenge" : `${n} optional challenges`),
  requires: "Requirement",
  sectorsRestored: "Sectors restored",
};

export function progressionStrings(lang: AppLanguage): ProgressionStrings {
  return lang === "en" ? en : pt;
}
