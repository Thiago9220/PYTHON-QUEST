import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, ChevronRight, Star } from "lucide-react";
import { BossChallenge } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { formatNumber } from "@/lib/i18n/formatNumber";

interface Props {
  boss: BossChallenge;
  themeColor: string;
  durationSec: number;
  hintsUsed: number;
  onClose: () => void;
}

export function BossVictoryModal({
  boss,
  themeColor,
  durationSec,
  hintsUsed,
  onClose,
}: Props) {
  const { t, lang } = useLanguage();
  const [revealed, setRevealed] = useState(0);

  useEffect(() => {
    if (revealed >= boss.finalStory.length) return;
    const id = setTimeout(
      () => setRevealed((r) => Math.min(r + 2, boss.finalStory.length)),
      15
    );
    return () => clearTimeout(id);
  }, [revealed, boss.finalStory.length]);

  const minutes = Math.floor(durationSec / 60);
  const seconds = durationSec % 60;
  const speedrun = !boss.isMini && durationSec < 20 * 60;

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
          aria-labelledby="boss-victory-title"
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 12, opacity: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="relative w-full max-w-2xl overflow-hidden rounded-xl border border-slate-700 bg-slate-900 shadow-2xl"
          style={{ borderTopColor: themeColor, borderTopWidth: 3 }}
        >
          <div className="relative p-6 md:p-10">
            <p className="mb-3 flex items-center gap-2 text-sm font-medium text-amber-300">
              <Trophy className="size-4" aria-hidden="true" />
              {t("bossDefeatedTag")}
            </p>
            <h2 id="boss-victory-title" className="text-3xl font-semibold tracking-tight text-white md:text-4xl">
              {boss.title}
            </h2>
            <p className="mt-1 mb-6 text-base text-slate-400">
              {boss.codename}
            </p>

            <div className="mb-6 min-h-[100px] rounded-lg border border-slate-800 bg-slate-950 p-5 font-mono text-sm leading-relaxed text-slate-300">
              <span className="text-emerald-400">AI-7&gt;</span>{" "}
              {boss.finalStory.slice(0, revealed)}
              {revealed < boss.finalStory.length && (
                <motion.span
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ duration: 0.8, repeat: Infinity }}
                  className="inline-block w-2 h-4 bg-emerald-400 ml-1 align-middle"
                />
              )}
            </div>

            <dl className="mb-6 flex flex-wrap gap-x-8 gap-y-2 text-sm">
              <div className="flex items-baseline gap-2">
                <dt className="text-slate-400">{t("bossXpEarnedLabel")}</dt>
                <dd className="font-semibold tabular-nums text-emerald-300">+{formatNumber(boss.xpReward, lang)} XP</dd>
              </div>
              <div className="flex items-baseline gap-2">
                <dt className="text-slate-400">{t("bossTimeLabel")}</dt>
                <dd className="font-semibold tabular-nums text-white">{minutes}m {seconds}s</dd>
              </div>
              <div className="flex items-baseline gap-2">
                <dt className="text-slate-400">{t("bossHintsLabel")}</dt>
                <dd className="font-semibold tabular-nums text-white">{hintsUsed}</dd>
              </div>
            </dl>

            {speedrun && (
              <p className="mb-6 flex items-center gap-2 text-sm text-amber-300">
                <Star className="size-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                {t("bossSpeedrunBadge")}
              </p>
            )}

            <Button
              onClick={onClose}
              className="h-11 w-full rounded-lg bg-slate-100 font-semibold text-slate-950 hover:bg-white sm:w-auto sm:px-6"
            >
              {t("bossReturnWorldBtn")} <ChevronRight className="w-4 h-4 ml-1" aria-hidden="true" />
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
