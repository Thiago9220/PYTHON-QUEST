import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Achievement } from "../../client/src/lib/achievements";
import {
  ACHIEVEMENT_EXIT_MS,
  ACHIEVEMENT_READ_MS,
  createAchievementNotificationQueue,
} from "../../client/src/lib/achievement-notifications";
import {
  getAchievementNoticeLabels,
  getAchievementRecordCode,
} from "../../client/src/components/achievement-notifications/presentation";

const achievement = (id: string): Achievement => ({
  id,
  title: id,
  description: "Registro",
  icon: "/achievements/first_query.webp",
  group: "campaign",
  unlocked: true,
});
beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-11T12:00:00Z"));
});
afterEach(() => vi.useRealTimers());
describe("fila de apresentação de conquistas", () => {
  it("exibe uma conquista por vez, incluindo a saída antes da próxima", () => {
    const queue = createAchievementNotificationQueue();
    queue.enqueue([achievement("first"), achievement("second")]);
    expect(queue.getSnapshot()).toMatchObject({
      current: { achievement: { id: "first" } },
      queuedCount: 1,
    });
    vi.advanceTimersByTime(ACHIEVEMENT_READ_MS);
    expect(queue.getSnapshot()).toMatchObject({
      current: { achievement: { id: "first" } },
      phase: "leaving",
    });
    vi.advanceTimersByTime(ACHIEVEMENT_EXIT_MS);
    expect(queue.getSnapshot()).toMatchObject({
      current: { achievement: { id: "second" } },
      queuedCount: 0,
    });
    vi.advanceTimersByTime(ACHIEVEMENT_READ_MS + ACHIEVEMENT_EXIT_MS);
    expect(queue.getSnapshot().current).toBeNull();
  });
  it("não duplica avisos ativos ou pendentes", () => {
    const queue = createAchievementNotificationQueue();
    queue.enqueue([achievement("a"), achievement("a"), achievement("b")]);
    queue.enqueue([achievement("b"), achievement("a")]);
    expect(queue.getSnapshot().queuedCount).toBe(1);
  });
  it("preserva o tempo restante e só retoma depois de todas as pausas", () => {
    const queue = createAchievementNotificationQueue();
    queue.enqueue([achievement("a")]);
    vi.advanceTimersByTime(3000);
    queue.pause("hover");
    queue.pause("focus");
    queue.pause("hover");
    vi.advanceTimersByTime(60000);
    queue.resume("hover");
    vi.advanceTimersByTime(60000);
    expect(queue.getSnapshot().phase).toBe("visible");
    queue.resume("focus");
    vi.advanceTimersByTime(4999);
    expect(queue.getSnapshot().phase).toBe("visible");
    vi.advanceTimersByTime(1);
    expect(queue.getSnapshot().phase).toBe("leaving");
  });
  it("aceita novos registros durante a exibição sem reiniciar o atual", () => {
    const queue = createAchievementNotificationQueue();
    queue.enqueue([achievement("a")]);
    vi.advanceTimersByTime(7000);
    queue.enqueue([achievement("b")]);
    vi.advanceTimersByTime(1000 + ACHIEVEMENT_EXIT_MS);
    expect(queue.getSnapshot().current?.achievement.id).toBe("b");
  });
  it("limpa timers ao sair da sessão e permite o mesmo registro num novo save", () => {
    const queue = createAchievementNotificationQueue();
    const listener = vi.fn();
    const unsubscribe = queue.subscribe(listener);
    queue.enqueue([achievement("a"), achievement("b")]);
    queue.dismiss();
    queue.clear();
    vi.advanceTimersByTime(60000);
    expect(queue.getSnapshot().current).toBeNull();
    expect(queue.getSnapshot().queuedCount).toBe(0);
    unsubscribe();
    const calls = listener.mock.calls.length;
    queue.enqueue([achievement("a")]);
    expect(queue.getSnapshot().current?.achievement.id).toBe("a");
    expect(listener).toHaveBeenCalledTimes(calls);
  });
  it("respeita pausa antes da primeira conquista e dispensas repetidas", () => {
    const queue = createAchievementNotificationQueue();
    queue.pause("hidden");
    queue.enqueue([achievement("a")]);
    vi.advanceTimersByTime(60000);
    expect(queue.getSnapshot().phase).toBe("visible");
    queue.resume("unknown");
    queue.resume("hidden");
    queue.dismiss();
    queue.dismiss();
    vi.advanceTimersByTime(ACHIEVEMENT_EXIT_MS);
    expect(queue.getSnapshot().current).toBeNull();
    queue.dismiss();
  });
});
describe("conteúdo do registro", () => {
  it("traduz a interface e usa o ID real da conquista", () => {
    expect(getAchievementNoticeLabels("pt", "practice")).toMatchObject({
      group: "PRÁTICA",
      reward: "Título obtido",
    });
    expect(getAchievementNoticeLabels("en", "campaign")).toMatchObject({
      group: "CAMPAIGN",
      reward: "Title acquired",
    });
    expect(getAchievementNoticeLabels("en", "xp").group).toBe("LEGACY");
    expect(getAchievementRecordCode("world_vila-variaveis_complete")).toBe(
      "VILA.VARIAVEIS",
    );
  });
});
