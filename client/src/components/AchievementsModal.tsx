import { useEffect, useId, useRef } from "react";
import { Check, Lock, X } from "lucide-react";
import { AchievementIcon } from "@/components/AchievementIcon";
import { Button } from "@/components/ui/button";
import { useGame } from "@/contexts/GameContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { getLocalizedAchievement, getLocalizedTitleReward } from "@/lib/i18n/localize";

type Props = {
  isOpen: boolean;
  onClose: () => void;
};

const groups = [
  { id: "campaign", label: "achCampaign" },
  { id: "practice", label: "achPractice" },
  { id: "xp", label: "achXP" },
] as const;

const campaignProgress = new Set(["first_query", "two_worlds_complete", "four_worlds_complete", "all_worlds_started", "all_complete"]);

function getGroup(id: string): (typeof groups)[number]["id"] {
  if (id.startsWith("xp_")) return "xp";
  if (id.startsWith("world_") || id.startsWith("boss_") || campaignProgress.has(id)) return "campaign";
  return "practice";
}

export function AchievementsModal({ isOpen, onClose }: Props) {
  const { state, dispatch } = useGame();
  const { lang, t } = useLanguage();
  const id = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const unlockedCount = state.achievements.filter((achievement) => achievement.unlocked).length;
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
      className="m-auto w-[calc(100%_-_2rem)] max-w-4xl overflow-hidden rounded-xl border border-slate-700 bg-slate-900 text-slate-100 shadow-xl backdrop:bg-slate-950/80"
    >
      <div className="flex max-h-[calc(100dvh_-_3rem)] flex-col">
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-700 px-5 py-4 sm:px-7">
          <div>
            <h2 id={id} className="flex items-center gap-2 text-xl font-semibold tracking-tight">
              <AchievementIcon className="text-amber-200" />
              {t("achTitle")}
            </h2>
            <p className="mt-1 text-sm tabular-nums text-slate-300">
              {unlockedCount} {t("of")} {state.achievements.length} {t("achActiveRecords")}
            </p>
          </div>
          <Button type="button" variant="ghost" size="icon" aria-label={t("close")} onClick={onClose}>
            <X aria-hidden="true" />
          </Button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 [scrollbar-color:#64748b_#0f172a] sm:px-7">
          {groups.map((group) => {
            const rows = state.achievements.filter((achievement) => getGroup(achievement.id) === group.id);
            if (rows.length === 0) return null;
            return (
              <section key={group.label} className="border-b border-slate-700 py-4 last:border-0" aria-labelledby={`${id}-${group.label}`}>
                <h3 id={`${id}-${group.label}`} className="text-sm font-semibold text-slate-300">{t(group.label)}</h3>
                <ul className="mt-1 divide-y divide-slate-800">
                  {rows.map((rawAchievement) => {
                    const achievement = getLocalizedAchievement(rawAchievement, lang);
                    const titleReward = rawAchievement.titleReward;
                    const isEquipped = titleReward && (
                      state.equippedTitle === titleReward ||
                      (equippedTitle && equippedTitle === achievement.titleReward)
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
                          {achievement.unlocked ? (
                            titleReward ? (
                              isEquipped ? (
                                <span className="text-emerald-300">{t("achActive")}</span>
                              ) : (
                                <Button type="button" size="sm" variant="outline" onClick={() => dispatch({ type: "SET_TITLE", title: titleReward })}>
                                  {t("achEquip")}
                                </Button>
                              )
                            ) : (
                              <><Check className="size-4 text-emerald-300" aria-hidden="true" />{t("achValidated")}</>
                            )
                          ) : (
                            <><Lock className="size-3.5" aria-hidden="true" />{t("achLocked")}</>
                          )}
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
