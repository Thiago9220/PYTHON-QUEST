import { useState, useEffect, useCallback, useRef } from "react";
import { toast } from "sonner";
import { initPython, validatePythonChallenge } from "@/lib/pythonEngine";
import { getSavedLanguage } from "@/contexts/LanguageContext";
import { soundManager } from "@/lib/sounds";
import { Challenge } from "@/lib/types";

type EngineState = {
  pythonReady: boolean;
  code: string;
  output: string;
  isCorrect: boolean | null;
  feedback: string;
  expectedOutput?: string;
  executionFailed?: boolean;
  hintsUsed: number;
  attempts: number;
  showHint: boolean;
  currentHintIdx: number;
  showCutscene: boolean;
  showIntroCutscene: boolean;
  isRunning: boolean;
  wasAlreadyCompleted: boolean;
  usedStudyAnswer: boolean;
};

const hasSeenIntro = (challengeId: string) => {
  return localStorage.getItem(`python_quest_intro_seen_${challengeId}`) === "true";
};

const markIntroSeen = (challengeId: string) => {
  localStorage.setItem(`python_quest_intro_seen_${challengeId}`, "true");
};

export function useChallengeEngine(
  challenge: Challenge | null,
  dispatch: any,
  isChallengeCompleted: (id: string) => boolean
) {
  const [state, setState] = useState<EngineState>({
    pythonReady: false,
    code: challenge?.starterCode ?? "",
    output: "",
    isCorrect: null,
    feedback: "",
    hintsUsed: 0,
    attempts: 0,
    showHint: false,
    currentHintIdx: 0,
    showCutscene: false,
    showIntroCutscene: !!challenge?.introStory && (!challenge ? false : (!isChallengeCompleted(challenge.id) && !hasSeenIntro(challenge.id))),
    isRunning: false,
    wasAlreadyCompleted: challenge ? isChallengeCompleted(challenge.id) : false,
    usedStudyAnswer: false,
  });

  const lastChallengeIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (challenge?.id && lastChallengeIdRef.current !== challenge.id) {
      lastChallengeIdRef.current = challenge.id;
      setState((prev) => ({
        ...prev,
        code: challenge?.starterCode ?? "",
        output: "",
        isCorrect: null,
        feedback: "",
        expectedOutput: undefined,
        executionFailed: false,
        hintsUsed: 0,
        attempts: 0,
        showHint: false,
        currentHintIdx: 0,
        isRunning: false,
        showCutscene: false,
        showIntroCutscene: !!challenge?.introStory && !isChallengeCompleted(challenge.id) && !hasSeenIntro(challenge.id),
        wasAlreadyCompleted: isChallengeCompleted(challenge.id),
        usedStudyAnswer: false,
      }));
    }
  }, [challenge?.id, isChallengeCompleted, challenge?.starterCode]);

  useEffect(() => {
    async function init() {
      try {
        await initPython();
        setState((prev) => ({ ...prev, pythonReady: true }));
      } catch {
        toast.error(getSavedLanguage() === "en" ? "Error initializing Python engine" : "Erro ao inicializar o motor Python");
      }
    }
    init();
  }, []);

  const handleRun = useCallback(async () => {
    if (!challenge || state.isRunning) return;

    setState((prev) => ({ ...prev, isRunning: true, isCorrect: null, expectedOutput: undefined, executionFailed: false }));

    try {
      const validation = await validatePythonChallenge(state.code, challenge);
      if (lastChallengeIdRef.current !== challenge.id) return;

      const firstCompletion = validation.correct && !isChallengeCompleted(challenge.id);

      setState((prev) => ({
        ...prev,
        isRunning: false,
        output: validation.output,
        isCorrect: validation.correct,
        feedback: validation.correct ? "" : validation.feedback,
        expectedOutput: validation.expectedOutput,
        executionFailed: validation.executionFailed,
        showCutscene: firstCompletion && challenge.successDisplay === "transmission",
        attempts: prev.attempts + 1,
      }));

      if (validation.correct) {
        soundManager.playSuccess();

        if (firstCompletion) {
          dispatch({
            type: "COMPLETE_CHALLENGE",
            challengeId: challenge.id,
            xp: challenge.xpReward,
            hintsUsed: state.hintsUsed,
            attempts: state.attempts + 1,
            charCount: state.code.length,
            usedStudyAnswer: state.usedStudyAnswer,
          });
        }
      } else {
        soundManager.playError();
      }
    } catch {
      if (lastChallengeIdRef.current !== challenge.id) return;
      soundManager.playError();
      setState((prev) => ({
        ...prev,
        isRunning: false,
        isCorrect: false,
        output: "",
        executionFailed: true,
        feedback: getSavedLanguage() === "en" ? "Error executing code." : "Erro ao executar o código.",
      }));
    }
  }, [challenge, state.code, state.isRunning, state.hintsUsed, state.attempts, state.usedStudyAnswer, isChallengeCompleted, dispatch]);

  const handleHint = useCallback(() => {
    if (!challenge) return;
    setState((prev) => {
      const nextIdx = Math.min(prev.currentHintIdx + 1, challenge.hints.length);
      return {
        ...prev,
        showHint: true,
        currentHintIdx: nextIdx,
        hintsUsed: prev.currentHintIdx < nextIdx ? prev.hintsUsed + 1 : prev.hintsUsed,
      };
    });
  }, [challenge]);

  return {
    ...state,
    setCode: (code: string) => setState((prev) => ({ ...prev, code })),
    handleRun,
    handleReset: () =>
      setState((prev) => ({
        ...prev,
        code: challenge?.starterCode ?? "",
        output: "",
        isCorrect: null,
        feedback: "",
        expectedOutput: undefined,
        executionFailed: false,
        showHint: false,
        currentHintIdx: 0,
        hintsUsed: 0,
        usedStudyAnswer: false,
      })),
    handleHint,
    setUsedStudyAnswer: (used: boolean) => setState((prev) => ({ ...prev, usedStudyAnswer: used })),
    setShowHint: (show: boolean) => setState((prev) => ({ ...prev, showHint: show })),
    closeCutscene: () => setState((prev) => ({ ...prev, showCutscene: false })),
    closeIntroCutscene: () => {
      if (challenge) markIntroSeen(challenge.id);
      setState((prev) => ({ ...prev, showIntroCutscene: false }));
    },
    forceSuccess: () => {
      if (!import.meta.env.DEV) return;
      if (!challenge) return;
      soundManager.playSuccess();
      dispatch({
        type: "COMPLETE_CHALLENGE",
        challengeId: challenge.id,
        xp: challenge.xpReward,
        hintsUsed: 0,
        attempts: 1,
        charCount: challenge.solution?.length || 10,
        usedStudyAnswer: false,
      });
      setState((prev) => ({
        ...prev,
        isCorrect: true,
        expectedOutput: undefined,
        executionFailed: false,
        showCutscene: !isChallengeCompleted(challenge.id) && challenge.successDisplay === "transmission",
        feedback: getSavedLanguage() === "en"
        ? "Mission cleared by dev mode. (DEV BYPASS)"
        : "Missão liberada pelo modo dev. (DEV BYPASS)",
        output: challenge.expectedOutput || "Bypass Output",
      }));
    },
  };
}
