# Jupiter Predict Adapter — The Market Benchmark

Jupiter Predict supplies both halves of the calibration ground truth: the **market-implied probability**
(the benchmark) and the **resolved outcome** (the truth). This is the only module that talks to the
geo-blocked REST API.

Reference: [`src/jupiter.ts`](../src/jupiter.ts). Verified 2026-06-30 — see `VERIFICATION_LEDGER.md §3`.

## API facts (verified)

| Thing | Value |
|-------|-------|
| Base URL | `https://api.jup.ag/prediction/v1` (override: `JUP_PREDICT_BASE_URL`) |
| Auth | `x-api-key` header (`JUP_API_KEY`) |
| Read endpoints | `GET /events`, `GET /events/{eventId}`, `GET /markets/{marketId}`, `GET /orderbook/{marketId}`, `GET /trading-status` |
| Price fields | `buyYesPriceUsd`, `sellYesPriceUsd`, `buyNoPriceUsd`, `sellNoPriceUsd` (micro-USD: 1,000,000 = $1.00) |
| Status | `status ∈ {open, closed, cancelled}` |
| Resolution | `result ∈ {null, yes, no}` — the ground truth; winning contract = $1 |
| **Geo block** | **United States and South Korea IPs are refused** |
| Beta caveats | response-flattening shipped; min order size raised (affects trading, not reads) |

### Price → probability
A YES price of $0.70 means a 70% implied probability. With micro-USD:

```ts
const impliedProbYes = market.buyYesPriceUsd / 1_000_000; // 700000 → 0.70
```

## The geo-block: design around it, don't fight it

The REST API blocks US/SK IPs. Keep all fetching here and keep scoring pure, so the scoring path runs
anywhere. Fetch failures from a blocked region surface a clear, typed error:

```ts
export class GeoBlockedError extends Error { /* thrown on HTTP 403/451 */ }
```

To produce a **real** calibration dataset, run the capture once from a permitted (non-US/SK) region:

```bash
JUP_API_KEY=<key> npm run capture-market
# writes examples/score-a-real-market/fixtures/captured-resolutions.json
```

The capture is **provenance-stamped** (`source`, `baseUrl`, `endpoint`, `capturedAt`) and keeps the raw
API payload alongside the reduced markets, so a committed fixture is auditable and nothing is invented.

```ts
interface ResolutionFixture {
  provenance: { source: "jupiter-predict"; baseUrl: string; endpoint: string; capturedAt: string; note: string };
  markets: { marketId: string; eventId?: string; question?: string; buyYesPriceUsd?: number; status?: string; result: "yes" | "no" }[];
  raw: unknown; // untouched API payload
}
```

## Joining decisions to outcomes

The agent's ledger records the conviction **and the market price it observed** at decision time. The
capture supplies the **resolution**. `npm run score` joins them by `marketId` and scores. If the captured
fixture is absent, the example falls back to a clearly-labeled synthetic sample and says so in its banner.

## No on-chain resolution shortcut

There is **no publicly documented on-chain program / IDL** for Jupiter Predict (verified — see ledger
§3.7). Resolution comes from the REST `result` field, not a direct RPC read. If that changes, reading
the resolution from chain (RPC is not geo-blocked) would remove the capture step — track it as future work.

## No hardcoding
Base URL and key come from the environment with a documented default. Never commit a key; `.env` and
`*.key` are gitignored.
