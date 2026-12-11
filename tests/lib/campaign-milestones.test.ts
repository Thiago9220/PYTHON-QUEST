import { expect, it } from "vitest";
import { CAMPAIGN_MILESTONES, getSectorStory } from "../../client/src/lib/campaignMilestones";
import { WORLDS } from "../../client/src/lib/challenges";
import { getDocksLog } from "../../client/src/lib/docksRelay";
import { getFollowingSectorId } from "../../client/src/lib/progression/plans";

it("liga os marcos bilíngues a missões existentes na ordem de cada setor", () => {
  expect(Object.keys(CAMPAIGN_MILESTONES).sort()).toEqual(WORLDS.map(({ id }) => id).sort());
  for (const world of WORLDS) {
    const entries = CAMPAIGN_MILESTONES[world.id];
    const positions = entries.map(({ challengeId }) => world.challenges.findIndex(({ id }) => id === challengeId));
    expect(entries.length, world.id).toBeGreaterThanOrEqual(4);
    expect(positions.every((position, index) => position > (positions[index - 1] ?? -1)), world.id).toBe(true);
    for (const { text } of entries) {
      for (const copy of Object.values(text)) {
        expect([copy.title, copy.objective, copy.reply].every((line) => line.trim())).toBe(true);
      }
    }
  }
});

it("atualiza o rádio com o progresso salvo e recupera os registros em ordem", () => {
  expect(getDocksLog(() => false)).toEqual([]);
  const completed = new Set(["py-01", "py-02"]);
  const readRadio = () => getDocksLog((id) => completed.has(id));
  expect(readRadio().at(-1)?.text.pt.title).toBe("Portão D-04 identificado");
  completed.add("py-cond-13");
  expect(readRadio().map(({ challengeId }) => challengeId)).toEqual(["py-01", "py-02", "py-cond-13"]);
  expect(readRadio().at(-1)?.text.pt.title).toBe("Portão D-04 aberto");
  expect(getFollowingSectorId("vale-condicoes")).toBe("ninho-listas");
});

it("recomenda somente objetivos previstos sem esconder marcos opcionais já conquistados", () => {
  const { completed, next } = getSectorStory("vale-condicoes", (id) => id === "py-cond-20", (id) => id !== "py-cond-06");
  expect(completed.map(({ challengeId }) => challengeId)).toEqual(["py-cond-20"]);
  expect(next?.challengeId).toBe("py-cond-13");
});
