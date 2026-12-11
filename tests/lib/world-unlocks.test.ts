/**
 * Python e Ciência de Dados são duas trilhas: cada uma começa aberta e cada
 * setor abre pelo marco narrativo do setor anterior da mesma trilha. XP não abre
 * nem fecha nada.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { WORLDS } from "../../client/src/lib/challenges";
import { getWorldUnlockStatus } from "../../client/src/lib/gameLogic";
import { SECTOR_PLANS } from "../../client/src/lib/progression/plans";

const empty = { challengeProgress: {}, bossProgress: {} };

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("trilhas de setores", () => {
  it("abre o primeiro setor de cada trilha desde o início", () => {
    vi.stubEnv("VITE_DEMO", "");
    expect(getWorldUnlockStatus("vila-variaveis", empty, false)).toBe(true);
    expect(getWorldUnlockStatus("refinaria-dados", empty, false)).toBe(true);
    expect(getWorldUnlockStatus("sala-comando-visual", empty, false)).toBe(false);
  });

  it("cada setor depende do anterior da mesma trilha", () => {
    const actTwo = WORLDS.findIndex((w) => w.id === "refinaria-dados");
    expect(actTwo).toBe(8);
    for (const track of [WORLDS.slice(0, actTwo), WORLDS.slice(actTwo)]) {
      track.forEach((world, i) => {
        const plan = SECTOR_PLANS.find((p) => p.worldId === world.id)!;
        expect(plan.unlock).toEqual(i === 0 ? { kind: "start" } : { kind: "milestone", worldId: track[i - 1].id });
      });
    }
  });
});
