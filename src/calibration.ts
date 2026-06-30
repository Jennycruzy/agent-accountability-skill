/**
 * Outcome-grounded calibration scoring — the differentiator.
 *
 * Given decisions the agent committed to (each with a conviction) and the REAL resolved outcomes, plus
 * the market-implied probability at decision time, this computes whether the agent is actually any good:
 *
 *  - Brier score: calibration / accuracy of the probabilities (lower is better, 0 = perfect).
 *  - Edge over market: how much the agent's Brier beats the market-implied Brier (positive = skill).
 *  - Reliability bins: are stated 70% convictions right ~70% of the time?
 *  - Track record (per-bet Sharpe): risk-adjusted performance of betting the agent's side at the
 *    market-implied price, settling each winning contract at $1.
 *
 * This module is PURE: no network, no clock, no randomness. It runs anywhere on a resolved dataset, so
 * the scoring path is global and never touches the geo-blocked Jupiter Predict API. Fetching outcomes is
 * a separate concern (jupiter.ts); scoring only consumes them.
 */

/** Jupiter Predict price unit: 1,000,000 micro-USD = $1.00 (verified — see VERIFICATION_LEDGER.md §3.3). */
export const USD_MICRO = 1_000_000;

/** One decision paired with the realized outcome and the market's view at decision time. */
export interface ScoredDecision {
  /** Probability the AGENT assigned to YES (side-normalized: for a "no" view, 1 - conviction). */
  pAgentYes: number;
  /** Market-implied probability of YES at decision time (buyYesPriceUsd / 1e6). */
  pMarketYes: number;
  /** Realized outcome: 1 if the event resolved YES, 0 if NO. */
  outcomeYes: 0 | 1;
}

export interface CalibrationBin {
  /** Lower edge of the probability bucket, e.g. 0.7 for the [0.7, 0.8) bin. */
  lower: number;
  upper: number;
  count: number;
  /** Mean predicted probability in this bin. */
  meanPredicted: number;
  /** Observed YES frequency in this bin (what calibration compares against meanPredicted). */
  observedFrequency: number;
}

export interface CalibrationReport {
  n: number;
  /** Mean Brier score of the agent's probabilities. Range [0,1], lower is better. */
  brierAgent: number;
  /** Mean Brier score of the market-implied probabilities over the same decisions. */
  brierMarket: number;
  /**
   * Edge over market = brierMarket - brierAgent. Positive ⇒ the agent's probabilities were more
   * accurate than the market's. This is the "did it beat the benchmark" number.
   */
  edgeOverMarket: number;
  /** Brier skill score vs an uninformed 0.5 baseline: 1 - brierAgent/0.25. 1 = perfect, 0 = no skill. */
  brierSkillScore: number;
  /** Fraction of decisions whose more-likely side matched the outcome. */
  hitRate: number;
  /**
   * Per-bet Sharpe of betting the agent's side at the market price (unit stake), settling winners at $1.
   * null when fewer than 2 decisions or zero return variance (undefined risk-adjustment).
   */
  sharpe: number | null;
  /** Mean per-bet return under the same betting model. */
  meanReturn: number;
  reliability: CalibrationBin[];
}

function brier(p: number, outcome: 0 | 1): number {
  return (p - outcome) ** 2;
}

function assertProb(p: number, label: string): void {
  if (typeof p !== "number" || !Number.isFinite(p) || p < 0 || p > 1) {
    throw new Error(`${label} must be a probability in [0,1], got ${String(p)}`);
  }
}

/**
 * Per-bet return of betting one unit on the agent's side at the market-implied price.
 * If the agent's side is the realized outcome, a $1-settling contract bought at price `p` returns
 * (1/p - 1); otherwise it returns -1 (stake lost). Uses market price as the entry — no trade is placed.
 */
function betReturn(d: ScoredDecision): number {
  const agentSaysYes = d.pAgentYes >= 0.5;
  const entryPrice = agentSaysYes ? d.pMarketYes : 1 - d.pMarketYes;
  // Degenerate market prices (0 or 1) carry no tradable edge; treat as zero return rather than infinite.
  if (entryPrice <= 0 || entryPrice >= 1) return 0;
  const won = (agentSaysYes && d.outcomeYes === 1) || (!agentSaysYes && d.outcomeYes === 0);
  return won ? 1 / entryPrice - 1 : -1;
}

function reliabilityBins(decisions: readonly ScoredDecision[], binCount = 10): CalibrationBin[] {
  const bins: CalibrationBin[] = [];
  for (let b = 0; b < binCount; b++) {
    const lower = b / binCount;
    const upper = (b + 1) / binCount;
    const inBin = decisions.filter((d) => {
      // Last bin is closed on the right so p === 1 lands somewhere.
      return b === binCount - 1 ? d.pAgentYes >= lower && d.pAgentYes <= upper : d.pAgentYes >= lower && d.pAgentYes < upper;
    });
    if (inBin.length === 0) continue;
    const meanPredicted = inBin.reduce((s, d) => s + d.pAgentYes, 0) / inBin.length;
    const observedFrequency = inBin.reduce((s, d) => s + d.outcomeYes, 0) / inBin.length;
    bins.push({ lower, upper, count: inBin.length, meanPredicted, observedFrequency });
  }
  return bins;
}

export function scoreCalibration(decisions: readonly ScoredDecision[]): CalibrationReport {
  if (decisions.length === 0) {
    throw new Error("scoreCalibration: need at least one resolved decision");
  }
  for (const [i, d] of decisions.entries()) {
    assertProb(d.pAgentYes, `decision[${i}].pAgentYes`);
    assertProb(d.pMarketYes, `decision[${i}].pMarketYes`);
    if (d.outcomeYes !== 0 && d.outcomeYes !== 1) {
      throw new Error(`decision[${i}].outcomeYes must be 0 or 1, got ${String(d.outcomeYes)}`);
    }
  }

  const n = decisions.length;
  const brierAgent = decisions.reduce((s, d) => s + brier(d.pAgentYes, d.outcomeYes), 0) / n;
  const brierMarket = decisions.reduce((s, d) => s + brier(d.pMarketYes, d.outcomeYes), 0) / n;
  const hits = decisions.filter((d) => (d.pAgentYes >= 0.5 ? d.outcomeYes === 1 : d.outcomeYes === 0)).length;

  const returns = decisions.map(betReturn);
  const meanReturn = returns.reduce((s, r) => s + r, 0) / n;
  let sharpe: number | null = null;
  if (n >= 2) {
    const variance = returns.reduce((s, r) => s + (r - meanReturn) ** 2, 0) / (n - 1);
    const sd = Math.sqrt(variance);
    sharpe = sd > 0 ? meanReturn / sd : null;
  }

  return {
    n,
    brierAgent,
    brierMarket,
    edgeOverMarket: brierMarket - brierAgent,
    brierSkillScore: 1 - brierAgent / 0.25,
    hitRate: hits / n,
    sharpe,
    meanReturn,
    reliability: reliabilityBins(decisions),
  };
}

/** Convenience: build a ScoredDecision from raw agent/market/resolution values, side-normalizing. */
export function toScoredDecision(args: {
  side: "yes" | "no";
  conviction: number;
  marketYesPriceUsdMicro: number;
  result: "yes" | "no";
}): ScoredDecision {
  const pAgentYes = args.side === "yes" ? args.conviction : 1 - args.conviction;
  const pMarketYes = args.marketYesPriceUsdMicro / USD_MICRO;
  return { pAgentYes, pMarketYes, outcomeYes: args.result === "yes" ? 1 : 0 };
}
