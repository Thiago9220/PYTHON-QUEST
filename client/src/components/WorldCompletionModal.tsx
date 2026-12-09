import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { World } from "@/lib/types";
import { useLanguage } from "@/contexts/LanguageContext";
import { getLocalizedWorldTag } from "@/lib/i18n/localize";
import { WORLD_TAGS } from "@/lib/worldTags";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  world: World;
}

export function WorldCompletionModal({ isOpen, onClose, world }: Props) {
  const { lang, t } = useLanguage();
  const topics = getLocalizedWorldTag(world.id, WORLD_TAGS[world.id] ?? "Python", lang);
  const total = world.challenges.length;
  const summary = lang === "en"
    ? `${world.title}: all ${total} missions complete.`
    : `${world.title}: todas as ${total} missões concluídas.`;
  const practiced = lang === "en" ? `Practiced: ${topics}.` : `Você praticou: ${topics}.`;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6"
        >
          <div className="absolute inset-0 bg-slate-950/85" />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="world-complete-title"
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 12, opacity: 0 }}
            className="relative w-full max-w-lg rounded-xl border border-slate-700 bg-slate-900 p-6 shadow-2xl md:p-8"
          >
            <Trophy className="mb-4 size-8 text-amber-300" aria-hidden="true" />
            <h2 id="world-complete-title" className="text-2xl font-semibold text-white">
              {t("worldCompleteTitle")}
            </h2>
            <p className="mt-2 text-base leading-relaxed text-slate-300">{summary}</p>
            <p className="mt-1 text-sm text-slate-400">{practiced}</p>

            <Button
              onClick={onClose}
              className="mt-8 h-11 w-full rounded-lg bg-slate-100 font-semibold text-slate-950 hover:bg-white sm:w-auto sm:px-6"
            >
              {t("worldCompleteBtn")}
              <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
            </Button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
