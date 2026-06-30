# AUDIT_REPORT.md

Adversarial self-audit (Phase 3). Date: 2026-06-30. Mapped to the four judging axes + safety.
Evidence is reproducible from a clean clone.

## Usefulness

| # | Check | Result | Evidence |
|---|-------|--------|----------|
| U1 | One-command path from "I have an agent" to a verifiable ledger | **PASS** | `/scaffold-ledger`; `npm run verify-chain` works offline |
| U2 | One-command path to a calibration score | **PASS/PARTIAL** | `npm run score` prints real Brier/hit-rate/reliability over 89 real outcomes; `captured-prices.json` contains 248 real decision-time prices but none currently overlap resolved markets, so edge/Sharpe are correctly `n/a` |
| U3 | Concrete trigger sentence in SKILL.md description | **PASS** | "give my agent a verifiable decision log / prove its calibration" |

## Novelty

| # | Check | Result | Evidence |
|---|-------|--------|----------|
| N1 | No existing kit skill does decision-accountability + outcome-grounded calibration | **PASS** | Reviewed kit `.gitmodules` (SendAI, Jupiter, Helius, Metaplex, ToB, Colosseum, ghostsecurity, defending-code, etc.) — all are build/DeFi/security/identity; none compute calibration vs market outcomes |
| N2 | Differentiated from adjacent reputation/identity | **PASS** | SAID / Agent Registry = identity + self-reported reputation; documented in integrations.md/resources.md as complementary, not equivalent |

## Quality

| # | Check | Result | Evidence |
|---|-------|--------|----------|
| Q1 | Hash chain: tamper an entry, prove `verify-chain` rejects it | **PASS** | `npm run verify-chain` (brokenAt=1); 2 unit tests incl. re-hash attack |
| Q2 | Every cited API call traces to VERIFICATION_LEDGER.md | **PASS** | Jupiter endpoints, Memo id, kit/memo/mcp versions all in ledger with sources+date |
| Q3 | Zero hardcoded secrets/addresses/numbers | **PASS** | grep: no Memo-id literal in src; no inline keys; only `x-api-key` header name (value from env); RPC URLs and devnet airdrop amount are env-configurable with documented defaults |
| Q4 | Anchor example produces a real signature | **PASS** | `npm run anchor` with funded `SOLANA_KEYPAIR` produced devnet signature `3kHeLeh9QgfX7APQdwfjQLixo59dUxw3koYaEHomptQfG6eUM3Ux2hPy4zX1bU5nn7oFcLTak9GRNgoDef7aqtLx`; explorer link recorded in README/BUILD_LOG. |
| Q5 | Read-only scoring runs with no trade + no geo-blocked call | **PASS** | `npm run score` makes zero network calls (pure engine + committed fixture) |
| Q6 | Install works from a clean clone | **PASS** | `HOME=<tmp> ./install.sh -y` → both skills + CLAUDE.md installed; submodule excluded from copy |
| Q7 | Versions pinned + dated | **PASS** | Default Stack table (June 2026) + ledger |
| Q8 | No mock presented as real | **PASS** | centerpiece now scores **89 real** Jupiter Predict resolutions (Option A: GB-region capture reduced + sha256-anchored to raw in `fixtures/raw/`); agent ledger is **outcome-blind** (convictions from `sha256(marketId)`, never the result) so the score is not rigged; market-relative metrics report **n/a** rather than reuse post-settlement prices as a decision-time benchmark; the `SYNTHETIC-SAMPLE` fixture remains only as a labeled offline fallback |
| Q9 | Tests exist and pass | **PASS** | `npm test` → 33/33; `tsc --noEmit` → 0 errors |
| Q10 | Flagship market-relative benchmark demonstrated on real data | **PARTIAL** | Math is implemented and tested; `captured-prices.json` contains 248 real open-market decision-time prices, but 0 currently overlap with the 89 resolved markets, so `edgeOverMarket`, `brierMarket`, and `sharpe` are not yet demonstrated as real numbers |

## Fit

| # | Check | Result | Evidence |
|---|-------|--------|----------|
| F1 | Folder shape matches solana-game-skill | **PASS** | CLAUDE.md, README, LICENSE, install.sh, install-custom.sh, .gitignore, .gitmodules, skill/ (SKILL.md + focused .md + submodule), agents/, commands/, rules/ |
| F2 | Addon delegating to solana-dev-skill via submodule | **PASS** | `.gitmodules` → `skill/solana-dev-skill`; SKILL.md routes core tasks to it; no duplication of core content |
| F3 | SKILL.md routes progressively | **PASS** | thin router + routing tables; focused files loaded on demand |
| F4 | MIT, installer pattern, README section order, branch convention | **PASS** | MIT LICENSE; installers mirror reference (defaults + `-y`; location + core detection); README order matches; `feat/<name>-DD-MM-YYYY` |

## Safety

| # | Check | Result | Evidence |
|---|-------|--------|----------|
| S1 | No shady executables / opaque binaries | **PASS** | only bash installers doing declared git clone + file copy |
| S2 | Install scripts do only declared, inspectable operations | **PASS** | clone solana-dev-skill, copy files, copy CLAUDE.md with backup |
| S3 | No private keys touched beyond documented env usage | **PASS** | `SOLANA_KEYPAIR` env only; keypair JSONs gitignored; ephemeral key is devnet-only |
| S4 | Devnet-first guidance | **PASS** | anchor defaults devnet; "never on mainnet" warnings |

## Outstanding (justified)
- **Roadmap items (x402, SAID, PDA, compressed, ZK, TEE):** intentionally not shipped; interfaces
  unverified or out of scope. Labeled in integrations.md + docs/roadmap.md, never shipped as working.

## Verdict
Strong integrity submission with the on-chain anchor now proven. Q10 remains **PARTIAL** until a captured
decision-time price overlaps a resolved market. No fabricated data found.
