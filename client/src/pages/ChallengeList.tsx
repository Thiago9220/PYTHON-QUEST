import { motion } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Flame,
  Lock,
  Trophy,
  ChevronRight,
  Zap,
  Skull
} from "lucide-react";
import { VolumeControl } from "@/components/VolumeControl";
import { SectorTransmission } from "@/components/SectorTransmission";
import { useGame } from "@/contexts/GameContext";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { getLocalizedLevelTitle, getLocalizedWorld } from "@/lib/i18n/localize";
import { getWorldById } from "@/lib/challenges";
import { SECTOR_TRANSMISSIONS } from "@/lib/campaignStory";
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
  onBack: () => void;
  onBackToHome: () => void;
  onOpenProfile: () => void;
};

export default function ChallengeList({ worldId, onSelectChallenge, onSelectBoss, onBack, onBackToHome, onOpenProfile }: Props) {
  const { isChallengeCompleted, isBossDefeated, isBossUnlocked, state, getPlayerLevel, dispatch } = useGame();
  const { user } = useAuth();
  const { t, lang } = useLanguage();
  const rawWorld = getWorldById(worldId);
  const world = rawWorld ? getLocalizedWorld(rawWorld, lang) : rawWorld;

  if (!world) return null;

  const missions = world.challenges.map((challenge, index) => ({
    challenge,
    index,
    completed: isChallengeCompleted(challenge.id),
    isLocked: index > 0 && !isChallengeCompleted(world.challenges[index - 1].id),
  }));
  const completedCount = missions.filter(({ completed }) => completed).length;
  const completionPct = missions.length > 0 ? Math.round((completedCount / missions.length) * 100) : 0;
  const nextMission = missions.find(({ completed }) => !completed)?.challenge;
  const lockedMissions = missions.filter(({ isLocked }) => isLocked);
  const firstLockedMission = lockedMissions[0];
  const visibleMissions = missions.filter((mission) => !mission.isLocked || mission === firstLockedMission);
  const remainingLocked = lockedMissions.length - 1;
  const { level, title, progress } = getPlayerLevel();
  const localizedTitle = getLocalizedLevelTitle(title, lang);

  const themeColor = world.color || "#0EA5E9";
  const playerId = user?.id ?? "guest";
  const miniBoss = world.boss?.isMini ? world.boss : undefined;
  const canPlayMiniBoss = !!miniBoss && (isBossUnlocked(world.id) || isBossDefeated(miniBoss.id));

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
              className="hidden sm:block text-sm font-black uppercase tracking-[0.2em] text-sky-400 hover:text-sky-300 transition-colors"
              onClick={onBackToHome}
            >
              Python Quest
            </button>
          </div>

          <div className="flex items-center gap-3">
            {state.streak > 0 && (
              <div className="hidden sm:flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1.5 text-orange-400 shadow-[0_0_15px_rgba(249,115,22,0.1)]">
                <Flame className="w-4 h-4 fill-orange-500/20" />
                <span className="font-mono font-black text-xs">{state.streak}D</span>
              </div>
            )}
            <VolumeControl isMuted={state.isMuted} onToggleMute={() => dispatch({ type: "TOGGLE_MUTE" })} />

            <div
              className="flex bg-white/5 pl-4 py-1 pr-1 rounded-full border border-white/10 items-center gap-3 cursor-pointer hover:bg-white/10 transition-all hover:border-white/20"
              onClick={onOpenProfile}
            >
              <div className="hidden md:block text-right">
                <div className="text-[8px] uppercase font-black text-slate-500 tracking-widest leading-none mb-1">
                  {localizedTitle}
                </div>
                <div className="flex items-center justify-end gap-3">
                  <span className="text-[11px] font-black text-white tracking-tighter">
                    {state.totalXP.toLocaleString()} <span className="text-[7px] text-sky-400">XP</span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[9px] font-black text-sky-400 uppercase">LVL {level}</span>
                    <div className="w-12 h-1 bg-white/5 rounded-full overflow-hidden border border-white/5">
                      <motion.div className="h-full bg-sky-500 shadow-[0_0_8px_rgba(56,189,248,0.5)]" animate={{ width: `${progress}%` }} />
                    </div>
                  </div>
                </div>
              </div>
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-600 to-emerald-600 flex items-center justify-center text-white font-black text-xs shadow-lg overflow-hidden border border-white/20">
                {user?.avatarEmoji?.startsWith("/") ? <img src={user.avatarEmoji} alt={state.playerName} className="w-full h-full object-cover" /> : state.playerName.charAt(0).toUpperCase() || "P"}
              </div>
            </div>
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
              <h1 className="mb-4 text-4xl font-black leading-tight tracking-tight text-white md:text-6xl">
                {world.title}
              </h1>
              <p className="max-w-2xl text-slate-400 text-sm md:text-base leading-relaxed font-medium border-l-2 pl-6" style={{ borderColor: `${themeColor}40` }}>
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
                  {completedCount}/{world.challenges.length} {t("missionsComplete")}
                </p>
              </div>
              <progress
                aria-label={t("sectorProgress")}
                className="block h-1.5 w-full overflow-hidden rounded-full bg-slate-800 [&::-moz-progress-bar]:bg-current [&::-webkit-progress-bar]:bg-slate-800 [&::-webkit-progress-value]:bg-current"
                style={{ color: themeColor }}
                max={Math.max(world.challenges.length, 1)}
                value={completedCount}
              />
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
          <ol className="space-y-3">
            {visibleMissions.map(({ challenge, index, completed, isLocked }) => {
              const { label, tone } = DIFFICULTIES[challenge.difficulty];
              const attempts = state.challengeProgress[challenge.id]?.attempts ?? 0;
              const StatusIcon = completed ? CheckCircle2 : isLocked ? Lock : Circle;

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
                    }`}
                  >
                    <StatusIcon className={`size-5 shrink-0 ${completed ? "text-emerald-300" : "text-slate-500"}`} aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      <span className={`block font-semibold ${isLocked ? "text-slate-400" : "text-slate-100"}`}>
                        {index + 1}. {isLocked ? t("lockedMission") : challenge.title}
                        {completed && <span className="sr-only"> · {t("missionCompleted")}</span>}
                      </span>
                      <span className="mt-1 block text-sm leading-relaxed text-slate-400">
                        {isLocked ? t("lockedChallengeDesc") : challenge.description}
                      </span>
                      {!isLocked && (
                        <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                          <span className={tone}>{label[lang]}</span>
                          <span>{challenge.concept}</span>
                          <span>{challenge.xpReward} XP</span>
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
            })}
          </ol>
          {remainingLocked > 0 && (
            <p className="mt-4 pl-1 text-sm text-slate-400">
              {lang === "en" ? remainingLocked + " more to unlock" : "Mais " + remainingLocked + " para liberar"}
            </p>
          )}

            {world.boss && !miniBoss && onSelectBoss && (() => {
              const bossUnlocked = isBossUnlocked(world.id);
              const bossDefeated = isBossDefeated(world.boss.id);
              const threshold = Math.round(world.boss.unlockThreshold * 100);
              const currentPct = completionPct;
              return (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  onClick={() => {
                    if (!bossUnlocked) {
                      toast.error(
                        lang === "en"
                          ? `Complete ${threshold}% of challenges to unlock the boss.`
                          : `Complete ${threshold}% dos desafios para liberar o boss.`,
                        {
                          description: `${lang === "en" ? "Current progress" : "Progresso atual"}: ${currentPct}%`,
                        }
                      );
                      return;
                    }
                    onSelectBoss();
                  }}
                  className={`group relative mt-8 flex items-center gap-4 sm:gap-6 rounded-2xl p-6 sm:p-7 transition-all border-2 backdrop-blur-sm cursor-pointer ${bossDefeated
                      ? "border-amber-500/40 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent"
                      : bossUnlocked
                        ? "hover:scale-[1.01] shadow-2xl"
                        : "opacity-60 cursor-not-allowed"
                    }`}
                  style={{
                    borderColor: bossDefeated
                      ? undefined
                      : bossUnlocked
                        ? `${themeColor}80`
                        : `${themeColor}30`,
                    background: bossUnlocked && !bossDefeated
                      ? `linear-gradient(to right, ${themeColor}15, transparent 60%)`
                      : undefined,
                    boxShadow: bossUnlocked && !bossDefeated
                      ? `0 0 40px -10px ${themeColor}60`
                      : undefined,
                  }}
                >
                  <div className="shrink-0 relative">
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center border-2"
                      style={{
                        backgroundColor: bossDefeated ? "#f59e0b22" : `${themeColor}22`,
                        borderColor: bossDefeated ? "#f59e0b" : themeColor,
                        boxShadow: bossUnlocked ? `0 0 30px ${themeColor}40` : undefined,
                      }}
                    >
                      {bossDefeated ? (
                        <Trophy className="w-7 h-7 text-amber-400" />
                      ) : (
                        <Skull className="w-7 h-7" style={{ color: themeColor }} />
                      )}
                    </div>
                    {bossUnlocked && !bossDefeated && (
                      <motion.div
                        animate={{ scale: [1, 1.4, 1], opacity: [0.6, 0, 0.6] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="absolute inset-0 rounded-2xl border-2 pointer-events-none"
                        style={{ borderColor: themeColor }}
                      />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1.5 flex-wrap">
                      <span
                        className="text-[9px] font-black uppercase tracking-[0.3em]"
                        style={{ color: bossDefeated ? "#fbbf24" : themeColor }}
                      >
                        {t("sectorBoss")}
                      </span>
                      {bossDefeated && (
                        <span className="text-[9px] px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 font-black uppercase tracking-widest">
                          {t("bossDefeated")}
                        </span>
                      )}
                      {!bossUnlocked && (
                        <span className="text-[9px] px-2.5 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 font-black uppercase tracking-widest flex items-center gap-1">
                          <Lock className="w-2.5 h-2.5" />
                          {threshold}% {t("bossRequired")}
                        </span>
                      )}
                    </div>
                    <h3 className="text-2xl font-black tracking-tight text-white leading-tight mb-1">
                      {world.boss.title}
                    </h3>
                    <p className="text-sm font-bold mb-3" style={{ color: themeColor }}>
                      » {world.boss.codename}
                    </p>
                    <div className="flex items-center gap-3 flex-wrap">
                      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-[9px] font-black uppercase tracking-widest text-slate-300">
                        <Skull className="w-3 h-3" style={{ color: themeColor }} />
                        {world.boss.acts.length} {t("bossActs")}
                      </div>
                      <div
                        className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[9px] font-black uppercase tracking-widest"
                        style={{
                          backgroundColor: `${themeColor}15`,
                          borderColor: `${themeColor}30`,
                          color: themeColor,
                        }}
                      >
                        <Zap className="w-3 h-3" />
                        +{world.boss.xpReward.toLocaleString()} XP
                      </div>
                      {!bossUnlocked && (
                        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-[9px] font-black uppercase tracking-widest text-slate-500">
                          {lang === "en" ? "Current" : "Atual"}: {currentPct}%
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="shrink-0 hidden md:block">
                    {bossUnlocked ? (
                      <ChevronRight
                        className="w-7 h-7 transition-transform group-hover:translate-x-2"
                        style={{ color: themeColor }}
                      />
                    ) : (
                      <Lock className="w-6 h-6 text-slate-700" />
                    )}
                  </div>
                </motion.div>
              );
            })()}
          </div>
        </section>
      </main>
    </div>
  );
}
