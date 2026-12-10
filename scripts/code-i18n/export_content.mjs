// Exports the challenge and boss data (PT source + EN text overlays) to JSON,
// so the Python translation and validation steps can read them.
// Usage: node scripts/code-i18n/export_content.mjs <out.json>
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const lib = path.join(root, "client/src/lib");
const { build } = createRequire(path.join(root, "client/package.json"))("esbuild");
const out = process.argv[2] ?? path.join(root, "dist/code-i18n/content.json");

const entry = `
import { WORLDS } from "./challenges";
import * as bosses1 from "./bosses/blackbox_alpha";
import * as bosses2 from "./bosses/sentinel_condicoes";
import * as bosses3 from "./bosses/hydra_listas";
import * as bosses4 from "./bosses/chronos_loops";
import * as bosses5 from "./bosses/oraculo_funcoes";
import * as bosses6 from "./bosses/vault_dicionarios";
import * as bosses7 from "./bosses/titan_oop";
import * as bosses8 from "./bosses/kernel_panic";
import * as bosses9 from "./bosses/aurora_final";
import * as bosses10 from "./bosses/aurora_minibosses";
import { BOSSES_EN } from "./i18n/worlds_en";
import { STARTER_COMMENTS_EN } from "./i18n/starter_comments_en";
import { CHALLENGES_EN_1A } from "./i18n/challenges_en_1a";
import { CHALLENGES_EN_1B } from "./i18n/challenges_en_1b";
import { CHALLENGES_EN_2A } from "./i18n/challenges_en_2a";
import { CHALLENGES_EN_2B } from "./i18n/challenges_en_2b";
import { CHALLENGES_EN_DS1A } from "./i18n/challenges_en_ds1a";
import { CHALLENGES_EN_DS1B } from "./i18n/challenges_en_ds1b";
import { CHALLENGES_EN_DS2A } from "./i18n/challenges_en_ds2a";
import { CHALLENGES_EN_DS2B } from "./i18n/challenges_en_ds2b";
const challengesEn = { ...CHALLENGES_EN_1A, ...CHALLENGES_EN_1B, ...CHALLENGES_EN_2A, ...CHALLENGES_EN_2B,
  ...CHALLENGES_EN_DS1A, ...CHALLENGES_EN_DS1B, ...CHALLENGES_EN_DS2A, ...CHALLENGES_EN_DS2B };
const bosses = {};
const visit = (v) => {
  if (!v || typeof v !== "object") return;
  if (Array.isArray(v.acts) && typeof v.id === "string") { bosses[v.id] = v; return; }
  if (Array.isArray(v)) v.forEach(visit); else Object.values(v).forEach(visit);
};
[bosses1, bosses2, bosses3, bosses4, bosses5, bosses6, bosses7, bosses8, bosses9, bosses10].forEach(visit);
WORLDS.forEach((w) => w.boss && (bosses[w.boss.id] = w.boss));
export const content = {
  worlds: WORLDS.map((w) => ({ id: w.id, challenges: w.challenges, boss: w.boss?.id ?? null })),
  bosses,
  challengesEn,
  bossesEn: BOSSES_EN,
  starterCommentsEn: STARTER_COMMENTS_EN,
};
`;

const tmp = mkdtempSync(path.join(tmpdir(), "pq-export-"));
const bundle = path.join(tmp, "bundle.mjs");
try {
  await build({
    stdin: { contents: entry, resolveDir: lib, loader: "ts" },
    bundle: true, format: "esm", platform: "node", outfile: bundle, logLevel: "error",
    alias: { "@": path.join(root, "client/src") },
  });
  const { content } = await import(pathToFileURL(bundle).href);
  writeFileSync(out, JSON.stringify(content, null, 1));
  const n = content.worlds.reduce((s, w) => s + w.challenges.length, 0);
  console.log(`${n} challenges, ${Object.keys(content.bosses).length} bosses -> ${out}`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
