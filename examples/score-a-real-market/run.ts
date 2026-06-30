/**
 * Centerpiece: score an agent's recorded convictions against real market outcomes — calibration, edge
 * over the market-implied probability, and a risk-adjusted track record — WITHOUT placing a trade and
 * WITHOUT any geo-restricted call.
 *
 *   npm run score
 *
 * Data:
 *   - agent-decisions.json          illustrative agent ledger (conviction + market price it observed).
 *   - fixtures/captured-resolutions.json   REAL Jupiter Predict outcomes, if the operator has captured
 *                                          them (`npm run capture-market` from a permitted region);
 *   - fixtures/sample-resolutions.json     else a clearly-labeled SYNTHETIC sample so this runs offline.
 *
 * The scoring math (src/calibration.ts) is pure and makes no network calls — this is what lets the
 * read-only path run globally.
 */

import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { scoreCalibration, toScoredDecision, type ScoredDecision } from "../../src/calibration.js";

const here = dirname(fileURLToPath(import.meta.url));

interface AgentDecision {
  marketId: string;
  question: string;
  side: "yes" | "no";
  conviction: number;
  marketYesPriceUsdMicro: number;
}
interface Resolution {
  marketId: string;
  result: "yes" | "no";
}
interface Fixture {
  provenance: { source: string; capturedAt: string; note: string };
  markets: Resolution[];
}

const capturedPath = join(here, "fixtures", "captured-resolutions.json");
const samplePath = join(here, "fixtures", "sample-resolutions.json");
const resolutionsPath = existsSync(capturedPath) ? capturedPath : samplePath;

const decisionsFile = JSON.parse(await readFile(join(here, "agent-decisions.json"), "utf8")) as { decisions: AgentDecision[] };
const fixture = JSON.parse(await readFile(resolutionsPath, "utf8")) as Fixture;

const isReal = fixture.provenance.source === "jupiter-predict";
console.log("─".repeat(72));
console.log(isReal ? "OUTCOMES: REAL Jupiter Predict resolutions" : "OUTCOMES: SYNTHETIC SAMPLE (not real)");
console.log(`source=${fixture.provenance.source} capturedAt=${fixture.provenance.capturedAt}`);
if (!isReal) console.log("note: " + fixture.provenance.note);
console.log("agent decisions: ILLUSTRATIVE (example of what an accountable agent records)");
console.log("─".repeat(72));

const resultById = new Map(fixture.markets.map((m) => [m.marketId, m.result]));
const scored: ScoredDecision[] = [];
let skipped = 0;
for (const d of decisionsFile.decisions) {
  const result = resultById.get(d.marketId);
  if (result !== "yes" && result !== "no") {
    skipped++;
    continue;
  }
  scored.push(toScoredDecision({ side: d.side, conviction: d.conviction, marketYesPriceUsdMicro: d.marketYesPriceUsdMicro, result }));
}

if (scored.length === 0) {
  console.error("No agent decisions matched a resolved market. Nothing to score.");
  process.exit(1);
}

const report = scoreCalibration(scored);
const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
const n4 = (x: number) => x.toFixed(4);

console.log(`\nScored ${report.n} resolved decisions (${skipped} unresolved/unmatched skipped).\n`);
console.log(`Brier (agent)        ${n4(report.brierAgent)}   (lower is better; 0 = perfect)`);
console.log(`Brier (market)       ${n4(report.brierMarket)}`);
console.log(`Edge over market     ${report.edgeOverMarket >= 0 ? "+" : ""}${n4(report.edgeOverMarket)}   (>0 ⇒ agent beat the market-implied probability)`);
console.log(`Brier skill score    ${n4(report.brierSkillScore)}   (vs 0.5 baseline; 1 = perfect, 0 = no skill)`);
console.log(`Hit rate             ${pct(report.hitRate)}`);
console.log(`Track record (Sharpe ${report.sharpe === null ? "n/a" : report.sharpe.toFixed(3)})   mean per-bet return ${n4(report.meanReturn)}`);

console.log(`\nReliability (are stated convictions honest?)`);
console.log(`  bin        n   predicted   observed`);
for (const b of report.reliability) {
  console.log(`  [${b.lower.toFixed(1)},${b.upper.toFixed(1)})  ${String(b.count).padStart(2)}     ${pct(b.meanPredicted).padStart(6)}     ${pct(b.observedFrequency).padStart(6)}`);
}
console.log("\nNo trade was placed and no geo-restricted endpoint was called.");
