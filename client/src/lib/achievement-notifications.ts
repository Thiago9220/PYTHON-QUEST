import type { Achievement } from "./achievements";

export const ACHIEVEMENT_READ_MS = 8000;
export const ACHIEVEMENT_EXIT_MS = 240;
export type AchievementNotice = { achievement: Achievement; sequence: number };
export type AchievementNoticeState = {
  current: AchievementNotice | null;
  queuedCount: number;
  phase: "visible" | "leaving";
  paused: boolean;
};

/** Fila de apresentação; não decide desbloqueios nem escreve no save. */
export function createAchievementNotificationQueue() {
  let state: AchievementNoticeState = {
    current: null,
    queuedCount: 0,
    phase: "visible",
    paused: false,
  };
  let pending: Achievement[] = [];
  let sequence = 0;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let deadline = 0;
  let remaining = ACHIEVEMENT_READ_MS;
  const pauses = new Set<string>();
  const listeners = new Set<() => void>();
  const publish = (patch: Partial<AchievementNoticeState>) => {
    state = { ...state, ...patch };
    listeners.forEach((listener) => listener());
  };
  const cancelTimer = () => {
    if (timer !== null) clearTimeout(timer);
    timer = null;
  };
  const arm = () => {
    cancelTimer();
    if (!state.current || pauses.size || state.phase !== "visible") return;
    deadline = Date.now() + remaining;
    timer = setTimeout(dismiss, remaining);
  };
  const showNext = () => {
    const achievement = pending.shift();
    remaining = ACHIEVEMENT_READ_MS;
    publish({
      current: achievement ? { achievement, sequence: ++sequence } : null,
      queuedCount: pending.length,
      phase: "visible",
      paused: pauses.size > 0,
    });
    arm();
  };
  function dismiss() {
    if (!state.current || state.phase === "leaving") return;
    cancelTimer();
    publish({ phase: "leaving" });
    timer = setTimeout(showNext, ACHIEVEMENT_EXIT_MS);
  }
  return {
    getSnapshot: () => state,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    enqueue: (achievements: readonly Achievement[]) => {
      for (const achievement of achievements) {
        if (
          state.current?.achievement.id === achievement.id ||
          pending.some((item) => item.id === achievement.id)
        )
          continue;
        pending.push(achievement);
      }
      if (!state.current) showNext();
      else publish({ queuedCount: pending.length });
    },
    dismiss,
    pause: (reason: string) => {
      if (pauses.has(reason)) return;
      if (!pauses.size && state.current && state.phase === "visible") {
        remaining = Math.max(0, deadline - Date.now());
        cancelTimer();
      }
      pauses.add(reason);
      publish({ paused: true });
    },
    resume: (reason: string) => {
      if (!pauses.delete(reason) || pauses.size) return;
      publish({ paused: false });
      arm();
    },
    clear: () => {
      cancelTimer();
      pending = [];
      pauses.clear();
      remaining = ACHIEVEMENT_READ_MS;
      publish({
        current: null,
        queuedCount: 0,
        phase: "visible",
        paused: false,
      });
    },
  };
}
export const achievementNotifications = createAchievementNotificationQueue();
