import type { AppLanguage } from "@/contexts/LanguageContext";

type RelaySignal = { title: string; message: string };

const signals: Record<AppLanguage, Record<string, RelaySignal | undefined>> = {
  pt: {
    "py-01": { title: "Comunicação restabelecida", message: "[CONEXÃO ESTABELECIDA]" },
    "py-02": { title: "Portão D-04 identificado", message: "[IDENTIFICADOR REGISTRADO]" },
  },
  en: {
    "py-01": { title: "Communications restored", message: "[CONNECTION ESTABLISHED]" },
    "py-02": { title: "Gate D-04 identified", message: "[GATE ID LOGGED]" },
  },
};

export function getDocksSignal(challengeId: string, lang: AppLanguage) {
  return signals[lang][challengeId];
}
