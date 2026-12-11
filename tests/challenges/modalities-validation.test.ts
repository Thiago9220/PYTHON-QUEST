/**
 * Desafios das novas modalidades no Pyodide real, em português e em inglês:
 * - a solução de referência com o gabarito passa;
 * - o código inicial falha exatamente nas verificações que o desafio ensina;
 * - respostas erradas na aba Análise reprovam, com o feedback da alternativa;
 * - toda verificação do relatório tem texto no brief do idioma.
 *
 * Rode com: npm run test:challenges
 */
import { beforeAll, describe, expect, it } from "vitest";
import { WORLDS } from "../../client/src/lib/challenges";
import { getLocalizedChallenge } from "../../client/src/lib/i18n/localize";
import { getChallengeType } from "../../client/src/lib/modalities/registry";
import { summarizeReport } from "../../client/src/lib/modalities/report";
import type { Challenge } from "../../client/src/lib/types";
import { createPythonWorker, type PythonWorker } from "./pyodide-worker";

const pilots = WORLDS.flatMap((w) => w.challenges).filter((c) => getChallengeType(c) !== "coding");

/** Verificações em que o código inicial precisa falhar (o defeito que o jogador corrige). */
const STARTER_FAILS: Record<string, string[]> = {
  "py-cond-13": ["lia", "intruder", "invalid-badge", "level-boundary", "medical-cargo"],
  "li-06": ["first-cycle", "arrival-order"],
  "py-func-06": ["function", "docstring", "no-duplication"],
  "py-dict-20": ["cost"],
  "py-oop-06": ["mutant-boundary", "mutant-ignores-level", "mutant-ignores-lock", "mutant-shared-state"],
  "py-exc-20": ["sample", "repeated-failures", "other-lines"],
  "ds-pandas-22": ["sample", "duplicates", "nulls", "missing-lot", "clean", "sorted"],
};

/** Verificações que o código inicial já cumpre (o comportamento que não pode quebrar). */
const STARTER_PASSES: Record<string, string[]> = {
  "py-cond-13": ["benedito", "vicente", "reader-vars"],
  "py-func-06": ["behavior-current", "behavior-limits"],
  "py-dict-20": ["function-kept", "sample", "empty", "single"],
  "py-oop-06": ["suite-has-tests", "suite-passes-reference"],
};

let worker: PythonWorker;

beforeAll(async () => {
  worker = await createPythonWorker();
});

const knownKeys = (challenge: Challenge) =>
  new Set([...Object.keys(challenge.brief!.checks), ...(challenge.brief!.questions ?? []).map((q) => q.id)]);

describe.each(["pt", "en"] as const)("modalidades em %s", (lang) => {
  const localized = pilots.map((c) => getLocalizedChallenge(c, lang));

  it.each(localized.map((c) => [c.id, c] as const))("%s: solução de referência passa", async (_id, challenge) => {
    const result = await worker.validate(challenge.solution!, challenge, { answers: challenge.brief!.answerKey, lang });
    const failed = result.report?.cases.filter((c) => !c.passed).map((c) => c.key);
    expect(result.correct, `${result.feedback} ${JSON.stringify(failed)}`).toBe(true);
    expect(result.report, "relatório do harness").toBeDefined();
    const unknown = result.report!.cases.map((c) => c.key).filter((k) => !knownKeys(challenge).has(k));
    expect(unknown, "verificações sem texto no brief").toEqual([]);
    expect(result.output.trim()).toBe(challenge.expectedOutput.trim());
  });

  it.each(localized.filter((c) => STARTER_FAILS[c.id]).map((c) => [c.id, c] as const))(
    "%s: código inicial falha no defeito do desafio",
    async (id, challenge) => {
      const result = await worker.validate(challenge.starterCode, challenge, { answers: challenge.brief!.answerKey, lang });
      expect(result.correct).toBe(false);
      const failed = new Set(result.report!.cases.filter((c) => !c.passed).map((c) => c.key));
      for (const key of STARTER_FAILS[id]) expect(failed.has(key), key).toBe(true);
      for (const key of STARTER_PASSES[id] ?? []) expect(failed.has(key), key).toBe(false);
      const unknown = result.report!.cases.map((c) => c.key).filter((k) => !knownKeys(challenge).has(k));
      expect(unknown).toEqual([]);
    },
  );

  it.each(localized.filter((c) => c.brief!.questions?.length).map((c) => [c.id, c] as const))(
    "%s: resposta errada na análise reprova com o feedback da alternativa",
    async (_id, challenge) => {
      const { questions = [], answerKey = {} } = challenge.brief!;
      for (const question of questions) {
        const wrong =
          question.kind === "choice"
            ? question.options!.find((o) => o.id !== answerKey[question.id])!.id
            : "42";
        const answers = { ...answerKey, [question.id]: wrong };
        const result = await worker.validate(challenge.solution!, challenge, { answers, lang });
        expect(result.correct, question.id).toBe(false);
        const failed = result.report!.cases.filter((c) => !c.passed);
        expect(failed.map((c) => c.key), question.id).toEqual([question.id]);
        expect(failed[0].expected, "a resposta certa nunca sai do Python").toBeNull();
        const feedback = question.options?.find((o) => o.id === wrong)?.feedback;
        if (feedback) expect(summarizeReport(result.report!, challenge.brief, lang)).toContain(feedback);
      }
    },
  );

  it("leitura de código sem respostas não passa", async () => {
    const reading = localized.find((c) => getChallengeType(c) === "code-reading")!;
    const result = await worker.validate(reading.starterCode, reading, { answers: {}, lang });
    expect(result.correct).toBe(false);
    expect(result.report!.cases.every((c) => !c.passed && c.secret)).toBe(true);
  });
});
