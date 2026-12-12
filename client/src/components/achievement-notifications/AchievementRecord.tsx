import { useId } from "react";
import type { Achievement } from "@/lib/achievements";
import type { AppLanguage } from "@/contexts/LanguageContext";
import {
  getAchievementNoticeLabels,
  getAchievementRecordCode,
} from "./presentation";
import "./achievement-record.css";

type Props = {
  achievement: Achievement;
  language: AppLanguage;
  queuedCount: number;
  leaving: boolean;
  onDismiss: () => void;
};

export function AchievementRecord({
  achievement,
  language,
  queuedCount,
  leaving,
  onDismiss,
}: Props) {
  const titleId = useId();
  const copy = getAchievementNoticeLabels(language, achievement.group);
  return (
    <article
      className="achievement-record"
      data-leaving={leaving}
      aria-labelledby={titleId}
    >
      <div className="achievement-record__spine" aria-hidden="true">
        <span>AI–7</span>
        <i />
        <span>REC</span>
      </div>
      <div className="achievement-record__surface">
        <header className="achievement-record__header">
          <span className="achievement-record__source">{copy.source}</span>
          <button
            type="button"
            className="achievement-record__close"
            aria-label={copy.close}
            onClick={onDismiss}
          >
            <svg
              viewBox="0 0 16 16"
              width="14"
              height="14"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="m4 4 8 8M12 4l-8 8"
                stroke="currentColor"
                strokeWidth="1.3"
              />
            </svg>
          </button>
        </header>
        <div className="achievement-record__body">
          <div className="achievement-record__insignia" aria-hidden="true">
            {achievement.icon.startsWith("/") ? (
              <img
                src={achievement.icon}
                alt=""
                width="88"
                height="88"
                draggable={false}
              />
            ) : (
              <span>{achievement.icon}</span>
            )}
            <svg
              className="achievement-record__seal"
              viewBox="0 0 20 20"
              fill="none"
            >
              <path
                d="m4.5 10 3.5 3.5 7.5-7.5"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>
          </div>
          <div className="achievement-record__copy">
            <p className="achievement-record__eyebrow">{copy.unlocked}</p>
            <h2 id={titleId} className="achievement-record__title">
              {achievement.title}
            </h2>
            <p className="achievement-record__description">
              {achievement.description}
            </p>
          </div>
        </div>
        {achievement.titleReward && (
          <div className="achievement-record__reward">
            <span className="achievement-record__reward-label">
              {copy.reward}
            </span>
            <span className="achievement-record__reward-title">
              {achievement.titleReward}
            </span>
          </div>
        )}
        <footer className="achievement-record__footer">
          <span className="achievement-record__group">{copy.group}</span>
          <span
            className="achievement-record__record-code"
            title={achievement.id}
          >
            {getAchievementRecordCode(achievement.id)}
          </span>
          <span className="achievement-record__status">
            {queuedCount > 0
              ? `${String(queuedCount).padStart(2, "0")} ${copy.waiting}`
              : copy.filed}
          </span>
        </footer>
      </div>
    </article>
  );
}
