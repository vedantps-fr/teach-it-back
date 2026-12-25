// Runs the gated real-model evaluation (downloads all-MiniLM-L6-v2 on first run).
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const vitest = path.join(root, "node_modules", "vitest", "vitest.mjs");
const res = spawnSync(process.execPath, [vitest, "run", "src/engine/real.eval.test.ts"], {
  cwd: root,
  stdio: "inherit",
  env: { ...process.env, EVAL_REAL: "1" },
});
process.exit(res.status ?? 1);
