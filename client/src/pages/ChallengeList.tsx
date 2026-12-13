import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Lock,
  Trophy,
  ChevronRight,
  Milestone,
  Skull
} from "lucide-react";
import { VolumeControl } from "@/components/VolumeControl";
import { SectorTransmission } from "@/components/SectorTransmission";
import { CampaignLog } from "@/components/CampaignLog";
import { useGame } from "@/contexts/GameContext";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { formatNumber } from "@/lib/i18n/formatNumber";
import { getLocalizedLevelTitle, getLocalizedWorld } from "@/lib/i18n/localize";
import { getWorldById } from "@/lib/challenges";
import { getChallengeType, MODALITIES } from "@/lib/modalities/registry";
import { SECTOR_TRANSMISSIONS } from "@/lib/campaignStory";
import { getCampaignMilestone, getSectorStory } from "@/lib/campaignMilestones";
import { usePlayMode, useShowXp } from "@/lib/progression/preferences";
import { getSectorPlan } from "@/lib/progression/plans";
import { getMainProgress, getMissionStatus, getMissionType, getNextMission, isAssessmentPassed, isSectorClassified } from "@/lib/progression/rules";
import { getSectorAssessment } from "@/lib/progression/assessments";
import { progressionStrings } from "@/lib/progression/strings";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const DIFFICULTIES = {
  iniciante: { label: { pt: "Iniciante", en: "Beginner" }, tone: "text-emerald-300" },
  intermediario: { label: { pt: "Intermediária", en: "Intermediate" }, tone: "text-amber-300" },
  avancado: { label: { pt: "Avançada", en: "Advanced" }, tone: "text-red-300" },
  epico: { label: { pt: "Épica", en: "Epic" }, tone: "text-fuchsia-300" },
  lendario: { label: { pt: "Lendária", en: "Legendary" }, tone: "text-sky-300" },
};

type Props = {
  worldId: string;
  onSelectChallenge: (challengeId: string) => void;
  onSelectBoss?: () => void;
  onOpenAssessment?: (assessmentId: string) => void;
  onBack: () => void;
  onBackToHome: () => void;
  onOpenProfile: () => void;
};

export default function ChallengeList({ worldId, onSelectChallenge, onSelectBoss, onOpenAssessment, onBack, onBackToHome, onOpenProfile }: Props) {
  const { isChallengeCompleted, isBossDefeated, isBossUnlocked, state, getPlayerLevel, dispatch } = useGame();
  const { user } = useAuth();
  const { t, lang } = useLanguage();
  const playMode = usePlayMode();
  const showXp = useShowXp();
  const rawWorld = getWorldById(worldId);
  const world = rawWorld ? getLocalizedWorld(rawWorld, lang) : rawWorld;

  if (!world) return null;

  const options = { mode: playMode, devMode: state.isDevMode };
  const missions = world.challenges.map((challenge, index) => {
    const status = getMissionStatus(challenge, world, state, options);
    return {
      challenge,
      index,
      type: getMissionType(challenge.id),
      completed: status === "completed",
      waived: status === "waived",
      isLocked: status === "locked",
    };
  });
  const completedCount = missions.filter(({ completed }) => completed).length;
  const completionPct = missions.length > 0 ? Math.round((completedCount / missions.length) * 100) : 0;
  const nextMission = getNextMission(world, state, options);
  const story = getSectorStory(world.id, isChallengeCompleted, (id) =>
    missions.some((mission) => mission.challenge.id === id && mission.type === "main" && !mission.waived)
  );
  const mainProgress = getMainProgress(world, state);
  const classified = isSectorClassified(world.id);
  const optionalMissions = playMode === "story" ? missions.filter(({ type }) => type !== "main") : [];
  const visibleMissions = playMode === "story" ? missions.filter(({ type }) => type === "main") : missions;
  const milestone = mainProgress.done === mainProgress.total ? getSectorPlan(world.id)?.milestone : undefined;
  const ps = progressionStrings(lang);
  const assessment = getSectorAssessment(world.id);
  const assessmentPassed = assessment ? isAssessmentPassed(state, assessment.id) : false;
  // A avaliação só aparece enquanto ainda dispensa alguma coisa, ou depois de aprovada.
  const showAssessment = Boolean(
    assessment && onOpenAssessment &&
      (assessmentPassed || assessment.waives.some((id) => !isChallengeCompleted(id)))
  );
  const { level, title } = getPlayerLevel();
  const localizedTitle = getLocalizedLevelTitle(title, lang);

  const themeColor = world.color || "#0EA5E9";
  const playerId = user?.id ?? "guest";
  const miniBoss = world.boss?.isMini ? world.boss : undefined;
  const canPlayMiniBoss = !!miniBoss && (isBossUnlocked(world.id) || isBossDefeated(miniBoss.id));

  const renderMission = ({ challenge, index, completed, waived, isLocked }: typeof missions[number]) => {
    const { label, tone } = DIFFICULTIES[challenge.difficulty];
    const attempts = state.challengeProgress[challenge.id]?.attempts ?? 0;
    const StatusIcon = completed || waived ? CheckCircle2 : isLocked ? Lock : Circle;
    const storyBeat = !isLocked && Boolean(getCampaignMilestone(worldId, challenge.id));

    return (
      <li key={challenge.id}>
        <button
          type="button"
          disabled={isLocked}
          onClick={() => onSelectChallenge(challenge.id)}
          className={`flex w-full items-center gap-3 rounded-xl border px-4 py-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 sm:gap-4 sm:px-5 ${
            isLocked
              ? "cursor-not-allowed border-slate-800/70 bg-slate-900/25"
              : "border-slate-800 bg-slate-900/55 hover:border-slate-600 hover:bg-slate-900"
          } ${storyBeat ? "border-l-2 border-l-amber-400/70 hover:border-l-amber-300" : ""}`}
        >
          <StatusIcon className={`size-5 shrink-0 ${completed ? "text-emerald-300" : "text-slate-500"}`} aria-hidden="true" />
          <span className="min-w-0 flex-1">
            <span className={`block font-semibold ${isLocked ? "text-slate-400" : "text-slate-100"}`}>
              {index + 1}. {isLocked ? t("lockedMission") : challenge.title}
              {completed && <span className="sr-only"> · {t("missionCompleted")}</span>}
              {waived && <span className="ml-2 text-xs text-slate-400">{t("missionWaived")}</span>}
            </span>
            <span className="mt-1 block text-sm leading-relaxed text-slate-400">
              {isLocked ? t("lockedChallengeDesc") : challenge.description}
            </span>
            {!isLocked && (
              <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                {storyBeat && (
                  <span className="inline-flex items-center gap-1 rounded-sm border border-amber-400/40 bg-amber-400/10 px-1.5 py-px font-semibold text-amber-200">
                    <Milestone className="size-3" aria-hidden="true" />
                    {t("storyMission")}
                  </span>
                )}
                <span className={tone}>{label[lang]}</span>
                {getChallengeType(challenge) !== "coding" && (
                  <span className="rounded border border-slate-700 px-1.5 text-slate-300">
                    {MODALITIES[getChallengeType(challenge)].label[lang]}
                  </span>
                )}
                <span>{challenge.concept}</span>
                {showXp && <span>{challenge.xpReward} XP</span>}
                {attempts > 0 && (
                  <span>{attempts} {t(attempts === 1 ? "attemptLabel" : "attemptsLabel")}</span>
                )}
              </span>
            )}
          </span>
          {!isLocked && <ChevronRight className="size-5 shrink-0 text-slate-400" aria-hidden="true" />}
        </button>
      </li>
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-sky-500/30 overflow-x-hidden">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/60 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 md:px-6">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={onBack}
              className="text-slate-400 hover:text-white hover:bg-white/5 transition-all"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t("mapBack")}
            </Button>
            <div className="hidden h-6 w-px bg-white/10 sm:block" />
            <button
              className="hidden sm:flex items-center gap-3"
              onClick={onBackToHome}
            >
              <img src="/assets/images/python-protocol-mark.png" alt="" className="size-8 shrink-0 object-contain" />
              <span className="text-base font-semibold text-slate-100">Python Quest</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <VolumeControl isMuted={state.isMuted} onToggleMute={() => dispatch({ type: "TOGGLE_MUTE" })} />

            <button
              type="button"
              onClick={onOpenProfile}
              aria-label={lang === "en" ? "Open profile" : "Abrir perfil"}
              className="inline-flex items-center gap-2 rounded-md px-1 py-0.5 text-slate-200 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-sky-400 sm:px-2"
            >
              {showXp && <span className="hidden text-right text-xs md:block">
                <span className="block font-semibold">{localizedTitle}</span>
                <span className="block whitespace-nowrap text-slate-400 tabular-nums">
                  {t("profLevel")} {level} · {formatNumber(state.totalXP, lang)} XP
                </span>
              </span>}
              <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-full border border-slate-600 bg-slate-800 text-xs font-semibold">
                {user?.avatarUrl
                  ? <img src={user.avatarUrl} alt="" className="size-full object-cover" />
                  : user?.avatarEmoji?.startsWith("/")
                    ? <img src={user.avatarEmoji} alt="" className="size-full object-cover" />
                    : (state.playerName || "P").charAt(0).toUpperCase()}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1">
        {/* World Hero Section */}
        <section className="relative overflow-hidden pt-12 pb-16 md:pt-16 md:pb-20">
          {/* World Background Image with mask */}
          {world.bgImage && (
            <div className="absolute inset-0 z-0 overflow-hidden">
              <img
                src={world.bgImage}
                alt=""
                className="absolute inset-0 w-full h-full object-cover object-[75%_48%] opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/65 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 to-transparent" />
            </div>
          )}
          <div className="max-w-7xl mx-auto px-6 relative z-10">
            <div>
              <h1 className="mb-4 text-4xl font-semibold leading-tight tracking-tight text-white md:text-5xl">
                {world.title}
              </h1>
              <p className="max-w-2xl text-slate-300 text-sm md:text-base leading-relaxed">
                {world.lore}
              </p>
              {SECTOR_TRANSMISSIONS[world.id] && (
                <SectorTransmission key={`${playerId}:${world.id}`} worldId={world.id} playerId={playerId} themeColor={themeColor} />
              )}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-4 pb-24 sm:px-6" aria-labelledby="sector-missions">
          <div className="mb-6 flex flex-col gap-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="min-w-0 flex-1">
              <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="sector-missions" className="text-lg font-semibold text-white">{t("sectorMissions")}</h2>
                <p className="text-sm tabular-nums text-slate-300">
                  {classified
                    ? `${mainProgress.done}/${mainProgress.total} ${t("mainMissionsComplete")}`
                    : `${completedCount}/${world.challenges.length} ${t("missionsComplete")}`}
                </p>
              </div>
              <progress
                aria-label={t("sectorProgress")}
                className="block h-1.5 w-full overflow-hidden rounded-full bg-slate-800 [&::-moz-progress-bar]:bg-current [&::-webkit-progress-bar]:bg-slate-800 [&::-webkit-progress-value]:bg-current"
                style={{ color: themeColor }}
                max={Math.max(classified ? mainProgress.total : world.challenges.length, 1)}
                value={classified ? mainProgress.done : completedCount}
              />
              {story.next && (
                <div className="mt-3">
                  <p className="text-xs font-medium text-slate-400">{t("storyObjective")}</p>
                  <p className="mt-1 text-sm text-slate-200">{story.next.text[lang].objective}</p>
                </div>
              )}
            </div>
            {nextMission && (
              <Button
                onClick={() => onSelectChallenge(nextMission.id)}
                className="w-full rounded-lg bg-slate-100 font-semibold text-slate-950 hover:bg-white sm:w-auto"
              >
                {t("nextMission")}
                <ChevronRight aria-hidden="true" />
              </Button>
            )}
          </div>

          {showAssessment && assessment && (
            <section aria-labelledby="sector-assessment" className="mb-6 rounded-xl border border-slate-800 bg-slate-900/40 p-4 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <h2 id="sector-assessment" className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                    {assessmentPassed && <CheckCircle2 className="size-4 text-emerald-300" aria-hidden="true" />}
                    {ps.assessmentTitle}
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-slate-400">
                    {assessmentPassed ? ps.assessmentPassed(assessment.waives.length) : ps.assessmentPitch(assessment.waives.length)}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenAssessment?.(assessment.id)}
                  className="shrink-0 border-slate-700 bg-transparent text-slate-100 hover:bg-white/5"
                >
                  {assessmentPassed ? ps.assessmentRetake : ps.assessmentStart}
                </Button>
              </div>
              {assessmentPassed && (
                <details className="mt-3 rounded-lg border border-slate-800 px-3">
                  <summary className="cursor-pointer py-2.5 text-sm font-medium text-slate-200">{ps.assessmentSkipped}</summary>
                  <p className="pb-3 text-sm leading-relaxed text-slate-300">{assessment.summary[lang]}</p>
                </details>
              )}
            </section>
          )}

          {(story.latest || milestone) && (
            <details className="mb-6 rounded-lg border border-slate-800 px-4">
              <summary className="cursor-pointer py-3 text-sm font-medium text-slate-200">
                {t("storyLog")} <span className="ml-1 text-slate-400">· {milestone?.title[lang] ?? story.latest?.text[lang].title}</span>
              </summary>
              {milestone && (
                <div className="border-b border-slate-700/70 pb-3">
                  <p className="text-sm font-medium text-slate-100">{milestone.reward.title[lang]}</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-300">{milestone.reward.text[lang]}</p>
                </div>
              )}
              <CampaignLog entries={story.completed} />
            </details>
          )}

          {miniBoss && onSelectBoss && (
            <Button
              variant="outline"
              className="mb-6 h-auto min-h-12 w-full justify-between gap-3 whitespace-normal border-white/20 bg-slate-900 text-left text-slate-100"
              onClick={onSelectBoss}
              disabled={!canPlayMiniBoss}
            >
              <span className="flex items-center gap-2">
                <Skull className="h-4 w-4 shrink-0" style={{ color: themeColor }} />
                {lang === "en" ? "Mini-boss" : "Mini-chefe"} · {miniBoss.title}
              </span>
              <span className="shrink-0 text-xs text-slate-400">
                {isBossDefeated(miniBoss.id)
                  ? t("bossDefeated")
                  : canPlayMiniBoss
                    ? (lang === "en" ? "Enter arena" : "Entrar na arena")
                    : `${Math.ceil(miniBoss.unlockThreshold * world.challenges.length)} ${t("missionsRequired")}`}
              </span>
            </Button>
          )}

          <div>
            <ol className="space-y-3">{visibleMissions.map(renderMission)}</ol>
            {optionalMissions.length > 0 && (
              <details className="mt-6 rounded-lg border border-slate-800 px-4">
                <summary className="cursor-pointer py-3 text-sm font-medium">{t("optionalMissions")}</summary>
                <ol className="space-y-3 pb-4">{optionalMissions.map(renderMission)}</ol>
              </details>
            )}

            {world.boss && !miniBoss && onSelectBoss && (() => {
              const bossUnlocked = isBossUnlocked(world.id);
              const bossDefeated = isBossDefeated(world.boss.id);
              const threshold = Math.round(world.boss.unlockThreshold * 100);
              const currentPct = completionPct;
              return (
                <button
                  type="button"
                  onClick={() => {
                    if (!bossUnlocked) {
                      toast.error(
                        classified ? t("mainMissionsForBoss") : lang === "en"
                          ? `Complete ${threshold}% of the missions to unlock the boss.`
                          : `Complete ${threshold}% das missões para liberar o chefe.`,
                        {
                          description: classified
                            ? `${mainProgress.done}/${mainProgress.total} ${t("mainMissionsComplete")}`
                            : `${lang === "en" ? "Current progress" : "Progresso atual"}: ${currentPct}%`,
                        }
                      );
                      return;
                    }
                    onSelectBoss();
                  }}
                  aria-disabled={!bossUnlocked}
                  className={`group mt-8 flex w-full items-center gap-4 rounded-xl border bg-slate-900/60 p-5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 sm:gap-5 sm:p-6 ${
                    bossDefeated
                      ? "border-amber-400/40"
                      : bossUnlocked
                        ? "border-slate-700 hover:border-slate-500 hover:bg-slate-900"
                        : "cursor-not-allowed border-slate-800 opacity-70"
                  }`}
                  style={bossUnlocked && !bossDefeated ? { borderLeftColor: themeColor, borderLeftWidth: 3 } : undefined}
                >
                  <span
                    aria-hidden="true"
                    className="grid size-12 shrink-0 place-items-center rounded-lg border border-slate-700 bg-slate-950"
                  >
                    {bossDefeated ? (
                      <Trophy className="size-6 text-amber-300" />
                    ) : bossUnlocked ? (
                      <Skull className="size-6" style={{ color: themeColor }} />
                    ) : (
                      <Lock className="size-5 text-slate-500" />
                    )}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-sm text-slate-400">
                      {t("sectorBoss")}
                      {bossDefeated && <span className="text-amber-300"> · {t("bossDefeated")}</span>}
                    </span>
                    <span className="mt-0.5 block text-xl font-semibold text-white">
                      {world.boss.title}
                    </span>
                    <span className="mt-0.5 block text-sm text-slate-400">{world.boss.codename}</span>
                    <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                      <span>{world.boss.acts.length} {t("bossActs")}</span>
                      {showXp && <span>+{formatNumber(world.boss.xpReward, lang)} XP</span>}
                      {!bossUnlocked && (
                        <span>
                          {classified
                            ? `${mainProgress.done}/${mainProgress.total} ${t("mainMissionsComplete")}`
                            : lang === "en"
                            ? `Unlocks at ${threshold}% · now ${currentPct}%`
                            : `Libera com ${threshold}% · agora ${currentPct}%`}
                        </span>
                      )}
                    </span>
                  </span>

                  {bossUnlocked && (
                    <ChevronRight className="hidden size-5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-1 md:block" aria-hidden="true" />
                  )}
                </button>
              );
            })()}
          </div>
        </section>
      </main>
    </div>
  );
}
