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
import { SectorGrid } from "@/components/SectorGrid";
import { VolumeControl } from "@/components/VolumeControl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { useGame } from "@/contexts/GameContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { isAchievementListed } from "@/lib/achievements";
import { getCityGrid, getSectorCode, operationStrings } from "@/lib/operations";
import { WORLDS } from "@/lib/challenges";
import { getLocalizedLevelTitle, getLocalizedTitleReward } from "@/lib/i18n/localize";
import { isSteamMode } from "@/lib/platform";
import { resolvePlayerName } from "@/lib/playerName";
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

const SECTION_TITLE = "font-archive text-[20px] uppercase leading-none tracking-[0.08em] text-ops-ink";
const STAT_LABEL_BASE = "font-archive text-[13px] uppercase leading-none tracking-[0.14em]";
const STAT_LABEL = `${STAT_LABEL_BASE} text-ops-muted`;
const STAT_VALUE = "mt-2 font-archive text-[30px] leading-none tracking-[0.02em] tabular-nums text-ops-ink";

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
  const os = operationStrings(lang);
  const cityGrid = getCityGrid(archives.map(({ worldId }) => worldId));

  const completedCount = getCompletedCount();
  const totalCount = getTotalChallenges();
  const listedAchievements = state.achievements.filter(isAchievementListed);
  const unlockedAchievements = listedAchievements.filter((a) => a.unlocked);
  const requiredForCertificate = Math.ceil(totalCount * 0.8);
  const certificateProgress = Math.min(completedCount, requiredForCertificate);
  const isCertificateReady = requiredForCertificate > 0 && completedCount >= requiredForCertificate;
  const countFormat = new Intl.NumberFormat(lang === "en" ? "en-US" : "pt-BR");
  const certificateCount = `${countFormat.format(certificateProgress)} ${t("of")} ${countFormat.format(requiredForCertificate)}`;
  const sectorsCount = `${archives.length} ${t("of")} ${WORLDS.length}`;
  const levelLine = showXp ? `${t("profLevel")} ${level} · ${title}` : "";
  const displayTitle = [levelLine, localizedEquippedTitle].filter(Boolean).join(" · ");

  const [showAchievements, setShowAchievements] = useState(false);
  const [showCodex, setShowCodex] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showNameInput, setShowNameInput] = useState(false);
  const [showCertificate, setShowCertificate] = useState(false);
  // O codinome escolhido na campanha vem antes do nome da conta (na Steam, o padrão "Operador Steam").
  const [displayName, setDisplayName] = useState(resolvePlayerName(state.playerName, user?.displayName));
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || "");
  const [fullName, setFullName] = useState("");
  const [savedCertName, setSavedCertName] = useState<string | null>(null);

  const certNameStorageKey = user?.id ? `python-quest:certificate-name:${user.id}` : null;
  const avatarEmoji = user?.avatarEmoji;

  useEffect(() => {
    setDisplayName(resolvePlayerName(state.playerName, user?.displayName));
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
    <div className="ops-theme min-h-dvh bg-ops-base text-ops-ink">
      <header className="sticky top-0 z-40 border-b border-ops-line bg-ops-bar">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Button type="button" variant="ghost" onClick={onBack} className="text-ops-text hover:bg-white/[0.05] hover:text-ops-ink">
            <ArrowLeft aria-hidden="true" /> {t("mapBack")}
          </Button>
          <div className="flex items-center gap-1 text-ops-muted">
            <Button type="button" variant="ghost" size="icon" onClick={() => setShowCodex(true)} aria-label={t("codexTooltip")} className="hover:bg-white/[0.05] hover:text-ops-ink">
              <BookOpen aria-hidden="true" />
            </Button>
            <VolumeControl isMuted={state.isMuted} onToggleMute={() => dispatch({ type: "TOGGLE_MUTE" })} />
            {!isSteamMode() && (
              <Button type="button" variant="ghost" onClick={logout} className="hover:bg-white/[0.05] hover:text-ops-ink">
                <LogOut aria-hidden="true" /> {t("profLogout")}
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
        <section aria-labelledby="player-name" className="border-b border-ops-line pb-7">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <div className="grid size-24 shrink-0 place-items-center overflow-hidden border border-ops-line bg-ops-panel text-4xl font-semibold sm:size-32">
              {avatarUrl && isImagePath(avatarUrl) ? (
                <img src={avatarUrl} alt="" className="size-full object-cover" />
              ) : avatarEmoji && isImagePath(avatarEmoji) ? (
                <img src={avatarEmoji} alt="" className="size-full object-cover" />
              ) : (
                <span aria-hidden="true">{avatarEmoji || (displayName || "P").charAt(0).toUpperCase()}</span>
              )}
            </div>

            <div className="min-w-0 flex-1 basis-44">
              <p className="font-archive text-[13px] uppercase leading-none tracking-[0.18em] text-ops-copper">{os.operatorFile}</p>
              <h1 id="player-name" className="mt-2 break-words font-archive text-[40px] uppercase leading-[0.95] tracking-[0.02em] sm:text-[52px]">
                {displayName || t("profOperator")}
              </h1>
              {displayTitle && <p className="mt-2 break-words text-sm text-ops-text">{displayTitle}</p>}
              {!isSteamMode() && user?.email && <p className="mt-1 break-words text-sm text-ops-muted">{user.email}</p>}
              {state.lastPlayedAt && (
                <p className="mt-1 text-xs text-ops-graphite">
                  {t("profLastPlayed")} {new Date(state.lastPlayedAt).toLocaleDateString(lang === "en" ? "en-US" : "pt-BR")}
                </p>
              )}
              <Button type="button" variant="outline" size="sm" onClick={() => setShowEditProfile(true)} className="mt-3 text-ops-text hover:text-ops-ink">
                <Edit2 aria-hidden="true" /> {t("profEditTitle")}
              </Button>
            </div>
          </div>

          {/* XP fica discreto: a ficha mostra primeiro o que foi restaurado na cidade. */}
          {showXp && <div className="mt-6 max-w-md">
            <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-xs">
              <span className="tabular-nums text-ops-text">{state.totalXP.toLocaleString(lang === "en" ? "en-US" : "pt-BR")} XP</span>
              <span className="text-ops-graphite">
                {isMaxLevel || nextLevelXP == null
                  ? t("profMaxLevel")
                  : t("profNextLevel") + " · " + nextLevelXP.toLocaleString(lang === "en" ? "en-US" : "pt-BR") + " XP"}
              </span>
            </div>
            <progress
              aria-label={t("profNextLevel")}
              max={100}
              value={progress}
              className="block h-[3px] w-full appearance-none bg-ops-rule [&::-moz-progress-bar]:bg-ops-muted [&::-webkit-progress-bar]:bg-ops-rule [&::-webkit-progress-value]:bg-ops-muted"
            />
          </div>}
        </section>

        <dl className="grid gap-y-6 py-7 sm:grid-cols-3 sm:divide-x sm:divide-ops-line">
          <div className="sm:pr-5">
            <dt className={STAT_LABEL}>{ps.sectorsRestored}</dt>
            <dd className={STAT_VALUE}>{sectorsCount}</dd>
            <dd className="mt-3">
              <SectorGrid segments={cityGrid} label={`${ps.sectorsRestored}: ${sectorsCount}`} />
            </dd>
          </div>
          <div className="sm:px-5">
            <dt className={STAT_LABEL}>{t("profCompletedMissions")}</dt>
            <dd className={STAT_VALUE}>{completedCount} {t("of")} {totalCount}</dd>
          </div>
          <div className="sm:pl-5">
            <dt className="flex">
              <button
                type="button"
                onClick={() => setShowAchievements(true)}
                className={`${STAT_LABEL_BASE} text-ops-copper underline decoration-ops-copper/40 underline-offset-4 hover:text-ops-ink hover:decoration-ops-ink/60`}
              >
                {t("profOpenAchievements")}
              </button>
            </dt>
            <dd className={STAT_VALUE}>{unlockedAchievements.length} {t("of")} {listedAchievements.length}</dd>
          </div>
        </dl>

        <section aria-labelledby="archives-heading" className="border-t border-ops-line py-7">
          <h2 id="archives-heading" className={SECTION_TITLE}>{ps.archivesTitle}</h2>
          {archives.length === 0 ? (
            <p className="mt-2 text-sm text-ops-muted">{ps.archivesEmpty}</p>
          ) : (
            <ol className="mt-5 space-y-5">
              {archives.map(({ worldId, milestone }) => (
                <li key={worldId} className="max-w-2xl border-l-2 border-ops-sodium/60 pl-4">
                  <h3 className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                    <span className="font-archive text-[13px] leading-none tracking-[0.14em] text-ops-copper">{getSectorCode(worldId)}</span>
                    <span className="font-archive text-[17px] uppercase leading-none tracking-[0.06em] text-ops-ink">{milestone.reward.title[lang]}</span>
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ops-text">
                    {milestone.reward.speaker && <span className="font-medium text-ops-sodium">{milestone.reward.speaker}: </span>}
                    {milestone.reward.text[lang]}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section aria-labelledby="skills-heading" className="border-t border-ops-line py-7">
          <h2 id="skills-heading" className={SECTION_TITLE}>{ps.skillsTitle}</h2>
          <p className="mt-2 text-sm leading-relaxed text-ops-muted">{ps.skillsIntro}</p>
          <ul className="mt-5 grid gap-x-8 gap-y-3.5 sm:grid-cols-2">
            {skills.map((skill) => {
              const label = SKILLS.find(({ id }) => id === skill.id)!.label[lang];
              const levelLabel = SKILL_LEVEL_LABELS[skill.level][lang];
              return (
                <li key={skill.id} className="min-w-0">
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="truncate font-medium text-ops-ink">{label}</span>
                    <span className={skill.level === "demonstrated" ? "shrink-0 text-ops-signal" : "shrink-0 text-ops-muted"}>
                      {levelLabel}
                    </span>
                  </div>
                  <div className="mt-1.5 grid grid-cols-3 gap-[2px]" aria-hidden="true">
                    {[1, 2, 3].map((step) => (
                      <span
                        key={step}
                        className={`h-1 ${step <= SKILL_STEPS[skill.level] ? "bg-ops-sodium" : "bg-ops-rule"}`}
                      />
                    ))}
                  </div>
                  {skill.completed > 0 && <p className="mt-1 text-xs text-ops-graphite">{ps.skillsSolved(skill.completed)}</p>}
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="certificate-heading" className="border-t border-ops-line pt-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 id="certificate-heading" className={SECTION_TITLE}>{t("profCertTitle")}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ops-muted">{t("profCertReqLine")}</p>
            </div>
            <Button
              type="button"
              variant={isCertificateReady ? "default" : "outline"}
              onClick={handleOpenCertificate}
              disabled={!isCertificateReady}
              className={isCertificateReady ? "bg-ops-ink font-semibold text-ops-panel hover:bg-white" : "text-ops-text"}
            >
              <Award aria-hidden="true" /> {isCertificateReady ? t("profCertClaim") : t("profCertLocked")}
            </Button>
          </div>
          <div className="mt-4 flex max-w-xl items-center gap-3">
            <progress
              aria-labelledby="certificate-heading"
              aria-valuetext={`${certificateCount} ${t("profCertMissions")}`}
              max={Math.max(1, requiredForCertificate)}
              value={certificateProgress}
              className="block h-1 w-full appearance-none bg-ops-rule [&::-moz-progress-bar]:bg-ops-sodium [&::-webkit-progress-bar]:bg-ops-rule [&::-webkit-progress-value]:bg-ops-sodium"
            />
            <span className="shrink-0 text-sm tabular-nums text-ops-text">{certificateCount}</span>
          </div>
        </section>
      </main>
      {/* Edit profile modal */}
      {showEditProfile && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-ops-base/85"
            onClick={() => setShowEditProfile(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative w-full max-w-md max-h-[calc(100dvh_-_2rem)] overflow-y-auto border border-ops-line bg-ops-panel"
          >

            <div className="flex items-center justify-between border-b border-ops-line bg-ops-deep px-4 py-3">
              <span className="font-archive text-[17px] uppercase leading-none tracking-[0.08em] text-ops-ink">{t("profEditTitle")}</span>
              <button onClick={() => setShowEditProfile(false)} aria-label={t("cancel")} className="text-ops-graphite hover:text-ops-ink">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ops-text">{t("profCodename")}</label>
                <Input
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  maxLength={24}
                  className="border-ops-line bg-ops-base text-ops-ink"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-ops-text">{t("profSelectAvatar")}</label>
                <div className="grid grid-cols-4 gap-2 mb-4">
                  {PROFILE_AVATARS.map((url) => (
                    <button
                      key={url}
                      onClick={() => setAvatarUrl(url)}
                      className={`relative aspect-square overflow-hidden border-2 transition-all ${
                        avatarUrl === url
                          ? "border-ops-copper"
                          : "border-transparent opacity-75 hover:opacity-100 hover:border-ops-graphite"
                      }`}
                    >
                      <img src={url} alt="Avatar option" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
                {!isSteamMode() && (
                  <>
                    <label className="mb-1.5 block text-sm font-medium text-ops-text">{t("profCustomUrl")}</label>
                    <Input
                      value={avatarUrl}
                      onChange={(e) => setAvatarUrl(e.target.value)}
                      placeholder="https://..."
                      className="border-ops-line bg-ops-base text-ops-ink"
                    />
                  </>
                )}
              </div>
            </div>

            <div className="flex gap-3 border-t border-ops-line p-4">
              <Button
                variant="ghost"
                onClick={() => setShowEditProfile(false)}
                className="flex-1 text-ops-muted hover:bg-white/[0.05] hover:text-ops-ink"
              >
                {t("cancel")}
              </Button>
              <Button
                onClick={handleSaveProfile}
                className="flex-1 bg-ops-ink font-semibold text-ops-panel hover:bg-white"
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
            className="fixed inset-0 bg-ops-base/85"
            onClick={() => setShowNameInput(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative w-full max-w-md border border-ops-line bg-ops-panel"
          >

            <div className="border-b border-ops-line bg-ops-deep px-4 py-3 font-archive text-[17px] uppercase leading-none tracking-[0.08em] text-ops-ink">
              {t("profCertModalHeader")}
            </div>
            <div className="p-6">
              <p className="text-xs leading-relaxed text-ops-muted">
                {t("profCertInputPrompt")}
              </p>
              <Input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-4 h-12 border-ops-line bg-ops-base text-center font-mono text-ops-ink focus:border-ops-copper"
                placeholder={t("profCertPlaceholder")}
              />
            </div>
            <div className="flex gap-3 border-t border-ops-line p-4">
              <Button
                variant="ghost"
                onClick={() => setShowNameInput(false)}
                className="flex-1 text-ops-muted hover:bg-white/[0.05] hover:text-ops-ink"
              >
                {t("profBack")}
              </Button>
              <Button
                onClick={handleConfirmCertificateName}
                className="flex-1 bg-ops-ink font-semibold text-ops-panel hover:bg-white"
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
