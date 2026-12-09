import { motion, AnimatePresence } from "framer-motion";
import { X, Copy, Check, Eye } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm?: () => void;
  expectedCode: string;
  remainingUses: number;
};

export function AnswerRevealModal({ isOpen, onClose, onConfirm, expectedCode, remainingUses }: Props) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsRevealed(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const originalStyle = window.getComputedStyle(document.body).overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalStyle;
    };
  }, [isOpen]);

  const handleCopy = () => {
    navigator.clipboard.writeText(expectedCode);
    setCopied(true);
    toast.success(t("revealCopiedToast"));
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/80"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="answer-reveal-title"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="relative w-full max-w-lg overflow-hidden rounded-xl border border-slate-700 bg-slate-900 shadow-2xl"
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-slate-100">
                  <Eye className="w-5 h-5 text-slate-400" aria-hidden="true" />
                  <h2 id="answer-reveal-title" className="text-lg font-semibold">
                    {!isRevealed ? t("revealConfirmTitle") : t("revealStudyTitle")}
                  </h2>
                </div>
                <button onClick={onClose} aria-label={t("cancel")} className="grid size-9 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {!isRevealed ? (
                <>
                  <p className="text-slate-300 text-sm mb-5 leading-relaxed">
                    {t("revealWarningDesc")}
                  </p>

                  <div className="mb-6 border-l-2 border-amber-400 pl-3">
                    <div>
                      <div>
                        <p className="text-sm font-semibold text-amber-200">{t("revealPenaltyTitle")}</p>
                        <p className="mt-0.5 text-sm leading-relaxed text-slate-300">
                          {t("revealPenaltyDescPre")} <strong>{t("revealPenaltyZero")}</strong> {t("revealPenaltyDescPost")}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button variant="ghost" onClick={onClose} className="flex-1 h-11 rounded-lg font-medium text-slate-300 hover:bg-white/10 hover:text-white">
                      {t("cancel")}
                    </Button>
                    <Button 
                      onClick={() => {
                        setIsRevealed(true);
                        onConfirm?.();
                      }} 
                      className="flex-1 h-11 rounded-lg bg-slate-100 font-semibold text-slate-950 hover:bg-white"
                    >
                      {t("revealConfirmBtn")}
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-slate-300 text-sm mb-4 leading-relaxed">
                    {t("revealCompareDesc")}
                  </p>

                  <pre className="bg-slate-950 text-sky-100 border border-slate-800 rounded-lg p-5 font-mono text-sm whitespace-pre-wrap overflow-auto min-h-[120px] max-h-[300px]">
                    {expectedCode}
                  </pre>

                  <div className="mt-6 flex gap-3">
                    <Button 
                      variant="ghost" 
                      onClick={handleCopy} 
                      className="flex-1 h-11 rounded-lg border border-slate-700 font-medium text-slate-200 hover:bg-white/10 hover:text-white"
                    >
                      {copied ? <Check className="w-4 h-4 mr-2 text-emerald-300" /> : <Copy className="w-4 h-4 mr-2" />}
                      {copied ? t("revealCopiedBtn") : t("revealCopyBtn")}
                    </Button>
                    <Button 
                      onClick={onClose} 
                      className="flex-1 h-11 rounded-lg bg-slate-100 font-semibold text-slate-950 hover:bg-white"
                    >
                      {t("revealGotItBtn")}
                    </Button>
                  </div>
                </>
              )}

              <div className="mt-6 pt-4 border-t border-slate-800">
                <span className="text-xs text-slate-400">
                  {t("revealRemainingLabel")} <span className="font-semibold tabular-nums text-slate-200">{remainingUses}</span>
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
