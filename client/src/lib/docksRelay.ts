import type { AppLanguage } from "@/contexts/LanguageContext";
import { getCampaignMilestone, type CampaignMilestone } from "./campaignMilestones";

const DOCKS_TRANSMISSIONS = [
  getCampaignMilestone("vila-variaveis", "py-01"),
  getCampaignMilestone("vila-variaveis", "py-02"),
  getCampaignMilestone("vale-condicoes", "py-cond-13"),
].filter((event): event is CampaignMilestone => event !== undefined);

const output: Record<AppLanguage, Record<string, string | undefined>> = {
  pt: {
    "py-01": "[CONEXÃO ESTABELECIDA]",
    "py-02": "[IDENTIFICADOR REGISTRADO]",
  },
  en: {
    "py-01": "[CONNECTION ESTABLISHED]",
    "py-02": "[GATE ID LOGGED]",
  },
};

export function getDocksOutput(challengeId: string, lang: AppLanguage) {
  return output[lang][challengeId];
}

export function getDocksLog(isCompleted: (id: string) => boolean) {
  return DOCKS_TRANSMISSIONS.filter(({ challengeId }) => isCompleted(challengeId));
}
