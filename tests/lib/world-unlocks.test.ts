/**
 * Python e Ciência de Dados são duas trilhas: cada uma começa aberta e o XP
 * pedido por um setor conta só os setores anteriores da mesma trilha.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { WORLDS } from "../../client/src/lib/challenges";
import { getWorldUnlockStatus } from "../../client/src/lib/gameLogic";

const worldXp = (id: string) =>
  WORLDS.find((w) => w.id === id)!.challenges.reduce((sum, c) => sum + c.xpReward, 0);

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("trilhas de setores", () => {
  it("abre o primeiro setor de cada trilha sem XP", () => {
    vi.stubEnv("VITE_DEMO", "");
    expect(getWorldUnlockStatus("vila-variaveis", 0, false)).toBe(true);
    expect(getWorldUnlockStatus("refinaria-dados", 0, false)).toBe(true);
    expect(getWorldUnlockStatus("sala-comando-visual", 0, false)).toBe(false);
  });

  it("não soma o XP da trilha de Python na de Ciência de Dados", () => {
    const refinaria = WORLDS.find((w) => w.id === "refinaria-dados")!;
    const salaVisual = WORLDS.find((w) => w.id === "sala-comando-visual")!;
    expect(refinaria.unlockRequirement).toBe(0);
    expect(salaVisual.unlockRequirement).toBe(
      Math.round((worldXp("refinaria-dados") * 0.9) / 500) * 500,
    );
  });

  it("mantém a ordem dos setores e o XP crescente dentro de cada trilha", () => {
    const actTwo = WORLDS.findIndex((w) => w.id === "refinaria-dados");
    expect(actTwo).toBe(8);
    for (const track of [WORLDS.slice(0, actTwo), WORLDS.slice(actTwo)]) {
      for (let i = 1; i < track.length; i++) {
        expect(track[i].unlockRequirement).toBeGreaterThan(track[i - 1].unlockRequirement);
      }
    }
  });
});
