// Runs challenge solutions and boss reference code through the game's Pyodide
// runtime, following the same steps as the worker in client/src/lib/pythonEngine.ts.
// Usage: node scripts/code-i18n/validate.mjs <cases.json> <results.json>
// cases: [{ id, kind: "challenge", setup, code, test, answers?, starter? }
//         | { id, kind: "boss", setup, code, checks: [string] }]
// answers and starter feed the _quest harness of non-coding challenges
// (analysis answers and the original code that refactoring checks compare against).
import { cpSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
// client/ is "type": "module", which breaks Pyodide's CommonJS loader under Node,
// so the runtime is copied to a folder marked as CommonJS.
const pyodideDir = path.join(root, "dist/code-i18n/pyodide") + path.sep;
if (!existsSync(path.join(pyodideDir, "pyodide.js"))) {
  cpSync(path.join(root, "client/public/pyodide"), pyodideDir, { recursive: true });
  writeFileSync(path.join(pyodideDir, "package.json"), '{ "type": "commonjs" }\n');
}
const [casesPath, resultsPath] = process.argv.slice(2);

// The Python prelude the worker runs once after loading Pyodide.
const engine = readFileSync(path.join(root, "client/src/lib/pythonEngine.ts"), "utf8");
const preludeStart = engine.indexOf("import sys, io, types, importlib.abc");
const preludeEnd = engine.indexOf("_INITIAL_GLOBALS = set(globals().keys())");
const prelude = engine.slice(preludeStart, engine.indexOf("\n", preludeEnd));
if (preludeStart < 0 || preludeEnd < 0) throw new Error("Python prelude not found in pythonEngine.ts");

const MOCKED = ["scipy", "matplotlib", "sklearn", "statsmodels", "seaborn", "tensorflow", "torch",
  "transformers", "nltk", "spacy", "sentence_transformers", "prophet", "openai", "anthropic",
  "langchain", "tiktoken"];
const mockedLine = new RegExp(`^\\s*(?:import|from)\\s+(?:${MOCKED.join("|")})(?:\\b|\\.)`, "i");
const stripMocked = (code, hasSetup) =>
  hasSetup ? code.split(/\r?\n/).filter((l) => !mockedLine.test(l)).join("\n") : code;

// pyodide.js is a UMD bundle: under Node it registers loadPyodide on globalThis.
createRequire(import.meta.url)(path.join(pyodideDir, "pyodide.js"));
const { loadPyodide } = globalThis;
// The _quest harness (client/src/lib/python/qaHarness.ts), installed as the worker does.
const harnessFile = readFileSync(path.join(root, "client/src/lib/python/qaHarness.ts"), "utf8");
const harnessStart = harnessFile.indexOf("String.raw`") + "String.raw`".length;
const harnessEnd = harnessFile.lastIndexOf("`;");
if (harnessStart < "String.raw`".length || harnessEnd < harnessStart) throw new Error("QA harness not found in qaHarness.ts");
const harness = harnessFile.slice(harnessStart, harnessEnd);

const py = await loadPyodide({ indexURL: pyodideDir, stdout: () => {}, stderr: () => {} });
await py.runPythonAsync(prelude);
const installQuest = py.globals.get("_install_quest");
installQuest(harness);
installQuest.destroy();

const lastLine = (e) => String(e?.message ?? e).trim().split("\n").pop();

async function runChallenge(c) {
  await py.runPythonAsync("_reset_globals()");
  const hasSetup = Boolean(c.setup && c.setup.trim());
  await py.loadPackagesFromImports(stripMocked(hasSetup ? `${c.setup}\n${c.code}` : c.code, hasSetup), { messageCallback: () => {} });
  if (hasSetup) {
    await py.runPythonAsync(c.setup);
    await py.runPythonAsync("_activate_mock_bridge()");
  }
  try {
    await py.runPythonAsync(c.code);
  } catch (e) {
    return { ok: false, stage: "run", error: lastLine(e) };
  }
  const output = await py.runPythonAsync("sys.stdout.getvalue()");
  py.globals.set("output", output);
  py.globals.set("code", c.code);
  await py.runPythonAsync("code = _strip_comments(code)");
  const beginChecks = py.globals.get("_begin_checks");
  beginChecks(JSON.stringify({ answers: c.answers ?? {}, starter: c.starter ?? "" }));
  beginChecks.destroy();
  try {
    await py.runPythonAsync(c.test);
    return { ok: true, output };
  } catch (e) {
    return { ok: false, stage: "test", error: lastLine(e), output };
  }
}

async function runBoss(c) {
  await py.runPythonAsync("_reset_globals()");
  const full = `${c.setup}\n${c.code}`;
  await py.loadPackagesFromImports(full, { messageCallback: () => {} });
  try {
    await py.runPythonAsync(full);
  } catch (e) {
    return { ok: false, stage: "run", error: lastLine(e) };
  }
  const output = await py.runPythonAsync("sys.stdout.getvalue()");
  py.globals.set("output", output);
  py.globals.set("code", c.code);
  await py.runPythonAsync("code = _strip_comments(code)");
  const failed = [];
  for (const [i, check] of c.checks.entries()) {
    try {
      if (!(await py.runPythonAsync(`bool(${check})`))) failed.push(i);
    } catch (e) {
      failed.push(`${i}: ${lastLine(e)}`);
    }
  }
  return failed.length ? { ok: false, stage: "checks", failed, output } : { ok: true, output };
}

const cases = JSON.parse(readFileSync(casesPath, "utf8"));
const results = {};
let ok = 0;
for (const c of cases) {
  try {
    results[c.id] = c.kind === "boss" ? await runBoss(c) : await runChallenge(c);
  } catch (e) {
    results[c.id] = { ok: false, stage: "harness", error: lastLine(e) };
  }
  if (results[c.id].ok) ok++;
}
writeFileSync(resultsPath, JSON.stringify(results, null, 1));
console.log(`${ok}/${cases.length} passed`);
for (const [id, r] of Object.entries(results)) {
  if (!r.ok) console.log(`FAIL ${id} [${r.stage}] ${r.error ?? JSON.stringify(r.failed)}`);
}
