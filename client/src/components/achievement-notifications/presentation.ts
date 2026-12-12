import type { AchievementGroup } from "@/lib/achievements";
import type { AppLanguage } from "@/contexts/LanguageContext";

const labels = {
  pt: {
    source: "AI–7 / ARQUIVO DO OPERADOR",
    unlocked: "Conquista registrada",
    reward: "Título obtido",
    filed: "Registro preservado",
    waiting: "na fila",
    close: "Dispensar notificação de conquista",
    group: { campaign: "CAMPANHA", practice: "PRÁTICA", xp: "LEGADO" },
  },
  en: {
    source: "AI–7 / OPERATOR ARCHIVE",
    unlocked: "Achievement recorded",
    reward: "Title acquired",
    filed: "Record preserved",
    waiting: "queued",
    close: "Dismiss achievement notification",
    group: { campaign: "CAMPAIGN", practice: "PRACTICE", xp: "LEGACY" },
  },
};
export function getAchievementNoticeLabels(
  language: AppLanguage,
  group: AchievementGroup,
) {
  const copy = labels[language];
  return { ...copy, group: copy.group[group] };
}
/** Referência ao ID real, sem criar raridades ou pontuações. */
export function getAchievementRecordCode(id: string) {
  return id
    .replace(/^world_/, "")
    .replace(/_complete$/, "")
    .replace(/[_-]/g, ".")
    .toUpperCase();
}
