import type { AppLanguage } from "@/contexts/LanguageContext";

const numberFormats = {
  en: new Intl.NumberFormat("en-US"),
  pt: new Intl.NumberFormat("pt-BR"),
};

export function formatNumber(value: number, lang: AppLanguage): string {
  return numberFormats[lang].format(value);
}
