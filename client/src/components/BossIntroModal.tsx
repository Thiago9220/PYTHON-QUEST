import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Skull, ChevronRight, X } from "lucide-react";
import { BossChallenge } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { formatNumber } from "@/lib/i18n/formatNumber";

interface Props {
  boss: BossChallenge;
  themeColor: string;
  onAccept: () => void;
  onCancel: () => void;
}

export function BossIntroModal({ boss, themeColor, onAccept, onCancel }: Props) {
  const { t, lang } = useLanguage();
  const [revealed, setRevealed] = useState(0);

  useEffect(() => {
    if (revealed >= boss.intro.length) return;
    const id = setTimeout(
      () => setRevealed((r) => Math.min(r + 2, boss.intro.length)),
      12
    );
    return () => clearTimeout(id);
  }, [revealed, boss.intro.length]);

  const fullyRevealed = revealed >= boss.intro.length;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-slate-950/90 flex items-center justify-center p-4 md:p-6"
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="boss-intro-title"
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 12, opacity: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="relative w-full max-w-2xl overflow-hidden rounded-xl border border-slate-700 bg-slate-900 shadow-2xl"
          style={{ borderTopColor: themeColor, borderTopWidth: 3 }}
        >
          <button
            onClick={onCancel}
            aria-label={lang === "en" ? "Close" : "Fechar"}
            className="absolute top-4 right-4 z-10 grid size-9 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="relative p-6 md:p-10">
            <p className="mb-3 flex items-center gap-2 text-sm font-medium" style={{ color: themeColor }}>
              <Skull className="size-4" aria-hidden="true" />
              {boss.isMini ? (lang === "en" ? "Mini-boss" : "Mini-chefe") : t("bossEncounterTag")}
            </p>

            <h2 id="boss-intro-title" className="text-3xl font-semibold tracking-tight text-white md:text-4xl">
              {boss.title}
            </h2>
            <p className="mt-1 mb-6 text-base text-slate-400">
              {boss.codename}
            </p>

            <div className="mb-6 min-h-[140px] rounded-lg border border-slate-800 bg-slate-950 p-5 font-mono text-sm leading-relaxed text-slate-300 md:text-[15px]">
              <span className="text-emerald-400">AI-7&gt;</span>{" "}
              {boss.intro.slice(0, revealed)}
              {!fullyRevealed && (
                <motion.span
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ duration: 0.8, repeat: Infinity }}
                  className="inline-block w-2 h-4 bg-emerald-400 ml-1 align-middle"
                />
              )}
            </div>

            <dl className="mb-8 flex flex-wrap gap-x-8 gap-y-2 text-sm">
              <div className="flex items-baseline gap-2">
                <dt className="text-slate-400">{t("bossActsLabel")}</dt>
                <dd className="font-semibold tabular-nums text-white">{boss.acts.length}</dd>
              </div>
              <div className="flex items-baseline gap-2">
                <dt className="text-slate-400">{t("bossXpRewardLabel")}</dt>
                <dd className="font-semibold tabular-nums text-white">{formatNumber(boss.xpReward, lang)} XP</dd>
              </div>
              <div className="flex items-baseline gap-2">
                <dt className="text-slate-400">{t("bossEstTimeLabel")}</dt>
                <dd className="font-semibold tabular-nums text-white">{boss.isMini ? "~5 min" : "~30 min"}</dd>
              </div>
            </dl>

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button
                onClick={onCancel}
                variant="ghost"
                className="h-11 rounded-lg px-5 font-medium text-slate-300 hover:bg-white/10 hover:text-white"
              >
                {t("bossDeclineBtn")}
              </Button>
              <Button
                onClick={onAccept}
                disabled={!fullyRevealed}
                className="h-11 rounded-lg bg-slate-100 px-6 font-semibold text-slate-950 hover:bg-white disabled:opacity-50"
              >
                {t("bossAcceptBtn")} <ChevronRight className="w-4 h-4 ml-1" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
