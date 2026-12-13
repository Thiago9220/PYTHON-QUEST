import { AchievementIcon } from "@/components/AchievementIcon";
import { useState, useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  BookOpen,
  HelpCircle,
  Play,
  Zap,
} from "lucide-react";
import { VolumeControl } from "@/components/VolumeControl";
import { isDevAccount } from "@/lib/devAccounts";
import { Button } from "@/components/ui/button";
import PythonEditor from "@/components/PythonEditor";
import { Codex } from "@/components/Codex";
import { AchievementsModal } from "@/components/AchievementsModal";
import { useGame } from "@/contexts/GameContext";
import { useLanguage, isScreenShakeEnabled } from "@/contexts/LanguageContext";
import { getLocalizedChallenge, getLocalizedWorld } from "@/lib/i18n/localize";
import { getChallengeById, getWorldById } from "@/lib/challenges";
import { getSpeakerAvatar, localizeSpeaker } from "@/lib/campaignStory";
import { getCampaignMilestone } from "@/lib/campaignMilestones";
import { getDocksOutput } from "@/lib/docksRelay";
import { usePlayMode } from "@/lib/progression/preferences";
import { getFollowingSectorId, getSectorPlan } from "@/lib/progression/plans";
import { getMainProgress, getMissionType, getNextMission, getWaivedMissions } from "@/lib/progression/rules";
import { DialogueCutscene } from "@/components/DialogueCutscene";
import { AnswerRevealModal } from "@/components/AnswerRevealModal";
import { WorldCompletionModal } from "@/components/WorldCompletionModal";
import TutorialTour from "@/components/TutorialTour";
import { soundManager } from "@/lib/sounds";
import { toast } from "sonner";
import { useChallengeEngine } from "@/hooks/useChallengeEngine";
import { useAuth } from "@/contexts/AuthContext";
import { MissionPanel, getArenaTabs, type ArenaTab } from "./GameArenaComponents/MissionPanel";
import { ResultPanel } from "./GameArenaComponents/ResultPanel";
import { buildStudyAnswer, getModality, hasQuestions } from "@/lib/modalities/registry";
import { modalityStrings } from "@/lib/modalities/strings";
import { getOperationCode, getSectorGrid, operationStrings } from "@/lib/operations";

const DIFFICULTY_LABELS = {
  iniciante: { pt: "Iniciante", en: "Beginner" },
  intermediario: { pt: "Intermediário", en: "Intermediate" },
  avancado: { pt: "Avançado", en: "Advanced" },
  epico: { pt: "Épico", en: "Epic" },
  lendario: { pt: "Lendário", en: "Legendary" },
};

/** Cobre do Arquivo do Operador: destaque de abas, conceitos e cenas no editor. */
const OPS_COPPER = "#d1b076";

type Props = {
  challengeId: string;
  onBack: () => void;
  onBackToHome: () => void;
  onSelectSector: (worldId: string) => void;
  onNext: (nextId: string | null) => void;
};

export default function GameArena({ challengeId, onBack, onBackToHome, onSelectSector, onNext }: Props) {
  const { user } = useAuth();
  const { state: gameState, dispatch, isChallengeCompleted, isWorldUnlocked } = useGame();
  const { t, lang } = useLanguage();
  const playMode = usePlayMode();
  const rawChallenge = getChallengeById(challengeId);
  const rawWorld = rawChallenge ? getWorldById(rawChallenge.worldId) : null;
  const challenge = rawChallenge ? getLocalizedChallenge(rawChallenge, lang) : rawChallenge;
  const world = rawWorld ? getLocalizedWorld(rawWorld, lang) : rawWorld;
  const engine = useChallengeEngine(challenge ?? null, dispatch, isChallengeCompleted);
  const isMaster = import.meta.env.DEV && isDevAccount(user?.email);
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

  const [activeTab, setActiveTab] = useState<ArenaTab>("mission");
  const [isExpanded, setIsExpanded] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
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

  const showOutput = () => {
    const result = resultRef.current;
    if (!result) return;
    result.focus({ preventScroll: true });
    window.scrollBy({ top: result.getBoundingClientRect().top - (headerRef.current?.offsetHeight ?? 0) - 12 });
  };

  // Desafios com perguntas de análise só rodam com todas respondidas.
  const runChallenge = () => {
    if (challenge && hasQuestions(challenge)) {
      const pending = challenge.brief!.questions!.some((q) => !(engine.answers[q.id] ?? "").trim());
      if (pending) {
        toast(modalityStrings(lang).answerPending);
        setActiveTab("analysis");
        return;
      }
    }
    engine.handleRun();
  };
  const runChallengeRef = useRef(runChallenge);
  runChallengeRef.current = runChallenge;

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        runChallengeRef.current();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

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
      }
      setHasNotifiedStruggle(true);
    }
    if (engine.attempts === 0) setHasNotifiedStruggle(false);
  }, [engine.attempts, engine.isCorrect, hasNotifiedStruggle, gameState.studyAnswerUses, gameState.lastStudyAnswerDate]);

  const worldCompleted = Boolean(rawWorld?.challenges.every(({ id }) => isChallengeCompleted(id)));

  if (!challenge || !world) return null;

  const diffStyle = DIFFICULTY_LABELS[challenge.difficulty];
  const xpEarned = Math.max(0, challenge.xpReward - engine.hintsUsed * 10);
  const challengeIndex = world.challenges.findIndex((c) => c.id === challengeId);
  const operationCode = getOperationCode(world.id, challengeIndex);
  const os = operationStrings(lang);
  const successSpeaker = challenge.successNpc ?? "AI-7";
  const introSpeaker = challenge.introNpc ?? "AI-7";
  const milestone = getCampaignMilestone(world.id, challenge.id);
  const storySpeaker = milestone && localizeSpeaker(milestone.speaker, lang);
  const storyPortrait = milestone && getSpeakerAvatar(milestone.speaker, lang);
  const storyText = milestone?.text[lang];
  const radioOutput = getDocksOutput(challenge.id, lang);
  const { done, total } = getMainProgress(world, gameState);
  const mainRouteComplete = total > 0 && done === total;
  const completesMainRoute = mainRouteComplete && engine.isCorrect && !engine.wasAlreadyCompleted
    && getMissionType(challengeId) === "main" && !getWaivedMissions(gameState).has(challengeId);
  const sectorMilestone = completesMainRoute ? getSectorPlan(world.id)?.milestone : undefined;
  const followingSectorId = completesMainRoute ? getFollowingSectorId(world.id) : undefined;
  const followingSector = followingSectorId && isWorldUnlocked(followingSectorId)
    ? getWorldById(followingSectorId)
    : undefined;
  const followingSectorTitle = followingSector ? getLocalizedWorld(followingSector, lang).title : undefined;
  const sectorReward = sectorMilestone?.reward;
  const signal = storyText && storySpeaker && storyPortrait ? {
    title: storyText.title,
    message: radioOutput,
    npc: storySpeaker,
    portrait: storyPortrait,
    reply: storyText.reply,
  } : sectorMilestone && sectorReward ? {
    title: sectorMilestone.title[lang],
    npc: sectorReward.speaker ? localizeSpeaker(sectorReward.speaker, lang) : sectorReward.title[lang],
    portrait: sectorReward.speaker ? getSpeakerAvatar(sectorReward.speaker, lang) : undefined,
    reply: sectorReward.text[lang],
  } : undefined;
  const nextMission = playMode === "story" && mainRouteComplete
    ? undefined
    : getNextMission(world, gameState, { mode: playMode, devMode: gameState.isDevMode });
  const answerCode = buildStudyAnswer(challenge, lang);
  const modality = getModality(challenge);
  const solved = engine.isCorrect === true || engine.wasAlreadyCompleted;
  const arenaTab = getArenaTabs(challenge, solved).includes(activeTab) ? activeTab : "mission";
  // A operação concluída agora acende o seu circuito na malha do setor (missões principais).
  const restoredNow = engine.isCorrect === true && !engine.wasAlreadyCompleted && !engine.completedInDevMode;
  const restoresCircuit = restoredNow && getMissionType(challengeId) === "main";
  const sectorGrid = rawWorld && {
    segments: getSectorGrid(rawWorld, gameState, {
      nextId: nextMission?.id,
      justRestored: restoresCircuit ? challengeId : undefined,
    }),
    label: restoresCircuit ? os.gridRestored : os.grid,
    count: os.gridCount(done, total),
  };

  return (
      <motion.div
        animate={isShaking ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
        transition={{ duration: 0.35 }}
        className="ops-theme min-h-screen bg-ops-base text-ops-ink flex flex-col relative overflow-clip selection:bg-ops-copper/30 xl:h-dvh"
      >
        {/* Grade de prancheta, bem discreta, atrás das colunas. */}
        <div className="fixed inset-0 pointer-events-none opacity-[0.025] [background-image:linear-gradient(rgba(229,230,218,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(229,230,218,0.5)_1px,transparent_1px)] [background-size:64px_64px]" />

        <header ref={headerRef} id="arena-header" className="sticky top-0 z-20 shrink-0 border-b border-ops-line bg-ops-bar">
          <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-3 py-2 sm:px-4 lg:flex lg:gap-4 lg:px-6 lg:py-4 xl:max-w-none xl:px-5">
            <button type="button" className="flex min-w-0 items-center gap-2 justify-self-start lg:shrink-0 lg:gap-3" onClick={onBackToHome}>
              <img
                src="/assets/images/python-protocol-mark.png"
                alt=""
                className="size-7 shrink-0 object-contain lg:size-8"
              />
              <span className="sr-only whitespace-nowrap font-archive text-[15px] uppercase tracking-[0.08em] text-ops-ink min-[360px]:not-sr-only lg:text-[17px]">Python Quest</span>
            </button>

            <div className="hidden h-6 w-px shrink-0 bg-ops-line lg:block" />

            <div className="col-span-2 row-start-2 flex min-w-0 items-start gap-2 lg:flex-1 lg:items-center">
              <Button type="button" variant="ghost" size="sm" onClick={onBack} className="size-8 shrink-0 px-0 text-ops-muted hover:bg-white/5 hover:text-ops-ink lg:h-auto lg:w-auto lg:max-w-[38%] lg:items-start lg:px-2 lg:py-2">
                <ArrowLeft aria-hidden="true" />
                <span className="sr-only whitespace-normal text-left leading-snug lg:not-sr-only">{world.title}</span>
              </Button>
              <span className="hidden text-ops-line lg:inline" aria-hidden="true">/</span>
              <span className="mt-1 shrink-0 bg-ops-copper px-1.5 py-1 font-archive text-[13px] leading-none tabular-nums tracking-[0.06em] text-ops-panel lg:mt-0">
                {operationCode}
              </span>
              <h1 className="min-w-0 break-words py-1.5 text-sm font-semibold leading-snug text-ops-ink lg:py-0">{challenge.title}</h1>
            </div>

            <div className="col-start-2 row-start-1 flex shrink-0 items-center gap-4">
              <span className="hidden text-xs text-ops-graphite lg:inline">
                {lang === "en" ? diffStyle.en : diffStyle.pt}
              </span>

              <div className="hidden h-8 w-px bg-ops-line lg:block" />

              {/* Utilidades: as conquistas ficam aqui como mais um atalho, sem contador em destaque. */}
              <div className="flex items-center gap-0.5 border border-ops-line p-0.5">
                <VolumeControl isMuted={gameState.isMuted} onToggleMute={() => dispatch({ type: "TOGGLE_MUTE" })} />
                <Button variant="ghost" size="icon" aria-label={t("codexTooltip")} title={t("codexTooltip")} onClick={() => setShowCodex(true)} className="h-8 w-8 text-ops-muted hover:bg-white/5 hover:text-ops-ink">
                  <BookOpen className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" aria-label={t("achievementsTooltip")} title={t("achievementsTooltip")} onClick={() => setShowAchievements(true)} className="h-8 w-8 text-ops-muted hover:bg-white/5 hover:text-ops-ink">
                  <AchievementIcon className="size-4" />
                </Button>
                <Button variant="ghost" size="icon" aria-label={t("arenaHelp")} title={t("arenaHelp")} onClick={() => setShowArenaTour(true)} className="h-8 w-8 text-ops-muted hover:bg-white/5 hover:text-ops-ink">
                  <HelpCircle className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </header>

        {/* Até lg: Missão e Editor empilhados ao lado da Saída. A partir de xl, três colunas como numa IDE
            (o wrapper vira display: contents). O pb-20 e o xl:mb-12 da Saída deixam a faixa de baixo
            livre para a barra do sistema (Pomodoro e controles da Steam). */}
        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 pt-4 pb-20 lg:flex-row xl:min-h-0 xl:max-w-none xl:gap-5 xl:px-5 xl:pb-4">
          {!isExpanded && (
            <div className="flex-1 flex flex-col gap-4 min-w-0 xl:contents">
              <MissionPanel
                className="xl:w-[clamp(300px,22vw,460px)] xl:shrink-0"
                challenge={challenge}
                activeTab={arenaTab}
                setActiveTab={setActiveTab}
                code={engine.code}
                answers={engine.answers}
                onAnswer={engine.setAnswer}
                report={engine.report}
                solved={solved}
                answersDisabled={engine.isRunning}
                briefing={storyText && storySpeaker && storyPortrait ? {
                  speaker: storySpeaker,
                  channel: radioOutput ? t("docksRadio") : undefined,
                  portrait: storyPortrait,
                  objective: challenge.brief || radioOutput ? challenge.narrative : storyText.objective,
                } : undefined}
                themeColor={OPS_COPPER}
                hintsUsed={engine.hintsUsed}
              />

              <motion.div
                id="arena-editor"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex-1 border border-ops-line bg-ops-panel overflow-hidden flex flex-col xl:min-w-0"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ops-line bg-ops-deep px-4 py-2.5">
                  <h2 className="font-archive text-[15px] uppercase tracking-[0.08em] text-ops-ink">{radioOutput ? world.title : t("codeChamber")}</h2>
                  <div id="arena-actions" className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={engine.handleReset}
                      className="h-9 px-2.5 text-ops-muted hover:bg-white/5 hover:text-ops-ink"
                    >
                      {t("resetCode")}
                    </Button>
                    {engine.currentHintIdx < challenge.hints.length && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={engine.handleHint}
                        className="h-9 gap-2 border-ops-line bg-transparent text-ops-text shadow-none hover:bg-white/5 hover:text-ops-ink"
                      >
                        {t("askHint")}{" "}
                        <span className="text-xs text-ops-graphite tabular-nums">
                          {engine.currentHintIdx + 1} {t("of")} {challenge.hints.length}
                        </span>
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
                        className="h-9 px-3 text-xs font-semibold text-ops-copper hover:bg-ops-copper/10 hover:text-ops-copper"
                      >
                        <HelpCircle className="w-4 h-4 mr-2" /> {lang === "en" ? "Answer" : "Resposta"}
                      </Button>
                    )}
                    {isMaster && answerCode && (
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={engine.isRunning}
                        onClick={() => {
                          engine.setCode(answerCode);
                          engine.forceSuccess();
                        }}
                        className="text-fuchsia-400 bg-fuchsia-400/10 hover:bg-fuchsia-400/20 border border-fuchsia-400/30 h-10 px-4 rounded-xl text-xs font-semibold transition-all"
                      >
                        <Zap className="w-4 h-4 mr-2" /> Resolver (DEV)
                      </Button>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      onClick={runChallenge}
                      disabled={engine.isRunning || !engine.pythonReady || !engine.code.trim() || engine.isCorrect === true}
                      className="h-9 bg-ops-ink font-semibold text-ops-panel hover:bg-white disabled:bg-white/5 disabled:text-ops-graphite"
                    >
                      <Play aria-hidden="true" />
                      {engine.isRunning ? t("runningCode") : modality.runLabel?.[lang] ?? t("runCode")}
                    </Button>
                    {!engine.isRunning && engine.isCorrect !== null && (
                      <Button type="button" variant="outline" size="sm" aria-controls="arena-terminal" onClick={showOutput} className="h-9 border-ops-line bg-transparent text-ops-text lg:hidden">
                        {t("viewOutput")}
                      </Button>
                    )}
                  </div>
                </div>

                <PythonEditor
                  code={engine.code}
                  onChange={engine.setCode}
                  onRun={runChallenge}
                  isRunning={engine.isRunning}
                  pythonReady={engine.pythonReady}
                  readOnly={engine.readOnly}
                />
              </motion.div>
            </div>
          )}

          <ResultPanel
            className={"xl:mb-12 " + (isExpanded ? "" : "xl:w-[clamp(320px,24vw,520px)] xl:shrink-0")}
            channel={world.title}
            isRunning={engine.isRunning}
            pythonReady={engine.pythonReady}
            resultRef={resultRef}
            isExpanded={isExpanded}
            setIsExpanded={setIsExpanded}
            output={engine.output}
            isCorrect={engine.isCorrect}
            feedback={engine.feedback}
            expectedOutput={engine.expectedOutput}
            executionFailed={engine.executionFailed}
            completedInDevMode={engine.completedInDevMode}
            signal={signal}
            successNote={challenge.successDisplay === "note" ? challenge.successStory : undefined}
            operationCode={operationCode}
            operationLog={challenge.successDisplay === "note" ? undefined : challenge.successStory}
            sectorGrid={sectorGrid || undefined}
            attempts={engine.attempts}
            hintsUsed={engine.hintsUsed}
            xpEarned={xpEarned}
            onNext={() => {
              if (followingSector && isWorldUnlocked(followingSector.id)) {
                onSelectSector(followingSector.id);
              } else {
                onNext(nextMission?.id ?? null);
              }
            }}
            onBack={() => {
              if (worldCompleted && engine.isCorrect && !engine.wasAlreadyCompleted) {
                setShowCompletionModal(true);
              } else {
                onBack();
              }
            }}
            hasNextChallenge={Boolean(followingSector || nextMission)}
            nextLabel={followingSectorTitle ? t("continueInSector") + " " + followingSectorTitle : undefined}
            wasAlreadyCompleted={engine.wasAlreadyCompleted}
            report={engine.report}
            brief={challenge.brief}
            outputLocked={!modality.showOutputBeforeSuccess}
            onShowDebrief={() => {
              setIsExpanded(false);
              setActiveTab("debrief");
            }}
          />
        </div>

        <AnimatePresence>
          {engine.showCutscene && challenge.successStory && (
            <DialogueCutscene
              npc={localizeSpeaker(successSpeaker, lang)}
              avatar={challenge.successAvatar ?? getSpeakerAvatar(successSpeaker, lang)}
              text={challenge.successStory}
              themeColor={OPS_COPPER}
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
              themeColor={OPS_COPPER}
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
                  title: "Mission and concept",
                  content: "The current mission and its objective are here. Open the Concept tab to read about the topic before you write code.",
                  position: "right"
                },
                {
                  targetId: "arena-editor",
                  title: "Python editor",
                  content: "Write the Python code for this challenge here.",
                  position: "left"
                },
                {
                  targetId: "arena-terminal",
                  title: "Output",
                  content: "Your program's output and any Python errors show up here, with the attempts you have used.",
                  position: "left"
                },
                {
                  targetId: "arena-actions",
                  title: "Editor controls",
                  content: "Restore code brings back the starter code. Get a hint reveals the next hint, and Run code tests your solution.",
                  position: "bottom"
                },
                {
                  targetId: "arena-header",
                  title: "Top bar",
                  content: "See where you are in the sector, open your achievements or check the Python guide at any time.",
                  position: "bottom"
                }
              ]
            : [
                {
                  targetId: "arena-mission",
                  title: "Missão e conceito",
                  content: "Aqui ficam a missão atual e o objetivo. Abra a aba Conceito para ler sobre o assunto antes de escrever o código.",
                  position: "right"
                },
                {
                  targetId: "arena-editor",
                  title: "Editor Python",
                  content: "Escreva aqui o código Python para resolver o desafio.",
                  position: "left"
                },
                {
                  targetId: "arena-terminal",
                  title: "Saída",
                  content: "A saída do seu programa e os erros do Python aparecem aqui, junto com as tentativas usadas.",
                  position: "left"
                },
                {
                  targetId: "arena-actions",
                  title: "Controles do editor",
                  content: "Restaurar código recupera o código inicial do desafio. Pedir dica libera a próxima dica, e Executar testa sua solução.",
                  position: "bottom"
                },
                {
                  targetId: "arena-header",
                  title: "Barra superior",
                  content: "Veja em que ponto do setor você está, abra suas conquistas ou consulte o Guia Python a qualquer momento.",
                  position: "bottom"
                }
              ]}
        />
    </motion.div >
  );
}
