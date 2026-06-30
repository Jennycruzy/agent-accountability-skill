# BUILD_LOG.md

Phase gates, errors, and the real anchor signature for `agent-accountability-skill`.

---

## Phase 0 — RECON / VERIFIER

**Status: COMPLETE.** Date: 2026-06-30.

### What was done
- Cloned real repos as primary sources: `solanabr/solana-ai-kit`, `solanabr/solana-game-skill`,
  `solanabr/skill-bounty`.
- Captured the reference folder shape, `SKILL.md` router, both install scripts, agent/command/rule
  file formats, README section order, `.gitmodules` submodule mechanism, branch convention.
- Confirmed the kit registers add-on skills as `.claude/skills/ext/<name>` submodules + registry entry.
- Verified Jupiter Predict REST API (base URL, endpoints, price→prob, `status`/`result`, geo-block).
- Confirmed SPL Memo program ID via official docs **and** runtime read of `@solana-program/memo@0.11.2`
  (`MEMO_PROGRAM_ADDRESS`, `getAddMemoInstruction`).
- Confirmed `@solana/kit@6.10.0` (Node ≥20.18.0) exports at runtime.
- Triaged optionals: MCP (GO), reversal (GO), x402 (ROADMAP), SAID (ROADMAP), ZK/TEE (out).

### Key findings
1. Reference extends core via a **git submodule inside `skill/`** — must replicate.
2. **Jupiter Predict has no documented on-chain program/IDL**; resolution is REST-only and **US/SK
   geo-blocked**. This environment is US-IP → cannot fetch real prediction data here. (Risk-1.)
3. Devnet RPC is reachable, but public faucet availability is not reliable; a real anchor signature
   requires a funded devnet keypair or usable provider faucet.
4. `skill-bounty` has only a LICENSE → submission/questionnaire format unverifiable (Risk-2).

### Exit Gate ✅
- [x] `VERIFICATION_LEDGER.md` complete with sources + dates.
- [x] `docs/adr.md` lists GO/ROADMAP for every integration.
- [x] Reference folder shape captured verbatim.
- [x] Naming/branch convention confirmed (`feat/agent-accountability-30-06-2026`).
- [x] **Operator decision on Risk-1: Option A** (2026-06-30) — I ship the fetch adapter; operator runs
      it once from a non-US/SK region and returns the JSON; I commit it as a labeled REAL fixture with
      provenance. Centerpiece will show a real calibration number. Build the adapter + scoring engine
      first; pause for the capture before finalizing the centerpiece's "real" artifact.

---

## Phase 1 — ARCHITECT

**Status: COMPLETE.** Date: 2026-06-30. All design choices trace to Phase 0 ledger/ADR.

### File tree (matches `solana-game-skill` shape)
```
agent-accountability-skill/
├── CLAUDE.md
├── README.md                       # reference section order; dated stack table; Two-Strike Rule
├── LICENSE                         # MIT
├── install.sh                      # standard (defaults, -y)
├── install-custom.sh               # location + skip-core detection
├── .gitignore
├── .gitmodules                     # skill/solana-dev-skill submodule (matches reference)
├── skill/
│   ├── SKILL.md                    # thin router + sharp description trigger
│   ├── verdict-and-chain.md        # verdict schema + canonical JSON + hash chain
│   ├── calibration-scoring.md      # Brier, edge-over-market, rolling Sharpe
│   ├── jupiter-predict-adapter.md  # REST adapter, price→prob, geo-block handling
│   ├── onchain-anchor.md           # Memo demo + PDA/compressed roadmap
│   ├── integrations.md             # MCP (GO), reversal (GO); x402/SAID (roadmap)
│   ├── security.md                 # threat model; delegates core to solana-dev
│   ├── resources.md                # verified links
│   └── solana-dev-skill/           # submodule (core)
├── agents/
│   ├── accountability-architect.md # opus — designs the ledger/calibration system
│   ├── ledger-engineer.md          # sonnet — implements verdict/chain/anchor
│   └── calibration-analyst.md      # sonnet — scoring math + market benchmarking
├── commands/
│   ├── scaffold-ledger.md          # /scaffold-ledger
│   ├── score-agent.md              # /score-agent
│   ├── verify-chain.md             # /verify-chain
│   └── anchor-root.md              # /anchor-root
├── rules/
│   └── typescript.md               # path-scoped TS rules for ledger code
├── examples/
│   ├── score-a-real-market/        # centerpiece: read-only, global, no trade
│   ├── anchor-root-memo.ts         # emits a real devnet signature when the fee-payer is funded
│   └── verify-and-tamper/          # chain breakage detection
├── docs/
│   ├── adr.md
│   └── roadmap.md                  # ZK/TEE + x402/SAID/PDA/compressed
├── VERIFICATION_LEDGER.md
├── BUILD_LOG.md
├── AUDIT_REPORT.md
└── SUBMISSION.md
```

### SKILL.md routing table (thin router → focused files)
| User asks about... | Route to |
|--------------------|----------|
| Record a decision / verdict schema / reason trace | verdict-and-chain.md |
| Tamper-evidence / hash chain / verify integrity | verdict-and-chain.md |
| Is my agent any good / calibration / Brier / track record | calibration-scoring.md |
| Benchmark vs market / implied probability / Jupiter Predict | jupiter-predict-adapter.md |
| Anchor on-chain / Memo / PDA / proof of existence | onchain-anchor.md |
| Pay-per-verify / SAID / MCP / reversal | integrations.md |
| Threat model / what tampering is detected | security.md |
| **Anchor program / Pinocchio / IDL / core testing / security** | solana-dev-skill (delegate) |

### Agents (model assignment)
| Agent | Model | Purpose |
|-------|-------|---------|
| accountability-architect | opus | System design: ledger + calibration + anchor strategy |
| ledger-engineer | sonnet | Implement verdict schema, canonical JSON, hash chain, anchor |
| calibration-analyst | sonnet | Scoring math, market benchmarking, interpreting scores |

### Commands
`/scaffold-ledger` (drop the ledger module into a project), `/score-agent` (run calibration over a
resolved-outcomes dataset), `/verify-chain` (recompute + detect tampering), `/anchor-root` (anchor the
chain head to devnet Memo, print the signature).

### Examples and their proofs
| Example | Real artifact |
|---------|---------------|
| anchor-root-memo.ts | Real devnet tx signature once run with a funded fee-payer (recorded in this log + linked in README on explorer). |
| verify-and-tamper/ | Clean verify PASS → 1-byte mutation → verify FAIL. Deterministic, reproducible offline. |
| score-a-real-market/ | Brier/hit-rate/reliability over a REAL captured Jupiter Predict resolution set (Option A provenance), no trade, no geo-blocked call. Edge/Sharpe require decision-time prices and are `n/a` in the committed fixture. |

### Exit Gate ✅
- [x] Written file tree matching reference shape.
- [x] Routing table defined.
- [x] Every example mapped to a concrete real proof.
- [x] All design backed by Phase 0 verification (no unverified dependency).

## Phase 2 — BUILDER

**Status: COMPLETE WITH BLOCKER.** Date: 2026-06-30. All local code/examples pass except the real
anchor signature, which requires funded devnet fee-payer access.

### Done and verified by running
- `src/canonical.ts` + `src/ledger.ts` — canonical JSON + hash-chained ledger + reversal. 10 ledger tests pass.
- `src/calibration.ts` — Brier, edge-over-market, reliability bins, per-bet Sharpe. 11 calibration tests pass.
- `src/jupiter.ts` — Jupiter Predict adapter + provenance-stamped capture (operator runs from permitted region).
- `src/jupiter.ts` price snapshot mode — reduced `fixtures/raw/jup-events-open.json` to
  `captured-prices.json` with 248 real open-market decision-time prices. Current overlap with the 89
  resolved markets is 0, so edge/Sharpe still report `n/a` until one of those market IDs resolves.
- `src/anchor.ts` + `examples/anchor-root-memo.ts` — Memo anchor via `@solana/kit` + `MEMO_PROGRAM_ADDRESS`.
- `examples/prepare-anchor-key.ts` — generated a gitignored devnet keypair for funding:
  `5njMPMKBJ6JWQT6guEuiEkPQfbnRTWj1YEqeozLLfCRU`.
- No hardcoded keys/program IDs; RPC URLs and ephemeral airdrop amount are env-configurable with
  documented defaults.

### TWO-STRIKE STOP, then resolved — devnet faucet rate-limited
Root cause: the public devnet airdrop faucet is exhausted/rate-limited **for this build IP**. The anchor
transaction code is complete and correct; only funding the ephemeral fee-payer fails.

- Attempt 1 (`npm run anchor`): airdrop → `SolanaError -32603 Internal error`.
- Attempt 2 (`npm run anchor`): airdrop → `429 Too Many Requests`.
- Recheck after making `SOLANA_AIRDROP_LAMPORTS` configurable (`npm run anchor`): airdrop → `429 Too
  Many Requests`.
- Different route (diagnostic, direct `requestAirdrop` curl): `429 "You've either reached your airdrop
  limit today or the airdrop faucet has run dry. Please visit https://faucet.solana.com"`.
- No `solana` CLI in this env; Helius devnet RPC reachable but airdrop needs an API key.

**Stopped per Two-Strike Rule. Operator options to produce the REAL signature:**
1. Set `SOLANA_KEYPAIR=/path/to/funded-devnet.json` (any devnet wallet with a little SOL) → `npm run anchor`.
2. Set `SOLANA_RPC_URL` / `SOLANA_RPC_WS_URL` to a provider whose airdrop works (Helius/QuickNode devnet) → `npm run anchor`.
3. Run `npm run anchor` from a machine/IP whose devnet faucet limit isn't exhausted.

Any of these prints a real `https://explorer.solana.com/tx/<sig>?cluster=devnet` link, to be recorded
here and cited in the README. No fabricated signature will be used.

**Resolved 2026-06-30:** operator funded generated devnet fee-payer
`5njMPMKBJ6JWQT6guEuiEkPQfbnRTWj1YEqeozLLfCRU` with 5 SOL. Running
`SOLANA_KEYPAIR=.keys/agent-accountability-devnet-keypair.json npm run anchor` produced the real Memo
signature below.

### Continuing (not blocked by the above)
- `examples/verify-and-tamper/` (runs: clean PASS → tamper → FAIL at entry 1).
- `examples/score-a-real-market/` (runs offline on labeled sample; real-capture path via `npm run capture-market`).
- `src/mcp-server.ts` read-path tool (`verify_chain`, `score_calibration`) — builds + registers (smoke-tested).
- All skill `.md` docs, agents (3), commands (4), rules (1), CLAUDE.md, README, install scripts, LICENSE, roadmap.

### Exit Gate (Phase 2)
- [x] Clean clone → `npm install` → `npm test` 33/33; `tsc --noEmit` clean.
- [x] `verify-chain` + `score` examples run; MCP server builds.
- [x] No hardcoded values (grep-proven in AUDIT_REPORT Q3).
- [x] `solana-dev-skill` submodule wired (`.gitmodules`).
- [x] Real anchor signature produced on devnet (see below).

#### Real anchor signature
- chain head: `460f4ae42c5a02c35de892d24dff35f6c93326618e5f8d406f0940e9f12458d5`
- memo: `agent-accountability:v1:460f4ae42c5a02c35de892d24dff35f6c93326618e5f8d406f0940e9f12458d5`
- fee payer: `5njMPMKBJ6JWQT6guEuiEkPQfbnRTWj1YEqeozLLfCRU`
- signature: `3kHeLeh9QgfX7APQdwfjQLixo59dUxw3koYaEHomptQfG6eUM3Ux2hPy4zX1bU5nn7oFcLTak9GRNgoDef7aqtLx`
- explorer: `https://explorer.solana.com/tx/3kHeLeh9QgfX7APQdwfjQLixo59dUxw3koYaEHomptQfG6eUM3Ux2hPy4zX1bU5nn7oFcLTak9GRNgoDef7aqtLx?cluster=devnet`

---

## Phase 3 — AUDITOR
**Status: COMPLETE.** See `AUDIT_REPORT.md`. Anchor signature is now real and recorded. No fabricated
data anywhere.

## Phase 4 — DOCS / PACKAGER
**Status: COMPLETE.** README (reference section order, dated stack, Two-Strike Rule), CLAUDE.md, both
install scripts (mirroring reference; clean-clone install verified in isolated HOME), MIT LICENSE,
`.gitignore`, `docs/roadmap.md`, sharp `SKILL.md` description trigger.

## Phase 5 — SUBMISSION PREP
**Status: COMPLETE (pending submission actions).** See `SUBMISSION.md`. Two PR targets prepared (kit
submodule+registry; skill-bounty). Superteam Earn form fields are mapped from the listing.
