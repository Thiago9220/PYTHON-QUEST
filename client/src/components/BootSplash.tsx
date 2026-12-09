import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { initPython } from "@/lib/pythonEngine";

type BootSplashProps = {
  isDataReady: boolean;
  onComplete: () => void;
};

export function BootSplash({ isDataReady, onComplete }: BootSplashProps) {
  const { lang } = useLanguage();
  const isEn = lang === "en";

  const [progress, setProgress] = useState(12);
  const [pyodideReady, setPyodideReady] = useState(false);
  const [minDelayDone, setMinDelayDone] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);
  const completedRef = useRef(false);

  // Warm up offline Pyodide runtime during boot splash
  useEffect(() => {
    let active = true;
    initPython()
      .then(() => {
        if (active) setPyodideReady(true);
      })
      .catch(() => {
        if (active) setPyodideReady(true);
      });

    const minTimer = setTimeout(() => {
      if (active) setMinDelayDone(true);
    }, 1500);

    // Failsafe so splash never blocks startup on slow disks
    const maxTimer = setTimeout(() => {
      if (active) {
        setPyodideReady(true);
        setMinDelayDone(true);
      }
    }, 3500);

    return () => {
      active = false;
      clearTimeout(minTimer);
      clearTimeout(maxTimer);
    };
  }, []);

  // Animate progress realistically through boot phases
  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        const target =
          minDelayDone && isDataReady && pyodideReady
            ? 100
            : pyodideReady
            ? 88
            : isDataReady
            ? 64
            : 38;
        if (prev >= target) return prev;
        const step = Math.max(1, Math.ceil((target - prev) * 0.22));
        return Math.min(100, prev + step);
      });
    }, 45);
    return () => clearInterval(interval);
  }, [minDelayDone, isDataReady, pyodideReady]);

  // Trigger fade-out once everything is loaded and progress reaches 100%
  useEffect(() => {
    if (progress < 100 || !minDelayDone || !isDataReady || completedRef.current) return;
    completedRef.current = true;
    const t1 = setTimeout(() => setFadeOut(true), 180);
    const t2 = setTimeout(() => onComplete(), 520);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [progress, minDelayDone, isDataReady, onComplete]);

  const statusText = (() => {
    if (progress < 35) {
      return isEn ? "Loading your save..." : "Carregando seu progresso...";
    }
    if (progress < 75) {
      return isEn
        ? "Starting Python..."
        : "Iniciando o Python...";
    }
    if (progress < 98) {
      return isEn
        ? "Loading sectors and achievements..."
        : "Carregando setores e conquistas...";
    }
    return isEn ? "Ready." : "Pronto.";
  })();

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: fadeOut ? 0 : 1 }}
      transition={{ duration: 0.34, ease: "easeInOut" }}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#080f17] text-slate-100 select-none overflow-hidden"
    >
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="relative z-10 flex w-full max-w-sm flex-col items-center px-6 text-center"
      >
        <img
          src="/assets/images/python-protocol-mark.png"
          alt=""
          className="mb-5 size-14 object-contain"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />

        <h1 className="text-3xl font-semibold tracking-tight text-stone-50 sm:text-4xl">
          Python Quest
        </h1>
        <p className="mt-1 text-sm text-[#f5e5c5]">
          {isEn ? "The Rise of the Scriptweaver" : "A Ascensão do Scriptweaver"}
        </p>

        <div className="mt-10 w-full">
          <div className="h-1 w-full overflow-hidden rounded-full bg-slate-800">
            <motion.div
              className="h-full rounded-full bg-[#f5e5c5]"
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.12, ease: "easeOut" }}
            />
          </div>
          <p className="mt-3 truncate text-xs text-slate-400" aria-live="polite">{statusText}</p>
        </div>
      </motion.div>
    </motion.div>
  );
}

