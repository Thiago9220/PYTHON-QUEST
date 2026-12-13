/**
 * Missões como operações da cidade: o código bate com as placas do mapa e toda
 * missão concluída deixa um registro do que mudou.
 */
import { describe, expect, it } from "vitest";
import { WORLDS } from "../../client/src/lib/challenges";
import { getLocalizedChallenge } from "../../client/src/lib/i18n/localize";
import {
  getCityGrid,
  getOperationCode,
  getOperationLog,
  getOperationState,
  getSectorCode,
  getSectorGrid,
} from "../../client/src/lib/operations";
import { getMainProgress, getMissionType } from "../../client/src/lib/progression/rules";

describe("códigos de operação", () => {
  it("seguem as placas do mapa: oito setores na superfície e oito no Core", () => {
    expect(getSectorCode("vila-variaveis")).toBe("S-01");
    expect(getSectorCode("ninho-listas")).toBe("S-03");
    expect(getSectorCode("bunker-excecoes")).toBe("S-08");
    expect(getSectorCode("refinaria-dados")).toBe("C-01");
    expect(getSectorCode("oraculo-generativo")).toBe("C-08");
    const codes = WORLDS.map((world) => getSectorCode(world.id));
    expect(new Set(codes).size).toBe(WORLDS.length);
  });

  it("numeram a missão dentro do setor", () => {
    expect(getOperationCode("ninho-listas", 0)).toBe("S-03.01");
    expect(getOperationCode("refinaria-dados", 13)).toBe("C-01.14");
  });
});

describe("registro da operação", () => {
  it("toda missão tem um registro do que mudou, nos dois idiomas", () => {
    for (const world of WORLDS) {
      for (const challenge of world.challenges) {
        for (const lang of ["pt", "en"] as const) {
          const log = getOperationLog(getLocalizedChallenge(challenge, lang));
          expect(log?.trim(), `${challenge.id} (${lang})`).toBeTruthy();
        }
      }
    }
  });

  it("prefere a consequência escrita no briefing", () => {
    const log = getOperationLog({
      successStory: "Relato",
      brief: { consequence: { title: "T", message: "Consequência" } } as never,
    });
    expect(log).toBe("Consequência");
  });
});

describe("malha do setor", () => {
  it("acende um circuito por missão principal concluída, como a contagem do mapa", () => {
    const world = WORLDS.find((w) => w.id === "ninho-listas")!;
    const ids = world.challenges.map((c) => c.id);
    const progress = {
      challengeProgress: Object.fromEntries(ids.slice(0, 5).map((id) => [id, { completed: true, attempts: 1, hintsUsed: 0 }])),
      bossProgress: {},
    } as never;
    const grid = getSectorGrid(world, progress, { nextId: ids[5], justRestored: ids[4] });
    const main = getMainProgress(world, progress);
    expect(grid).toHaveLength(main.total);
    expect(grid.filter((s) => s === "done" || s === "new")).toHaveLength(main.done);
    expect(grid[4]).toBe("new");
    expect(grid.filter((s) => s === "next")).toHaveLength(getMissionType(ids[5]) === "main" ? 1 : 0);
  });

  it("a rede da cidade tem um segmento por setor, na ordem das placas", () => {
    const grid = getCityGrid(["ninho-listas", "refinaria-dados"]);
    expect(grid).toHaveLength(WORLDS.length);
    expect(grid.filter((s) => s === "done")).toHaveLength(2);
    expect(grid[2]).toBe("done"); // S-03
    expect(grid[8]).toBe("done"); // C-01
  });
});

describe("estado da operação", () => {
  const base = { completed: false, waived: false, isLocked: false, isNext: false };
  it("concluída e dispensada vêm antes de bloqueada e próxima", () => {
    expect(getOperationState({ ...base, completed: true, isNext: true })).toBe("done");
    expect(getOperationState({ ...base, waived: true })).toBe("waived");
    expect(getOperationState({ ...base, isLocked: true })).toBe("sealed");
    expect(getOperationState({ ...base, isNext: true })).toBe("next");
    expect(getOperationState(base)).toBe("open");
  });
});
