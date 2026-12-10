/**
 * Roda o WORKER_SCRIPT real de client/src/lib/pythonEngine.ts no Node, com o
 * Pyodide offline de client/public/pyodide — o mesmo runtime que o jogo usa.
 */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { QA_HARNESS_PY } from "../../client/src/lib/python/qaHarness";
import { parseQaReport, type QaReport } from "../../client/src/lib/modalities/report";

const here = path.dirname(fileURLToPath(import.meta.url));
const clientDir = path.resolve(here, "../../client");
const pyodideDir = path.join(clientDir, "public", "pyodide") + path.sep;

export type ChallengeUnderTest = {
  setupCode: string;
  testCode: string;
  expectedOutput: string;
  starterCode?: string;
};

export type Validation = {
  correct: boolean;
  feedback: string;
  output: string;
  executionFailed?: boolean;
  report?: QaReport;
};

export type ValidateOptions = { answers?: Record<string, string>; lang?: "pt" | "en" };

export type BossRun = {
  success: boolean;
  output: string;
  error?: string;
  results: { index: number; label: string; passed: boolean; error?: string }[];
};

export type PythonWorker = {
  validate: (userCode: string, challenge: ChallengeUnderTest, options?: ValidateOptions) => Promise<Validation>;
  run: (code: string, setupCode?: string) => Promise<{ success: boolean; output: string; error?: string }>;
  runBoss: (
    accumulatedSetup: string,
    userCode: string,
    objectives: { label: string; check: string }[],
  ) => Promise<BossRun>;
};

/** Extrai o WORKER_SCRIPT exatamente como o TypeScript o produz (resolve \` e \\). */
function loadWorkerScript(): string {
  const source = readFileSync(path.join(clientDir, "src/lib/pythonEngine.ts"), "utf8");
  const marker = "const WORKER_SCRIPT = `";
  const start = source.indexOf(marker);
  const end = start < 0 ? -1 : source.slice(start).search(/\r?\n`;\r?\n/);
  if (start < 0 || end < 0) {
    throw new Error("WORKER_SCRIPT não encontrado em pythonEngine.ts");
  }
  const body = source.slice(start + marker.length, start + end);
  // O script interpola o harness _quest (QA_HARNESS_PY), como no jogo.
  return new Function("QA_HARNESS_PY", "return `" + body + "\n`;")(QA_HARNESS_PY) as string;
}

export async function createPythonWorker(): Promise<PythonWorker> {
  const require = createRequire(import.meta.url);
  const g = globalThis as Record<string, unknown>;
  // pyodide.asm.js é carregado via vm no Node e espera estes globais.
  g.require = require;
  g.__dirname = pyodideDir;

  const self: Record<string, any> = {};
  const importScripts = () => {
    require(path.join(pyodideDir, "pyodide.js"));
    self.loadPyodide = g.loadPyodide;
  };
  new Function("self", "importScripts", loadWorkerScript())(self, importScripts);

  let nextId = 0;
  const call = <T>(type: string, payload: object) =>
    new Promise<T>((resolve, reject) => {
      self.postMessage = (msg: { result?: T; error?: string }) =>
        msg.error ? reject(new Error(msg.error)) : resolve(msg.result as T);
      self.onmessage({
        data: { id: ++nextId, type, payload: { lang: "pt", ...payload, localBaseUrl: pyodideDir } },
      });
    });

  await call("INIT", {});
  return {
    validate: async (userCode, challenge, options = {}) => {
      const result = await call<Omit<Validation, "report"> & { report?: string }>("VALIDATE_CHALLENGE", {
        userCode,
        challenge,
        answers: options.answers ?? {},
        starterCode: challenge.starterCode ?? "",
        lang: options.lang ?? "pt",
      });
      return { ...result, report: parseQaReport(result.report) };
    },
    run: (code, setupCode = "") => call("RUN_CODE", { code, setupCode }),
    runBoss: (accumulatedSetup, userCode, objectives) =>
      call<BossRun>("RUN_BOSS", { accumulatedSetup, userCode, objectives }),
  };
}
