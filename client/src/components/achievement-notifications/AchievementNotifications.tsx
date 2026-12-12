import { useEffect, useSyncExternalStore } from "react";
import { achievementNotifications } from "@/lib/achievement-notifications";
import { getSavedLanguage } from "@/contexts/LanguageContext";
import { getLocalizedAchievement } from "@/lib/i18n/localize";
import { soundManager } from "@/lib/sounds";
import { AchievementRecord } from "./AchievementRecord";

export function AchievementNotifications({
  silent = false,
}: {
  silent?: boolean;
}) {
  const notice = useSyncExternalStore(
    achievementNotifications.subscribe,
    achievementNotifications.getSnapshot,
    achievementNotifications.getSnapshot,
  );
  const language = getSavedLanguage();
  const achievement = notice.current
    ? getLocalizedAchievement(notice.current.achievement, language)
    : null;
  useEffect(() => {
    const update = () =>
      document.hidden
        ? achievementNotifications.pause("hidden")
        : achievementNotifications.resume("hidden");
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      document.removeEventListener("visibilitychange", update);
      achievementNotifications.resume("hidden");
    };
  }, []);
  useEffect(() => {
    if (notice.current && !silent) soundManager.playAchievement();
  }, [notice.current?.sequence, silent]);
  return (
    <aside
      className="achievement-notifications"
      aria-label={
        language === "en"
          ? "Achievement notifications"
          : "Notificações de conquistas"
      }
    >
      <div
        className="achievement-record__announcement"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {achievement
          ? `${language === "en" ? "Achievement recorded" : "Conquista registrada"}: ${achievement.title}. ${achievement.description}${achievement.titleReward ? `. ${language === "en" ? "Title acquired" : "Título obtido"}: ${achievement.titleReward}.` : ""}`
          : ""}
      </div>
      {achievement && notice.current && (
        <div
          onMouseEnter={() => achievementNotifications.pause("hover")}
          onMouseLeave={() => achievementNotifications.resume("hover")}
          onFocusCapture={() => achievementNotifications.pause("focus")}
          onBlurCapture={(event) => {
            if (
              !event.currentTarget.contains(event.relatedTarget as Node | null)
            )
              achievementNotifications.resume("focus");
          }}
        >
          <AchievementRecord
            key={notice.current.sequence}
            achievement={achievement}
            language={language}
            queuedCount={notice.queuedCount}
            leaving={notice.phase === "leaving"}
            onDismiss={() => {
              achievementNotifications.resume("hover");
              achievementNotifications.resume("focus");
              achievementNotifications.dismiss();
            }}
          />
        </div>
      )}
    </aside>
  );
}
