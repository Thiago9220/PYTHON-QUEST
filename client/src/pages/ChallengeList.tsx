import {
  ArrowLeft,
  CheckCircle2,
  Lock,
  Trophy,
  ChevronRight,
  Milestone,
  Skull
} from "lucide-react";
import { VolumeControl } from "@/components/VolumeControl";
import { SectorTransmission } from "@/components/SectorTransmission";
import { CampaignLog } from "@/components/CampaignLog";
import { StateGlyph } from "@/components/CityMap";
import { SectorGrid } from "@/components/SectorGrid";
import { useGame } from "@/contexts/GameContext";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { formatNumber } from "@/lib/i18n/formatNumber";
import { getLocalizedLevelTitle, getLocalizedWorld } from "@/lib/i18n/localize";
import { getWorldById } from "@/lib/challenges";
import type { MarkerState } from "@/lib/cityNetwork";
import { getChallengeType, MODALITIES } from "@/lib/modalities/registry";
import { SECTOR_TRANSMISSIONS } from "@/lib/campaignStory";
import { getCampaignMilestone, getSectorStory } from "@/lib/campaignMilestones";
import {
  getOperationCode,
  getOperationLog,
  getOperationState,
  getSectorCode,
  getSectorGrid,
  operationStrings,
  type OperationState,
} from "@/lib/operations";
import { SECTOR_ROLES } from "@/lib/sectorSummaries";
import { usePlayMode, useShowXp } from "@/lib/progression/preferences";
import { getSectorPlan } from "@/lib/progression/plans";
import { getMainProgress, getMissionStatus, getMissionType, getNextMission, isAssessmentPassed, isSectorClassified } from "@/lib/progression/rules";
import { getSectorAssessment } from "@/lib/progression/assessments";
import { progressionStrings } from "@/lib/progression/strings";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const DIFFICULTY_LABELS = {
  iniciante: { pt: "Iniciante", en: "Beginner" },
  intermediario: { pt: "Intermediária", en: "Intermediate" },
  avancado: { pt: "Avançada", en: "Advanced" },
  epico: { pt: "Épica", en: "Epic" },
  lendario: { pt: "Lendária", en: "Legendary" },
};

/** A placa de cada operação usa os mesmos símbolos das placas do mapa. */
const OPERATION_GLYPH: Record<OperationState, { glyph: MarkerState; tone: string }> = {
  done: { glyph: "restored", tone: "text-ops-sodium" },
  waived: { glyph: "restored", tone: "text-ops-graphite" },
  next: { glyph: "available", tone: "text-ops-ink" },
  open: { glyph: "available", tone: "text-ops-muted" },
  sealed: { glyph: "unknown", tone: "text-ops-graphite" },
};

const OPERATION_TONE: Record<OperationState, string> = {
  done: "text-ops-sodium",
  waived: "text-ops-graphite",
  next: "bg-ops-ink px-1.5 py-0.5 text-ops-panel",
  open: "text-ops-muted",
  sealed: "text-ops-graphite",
};

const SECTION_LABEL = "font-archive text-[13px] uppercase leading-none tracking-[0.14em] text-ops-muted";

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

  if (!rawWorld || !world) return null;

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
  const os = operationStrings(lang);
  const assessment = getSectorAssessment(world.id);
  const assessmentPassed = assessment ? isAssessmentPassed(state, assessment.id) : false;
  // A avaliação só aparece enquanto ainda dispensa alguma coisa, ou depois de aprovada.
  const showAssessment = Boolean(
    assessment && onOpenAssessment &&
      (assessmentPassed || assessment.waives.some((id) => !isChallengeCompleted(id)))
  );
  const { level, title } = getPlayerLevel();
  const localizedTitle = getLocalizedLevelTitle(title, lang);

  const sectorCode = getSectorCode(world.id);
  const role = SECTOR_ROLES[world.id]?.[lang];
  const grid = getSectorGrid(rawWorld, state, { nextId: nextMission?.id });
  const progressText = classified
    ? `${mainProgress.done}/${mainProgress.total} ${t("mainMissionsComplete")}`
    : `${completedCount}/${world.challenges.length} ${t("missionsComplete")}`;
  const playerId = user?.id ?? "guest";
  const miniBoss = world.boss?.isMini ? world.boss : undefined;
  const canPlayMiniBoss = !!miniBoss && (isBossUnlocked(world.id) || isBossDefeated(miniBoss.id));

  const renderMission = ({ challenge, index, completed, waived, isLocked }: typeof missions[number]) => {
    const attempts = state.challengeProgress[challenge.id]?.attempts ?? 0;
    const operation = getOperationState({ completed, waived, isLocked, isNext: challenge.id === nextMission?.id });
    const { glyph, tone } = OPERATION_GLYPH[operation];
    const storyBeat = !isLocked && Boolean(getCampaignMilestone(worldId, challenge.id));
    const log = completed ? getOperationLog(challenge) : undefined;
    const accent = operation === "next"
      ? "bg-white/[0.035] shadow-[inset_2px_0_0_var(--color-ops-ink)]"
      : storyBeat
        ? "shadow-[inset_2px_0_0_var(--color-ops-sodium)]"
        : "";

    return (
      <li key={challenge.id}>
        <button
          type="button"
          disabled={isLocked}
          onClick={() => onSelectChallenge(challenge.id)}
          aria-current={operation === "next" ? "step" : undefined}
          className={`group grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-3.5 px-4 py-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ops-copper sm:gap-x-4 sm:px-5 ${
            isLocked ? "cursor-not-allowed" : "hover:bg-white/[0.035]"
          } ${accent}`}
        >
          <StateGlyph state={glyph} className={`mt-1 size-3.5 shrink-0 ${tone}`} />
          <span className="min-w-0">
            <span className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
              <span className="font-archive text-[13px] tabular-nums tracking-[0.06em] text-ops-graphite">
                {getOperationCode(world.id, index)}
              </span>
              <span className={`font-semibold ${isLocked ? "text-ops-graphite" : "text-ops-ink"}`}>
                {isLocked ? t("lockedMission") : challenge.title}
              </span>
            </span>
            <span className={`mt-1 block text-sm leading-relaxed ${isLocked ? "text-ops-graphite" : "text-ops-muted"}`}>
              {isLocked ? t("lockedChallengeDesc") : challenge.narrative}
            </span>
            {log && (
              <span className="mt-2 block border-l-2 border-ops-sodium/60 pl-3 text-sm leading-relaxed text-ops-text">
                <span className="mr-2 font-archive text-[12px] uppercase tracking-[0.12em] text-ops-sodium">{os.log}</span>
                {log}
              </span>
            )}
            {!isLocked && (
              <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ops-graphite">
                {storyBeat && (
                  <span className="inline-flex items-center gap-1 border border-ops-sodium/50 bg-ops-sodium/10 px-1.5 py-px font-semibold text-ops-sodium">
                    <Milestone className="size-3" aria-hidden="true" />
                    {t("storyMission")}
                  </span>
                )}
                {getChallengeType(challenge) !== "coding" && (
                  <span className="border border-ops-line px-1.5 text-ops-text">
                    {MODALITIES[getChallengeType(challenge)].label[lang]}
                  </span>
                )}
                <span>
                  <span className="text-ops-muted">{os.technique}:</span> {challenge.concept}
                </span>
                <span>{DIFFICULTY_LABELS[challenge.difficulty][lang]}</span>
                {attempts > 0 && (
                  <span>{attempts} {t(attempts === 1 ? "attemptLabel" : "attemptsLabel")}</span>
                )}
                {showXp && <span className="tabular-nums">{challenge.xpReward} XP</span>}
              </span>
            )}
          </span>
          <span className="flex items-center gap-1.5 self-center font-archive text-[12px] uppercase leading-none tracking-[0.1em]">
            <span className={OPERATION_TONE[operation]}>
              {waived ? t("missionWaived") : os.states[operation]}
            </span>
            {!isLocked && (
              <ChevronRight className="size-4 text-ops-graphite transition-colors group-hover:text-ops-ink" aria-hidden="true" />
            )}
          </span>
        </button>
      </li>
    );
  };

  return (
    <div className="ops-theme flex min-h-screen flex-col overflow-x-hidden bg-ops-base text-ops-ink selection:bg-ops-copper/30">
      <header className="sticky top-0 z-40 border-b border-ops-line bg-ops-bar">
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 md:px-6">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              onClick={onBack}
              className="h-9 gap-2 px-2.5 text-ops-muted hover:bg-white/5 hover:text-ops-ink"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              {t("mapBack")}
            </Button>
            <div className="hidden h-6 w-px bg-ops-line sm:block" />
            <button
              type="button"
              className="hidden items-center gap-2.5 sm:flex"
              onClick={onBackToHome}
            >
              <img src="/assets/images/python-protocol-mark.png" alt="" className="size-7 shrink-0 object-contain" />
              <span className="font-archive text-[17px] uppercase tracking-[0.08em] text-ops-ink">Python Quest</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <VolumeControl isMuted={state.isMuted} onToggleMute={() => dispatch({ type: "TOGGLE_MUTE" })} />

            <button
              type="button"
              onClick={onOpenProfile}
              aria-label={lang === "en" ? "Open profile" : "Abrir perfil"}
              className="inline-flex items-center gap-2 px-1 py-0.5 text-ops-ink transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-ops-copper sm:px-2"
            >
              {showXp && <span className="hidden text-right text-xs md:block">
                <span className="block font-semibold">{localizedTitle}</span>
                <span className="block whitespace-nowrap text-ops-graphite tabular-nums">
                  {t("profLevel")} {level} · {formatNumber(state.totalXP, lang)} XP
                </span>
              </span>}
              <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center overflow-hidden border border-ops-line bg-ops-panel text-xs font-semibold">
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
        {/* Dossiê do setor: identificação, nome, situação e o arquivo visual. */}
        <section aria-labelledby="sector-title" className="border-b border-ops-line bg-ops-deep">
          <div className="mx-auto grid max-w-[1500px] gap-6 px-4 py-7 sm:px-6 md:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] md:items-center lg:gap-10 lg:py-9">
            <div className="min-w-0">
              <p className="flex items-center gap-2.5 font-archive text-[13px] uppercase leading-none tracking-[0.08em]">
                <span className="bg-ops-copper px-1.5 py-1 tabular-nums text-ops-panel">{sectorCode}</span>
                <span className="min-w-0 truncate text-ops-muted">
                  {sectorCode.startsWith("S") ? os.surface : "Core"}
                  {role && <> · {role}</>}
                </span>
              </p>
              <h1
                id="sector-title"
                className="mt-4 font-archive text-[42px] uppercase leading-[0.95] tracking-[0.01em] text-ops-ink md:text-[56px]"
              >
                {world.title}
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ops-text md:text-base">
                {world.lore}
              </p>
              {SECTOR_TRANSMISSIONS[world.id] && (
                <SectorTransmission key={`${playerId}:${world.id}`} worldId={world.id} playerId={playerId} themeColor="#d1b076" />
              )}
            </div>
            {world.bgImage && (
              <figure className="hidden border border-ops-line bg-ops-base md:block">
                <img
                  src={world.bgImage}
                  alt=""
                  className="aspect-[16/9] w-full object-cover saturate-[0.65]"
                />
                <figcaption className="flex justify-between border-t border-ops-line px-3 py-1.5 font-archive text-[12px] uppercase tracking-[0.12em] text-ops-graphite">
                  <span>{os.sectorFile}</span>
                  <span className="tabular-nums">{sectorCode}</span>
                </figcaption>
              </figure>
            )}
          </div>
        </section>

        <div className="mx-auto grid max-w-[1500px] gap-6 px-4 pb-24 pt-6 sm:px-6 xl:grid-cols-[minmax(0,1fr)_minmax(340px,400px)] xl:items-start xl:gap-8">
          {/* Painel do setor: malha restaurada, objetivo da história e a próxima ação. */}
          <aside className="space-y-4 xl:sticky xl:top-[4.5rem] xl:order-2 xl:max-h-[calc(100dvh-8.5rem)] xl:overflow-y-auto">
            <section aria-labelledby="sector-grid" className="border border-ops-line bg-ops-panel">
              <div className="flex items-baseline justify-between gap-3 border-b border-ops-line px-4 py-3">
                <h2 id="sector-grid" className={SECTION_LABEL}>{os.grid}</h2>
                <p className="text-xs tabular-nums text-ops-text">{progressText}</p>
              </div>
              <div className="space-y-4 px-4 py-4">
                <SectorGrid segments={grid} label={os.gridCount(mainProgress.done, mainProgress.total)} />
                {story.next && (
                  <div>
                    <p className={SECTION_LABEL}>{t("storyObjective")}</p>
                    <p className="mt-2 text-sm leading-relaxed text-ops-ink">{story.next.text[lang].objective}</p>
                  </div>
                )}
                {nextMission && (
                  <button
                    type="button"
                    onClick={() => onSelectChallenge(nextMission.id)}
                    className="inline-flex w-full items-center justify-center gap-1.5 bg-ops-ink px-4 py-2.5 text-sm font-semibold text-ops-panel transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ops-ink"
                  >
                    {t("nextMission")}
                    <ChevronRight className="size-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </section>

            {showAssessment && assessment && (
              <section aria-labelledby="sector-assessment" className="border border-ops-line bg-ops-panel p-4">
                <h2 id="sector-assessment" className="flex items-center gap-2 text-sm font-semibold text-ops-ink">
                  {assessmentPassed && <CheckCircle2 className="size-4 text-ops-signal" aria-hidden="true" />}
                  {ps.assessmentTitle}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-ops-muted">
                  {assessmentPassed ? ps.assessmentPassed(assessment.waives.length) : ps.assessmentPitch(assessment.waives.length)}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenAssessment?.(assessment.id)}
                  className="mt-3 w-full border-ops-line bg-transparent text-ops-ink hover:bg-white/5"
                >
                  {assessmentPassed ? ps.assessmentRetake : ps.assessmentStart}
                </Button>
                {assessmentPassed && (
                  <details className="mt-3 border border-ops-line px-3">
                    <summary className="cursor-pointer py-2.5 text-sm font-medium text-ops-text">{ps.assessmentSkipped}</summary>
                    <p className="pb-3 text-sm leading-relaxed text-ops-text">{assessment.summary[lang]}</p>
                  </details>
                )}
              </section>
            )}

            {(story.latest || milestone) && (
              <details className="border border-ops-line bg-ops-panel px-4">
                <summary className="cursor-pointer py-3 text-sm">
                  <span className={SECTION_LABEL}>{t("storyLog")}</span>
                  <span className="mt-1.5 block font-medium text-ops-ink">{milestone?.title[lang] ?? story.latest?.text[lang].title}</span>
                </summary>
                {milestone && (
                  <div className="border-b border-ops-line pb-3">
                    <p className="text-sm font-medium text-ops-ink">{milestone.reward.title[lang]}</p>
                    <p className="mt-1 text-sm leading-relaxed text-ops-text">{milestone.reward.text[lang]}</p>
                  </div>
                )}
                <CampaignLog entries={story.completed} />
              </details>
            )}

            {miniBoss && onSelectBoss && (
              <Button
                variant="outline"
                className="h-auto min-h-12 w-full justify-between gap-3 whitespace-normal border-ops-line bg-ops-panel text-left text-ops-ink hover:bg-white/5"
                onClick={onSelectBoss}
                disabled={!canPlayMiniBoss}
              >
                <span className="flex items-center gap-2">
                  <Skull className="h-4 w-4 shrink-0 text-ops-copper" aria-hidden="true" />
                  {lang === "en" ? "Mini-boss" : "Mini-chefe"} · {miniBoss.title}
                </span>
                <span className="shrink-0 text-xs text-ops-graphite">
                  {isBossDefeated(miniBoss.id)
                    ? t("bossDefeated")
                    : canPlayMiniBoss
                      ? (lang === "en" ? "Enter arena" : "Entrar na arena")
                      : `${Math.ceil(miniBoss.unlockThreshold * world.challenges.length)} ${t("missionsRequired")}`}
                </span>
              </Button>
            )}
          </aside>

          {/* Operações do setor, na ordem da rota. */}
          <section aria-labelledby="sector-missions" className="min-w-0">
            <h2 id="sector-missions" className={`mb-3 ${SECTION_LABEL}`}>{t("sectorMissions")}</h2>
            <ol className="divide-y divide-ops-rule border border-ops-line bg-ops-panel">{visibleMissions.map(renderMission)}</ol>
            {optionalMissions.length > 0 && (
              <details className="mt-6 border border-ops-line bg-ops-panel">
                <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-ops-text">{t("optionalMissions")}</summary>
                <ol className="divide-y divide-ops-rule border-t border-ops-line">{optionalMissions.map(renderMission)}</ol>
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
                  className={`group mt-6 flex w-full items-center gap-4 border bg-ops-panel p-5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ops-copper sm:gap-5 sm:p-6 ${
                    bossDefeated
                      ? "border-ops-sodium/50"
                      : bossUnlocked
                        ? "border-ops-line shadow-[inset_2px_0_0_var(--color-ops-copper)] hover:bg-white/[0.035]"
                        : "cursor-not-allowed border-ops-line opacity-70"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="grid size-12 shrink-0 place-items-center border border-ops-line bg-ops-base"
                  >
                    {bossDefeated ? (
                      <Trophy className="size-6 text-ops-sodium" />
                    ) : bossUnlocked ? (
                      <Skull className="size-6 text-ops-copper" />
                    ) : (
                      <Lock className="size-5 text-ops-graphite" />
                    )}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className={`block ${SECTION_LABEL}`}>
                      {t("sectorBoss")}
                      {bossDefeated && <span className="text-ops-sodium"> · {t("bossDefeated")}</span>}
                    </span>
                    <span className="mt-2 block font-archive text-[26px] uppercase leading-none text-ops-ink">
                      {world.boss.title}
                    </span>
                    <span className="mt-1 block text-sm text-ops-muted">{world.boss.codename}</span>
                    <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ops-graphite">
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
                    <ChevronRight className="hidden size-5 shrink-0 text-ops-graphite transition-transform group-hover:translate-x-1 md:block" aria-hidden="true" />
                  )}
                </button>
              );
            })()}
          </section>
        </div>
      </main>
    </div>
  );
}
