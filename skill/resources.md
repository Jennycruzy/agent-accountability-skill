# Resources

Verified links and pinned versions (checked 2026-06-30; see `VERIFICATION_LEDGER.md` for sources + caveats).

## Core skill (delegate to this)
- solana-dev-skill — https://github.com/solana-foundation/solana-dev-skill (vendored as the `solana-dev-skill` submodule)
- Solana AI Kit — https://github.com/solanabr/solana-ai-kit

## SDKs (pinned)
| Package | Version | Notes |
|---------|---------|-------|
| `@solana/kit` | 6.10.0 | client SDK; Node ≥ 20.18.0; successor to `@solana/web3.js` |
| `@solana-program/memo` | 0.11.2 | `MEMO_PROGRAM_ADDRESS`, `getAddMemoInstruction` |
| `@modelcontextprotocol/sdk` | 1.29.0 | MCP read-path server |

## SPL Memo
- Docs (program id `MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr`) — https://www.solana-program.com/docs/memo
- Rust crate — https://crates.io/crates/spl-memo

## Jupiter Predict (calibration ground truth)
- Docs — https://developers.jup.ag/docs/prediction
- Base URL `https://api.jup.ag/prediction/v1`; `x-api-key`; **US/SK IPs blocked**
- Price micro-USD (1,000,000 = $1.00); `result ∈ {null, yes, no}`

## Concepts
- Brier score — proper scoring rule for probabilistic forecasts (calibration)
- Sharpe ratio — risk-adjusted return (used here per-bet, as a track-record proxy)

## Adjacent (not the same thing — see integrations.md)
- SAID Protocol — https://www.saidprotocol.com (agent identity + reputation)
- Solana Agent Registry — https://solana.com/agent-registry (identity/reputation trust layer)
- x402-solana — https://www.npmjs.com/package/x402-solana (Solana x402 facilitator, v2.0.4; shipped in src/x402-server.ts)
