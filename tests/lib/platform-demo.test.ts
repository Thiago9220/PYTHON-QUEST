/**
 * Modo demo (VITE_DEMO=true): só os setores de DEMO_WORLD_IDS abrem, mesmo em
 * modo dev; o jogo completo continua igual quando a flag está desligada.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { getWorldUnlockStatus } from "../../client/src/lib/gameLogic";
import { DEMO_WORLD_IDS, getStoreUrl, isDemoLocked } from "../../client/src/lib/platform";
import { getSectorPlan } from "../../client/src/lib/progression/plans";

const progress = {
  bossProgress: {},
  challengeProgress: Object.fromEntries(DEMO_WORLD_IDS.flatMap((id) =>
    (getSectorPlan(id)?.missions?.main ?? []).map((mission) => [
      mission, { completed: true, attempts: 1, hintsUsed: 0, bestScore: 0 },
    ]),
  )),
};

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("build de demo", () => {
  it("abre só os setores da demo", () => {
    vi.stubEnv("VITE_DEMO", "true");
    for (const id of DEMO_WORLD_IDS) {
      expect(getWorldUnlockStatus(id, progress, false)).toBe(true);
    }
    expect(getWorldUnlockStatus("ninho-listas", progress, false)).toBe(false);
    expect(getWorldUnlockStatus("oraculo-generativo", progress, false)).toBe(false);
  });

  it("modo dev não fura a demo", () => {
    vi.stubEnv("VITE_DEMO", "true");
    expect(getWorldUnlockStatus("refinaria-dados", progress, true)).toBe(false);
    expect(isDemoLocked("refinaria-dados")).toBe(true);
  });
});

describe("jogo completo", () => {
  it("não tem trava de demo", () => {
    vi.stubEnv("VITE_DEMO", "");
    expect(isDemoLocked("refinaria-dados")).toBe(false);
    expect(getWorldUnlockStatus("ninho-listas", progress, false)).toBe(true);
    expect(getWorldUnlockStatus("refinaria-dados", progress, true)).toBe(true);
  });
});

describe("link da loja", () => {
  it("só existe com o app id configurado", () => {
    vi.stubEnv("VITE_STEAM_STORE_APPID", "");
    expect(getStoreUrl()).toBeNull();
    vi.stubEnv("VITE_STEAM_STORE_APPID", "123456");
    expect(getStoreUrl()).toBe("https://store.steampowered.com/app/123456/");
  });
});
