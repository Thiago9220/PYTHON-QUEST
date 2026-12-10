// Builds validation cases from what the game itself serves in English (getLocalizedWorld),
// and reports translations whose fingerprint no longer matches the Portuguese code.
// Usage: node scripts/code-i18n/check_runtime.mjs  (then validate.mjs on runtime_cases.json)
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const lib = path.join(root, "client/src/lib");
const work = path.join(root, "dist/code-i18n");
const { build } = createRequire(path.join(root, "client/package.json"))("esbuild");

const entry = `
import { WORLDS } from "./challenges";
import { getLocalizedWorld } from "./i18n/localize";
import { CHALLENGE_CODE_EN, BOSS_CODE_EN, fingerprint, challengeSource, bossSource } from "./i18n/challenge_code_en";
export { WORLDS, getLocalizedWorld, CHALLENGE_CODE_EN, BOSS_CODE_EN, fingerprint, challengeSource, bossSource };
`;
const tmp = mkdtempSync(path.join(tmpdir(), "pq-runtime-"));
try {
  await build({
    stdin: { contents: entry, resolveDir: lib, loader: "ts" },
    bundle: true, format: "esm", platform: "node", outfile: path.join(tmp, "b.mjs"), logLevel: "error",
    alias: { "@": path.join(root, "client/src") },
    define: { "import.meta.env.DEV": "false" },
  });
  const m = await import(pathToFileURL(path.join(tmp, "b.mjs")).href);
  const en = JSON.parse(readFileSync(path.join(work, "en.json"), "utf8"));
  const stale = [];
  const cases = [];
  for (const world of m.WORLDS) {
    for (const c of world.challenges) {
      const code = m.CHALLENGE_CODE_EN[c.id];
      if (!code || code.source !== m.fingerprint(m.challengeSource(c))) stale.push(c.id);
    }
    if (world.boss) {
      const b = m.BOSS_CODE_EN[world.boss.id];
      if (!b || b.source !== m.fingerprint(m.bossSource(world.boss.acts))) stale.push(world.boss.id);
    }
    const loc = m.getLocalizedWorld(world, "en");
    for (const c of loc.challenges) {
      if (c.solution) {
        cases.push({
          id: c.id, kind: "challenge", setup: c.setupCode, code: c.solution, test: c.testCode,
          answers: c.brief?.answerKey ?? {}, starter: c.starterCode ?? "",
        });
      }
    }
    if (loc.boss) {
      const refs = en.bosses[loc.boss.id]._refs;
      loc.boss.acts.forEach((act, i) => cases.push({
        id: `${loc.boss.id}#${i}`, kind: "boss",
        setup: loc.boss.acts.slice(0, i + 1).map((a) => a.setupCode).join("\n"),
        code: refs.slice(0, i + 1).join("\n"),
        checks: act.objectives.map((o) => o.check),
      }));
    }
  }
  writeFileSync(path.join(work, "runtime_cases.json"), JSON.stringify(cases));
  console.log(`${cases.length} cases from the English runtime; stale translations: ${stale.length ? stale.join(", ") : "none"}`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
