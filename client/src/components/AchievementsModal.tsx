import { useEffect, useId, useRef } from "react";
import { Check, Lock, X } from "lucide-react";
import { AchievementIcon } from "@/components/AchievementIcon";
import { Button } from "@/components/ui/button";
import { useGame } from "@/contexts/GameContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { isAchievementListed, type AchievementGroup } from "@/lib/achievements";
import { getLocalizedAchievement, getLocalizedTitleReward } from "@/lib/i18n/localize";

type Props = {
  isOpen: boolean;
  onClose: () => void;
};

const groups = [
  { id: "campaign", label: "achCampaign" },
  { id: "practice", label: "achPractice" },
  { id: "xp", label: "achXP" },
] as const satisfies ReadonlyArray<{ id: AchievementGroup; label: string }>;

type StatusProps = {
  unlocked: boolean;
  titleReward?: string;
  isEquipped: boolean;
  onEquip: (title: string) => void;
};

function AchievementStatus({ unlocked, titleReward, isEquipped, onEquip }: StatusProps) {
  const { t } = useLanguage();
  if (!unlocked) return <><Lock className="size-3.5" aria-hidden="true" />{t("achLocked")}</>;
  if (!titleReward) return <><Check className="size-4 text-emerald-300" aria-hidden="true" />{t("achValidated")}</>;
  if (isEquipped) return <span className="text-emerald-300">{t("achActive")}</span>;
  return (
    <Button type="button" size="sm" variant="outline" onClick={() => onEquip(titleReward)}>
      {t("achEquip")}
    </Button>
  );
}

export function AchievementsModal({ isOpen, onClose }: Props) {
  const { state, dispatch } = useGame();
  const { lang, t } = useLanguage();
  const id = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const listed = state.achievements.filter(isAchievementListed);
  const unlockedCount = listed.filter((achievement) => achievement.unlocked).length;
  const equippedTitle = getLocalizedTitleReward(state.equippedTitle, lang);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      role={isOpen ? "dialog" : undefined}
      aria-labelledby={id}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onKeyDown={(event) => {
        if (event.key !== "F11") event.stopPropagation();
      }}
      className="ops-theme m-auto w-[calc(100%_-_2rem)] max-w-4xl overflow-hidden border border-ops-line bg-ops-panel text-ops-ink backdrop:bg-[#0a0d0d]/80"
    >
      <div className="flex max-h-[calc(100dvh_-_3rem)] flex-col">
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-700 px-5 py-4 sm:px-7">
          <div>
            <h2 id={id} className="flex items-center gap-2 font-archive text-[22px] uppercase leading-none tracking-[0.08em]">
              <AchievementIcon className="text-amber-200" />
              {t("achTitle")}
            </h2>
            <p className="mt-1 text-sm tabular-nums text-slate-300">
              {unlockedCount} {t("of")} {listed.length} {t("achActiveRecords")}
            </p>
          </div>
          <Button type="button" variant="ghost" size="icon" aria-label={t("close")} onClick={onClose}>
            <X aria-hidden="true" />
          </Button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 [scrollbar-color:#3c443d_#0e1312] sm:px-7">
          {groups.map((group) => {
            const rows = listed.filter((achievement) => achievement.group === group.id);
            if (rows.length === 0) return null;
            return (
              <section key={group.id} className="border-b border-slate-700 py-4 last:border-0" aria-labelledby={`${id}-${group.id}`}>
                <h3 id={`${id}-${group.id}`} className="font-archive text-[13px] uppercase tracking-[0.14em] text-ops-muted">{t(group.label)}</h3>
                <ul className="mt-1 divide-y divide-slate-800">
                  {rows.map((rawAchievement) => {
                    const achievement = getLocalizedAchievement(rawAchievement, lang);
                    const titleReward = rawAchievement.titleReward;
                    const isEquipped = Boolean(titleReward) && (
                      state.equippedTitle === titleReward ||
                      (Boolean(equippedTitle) && equippedTitle === achievement.titleReward)
                    );
                    return (
                      <li key={achievement.id} className="grid grid-cols-[3rem_minmax(0,1fr)] items-start gap-x-3 gap-y-1 py-3 sm:grid-cols-[3rem_minmax(0,1fr)_auto] sm:items-center">
                        <div aria-hidden="true" className="row-span-2 grid size-12 place-items-center overflow-hidden rounded-md bg-slate-800 sm:row-span-1">
                          {achievement.icon.startsWith("/") ? (
                            <img
                              src={achievement.icon}
                              alt=""
                              loading="lazy"
                              className={achievement.unlocked ? "size-full object-cover" : "size-full object-cover grayscale brightness-125"}
                            />
                          ) : (
                            <span className="text-xl">{achievement.icon}</span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <h4 className="break-words font-semibold">{achievement.title}</h4>
                          {group.id !== "xp" && <p className="mt-0.5 text-sm leading-snug text-slate-300">{achievement.description}</p>}
                          {achievement.unlocked && achievement.titleReward && (
                            <p className="mt-1 text-xs text-slate-400">{t("achPrivilege")} · {achievement.titleReward}</p>
                          )}
                        </div>
                        <div className="col-start-2 flex items-center gap-2 text-xs text-slate-400 sm:col-start-3 sm:justify-end">
                          <AchievementStatus
                            unlocked={achievement.unlocked}
                            titleReward={titleReward}
                            isEquipped={isEquipped}
                            onEquip={(title) => dispatch({ type: "SET_TITLE", title })}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </dialog>
  );
}
