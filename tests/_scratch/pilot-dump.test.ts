import { beforeAll, it } from "vitest";
import { writeFileSync } from "node:fs";
import { WORLDS } from "../../client/src/lib/challenges";
import { createPythonWorker, type PythonWorker } from "../challenges/pyodide-worker";

let worker: PythonWorker;
beforeAll(async () => { worker = await createPythonWorker(); });

it("dump", async () => {
  const pilots = WORLDS.flatMap((w) => w.challenges).filter((c) => c.challengeType);
  const out: Record<string, unknown> = {};
  for (const c of pilots) {
    const answers = c.brief?.answerKey ?? {};
    const sol = await worker.validate(c.solution!, c, { answers });
    const starter = await worker.validate(c.starterCode, c, { answers: {} });
    const solOut = await worker.run(c.solution!, c.setupCode);
    out[c.id] = {
      type: c.challengeType,
      solution: { correct: sol.correct, feedback: sol.feedback, failed: sol.report?.cases.filter((x) => !x.passed), metrics: sol.report?.metrics },
      runOutput: solOut,
      starter: { correct: starter.correct, feedback: starter.feedback, failedKeys: starter.report?.cases.filter((x) => !x.passed).map((x) => x.key), metrics: starter.report?.metrics, tests: starter.report?.tests },
    };
  }
  writeFileSync("C:/Users/thiag/AppData/Local/Temp/claude/s/069447058503/scratchpad/pilot-dump.json", JSON.stringify(out, null, 1));
}, 300_000);
