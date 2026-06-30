# Architecture Decision Record — agent-accountability-skill

Date: 2026-06-30 · Phase 0 (Recon/Verifier) output · All decisions trace to `VERIFICATION_LEDGER.md`.

## Context

A Claude Code / Codex **building skill** for the Solana AI Kit. It teaches a coding agent to give an
autonomous Solana agent a **tamper-evident decision ledger with a Solana anchor path** plus a
**provable, outcome-grounded calibration score** benchmarked against Jupiter Predict resolutions. Addon to the
core `solana-dev-skill`; delegates program/test/security fundamentals to it.

## Decisions

### D1 — Shape: match `solana-game-skill` exactly
Standalone repo: `CLAUDE.md`, `README.md`, `LICENSE` (MIT), `install.sh`, `install-custom.sh`,
`.gitignore`, `.gitmodules`, `agents/`, `commands/`, `rules/`, `skill/` (thin `SKILL.md` router +
focused `.md` + `solana-dev-skill` **submodule** inside `skill/`). Ledger 1.1–1.9.

### D2 — Submodule mechanism (confirmed, replicate)
`skill/solana-dev-skill` → `https://github.com/solana-foundation/solana-dev-skill` via `.gitmodules`.
install scripts copy `skill/*` excluding the submodule, and clone core separately. Ledger 1.2/1.8/1.9.

### D3 — SDK baseline: `@solana/kit` 6.10.0, Node ≥20.18.0
Aligns with kit + core skill. Anchor demo uses `@solana-program/memo` 0.11.2. Ledger 5.x/4.3.

### D4 — Anchor: SPL Memo on devnet for the demo
Program ID loaded from `MEMO_PROGRAM_ADDRESS` (never hardcoded). Memo instruction via
`getAddMemoInstruction`. Devnet anchoring is real code, but this environment could not produce the
artifact because public airdrop returned `429 Too Many Requests`; a real signature requires a funded
devnet fee-payer or working provider faucet. Production paths (minimal PDA, compressed state) are
documented roadmap. Ledger 4.x.

### D5 — Ground truth = Jupiter Predict REST `result` field
`status`/`result` from `GET /markets/{id}` and `GET /events`. Implied prob = `buyYesPriceUsd/1e6`.
There is **no documented on-chain program** to read resolutions directly (Ledger 3.7), so "ground
truth" is the REST `result`, not a direct chain read. See Risk-1.

### D6 — Calibration math: pure, deterministic, geo-independent
Scoring engine (Brier score, edge-over-market, rolling Sharpe-style track record) is a **pure module**
that runs anywhere on a resolved-outcomes dataset. It performs **no network call itself** — the
Jupiter adapter is a separate layer that feeds it. This is what makes the read-only path "run globally
with no geo-blocked call": scoring ≠ fetching.

### D7 — Tamper-evidence: canonical-JSON hash chain
Deterministic serialization (sorted keys, no floats-as-text ambiguity) → SHA-256 each entry commits to
prev hash. `verify-chain` recomputes and detects any mutation. Anchor commits the chain head.

## Integration GO/ROADMAP (Ledger §6)
- **GO:** MCP read-path tool (`@modelcontextprotocol/sdk@1.29.0`); reversal/superseding verdict (internal);
  x402 pay-per-verify (verified `x402-solana@2.0.4`, 2026-06-30); reputation attestation artifact
  (registry-ready evidence, self-hashed).
- **ROADMAP (documented, not built):** on-chain push of the attestation to SAID / Agent Registry (writable
  program/IDL unverified); ZK/TEE (explicitly out of scope).

## Risks / open decisions

### Risk-1 — RESOLVED via Option A (real calibration data under a US-IP + geo-block)
**Resolution (2026-06-30):** the operator ran the adapter from a permitted (GB) region; the raw
`/events` payloads are committed under `examples/score-a-real-market/fixtures/raw/` and reduced offline
(`npm run capture-market -- … --from …`) into `captured-resolutions.json` — **89 real resolved markets**,
sha256-anchored to those raw bytes. Two honesty constraints surfaced and were enforced: (1) resolved-market
prices are post-settlement (0/1), so they are **not** usable as a decision-time benchmark — market-relative
metrics report n/a until OPEN-market snapshots are captured; (2) with no deployed agent, the illustrative
ledger is **outcome-blind** (`sha256(marketId)`), so the score is honest, not cherry-picked.

<details><summary>Original risk + options</summary>


The Jupiter Predict REST API blocks US/SK IPs (Ledger 3.6) and exposes resolution only via REST
(no on-chain path, Ledger 3.7). This environment is on a US IP. Therefore **I cannot fetch a real
Jupiter Predict resolution dataset from here.** No-fabrication + no-mocks-as-real means the centerpiece
cannot claim a "real" score off invented data. Options:
- **(A) Operator-run capture (preferred for a real artifact):** operator runs the shipped adapter once
  from a permitted (non-US/SK) region; output committed as a labeled **real fixture with provenance**
  (timestamp, endpoint, market IDs). Scoring then reproduces globally over real data.
- **(B) Ship scoring engine + clearly-labeled synthetic test fixtures only:** centerpiece proves the
  *math* on labeled fixtures (never presented as real) + documents the real-capture path. Honest, but
  no real calibration number in the README.
- **(C) Find a non-geo-blocked real outcomes source** for binary markets to benchmark against (requires
  Phase-0-style verification of that source before adoption).

</details>

### Risk-2 — skill-bounty submission format unverifiable (Ledger 2.1)
Repo has only a LICENSE. `SUBMISSION.md` will prepare PR text + a best-effort questionnaire, but the
exact format must be confirmed with the operator/sponsor before opening the skill-bounty PR.

## What each example will prove
| Example | Real artifact it produces |
|---------|---------------------------|
| `anchor-root-memo.ts` | A **real devnet tx signature** anchoring the chain head when run with a funded fee-payer; README/BUILD_LOG record the current pending status. |
| `verify-and-tamper/` | `verify-chain` PASSES clean, then FAILS after one byte is mutated — deterministic, reproducible. |
| `score-a-real-market/` | Brier/hit-rate/reliability over a real resolved-outcomes dataset, no trade, no geo-blocked call. Edge-over-market and Sharpe require decision-time prices and are `n/a` in the committed fixture. |
