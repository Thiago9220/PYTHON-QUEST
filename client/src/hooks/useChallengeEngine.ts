import { useState, useEffect, useCallback, useRef } from "react";
import { toast } from "sonner";
import { initPython, validatePythonChallenge } from "@/lib/pythonEngine";
import { getSavedLanguage } from "@/contexts/LanguageContext";
import { soundManager } from "@/lib/sounds";
import { Challenge } from "@/lib/types";
import { getModality } from "@/lib/modalities/registry";
import type { QaReport } from "@/lib/modalities/report";

type EngineState = {
  pythonReady: boolean;
  code: string;
  output: string;
  isCorrect: boolean | null;
  feedback: string;
  expectedOutput?: string;
  executionFailed?: boolean;
  completedInDevMode: boolean;
  hintsUsed: number;
  attempts: number;
  showHint: boolean;
  currentHintIdx: number;
  showCutscene: boolean;
  showIntroCutscene: boolean;
  isRunning: boolean;
  wasAlreadyCompleted: boolean;
  usedStudyAnswer: boolean;
  /** Respostas da aba Análise (desafios de investigação, leitura e logs), por id da pergunta. */
  answers: Record<string, string>;
  /** Verificações da última execução, quando o desafio usa o harness _qa. */
  report?: QaReport;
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
    completedInDevMode: false,
    hintsUsed: 0,
    attempts: 0,
    showHint: false,
    currentHintIdx: 0,
    showCutscene: false,
    showIntroCutscene: !!challenge?.introStory && (!challenge ? false : (!isChallengeCompleted(challenge.id) && !hasSeenIntro(challenge.id))),
    isRunning: false,
    wasAlreadyCompleted: challenge ? isChallengeCompleted(challenge.id) : false,
    usedStudyAnswer: false,
    answers: {},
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
        completedInDevMode: false,
        hintsUsed: 0,
        attempts: 0,
        showHint: false,
        currentHintIdx: 0,
        isRunning: false,
        showCutscene: false,
        showIntroCutscene: !!challenge?.introStory && !isChallengeCompleted(challenge.id) && !hasSeenIntro(challenge.id),
        wasAlreadyCompleted: isChallengeCompleted(challenge.id),
        usedStudyAnswer: false,
        answers: {},
        report: undefined,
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

    setState((prev) => ({
      ...prev,
      isRunning: true,
      isCorrect: null,
      expectedOutput: undefined,
      executionFailed: false,
      completedInDevMode: false,
    }));

    try {
      const validation = await validatePythonChallenge(state.code, challenge, getSavedLanguage(), {
        answers: state.answers,
      });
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
        report: validation.report,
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
        report: undefined,
        feedback: getSavedLanguage() === "en" ? "Error executing code." : "Erro ao executar o código.",
      }));
    }
  }, [challenge, state.code, state.answers, state.isRunning, state.hintsUsed, state.attempts, state.usedStudyAnswer, isChallengeCompleted, dispatch]);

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

  const readOnly = challenge ? getModality(challenge).editor === "read" : false;

  return {
    ...state,
    readOnly,
    // No modo leitura o código é a evidência: nada o substitui, nem o Codex.
    setCode: (code: string) => {
      if (!readOnly) setState((prev) => ({ ...prev, code }));
    },
    setAnswer: (questionId: string, value: string) =>
      setState((prev) => ({ ...prev, answers: { ...prev.answers, [questionId]: value } })),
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
      completedInDevMode: false,
        showHint: false,
        currentHintIdx: 0,
        hintsUsed: 0,
        usedStudyAnswer: false,
        answers: {},
        report: undefined,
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
      if (!challenge || state.isRunning) return;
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
        completedInDevMode: true,
        report: undefined,
        showCutscene: !isChallengeCompleted(challenge.id) && challenge.successDisplay === "transmission",
        feedback: "",
        output: "",
      }));
    },
  };
}
