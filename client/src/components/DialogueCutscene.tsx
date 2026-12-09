import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";

interface Props {
  npc: string;
  text: string;
  onComplete: () => void;
  avatar?: string;
  themeColor?: string;
}

export function DialogueCutscene({ npc, text, onComplete, avatar = "PY", themeColor = "#0ea5e9" }: Props) {
  const { t } = useLanguage();
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(true);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
    setDisplayedText("");
    setIsTyping(true);

    const interval = setInterval(() => {
      setDisplayedText((current) => {
        if (current.length >= text.length) {
          clearInterval(interval);
          setIsTyping(false);
          return current;
        }
        return current + text.charAt(current.length);
      });
    }, 18);

    return () => clearInterval(interval);
  }, [text, avatar]);

  const handleNext = () => {
    if (isTyping) {
      setDisplayedText(text);
      setIsTyping(false);
      return;
    }
    onComplete();
  };

  const isImageAvatar = (avatar.startsWith("/") || avatar.includes(".")) && !imgError;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[120] overflow-hidden bg-slate-950/25 flex items-end justify-center p-4 md:p-10 select-none"
      onClick={handleNext}
    >
      <div className="absolute inset-0 pointer-events-none">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.98, y: 40 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98, y: 20 }}
        transition={{ type: "spring", damping: 25, stiffness: 150 }}
        className="relative w-full max-w-3xl overflow-hidden rounded-xl border border-slate-700 bg-slate-900 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="grid md:grid-cols-[200px_1fr]">
          {/* Avatar Section */}
          <div className="flex flex-col items-center justify-center border-b border-slate-700 bg-slate-950/40 p-5 md:border-b-0 md:border-r">
            <div 
              className="relative size-24 overflow-hidden rounded-lg border md:size-36"
              style={{ borderColor: `${themeColor}4d` }} // 30% opacity hex
            >
              {isImageAvatar ? (
                <img
                  src={avatar}
                  alt={npc}
                  className="h-full w-full object-cover"
                  onError={() => setImgError(true)}
                />
              ) : (
                <div 
                  className="flex h-full w-full items-center justify-center text-2xl font-semibold text-white"
                  style={{ backgroundColor: themeColor }}
                >
                  {avatar === "PY" ? "PY" : avatar.charAt(0)}
                </div>
              )}
            </div>

            <div className="mt-3 text-center text-base font-semibold leading-tight text-white">{npc}</div>
          </div>

          {/* Main Text Content */}
          <div className="relative flex flex-col justify-between p-5 md:p-6">
            <div className="relative">
              <p className="relative min-h-[60px] text-sm leading-relaxed text-slate-100 md:text-base">
                {displayedText}
                {isTyping && <motion.span 
                  animate={{ opacity: [1, 0] }}
                  transition={{ duration: 0.6, repeat: Infinity }}
                  className="ml-1 inline-block h-4 w-1 bg-white align-middle"
                />}
              </p>
            </div>

            <div className="mt-5 flex items-center justify-end border-t border-white/5 pt-3">
              <Button 
                onClick={handleNext}
                variant="outline"
                size="sm"
                className="border-slate-700 text-slate-200 hover:bg-white/5 hover:text-white"
              >
                {isTyping ? t("cutsceneSkip") : t("cutsceneContinue")}
                <ChevronRight size={14} aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
