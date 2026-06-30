import { describe, it, expect } from "vitest";
import { scoreCalibration, toScoredDecision, type ScoredDecision } from "../src/calibration.js";

describe("calibration scoring", () => {
  it("a perfect forecaster has Brier 0 and skill score 1", () => {
    const decisions: ScoredDecision[] = [
      { pAgentYes: 1, pMarketYes: 0.5, outcomeYes: 1 },
      { pAgentYes: 0, pMarketYes: 0.5, outcomeYes: 0 },
    ];
    const r = scoreCalibration(decisions);
    expect(r.brierAgent).toBeCloseTo(0, 10);
    expect(r.brierSkillScore).toBeCloseTo(1, 10);
    expect(r.hitRate).toBe(1);
  });

  it("computes Brier on a known hand example", () => {
    // single decision: predicted 0.7, outcome 1 -> (0.7-1)^2 = 0.09
    const r = scoreCalibration([{ pAgentYes: 0.7, pMarketYes: 0.6, outcomeYes: 1 }]);
    expect(r.brierAgent).toBeCloseTo(0.09, 10);
    expect(r.brierMarket).toBeCloseTo(0.16, 10); // (0.6-1)^2
    expect(r.edgeOverMarket).toBeCloseTo(0.16 - 0.09, 10); // agent beat market
  });

  it("edge over market is negative when the market is sharper", () => {
    const r = scoreCalibration([
      { pAgentYes: 0.5, pMarketYes: 0.9, outcomeYes: 1 },
      { pAgentYes: 0.5, pMarketYes: 0.1, outcomeYes: 0 },
    ]);
    expect(r.edgeOverMarket).toBeLessThan(0);
  });

  it("Sharpe is null with a single decision (undefined risk)", () => {
    const r = scoreCalibration([{ pAgentYes: 0.7, pMarketYes: 0.6, outcomeYes: 1 }]);
    expect(r.sharpe).toBeNull();
  });

  it("winning bets at a cheap market price yield positive mean return", () => {
    // agent says yes at market price 0.25; resolves yes -> return 1/0.25 - 1 = 3
    const r = scoreCalibration([
      { pAgentYes: 0.8, pMarketYes: 0.25, outcomeYes: 1 },
      { pAgentYes: 0.8, pMarketYes: 0.25, outcomeYes: 1 },
    ]);
    expect(r.meanReturn).toBeCloseTo(3, 10);
  });

  it("toScoredDecision side-normalizes a 'no' view and maps micro price", () => {
    const s = toScoredDecision({ side: "no", conviction: 0.8, marketYesPriceUsdMicro: 300_000, result: "no" });
    expect(s.pAgentYes).toBeCloseTo(0.2, 10); // 1 - 0.8
    expect(s.pMarketYes).toBeCloseTo(0.3, 10); // 300000 / 1e6
    expect(s.outcomeYes).toBe(0);
  });

  it("reliability bins report observed frequency per bucket", () => {
    const decisions: ScoredDecision[] = Array.from({ length: 10 }, (_, i) => ({
      pAgentYes: 0.75,
      pMarketYes: 0.5,
      outcomeYes: (i < 7 ? 1 : 0) as 0 | 1, // 70% observed at a stated 75%
    }));
    const r = scoreCalibration(decisions);
    const bin = r.reliability.find((b) => b.lower === 0.7);
    expect(bin?.observedFrequency).toBeCloseTo(0.7, 10);
  });

  it("rejects out-of-range probabilities", () => {
    expect(() => scoreCalibration([{ pAgentYes: 1.2, pMarketYes: 0.5, outcomeYes: 1 }])).toThrow(/\[0,1\]/);
  });
});
