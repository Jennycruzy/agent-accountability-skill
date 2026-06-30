/**
 * Jupiter Predict adapter — the ONLY module that talks to the geo-blocked REST API.
 *
 * Verified 2026-06-30 (see VERIFICATION_LEDGER.md §3):
 *   base URL  : https://api.jup.ag/prediction/v1   (override with JUP_PREDICT_BASE_URL)
 *   auth      : x-api-key header                    (JUP_API_KEY)
 *   endpoints : GET /events, GET /markets/{id}
 *   price     : *Usd fields are micro-USD, 1_000_000 units = $1.00 → impliedProb = price / 1e6
 *   result    : market.result ∈ {null, "yes", "no"}, status ∈ {open, closed, cancelled}
 *   GEO BLOCK : United States and South Korea IPs are refused by this API.
 *
 * Nothing here is hardcoded: base URL and key come from the environment with a documented default.
 * The scoring path (calibration.ts) never imports this — fetching and scoring are kept separate so the
 * centerpiece can run globally over a captured fixture with zero geo-restricted calls.
 */

import { writeFile } from "node:fs/promises";

export interface JupiterConfig {
  baseUrl: string;
  apiKey: string | undefined;
}

export function configFromEnv(env: NodeJS.ProcessEnv = process.env): JupiterConfig {
  return {
    baseUrl: env.JUP_PREDICT_BASE_URL ?? "https://api.jup.ag/prediction/v1",
    apiKey: env.JUP_API_KEY,
  };
}

export class GeoBlockedError extends Error {
  constructor(status: number) {
    super(
      `Jupiter Predict API refused the request (HTTP ${status}). The API blocks United States and ` +
        `South Korea IPs. Run this capture from a permitted region (see VERIFICATION_LEDGER.md §3.6).`,
    );
    this.name = "GeoBlockedError";
  }
}

async function getJson(cfg: JupiterConfig, path: string): Promise<unknown> {
  const headers: Record<string, string> = { accept: "application/json" };
  if (cfg.apiKey) headers["x-api-key"] = cfg.apiKey;
  const res = await fetch(`${cfg.baseUrl}${path}`, { headers });
  if (res.status === 403 || res.status === 451) throw new GeoBlockedError(res.status);
  if (!res.ok) throw new Error(`Jupiter Predict GET ${path} failed: HTTP ${res.status}`);
  return res.json();
}

/** A resolved market reduced to exactly what calibration needs, plus traceability. */
export interface CapturedMarket {
  marketId: string;
  eventId?: string;
  question?: string;
  buyYesPriceUsd?: number;
  status?: string;
  result: "yes" | "no";
}

/** Provenance-stamped capture written to disk, so a committed fixture is auditable, never fabricated. */
export interface ResolutionFixture {
  provenance: {
    source: "jupiter-predict";
    baseUrl: string;
    endpoint: string;
    capturedAt: string;
    note: string;
  };
  markets: CapturedMarket[];
  /** The untouched API payloads, so nothing is lost or invented in the reduction above. */
  raw: unknown;
}

function asRecord(v: unknown): Record<string, unknown> {
  return typeof v === "object" && v !== null ? (v as Record<string, unknown>) : {};
}

/**
 * Fetch resolved events and flatten their markets to the ones with a non-null result.
 * Endpoint/field names per the ledger; tolerant of the documented beta response-flattening by reading
 * markets either at event.markets or at the top level.
 */
export async function fetchResolvedMarkets(cfg: JupiterConfig, endpoint = "/events?status=closed"): Promise<{ markets: CapturedMarket[]; raw: unknown }> {
  const payload = await getJson(cfg, endpoint);
  const root = asRecord(payload);
  const events = Array.isArray(root.events) ? root.events : Array.isArray(payload) ? (payload as unknown[]) : [];

  const markets: CapturedMarket[] = [];
  for (const ev of events) {
    const event = asRecord(ev);
    const eventId = typeof event.eventId === "string" ? event.eventId : undefined;
    const question = typeof event.title === "string" ? event.title : undefined;
    const mkts = Array.isArray(event.markets) ? event.markets : [];
    for (const m of mkts) {
      const market = asRecord(m);
      const result = market.result;
      if (result !== "yes" && result !== "no") continue; // skip unresolved/cancelled
      const marketId = typeof market.marketId === "string" ? market.marketId : String(market.id ?? "");
      if (!marketId) continue;
      const priceRaw = market.buyYesPriceUsd;
      markets.push({
        marketId,
        eventId,
        question,
        buyYesPriceUsd: typeof priceRaw === "number" ? priceRaw : priceRaw != null ? Number(priceRaw) : undefined,
        status: typeof market.status === "string" ? market.status : undefined,
        result,
      });
    }
  }
  return { markets, raw: payload };
}

export async function captureResolutionFixture(outPath: string, cfg = configFromEnv(), endpoint = "/events?status=closed"): Promise<ResolutionFixture> {
  const { markets, raw } = await fetchResolvedMarkets(cfg, endpoint);
  const fixture: ResolutionFixture = {
    provenance: {
      source: "jupiter-predict",
      baseUrl: cfg.baseUrl,
      endpoint,
      capturedAt: new Date().toISOString(),
      note: "Captured from a permitted (non-US/SK) region. Outcomes are real Jupiter Predict resolutions.",
    },
    markets,
    raw,
  };
  await writeFile(outPath, JSON.stringify(fixture, null, 2) + "\n", "utf8");
  return fixture;
}

// Run directly to perform the operator's one-shot capture:
//   JUP_API_KEY=... npm run capture-market
// (must be run from a non-US/SK region).
if (import.meta.url === `file://${process.argv[1]}`) {
  const outPath = process.argv[2] ?? "examples/score-a-real-market/fixtures/captured-resolutions.json";
  captureResolutionFixture(outPath)
    .then((f) => {
      console.log(`Captured ${f.markets.length} resolved markets → ${outPath}`);
      console.log(`Provenance: ${f.provenance.capturedAt} via ${f.provenance.baseUrl}${f.provenance.endpoint}`);
    })
    .catch((err) => {
      console.error(String(err instanceof Error ? err.message : err));
      process.exit(1);
    });
}
