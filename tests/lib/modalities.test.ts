/**
 * Modalidades de desafio (depuração, logs, investigação, dados, refatoração,
 * leitura, testes e desempenho): integridade do conteúdo, paridade PT/EN,
 * compatibilidade com o progresso salvo e utilitários da interface.
 */
import { describe, expect, it } from "vitest";
import { WORLDS } from "../../client/src/lib/challenges";
import { getLocalizedChallenge } from "../../client/src/lib/i18n/localize";
import { diffLines } from "../../client/src/lib/modalities/diff";
import {
  extractSetupFiles,
  parseCsv,
  parseLog,
  parseLogLine,
  pyWriteFile,
  setupSourceWithoutFiles,
} from "../../client/src/lib/modalities/evidence";
import {
  buildStudyAnswer,
  getChallengeType,
  getModality,
  hasQuestions,
  MODALITIES,
} from "../../client/src/lib/modalities/registry";
import { describeCase, parseQaReport, summarizeReport, type QaReport } from "../../client/src/lib/modalities/report";
import type { Challenge, ChallengeBrief, ChallengeType } from "../../client/src/lib/types";

const challenges = WORLDS.flatMap((world) => world.challenges);
const order = new Map(challenges.map((challenge, i) => [challenge.id, i]));
const modalityChallenges = challenges.filter((c) => getChallengeType(c) !== "coding");

describe("desafios-piloto", () => {
  it("há pelo menos um desafio de cada modalidade", () => {
    const types = new Set(modalityChallenges.map(getChallengeType));
    const expected = (Object.keys(MODALITIES) as ChallengeType[]).filter((t) => t !== "coding");
    expect([...types].sort()).toEqual(expected.sort());
  });

  it.each(modalityChallenges.map((c) => [c.id, c] as const))("%s tem brief completo", (_id, challenge) => {
    const brief = challenge.brief!;
    expect(brief, "brief").toBeDefined();
    expect(brief.learningObjectives.length).toBeGreaterThan(0);
    expect(brief.debrief.length).toBeGreaterThan(200);
    expect(brief.consequence.title && brief.consequence.message).toBeTruthy();
    expect(challenge.solution, "solução de referência").toBeTruthy();
    expect(Object.keys(brief.checks).length).toBeGreaterThan(0);
  });

  it.each(modalityChallenges.map((c) => [c.id, c] as const))(
    "%s: pré-requisitos existem e vêm antes na campanha",
    (_id, challenge) => {
      for (const id of challenge.brief!.prerequisites) {
        expect(order.has(id), id).toBe(true);
        expect(order.get(id)!, id).toBeLessThan(order.get(challenge.id)!);
      }
    },
  );

  it.each(modalityChallenges.map((c) => [c.id, c] as const))(
    "%s: três dicas progressivas (conceito, onde olhar, específica)",
    (_id, challenge) => {
      expect(challenge.hints).toHaveLength(3);
      const costs = challenge.hints.map((h) => h.cost);
      expect(costs).toEqual([...costs].sort((a, b) => a - b));
    },
  );

  it.each(modalityChallenges.filter(hasQuestions).map((c) => [c.id, c] as const))(
    "%s: gabarito cobre todas as perguntas com opções válidas",
    (_id, challenge) => {
      const { questions = [], answerKey = {} } = challenge.brief!;
      expect(Object.keys(answerKey).sort()).toEqual(questions.map((q) => q.id).sort());
      for (const question of questions) {
        if (question.kind === "choice") {
          expect(question.options?.map((o) => o.id), question.id).toContain(answerKey[question.id]);
          // Toda alternativa errada explica por que está errada, exceto classificações curtas.
          if (!question.group) {
            const wrong = question.options!.filter((o) => o.id !== answerKey[question.id]);
            expect(wrong.every((o) => o.feedback), question.id).toBe(true);
          }
        }
      }
    },
  );

  it("o editor de leitura de código não aceita edição e esconde a saída antes da resposta", () => {
    const reading = modalityChallenges.find((c) => getChallengeType(c) === "code-reading")!;
    expect(getModality(reading)).toMatchObject({ editor: "read", showOutputBeforeSuccess: false });
    expect(reading.solution?.trim()).toBe(reading.starterCode.trim());
  });
});

describe("paridade PT/EN do brief", () => {
  const shape = (brief: ChallengeBrief) => ({
    prerequisites: brief.prerequisites,
    objectives: brief.learningObjectives.length,
    evidence: brief.evidence?.map((e) => [e.id, e.kind, "rows" in e ? e.rows.map((r) => r.ok) : null]),
    questions: brief.questions?.map((q) => [q.id, q.kind, q.group ?? null, q.options?.map((o) => o.id) ?? null]),
    answerKey: brief.answerKey,
    checks: Object.keys(brief.checks).sort(),
  });

  it.each(modalityChallenges.map((c) => [c.id, c] as const))("%s", (_id, challenge) => {
    const en = getLocalizedChallenge(challenge, "en");
    expect(en.brief, "brief em inglês").not.toBe(challenge.brief);
    expect(shape(en.brief!)).toEqual(shape(challenge.brief!));
  });

  it.each(modalityChallenges.map((c) => [c.id, c] as const))("%s: arquivos de evidência existem nos dois idiomas", (_id, challenge) => {
    for (const lang of ["pt", "en"] as const) {
      const localized = getLocalizedChallenge(challenge, lang);
      const files = extractSetupFiles(localized.setupCode);
      for (const item of localized.brief!.evidence ?? []) {
        if (item.kind === "logs" || item.kind === "table") {
          expect(files[item.file], `${lang}: ${item.file}`).toBeTruthy();
        }
      }
    }
  });

  it("usa o código em inglês gerado pelo pipeline", () => {
    const pilot = getLocalizedChallenge(challenges.find((c) => c.id === "ds-pandas-22")!, "en");
    expect(pilot.setupCode).toContain("dispatches.csv");
    expect(pilot.solution).toContain("def audit(dispatches, deliveries):");
  });
});

describe("compatibilidade com o progresso salvo", () => {
  // [XP exigido, nº de desafios, XP total]: desafios foram transformados no lugar,
  // com o mesmo id e a mesma recompensa, então nada muda para quem já jogou.
  const SNAPSHOT: Record<string, [number, number, number]> = {
    "vila-variaveis": [0, 30, 9330],
    "vale-condicoes": [8500, 30, 21230],
    "ninho-listas": [27500, 30, 11610],
    "montanha-loops": [38000, 30, 23590],
    "floresta-funcoes": [59000, 20, 15050],
    "cripta-dicionarios": [72500, 20, 9540],
    "fortaleza-oop": [81500, 20, 16800],
    "bunker-excecoes": [96500, 20, 11900],
    "refinaria-dados": [0, 30, 19150],
    "sala-comando-visual": [17000, 30, 20000],
    "laboratorio-neural": [35000, 30, 25800],
    "nucleo-sintetico": [58500, 30, 32100],
    "camara-probabilidades": [87500, 30, 24550],
    "cronograma-temporal": [109500, 30, 27050],
    "sintetizador-linguagem": [134000, 30, 26900],
    "oraculo-generativo": [158000, 30, 30000],
  };

  it("mantém requisitos de desbloqueio, quantidade de desafios e XP de cada setor", () => {
    const current = Object.fromEntries(
      WORLDS.map((w) => [w.id, [w.unlockRequirement, w.challenges.length, w.challenges.reduce((s, c) => s + c.xpReward, 0)]]),
    );
    expect(current).toEqual(SNAPSHOT);
  });

  it("não repete ids de desafio", () => {
    expect(new Set(challenges.map((c) => c.id)).size).toBe(challenges.length);
  });
});

describe("evidências", () => {
  const setup = `import pandas as pd\n${pyWriteFile("a.csv", "x,y\n1,\n2,3\n")}\n${pyWriteFile("app.log", "06:00:01 INFO  ok\n")}\nclass C:\n    pass\n_qa.keep('C', C)`;

  it("lê os arquivos escritos no setup", () => {
    expect(extractSetupFiles(setup)).toEqual({ "a.csv": "x,y\n1,\n2,3\n", "app.log": "06:00:01 INFO  ok\n" });
  });

  it("mostra o código sob teste sem arquivos nem chamadas ao harness", () => {
    expect(setupSourceWithoutFiles(setup)).toBe("import pandas as pd\n\nclass C:\n    pass");
  });

  it("recusa conteúdo que quebraria a string Python", () => {
    expect(() => pyWriteFile("x", "a'''b")).toThrow();
    expect(() => pyWriteFile("x", "a\\nb")).toThrow();
  });

  it("interpreta CSV com células vazias como nulas", () => {
    expect(parseCsv("lote,qtd\nL-1,\nL-2,5\n")).toEqual({ columns: ["lote", "qtd"], rows: [["L-1", null], ["L-2", "5"]] });
  });

  it("separa hora, nível e mensagem das linhas de log", () => {
    expect(parseLogLine("06:00:03 ERROR order R-302 failed: KeyError: 'batch'", 4)).toEqual({
      number: 4,
      raw: "06:00:03 ERROR order R-302 failed: KeyError: 'batch'",
      time: "06:00:03",
      level: "ERROR",
      message: "order R-302 failed: KeyError: 'batch'",
    });
    expect(parseLogLine("sem formato", 1)).toEqual({ number: 1, raw: "sem formato", message: "sem formato" });
    expect(parseLog("a\n\nb\n").map((l) => l.number)).toEqual([1, 2]);
  });
});

describe("diferença de código", () => {
  it("marca linhas removidas e adicionadas", () => {
    expect(diffLines("a\nb\nc\n", "a\nx\nc")).toEqual([
      { kind: "same", text: "a" },
      { kind: "removed", text: "b" },
      { kind: "added", text: "x" },
      { kind: "same", text: "c" },
    ]);
  });

  it("degrada para remover/adicionar tudo em códigos enormes", () => {
    const lines = diffLines("a\nb", "c\nd", 1);
    expect(lines.map((l) => l.kind)).toEqual(["removed", "removed", "added", "added"]);
  });
});

describe("relatório das verificações", () => {
  const brief: ChallengeBrief = {
    learningObjectives: ["x"],
    prerequisites: [],
    questions: [
      {
        id: "cause",
        kind: "choice",
        prompt: "Qual a causa?",
        options: [
          { id: "a", label: "A", feedback: "A não explica o histórico." },
          { id: "b", label: "B" },
        ],
      },
    ],
    checks: {
      sample: { label: "Amostra", hint: "Confira o limite.", review: "operadores" },
      hidden: { label: "Casos ocultos" },
      loop: { label: "Laço" },
    },
    consequence: { title: "t", message: "m" },
    debrief: "d",
  };

  it("aceita só relatórios com conteúdo", () => {
    expect(parseQaReport("")).toBeUndefined();
    expect(parseQaReport("{bad json")).toBeUndefined();
    expect(parseQaReport('{"cases": [], "metrics": [], "tests": []}')).toBeUndefined();
    expect(parseQaReport({ cases: [{ key: "a", passed: true }], metrics: [], tests: [] })?.cases).toHaveLength(1);
  });

  it("explica a primeira falha com esperado, obtido, dica e conceito", () => {
    const report: QaReport = {
      cases: [
        { key: "sample", passed: false, observed: "NEGADO", expected: "LIBERADO" },
        { key: "hidden", passed: false, hidden: true, observed: "x", expected: "y" },
      ],
      metrics: [],
      tests: [],
    };
    expect(summarizeReport(report, brief, "pt")).toBe(
      "0 de 2 verificações passaram. Falhou: Amostra (esperado LIBERADO, obtido NEGADO). Confira o limite. Revise: operadores.",
    );
  });

  it("não mostra dados de casos ocultos nem a resposta certa", () => {
    const report: QaReport = {
      cases: [
        { key: "sample", passed: true },
        { key: "hidden", passed: false, hidden: true, observed: "x", expected: "y" },
      ],
      metrics: [],
      tests: [],
    };
    expect(summarizeReport(report, brief, "en")).toBe("1 of 2 checks passed. Failed: Casos ocultos.");
    const answer = { key: "cause", passed: false, secret: true, observed: "a", expected: null };
    expect(describeCase(answer, brief)).toEqual({ label: "Qual a causa?", hint: "A não explica o histórico.", review: undefined });
  });

  it("traduz o limite de passos como provável loop infinito", () => {
    const report: QaReport = { cases: [{ key: "loop", passed: false, error: "StepLimit" }], metrics: [], tests: [] };
    expect(summarizeReport(report, brief, "pt")).toContain("provável loop infinito");
  });
});

describe("Modo Estudo", () => {
  it("inclui as respostas da análise junto da solução", () => {
    const reading = modalityChallenges.find((c) => getChallengeType(c) === "code-reading") as Challenge;
    const study = buildStudyAnswer(reading, "pt");
    expect(study.startsWith("# Respostas\n")).toBe(true);
    for (const question of reading.brief!.questions!) expect(study).toContain(question.prompt);
    expect(study).toContain(reading.solution!.trim());
  });

  it("mantém a solução sozinha em desafios de programação", () => {
    const coding = challenges.find((c) => getChallengeType(c) === "coding" && c.solution)!;
    expect(buildStudyAnswer(coding, "pt")).toBe(coding.solution);
  });
});
