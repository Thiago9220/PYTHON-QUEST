import { AchievementIcon } from "@/components/AchievementIcon";
import { isSteamMode } from "@/lib/platform";
import { useState, useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  BookOpen,
  HelpCircle,
  Lightbulb,
  Play,
  RotateCcw,
  Zap,
  Terminal
} from "lucide-react";
import { VolumeControl } from "@/components/VolumeControl";
import { Button } from "@/components/ui/button";
import PythonEditor from "@/components/PythonEditor";
import { Codex } from "@/components/Codex";
import { AchievementsModal } from "@/components/AchievementsModal";
import { useGame } from "@/contexts/GameContext";
import { useLanguage, isScreenShakeEnabled } from "@/contexts/LanguageContext";
import { getLocalizedChallenge, getLocalizedWorld } from "@/lib/i18n/localize";
import { getChallengeById, getWorldById } from "@/lib/challenges";
import { getSpeakerAvatar, localizeSpeaker } from "@/lib/campaignStory";
import { DialogueCutscene } from "@/components/DialogueCutscene";
import { AnswerRevealModal } from "@/components/AnswerRevealModal";
import { WorldCompletionModal } from "@/components/WorldCompletionModal";
import TutorialTour from "@/components/TutorialTour";
import { soundManager } from "@/lib/sounds";
import { toast } from "sonner";
import { useChallengeEngine } from "@/hooks/useChallengeEngine";
import { useAuth } from "@/contexts/AuthContext";
import { MissionPanel } from "./GameArenaComponents/MissionPanel";
import { ResultPanel } from "./GameArenaComponents/ResultPanel";

const DIFFICULTY_LABELS = {
  iniciante: { pt: "Iniciante", en: "Beginner", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
  intermediario: { pt: "Intermediário", en: "Intermediate", color: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
  avancado: { pt: "Avançado", en: "Advanced", color: "text-red-400 bg-red-500/10 border-red-500/20" },
  epico: { pt: "Épico", en: "Epic", color: "text-violet-400 bg-violet-500/10 border-violet-500/20" },
  lendario: { pt: "Lendário", en: "Legendary", color: "text-fuchsia-400 bg-fuchsia-500/10 border-fuchsia-500/20" },
};

type Props = {
  challengeId: string;
  onBack: () => void;
  onBackToHome: () => void;
  onNext: (nextId: string | null) => void;
};

export default function GameArena({ challengeId, onBack, onBackToHome, onNext }: Props) {
  const { user } = useAuth();
  const { state: gameState, dispatch, isChallengeCompleted } = useGame();
  const { t, lang } = useLanguage();
  const rawChallenge = getChallengeById(challengeId);
  const rawWorld = rawChallenge ? getWorldById(rawChallenge.worldId) : null;
  const challenge = rawChallenge ? getLocalizedChallenge(rawChallenge, lang) : rawChallenge;
  const world = rawWorld ? getLocalizedWorld(rawWorld, lang) : rawWorld;
  const engine = useChallengeEngine(challenge ?? null, dispatch, isChallengeCompleted);
  const isMaster = import.meta.env.DEV && user?.email === "thiago.ramoss2009@gmail.com";
  const [isShaking, setIsShaking] = useState(false);
  const prevAttemptsRef = useRef(0);

  useEffect(() => {
    if (engine.attempts > prevAttemptsRef.current && engine.isCorrect === false && isScreenShakeEnabled()) {
      setIsShaking(true);
      const timer = setTimeout(() => setIsShaking(false), 380);
      prevAttemptsRef.current = engine.attempts;
      return () => clearTimeout(timer);
    }
    prevAttemptsRef.current = engine.attempts;
  }, [engine.attempts, engine.isCorrect]);

  const [activeTab, setActiveTab] = useState<"mission" | "concept">("mission");
  const [isExpanded, setIsExpanded] = useState(false);
  const [showCodex, setShowCodex] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);
  const [showAnswerModal, setShowAnswerModal] = useState(false);
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [hasNotifiedStruggle, setHasNotifiedStruggle] = useState(false);
  const [showArenaTour, setShowArenaTour] = useState(false);
  const arenaTourStorageKey = `python_quest_arena_tour_seen:${user?.id ?? "guest"}`;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [challengeId]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        engine.handleRun();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [engine.handleRun]);

  // Arena Tour Trigger
  useEffect(() => {
    if (!engine.pythonReady || engine.showIntroCutscene) return;

    if (gameState.hasSeenArenaTour) {
      localStorage.setItem(arenaTourStorageKey, "true");
      return;
    }

    if (localStorage.getItem(arenaTourStorageKey) === "true") {
      dispatch({ type: "COMPLETE_ARENA_TOUR" });
      return;
    }

    setShowArenaTour(true);
  }, [
    arenaTourStorageKey,
    dispatch,
    engine.pythonReady,
    engine.showIntroCutscene,
    gameState.hasSeenArenaTour,
  ]);

  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    const isNewDay = gameState.lastStudyAnswerDate !== today;
    const currentUses = isNewDay ? 0 : gameState.studyAnswerUses;
    const remainingUses = Math.max(0, 3 - currentUses);

    if (engine.attempts >= 5 && !engine.isCorrect && !hasNotifiedStruggle) {
      if (remainingUses > 0) {
        toast(lang === "en" ? "Compare with a solution?" : "Quer comparar com uma resposta?", {
          description:
            lang === "en"
              ? `You have ${remainingUses} study reveal${remainingUses > 1 ? "s" : ""} remaining today.`
              : `Você tem ${remainingUses} usos de estudo restantes hoje.`,
          action: { label: lang === "en" ? "View" : "Ver", onClick: () => setShowAnswerModal(true) },
          duration: 8000,
        });
      } else {
        toast(lang === "en" ? "Daily study limit reached" : "Limite de estudos atingido", {
          description:
            lang === "en"
              ? "You've already used your 3 daily reveals. Try again tomorrow or use the hints!"
              : "Você já usou suas 3 consultas diárias. Tente novamente amanhã ou use as dicas!",
          duration: 8000,
        });
      }
      setHasNotifiedStruggle(true);
    }
    if (engine.attempts === 0) setHasNotifiedStruggle(false);
  }, [engine.attempts, engine.isCorrect, hasNotifiedStruggle, gameState.studyAnswerUses, gameState.lastStudyAnswerDate]);

  if (!challenge || !world) return null;

  const diffStyle = DIFFICULTY_LABELS[challenge.difficulty];
  const xpEarned = Math.max(0, challenge.xpReward - engine.hintsUsed * 10);
  const challengeIndex = world.challenges.findIndex((c) => c.id === challengeId);
  const challengeNumber = challengeIndex + 1;
  const totalChallenges = world.challenges.length;
  const themeColor = world.color || "#0ea5e9";
  const successSpeaker = challenge.successNpc ?? "AI-7";
  const introSpeaker = challenge.introNpc ?? "AI-7";
  const answerCode = challenge.solution ?? challenge.hints[challenge.hints.length - 1]?.text ?? challenge.expectedOutput;

  // Trigger completion modal on correct answer if it's the last challenge
  useEffect(() => {
    if (engine.isCorrect && challengeNumber === totalChallenges) {
      const timer = setTimeout(() => {
        setShowCompletionModal(true);
        soundManager.playSuccess();
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [engine.isCorrect, challengeNumber, totalChallenges]);

  return (
      <motion.div
        animate={isShaking ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
        transition={{ duration: 0.35 }}
        className="min-h-screen bg-slate-950 text-slate-100 flex flex-col relative overflow-hidden selection:bg-sky-500/30"
      >
        {/* Cinematic Background */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: `radial-gradient(circle at 20% 30%, ${themeColor}33, transparent 50%), radial-gradient(circle at 80% 70%, ${themeColor}22, transparent 50%)`
            }}
          />
          <div className="absolute inset-0 opacity-[0.03] [background-image:linear-gradient(rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.1)_1px,transparent_1px)] [background-size:64px_64px]" />
        </div>

        <header id="arena-header" className="flex-shrink-0 border-b border-white/10 bg-slate-950/60 backdrop-blur-md sticky top-0 z-20">
          <div className="max-w-7xl mx-auto px-4 py-4 md:px-6 flex flex-col md:flex-row justify-between md:items-center gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <button className="group flex items-center gap-3" onClick={onBackToHome}>
                <img
                  src="/assets/images/python-protocol-mark.png"
                  alt="Python Quest"
                  className="h-8 w-8 shrink-0 rounded-xl object-cover shadow-[0_0_15px_rgba(14,165,233,0.45)] ring-1 ring-cyan-300/25 transition-transform group-hover:scale-110"
                />
                <span className="text-xl font-black tracking-tight text-white group-hover:text-sky-400 transition-colors">Python Quest</span>
              </button>

              <div className="h-6 w-px bg-white/10 hidden md:block" />

              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={onBack} className="h-9 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl px-4 font-bold transition-all">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  {world.title}
                </Button>
                <div className="flex items-center gap-3 px-4 py-1.5 bg-white/5 border border-white/10 rounded-xl backdrop-blur-md">
                  <span className="text-white text-sm font-black tracking-tight">{challenge.title}</span>
                  <span className="text-[9px] font-black text-sky-400 bg-sky-500/10 px-2.5 py-1 rounded-lg border border-sky-500/20 uppercase tracking-widest">
                    {challengeNumber} / {totalChallenges}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-4">
                <span className={`text-[9px] uppercase tracking-[0.2em] px-3 py-1.5 rounded-lg border font-black ${diffStyle.color}`}>
                  {lang === "en" ? diffStyle.en : diffStyle.pt}
                </span>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg">
                  <Zap className="w-3.5 h-3.5 text-sky-400" />
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{xpEarned} XP</span>
                </div>
              </div>

              <div className="h-8 w-px bg-white/10 hidden md:block" />

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowAchievements(true)}
                  aria-label={t("achievementsTooltip")}
                  className="flex items-center gap-2 bg-white/5 hover:bg-white/10 px-4 py-1.5 rounded-xl transition-all border border-white/10 group backdrop-blur-md"
                >
                  <AchievementIcon className="size-4 text-amber-400" />
                  <span className="text-xs font-black text-white">
                    {gameState.achievements.filter((a) => a.unlocked).length}/{gameState.achievements.length}
                  </span>
                </button>

                <div className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-xl p-1 backdrop-blur-md">
                  <VolumeControl isMuted={gameState.isMuted} onToggleMute={() => dispatch({ type: "TOGGLE_MUTE" })} />
                  <Button variant="ghost" size="icon" onClick={() => setShowCodex(true)} className="h-8 w-8 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg">
                    <BookOpen className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => setShowArenaTour(true)} className="h-8 w-8 text-slate-400 hover:text-sky-400 hover:bg-sky-500/10 rounded-lg">
                    <HelpCircle className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className={"relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 pt-4 lg:flex-row " + (isSteamMode() ? "pb-20" : "pb-4")}>
          {!isExpanded && (
            <div className="flex-1 flex flex-col gap-4 min-w-0">
              <MissionPanel
                challenge={challenge}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                themeColor={world?.color}
                hintsUsed={engine.hintsUsed}
              />

              <motion.div
                id="arena-editor"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex-1 bg-slate-900/60 border border-white/10 rounded-[1.5rem] overflow-hidden shadow-[0_0_50px_-12px_rgba(14,165,233,0.15)] flex flex-col backdrop-blur-xl"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 border-b border-white/5 bg-slate-900/80">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-sky-500/10 border border-sky-500/20">
                      <Terminal className="w-4 h-4 text-sky-400" />
                    </div>
                    <div>
                      <div className="text-[10px] font-black text-white uppercase tracking-[0.2em]">{t("codeChamber")}</div>
                      <div className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">{t("codeChamberSub")}</div>
                    </div>
                  </div>
                  <div id="arena-actions" className="flex flex-wrap items-center gap-2">
                    <Button variant="ghost" size="sm" onClick={engine.handleReset} className="text-slate-400 hover:text-white hover:bg-white/5 h-10 px-4 rounded-xl font-bold transition-all border border-transparent hover:border-white/10">
                      <RotateCcw className="w-4 h-4 mr-2" />
                      {t("resetCode")}
                    </Button>
                    {challenge.hints.length > 0 && engine.currentHintIdx < challenge.hints.length && (
                      <Button variant="ghost" size="sm" onClick={engine.handleHint} className="text-amber-400 bg-amber-400/5 hover:bg-amber-400/10 border border-amber-400/20 h-10 px-4 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">
                        <Lightbulb className="w-4 h-4 mr-2" />
                        {t("askHint")} ({engine.currentHintIdx + 1}/{challenge.hints.length})
                      </Button>
                    )}
                    {engine.attempts >= 5 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          const today = new Date().toISOString().split("T")[0];
                          const isNewDay = gameState.lastStudyAnswerDate !== today;
                          const currentUses = isNewDay ? 0 : gameState.studyAnswerUses;
                          if (currentUses >= 3) {
                            toast.error(lang === "en" ? "Daily limit reached" : "Limite diário atingido", {
                              description:
                                lang === "en"
                                  ? "You've already revealed 3 answers today. Try solving it yourself or use hints!"
                                  : "Você já revelou 3 respostas hoje. Tente resolver sozinho ou use as dicas!"
                            });
                            return;
                          }
                          setShowAnswerModal(true);
                        }}
                        className="text-sky-400 h-10 px-4 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-sky-400/10 transition-all"
                      >
                        <HelpCircle className="w-4 h-4 mr-2" /> {lang === "en" ? "Answer" : "Resposta"}
                      </Button>
                    )}
                    {isMaster && answerCode && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          engine.setCode(answerCode);
                          engine.forceSuccess();
                        }}
                        className="text-fuchsia-400 bg-fuchsia-400/10 hover:bg-fuchsia-400/20 border border-fuchsia-400/30 h-10 px-4 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                      >
                        <Zap className="w-4 h-4 mr-2" /> Resolver (DEV)
                      </Button>
                    )}
                    <Button
                      size="sm"
                      onClick={engine.handleRun}
                      disabled={engine.isRunning || !engine.pythonReady || !engine.code.trim() || engine.isCorrect === true}
                      className="bg-sky-600 hover:bg-sky-500 h-10 px-6 font-black uppercase tracking-widest text-[10px] rounded-xl shadow-lg shadow-sky-900/20 transition-all active:scale-95 disabled:bg-white/5 disabled:text-slate-600"
                    >
                      <Play className="w-4 h-4 mr-2" />
                      {engine.isRunning ? t("runningCode") : t("runCode")}
                    </Button>
                  </div>
                </div>

                <PythonEditor
                  code={engine.code}
                  onChange={engine.setCode}
                  onRun={engine.handleRun}
                  isRunning={engine.isRunning}
                  pythonReady={engine.pythonReady}
                />
              </motion.div>
            </div>
          )}

          <ResultPanel
            isExpanded={isExpanded}
            setIsExpanded={setIsExpanded}
            output={engine.output}
            isCorrect={engine.isCorrect}
            feedback={engine.feedback}
            successNote={challenge.successDisplay === "note" ? challenge.successStory : undefined}
            attempts={engine.attempts}
            hintsUsed={engine.hintsUsed}
            xpEarned={xpEarned}
            onNext={() => onNext(world.challenges[challengeIndex + 1]?.id ?? null)}
            onBack={onBack}
            hasNextChallenge={challengeIndex >= 0 && challengeIndex < world.challenges.length - 1}
            wasAlreadyCompleted={engine.wasAlreadyCompleted}
          />
        </div>

        <AnimatePresence>
          {engine.showCutscene && challenge.successStory && (
            <DialogueCutscene
              npc={localizeSpeaker(successSpeaker, lang)}
              avatar={challenge.successAvatar ?? getSpeakerAvatar(successSpeaker, lang)}
              text={challenge.successStory}
              themeColor={themeColor}
              onComplete={() => engine.closeCutscene()}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {engine.showIntroCutscene && challenge.introStory && (
            <DialogueCutscene
              npc={localizeSpeaker(introSpeaker, lang)}
              avatar={challenge.introAvatar ?? getSpeakerAvatar(introSpeaker, lang)}
              text={challenge.introStory}
              themeColor={themeColor}
              onComplete={() => engine.closeIntroCutscene()}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showAchievements && <AchievementsModal isOpen={showAchievements} onClose={() => setShowAchievements(false)} />}
        </AnimatePresence>
        <AnimatePresence>
          {showCodex && (
            <Codex
              isOpen={showCodex}
              onClose={() => setShowCodex(false)}
              onSendToEditor={(code) => {
                engine.setCode(code);
                setShowCodex(false);
                soundManager.playClick();
              }}
            />
          )}
        </AnimatePresence>
        <AnimatePresence>
          {showAnswerModal && (
            <AnswerRevealModal
              isOpen={showAnswerModal}
              onClose={() => setShowAnswerModal(false)}
              onConfirm={() => {
                engine.setUsedStudyAnswer(true);
                dispatch({ type: "USE_STUDY_ANSWER" });
              }}
              expectedCode={answerCode}
              remainingUses={Math.max(0, 3 - (gameState.lastStudyAnswerDate === new Date().toISOString().split("T")[0] ? gameState.studyAnswerUses : 0))}
            />
          )}
        </AnimatePresence>
        <WorldCompletionModal
          isOpen={showCompletionModal}
          onClose={() => {
            setShowCompletionModal(false);
            onBack();
          }}
          world={world}
        />
        <TutorialTour
          isOpen={showArenaTour}
          onClose={() => {
            localStorage.setItem(arenaTourStorageKey, "true");
            setShowArenaTour(false);
            if (!gameState.hasSeenArenaTour) dispatch({ type: "COMPLETE_ARENA_TOUR" });
          }}
          steps={lang === "en"
            ? [
                {
                  targetId: "arena-mission",
                  title: "Directives & Concepts",
                  content: "Here you'll find the current mission objective. Switch to the 'Concept' tab to read the technical reference before coding.",
                  position: "right"
                },
                {
                  targetId: "arena-editor",
                  title: "Code Chamber",
                  content: "Your development environment. Write real Python code here to solve the challenge.",
                  position: "left"
                },
                {
                  targetId: "arena-terminal",
                  title: "Terminal Console",
                  content: "Track your execution output, interpreter errors, and attempts spent.",
                  position: "left"
                },
                {
                  targetId: "arena-actions",
                  title: "Execution Actions",
                  content: "Request hints if you get stuck, clear your code with Reset, or click RUN CODE to test your script against system defenses.",
                  position: "bottom"
                },
                {
                  targetId: "arena-header",
                  title: "Control Panel",
                  content: "Check your current progress, view your achievements, or open the Codex for documentation anytime.",
                  position: "bottom"
                }
              ]
            : [
                {
                  targetId: "arena-mission",
                  title: "Diretrizes e Conceitos",
                  content: "Aqui você encontra o objetivo da missão atual. Alterne para a aba 'Conceito' para ler a documentação teórica antes de codar.",
                  position: "right"
                },
                {
                  targetId: "arena-editor",
                  title: "Câmara de Código",
                  content: "Seu ambiente de desenvolvimento. Escreva seu código Python real aqui para solucionar o desafio.",
                  position: "left"
                },
                {
                  targetId: "arena-terminal",
                  title: "Console Terminal",
                  content: "Acompanhe os resultados da execução do seu código, erros do interpretador e as tentativas gastas.",
                  position: "left"
                },
                {
                  targetId: "arena-actions",
                  title: "Ações de Execução",
                  content: "Solicite dicas se ficar preso, limpe seu código com o botão Resetar, ou clique em EXECUTAR para testar seu script contra as defesas do sistema.",
                  position: "bottom"
                },
                {
                  targetId: "arena-header",
                  title: "Painel de Controle",
                  content: "Verifique sua progressão atual, acesse suas conquistas ou consulte o Codex para documentação a qualquer momento.",
                  position: "bottom"
                }
              ]}
        />
    </motion.div >
  );
}
