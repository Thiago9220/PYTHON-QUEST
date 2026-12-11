import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Award,
  BookOpen,
  Edit2,
  LogOut,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { AchievementsModal } from "@/components/AchievementsModal";
import { Certificate } from "@/components/Certificate";
import { Codex } from "@/components/Codex";
import { VolumeControl } from "@/components/VolumeControl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { useGame } from "@/contexts/GameContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { isAchievementListed } from "@/lib/achievements";
import { WORLDS } from "@/lib/challenges";
import { getLocalizedLevelTitle, getLocalizedTitleReward } from "@/lib/i18n/localize";
import { isSteamMode } from "@/lib/platform";
import { PROFILE_AVATARS } from "@/lib/profileAvatar";
import { useShowXp } from "@/lib/progression/preferences";
import { getRecoveredRewards } from "@/lib/progression/rules";
import { computeSkills, SKILLS, SKILL_LEVEL_LABELS } from "@/lib/progression/skills";
import { progressionStrings } from "@/lib/progression/strings";
import type { SkillLevel } from "@/lib/progression/types";

type Props = {
  onBack: () => void;
};

const isImagePath = (v?: string | null) => !!v && (v.startsWith("/") || v.startsWith("http"));

/** Quantos dos quatro segmentos do medidor de domínio ficam acesos. */
const SKILL_STEPS: Record<SkillLevel, number> = { unexplored: 0, learning: 1, practiced: 2, demonstrated: 3 };

export default function Profile({ onBack }: Props) {
  const { state, dispatch, getPlayerLevel, getCompletedCount, getTotalChallenges } = useGame();
  const { user, logout, updateProfile } = useAuth();
  const { lang, t } = useLanguage();
  const { level, title: rawTitle, progress, nextLevelXP, isMaxLevel } = getPlayerLevel();
  const title = getLocalizedLevelTitle(rawTitle, lang);
  const localizedEquippedTitle = getLocalizedTitleReward(state.equippedTitle, lang);
  const showXp = useShowXp();
  const ps = progressionStrings(lang);
  const skills = computeSkills(state);
  const archives = getRecoveredRewards(state);

  const completedCount = getCompletedCount();
  const totalCount = getTotalChallenges();
  const listedAchievements = state.achievements.filter(isAchievementListed);
  const unlockedAchievements = listedAchievements.filter((a) => a.unlocked);
  const requiredForCertificate = Math.ceil(totalCount * 0.8);
  const certificateProgress = Math.min(completedCount, requiredForCertificate);
  const isCertificateReady = requiredForCertificate > 0 && completedCount >= requiredForCertificate;
  const countFormat = new Intl.NumberFormat(lang === "en" ? "en-US" : "pt-BR");
  const certificateCount = `${countFormat.format(certificateProgress)} ${t("of")} ${countFormat.format(requiredForCertificate)}`;
  const levelLine = showXp ? `${t("profLevel")} ${level} · ${title}` : "";
  const displayTitle = [levelLine, localizedEquippedTitle].filter(Boolean).join(" · ");

  const [showAchievements, setShowAchievements] = useState(false);
  const [showCodex, setShowCodex] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showNameInput, setShowNameInput] = useState(false);
  const [showCertificate, setShowCertificate] = useState(false);
  const [displayName, setDisplayName] = useState(user?.displayName || state.playerName || "");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || "");
  const [fullName, setFullName] = useState("");
  const [savedCertName, setSavedCertName] = useState<string | null>(null);

  const certNameStorageKey = user?.id ? `python-quest:certificate-name:${user.id}` : null;
  const avatarEmoji = user?.avatarEmoji;

  useEffect(() => {
    setDisplayName(user?.displayName || state.playerName || "");
    setAvatarUrl(user?.avatarUrl || "");
  }, [user?.displayName, user?.avatarUrl, state.playerName]);

  useEffect(() => {
    if (!certNameStorageKey) return;
    setSavedCertName(localStorage.getItem(certNameStorageKey));
  }, [certNameStorageKey]);

  const handleSaveProfile = async () => {
    const nextName = displayName.trim();
    if (nextName.length < 2) {
      toast.error(t("profNameTooShort"));
      return;
    }
    dispatch({ type: "SET_PLAYER_NAME", name: nextName });
    await updateProfile({
      displayName: nextName,
      avatarUrl: avatarUrl.trim() || null,
    });
    setShowEditProfile(false);
  };

  const handleOpenCertificate = () => {
    if (!isCertificateReady) {
      toast.error(t("profCertRequirementError"));
      return;
    }
    if (savedCertName) {
      setShowCertificate(true);
      return;
    }
    setFullName(displayName);
    setShowNameInput(true);
  };

  const handleConfirmCertificateName = () => {
    const nextName = fullName.trim();
    if (nextName.length < 4) {
      toast.error(t("profCertFullNameError"));
      return;
    }
    if (certNameStorageKey) localStorage.setItem(certNameStorageKey, nextName);
    setSavedCertName(nextName);
    setShowNameInput(false);
    setShowCertificate(true);
  };

  return (
    <div className="min-h-dvh bg-[#080f17] text-slate-100">
      <header className="sticky top-0 z-40 border-b border-slate-800 bg-[#080f17]/95">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Button type="button" variant="ghost" onClick={onBack} className="text-slate-300 hover:bg-white/5 hover:text-white">
            <ArrowLeft aria-hidden="true" /> {t("mapBack")}
          </Button>
          <div className="flex items-center gap-1">
            <Button type="button" variant="ghost" size="icon" onClick={() => setShowCodex(true)} aria-label={t("codexTooltip")}>
              <BookOpen aria-hidden="true" />
            </Button>
            <VolumeControl isMuted={state.isMuted} onToggleMute={() => dispatch({ type: "TOGGLE_MUTE" })} />
            {!isSteamMode() && (
              <Button type="button" variant="ghost" onClick={logout}>
                <LogOut aria-hidden="true" /> {t("profLogout")}
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
        <section aria-labelledby="player-name" className="border-b border-slate-800 pb-7">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <div className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-lg border border-slate-700 bg-slate-900 text-4xl font-semibold sm:size-32">
              {avatarUrl && isImagePath(avatarUrl) ? (
                <img src={avatarUrl} alt="" className="size-full object-cover" />
              ) : avatarEmoji && isImagePath(avatarEmoji) ? (
                <img src={avatarEmoji} alt="" className="size-full object-cover" />
              ) : (
                <span aria-hidden="true">{avatarEmoji || (displayName || "P").charAt(0).toUpperCase()}</span>
              )}
            </div>

            <div className="min-w-0 flex-1 basis-44">
              <h1 id="player-name" className="break-words text-3xl font-semibold tracking-tight sm:text-4xl">
                {displayName || t("profOperator")}
              </h1>
              {displayTitle && <p className="mt-1 break-words text-sm text-slate-300">{displayTitle}</p>}
              {!isSteamMode() && user?.email && <p className="mt-1 break-words text-sm text-slate-400">{user.email}</p>}
              {state.lastPlayedAt && (
                <p className="mt-1 text-xs text-slate-400">
                  {t("profLastPlayed")} {new Date(state.lastPlayedAt).toLocaleDateString(lang === "en" ? "en-US" : "pt-BR")}
                </p>
              )}
              <Button type="button" variant="outline" size="sm" onClick={() => setShowEditProfile(true)} className="mt-3 border-slate-700 hover:bg-white/5">
                <Edit2 aria-hidden="true" /> {t("profEditTitle")}
              </Button>
            </div>
          </div>

          {showXp && <div className="mt-6 max-w-xl">
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <span className="font-semibold tabular-nums">{state.totalXP.toLocaleString(lang === "en" ? "en-US" : "pt-BR")} XP</span>
              <span className="text-sm text-slate-400">
                {isMaxLevel || nextLevelXP == null
                  ? t("profMaxLevel")
                  : t("profNextLevel") + " · " + nextLevelXP.toLocaleString(lang === "en" ? "en-US" : "pt-BR") + " XP"}
              </span>
            </div>
            <progress
              aria-label={t("profNextLevel")}
              max={100}
              value={progress}
              className="block h-1.5 w-full rounded-full bg-slate-800 [&::-moz-progress-bar]:bg-[#f5e5c5] [&::-webkit-progress-bar]:bg-slate-800 [&::-webkit-progress-value]:bg-[#f5e5c5]"
            />
          </div>}
        </section>

        <dl className="grid gap-y-4 py-6 sm:grid-cols-3 sm:divide-x sm:divide-slate-800">
          <div className="sm:pr-5">
            <dt className="text-sm text-slate-400">{t("profCompletedMissions")}</dt>
            <dd className="mt-1 text-2xl font-semibold tabular-nums">{completedCount} {t("of")} {totalCount}</dd>
          </div>
          <div className="sm:px-5">
            <dt>
              <button type="button" onClick={() => setShowAchievements(true)} className="text-sm font-medium text-[#f5e5c5] underline underline-offset-4 hover:text-white">
                {t("profOpenAchievements")}
              </button>
            </dt>
            <dd className="mt-1 text-2xl font-semibold tabular-nums">{unlockedAchievements.length} {t("of")} {listedAchievements.length}</dd>
          </div>
          <div className="sm:pl-5">
            <dt className="text-sm text-slate-400">{ps.sectorsRestored}</dt>
            <dd className="mt-1 text-2xl font-semibold tabular-nums">{archives.length} {t("of")} {WORLDS.length}</dd>
          </div>
        </dl>

        <section aria-labelledby="skills-heading" className="border-t border-slate-800 py-6">
          <h2 id="skills-heading" className="text-lg font-semibold">{ps.skillsTitle}</h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-300">{ps.skillsIntro}</p>
          <ul className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {skills.map((skill) => {
              const label = SKILLS.find(({ id }) => id === skill.id)!.label[lang];
              const levelLabel = SKILL_LEVEL_LABELS[skill.level][lang];
              return (
                <li key={skill.id} className="min-w-0">
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="truncate font-medium text-slate-100">{label}</span>
                    <span className={skill.level === "demonstrated" ? "shrink-0 text-teal-300" : "shrink-0 text-slate-400"}>
                      {levelLabel}
                    </span>
                  </div>
                  <div className="mt-1.5 grid grid-cols-3 gap-1" aria-hidden="true">
                    {[1, 2, 3].map((step) => (
                      <span
                        key={step}
                        className={`h-1 rounded-full ${step <= SKILL_STEPS[skill.level] ? "bg-[#f5e5c5]" : "bg-slate-800"}`}
                      />
                    ))}
                  </div>
                  {skill.completed > 0 && <p className="mt-1 text-xs text-slate-500">{ps.skillsSolved(skill.completed)}</p>}
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="archives-heading" className="border-t border-slate-800 py-6">
          <h2 id="archives-heading" className="text-lg font-semibold">{ps.archivesTitle}</h2>
          {archives.length === 0 ? (
            <p className="mt-1 text-sm text-slate-400">{ps.archivesEmpty}</p>
          ) : (
            <ol className="mt-3 space-y-4">
              {archives.map(({ worldId, milestone }) => (
                <li key={worldId} className="max-w-2xl border-l-2 border-slate-700 pl-4">
                  <h3 className="text-sm font-semibold text-slate-100">{milestone.reward.title[lang]}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-300">
                    {milestone.reward.speaker && <span className="font-medium text-slate-100">{milestone.reward.speaker}: </span>}
                    {milestone.reward.text[lang]}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section aria-labelledby="certificate-heading" className="border-t border-slate-800 pt-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 id="certificate-heading" className="text-lg font-semibold">{t("profCertTitle")}</h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-300">{t("profCertReqLine")}</p>
            </div>
            <Button type="button" variant="outline" onClick={handleOpenCertificate} disabled={!isCertificateReady}>
              <Award aria-hidden="true" /> {isCertificateReady ? t("profCertClaim") : t("profCertLocked")}
            </Button>
          </div>
          <div className="mt-4 flex max-w-xl items-center gap-3">
            <progress
              aria-labelledby="certificate-heading"
              aria-valuetext={`${certificateCount} ${t("profCertMissions")}`}
              max={Math.max(1, requiredForCertificate)}
              value={certificateProgress}
              className="block h-1.5 w-full rounded-full bg-slate-800 [&::-moz-progress-bar]:bg-[#f5e5c5] [&::-webkit-progress-bar]:bg-slate-800 [&::-webkit-progress-value]:bg-[#f5e5c5]"
            />
            <span className="shrink-0 text-sm tabular-nums text-slate-300">{certificateCount}</span>
          </div>
        </section>
      </main>
      {/* Edit profile modal */}
      {showEditProfile && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-[#020617]/85 backdrop-blur"
            onClick={() => setShowEditProfile(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative w-full max-w-md max-h-[calc(100dvh_-_2rem)] overflow-y-auto rounded-xl border border-slate-700 bg-slate-900"
          >

            <div className="border-b border-cyan-500/20 bg-cyan-500/[0.04] px-4 py-2 flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-100">{t("profEditTitle")}</span>
              <button onClick={() => setShowEditProfile(false)} className="text-slate-400 hover:text-cyan-300">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-200">{t("profCodename")}</label>
                <Input
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  maxLength={24}
                  className="bg-slate-950 border-slate-700 text-slate-100"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-200">{t("profSelectAvatar")}</label>
                <div className="grid grid-cols-4 gap-2 mb-4">
                  {PROFILE_AVATARS.map((url) => (
                    <button
                      key={url}
                      onClick={() => setAvatarUrl(url)}
                      className={`relative aspect-square overflow-hidden border-2 transition-all ${
                        avatarUrl === url
                          ? "border-[#f5e5c5]"
                          : "border-transparent opacity-75 hover:opacity-100 hover:border-slate-400"
                      }`}
                    >
                      <img src={url} alt="Avatar option" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
                {!isSteamMode() && (
                  <>
                    <label className="mb-1.5 block text-sm font-medium text-slate-200">{t("profCustomUrl")}</label>
                    <Input
                      value={avatarUrl}
                      onChange={(e) => setAvatarUrl(e.target.value)}
                      placeholder="https://..."
                      className="bg-slate-950 border-slate-700 text-slate-100"
                    />
                  </>
                )}
              </div>
            </div>

            <div className="border-t border-cyan-500/20 p-4 flex gap-3">
              <Button
                variant="ghost"
                onClick={() => setShowEditProfile(false)}
                className="flex-1 text-slate-300 hover:text-white hover:bg-white/5"
              >
                {t("cancel")}
              </Button>
              <Button
                onClick={handleSaveProfile}
                className="flex-1 bg-[#f5e5c5] text-[#16120b] hover:bg-[#fff1d4]"
              >
                {t("profSave")}
              </Button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Certificate name input modal */}
      {showNameInput && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-[#020617]/85 backdrop-blur"
            onClick={() => setShowNameInput(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative w-full max-w-md rounded-xl border border-slate-700 bg-slate-900"
          >

            <div className="border-b border-emerald-500/20 bg-emerald-500/[0.04] px-4 py-2 text-sm font-semibold text-slate-100">
              {t("profCertModalHeader")}
            </div>
            <div className="p-6">
              <p className="text-[11px] text-slate-400 leading-relaxed">
                {t("profCertInputPrompt")}
              </p>
              <Input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-4 bg-black/40 border-emerald-500/30 text-emerald-100 h-12 text-center rounded-none font-mono focus:border-emerald-300"
                placeholder={t("profCertPlaceholder")}
              />
            </div>
            <div className="border-t border-emerald-500/20 p-4 flex gap-3">
              <Button
                variant="ghost"
                onClick={() => setShowNameInput(false)}
                className="flex-1 text-slate-300 hover:text-white hover:bg-white/5"
              >
                {t("profBack")}
              </Button>
              <Button
                onClick={handleConfirmCertificateName}
                className="flex-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-200 border border-emerald-400/50 rounded-none font-mono text-xs"
              >
                {t("profConfirm")}
              </Button>
            </div>
          </motion.div>
        </div>
      )}

      {showCertificate && (
        <Certificate
          fullName={savedCertName || displayName}
          completionDate={new Date().toLocaleDateString(lang === "en" ? "en-US" : "pt-BR")}
          totalXP={state.totalXP}
          challengesCompleted={completedCount}
          onClose={() => setShowCertificate(false)}
        />
      )}

      <AchievementsModal isOpen={showAchievements} onClose={() => setShowAchievements(false)} />
      <Codex isOpen={showCodex} onClose={() => setShowCodex(false)} />
    </div>
  );
}
