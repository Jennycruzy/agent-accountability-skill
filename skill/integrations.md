# Integrations

What's shipped (GO) vs documented-but-not-built (ROADMAP). The rule: an integration is only shipped if
its interface was verified to current; otherwise it is a clearly-labeled roadmap item, never broken code.

## GO — shipped and verified

### MCP read-path tool
Expose the **read** path over MCP so a human can ask an assistant "is my agent trustworthy?" and get an
answer grounded in the agent's own ledger and real outcomes. Read-only — nothing signs or mutates.

Reference: [`src/mcp-server.ts`](../src/mcp-server.ts). Verified against `@modelcontextprotocol/sdk@1.29.0`.

| Tool | Input | Returns |
|------|-------|---------|
| `verify_chain` | `{ chain: LedgerEntry[] }` | `{ ok, brokenAt, reason }` |
| `score_calibration` | `{ decisions: { side, conviction, marketYesPriceUsdMicro, result }[] }` | Brier / edge / Sharpe report |

```bash
npx tsx src/mcp-server.ts   # serves over stdio
```

Register it with any MCP client (e.g. add to `.mcp.json`). Because both tools are pure reads, it is safe
to expose without wallet access.

### Reversal / superseding verdict
A first-class accountability feature, not an add-on: an agent that changes its mind appends a new
decision with `supersedes: <index>`. History is retained and linked.

```ts
const reversal = appendDecision(chain, { ...newView, supersedes: 0 });
chain.push(reversal); // chain still verifies; entry 0 is preserved
```

This turns "the agent quietly changed course" into a public, verifiable, on-chain-anchorable record.

## ROADMAP — documented, not built (interfaces not verified to current)

### x402 pay-per-verify
Charge a micro-USDC fee to verify an agent's attestation + calibration. `x402@1.2.0` exists on npm, but a
verified **Solana** facilitator package was not confirmed (no `@x402/solana`). Building it now would mean
shipping an unverified interface — so it is roadmap. Revisit by verifying the current Solana x402
facilitator before implementing.

### SAID binding / agent reputation registry
Push the hash-chained, outcome-resolved track record as reputation evidence to SAID Protocol or Solana's
Agent Registry. These exist, but the on-chain evidence-push interface was not verified to current, so it
is roadmap.

> Novelty note: SAID / Agent Registry provide **identity and self-reported/aggregated reputation**. None
> compute **outcome-grounded calibration** (Brier vs market-implied probability + real resolution). This
> skill is complementary: it produces the *evidence* such a registry could consume.

### Out of scope (do not build)
ZK policy-compliance proofs and TEE-sealed inference — see [docs/roadmap.md](../docs/roadmap.md). Mentioned
to signal depth; intentionally unbuilt for this scope.
