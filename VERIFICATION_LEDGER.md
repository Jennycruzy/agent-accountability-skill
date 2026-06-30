# VERIFICATION_LEDGER.md

Every external fact this skill depends on, with its primary source, the date checked, the
confirmed value, and any caveat. Nothing in the build may depend on an unverified row.

Verifier date: **2026-06-30**. Method: real repos cloned, packages installed and exercised at
runtime, official docs fetched, npm registry queried directly.

---

## 1. The kit & reference shape

| # | Claim | Primary source | Confirmed value | Caveat |
|---|-------|----------------|-----------------|--------|
| 1.1 | Reference skill folder layout | cloned `github.com/solanabr/solana-game-skill` @ `762b3b2` | Top level: `CLAUDE.md`, `README.md`, `LICENSE`, `install.sh`, `install-custom.sh`, `.gitignore`, `.gitmodules`, `agents/`, `commands/`, `rules/`, `skill/`. `skill/` holds `SKILL.md` + focused `.md` files + the `solana-dev-skill` submodule. | — |
| 1.2 | Reference extends core via **git submodule** | `solana-game-skill/.gitmodules` | `[submodule "skill/solana-dev-skill"] url = https://github.com/solana-foundation/solana-dev-skill`. Mechanism must be replicated. | Submodule lives **inside** `skill/`. |
| 1.3 | `SKILL.md` frontmatter shape | `solana-game-skill/skill/SKILL.md` | YAML frontmatter: `name`, `description`, `user-invocable: true`. Body = "What this is for" → "Default Stack" → "Operating Procedure" → "Progressive Disclosure" → "Task Routing Guide" → Commands/Agents tables. | Router is thin; focused `.md` files loaded on demand. |
| 1.4 | Agent file shape | `solana-game-skill/agents/game-architect.md` | Frontmatter `name`, `description` (with "Use when:"), `model: opus\|sonnet`, `color`. Body references skills/commands. | model assignment is explicit. |
| 1.5 | Command file shape | `solana-game-skill/commands/quick-commit.md` | Frontmatter `description`. Body = step-by-step with bash blocks. | — |
| 1.6 | Rule file shape | `solana-game-skill/rules/typescript.md` | Frontmatter `globs:` + `exclude:` lists → path-scoped lazy rules. | — |
| 1.7 | README section order | `solana-game-skill/README.md` headings | Overview → What's Included → Installation (Custom + Standard + Comparison) → Default Stack (dated) → Agents → Commands → Usage Examples → Repository Structure → Development Workflow (Two-Strike Rule) → Related → Contributing → License. | Must match. |
| 1.8 | install.sh pattern | `solana-game-skill/install.sh` | Standard installer: `-y/--yes`, clones core skill from upstream, copies `skill/*` (excluding submodule) to `~/.claude/skills/<name>`, installs CLAUDE.md with backup. | — |
| 1.9 | install-custom.sh pattern | `solana-game-skill/install-custom.sh` | Interactive: location prompt (personal/project/path), `find_core_skill` detection across known locations, offers to install core if missing, `--project`/`--path` flags. | — |
| 1.10 | Kit registers external skills | `solana-ai-kit/.gitmodules` + README "External Skill Submodules" | Add-on skills are submodules at `.claude/skills/ext/<name>` and listed in the README table + `.claude/skills/skill-registry.json`. To be bundled, the kit adds **our repo** as `ext/agent-accountability`. | We ship a standalone repo; the kit PR adds it as a submodule + registry/table row. |
| 1.11 | Branch naming convention | `solana-ai-kit/README.md` "Branch Workflow" + `solana-game-skill` quick-commit | `<type>/<scope>-<description>-<DD-MM-YYYY>`, e.g. `feat/agent-accountability-30-06-2026`. | — |
| 1.12 | License | both repos `LICENSE` | MIT. | — |

## 2. Submission path

| # | Claim | Primary source | Confirmed value | Caveat |
|---|-------|----------------|-----------------|--------|
| 2.1 | `skill-bounty` repo exists | cloned `github.com/solanabr/skill-bounty` @ `a93c18b` | Exists, MIT. **Contains only `LICENSE`** — no README, no questionnaire, no submission template. | ⚠️ The exact submission/questionnaire format is **NOT verifiable from primary source**. Must confirm with operator/sponsor before submitting. Do not fabricate a questionnaire. |
| 2.2 | Dual PR target | BUILD CONTRACT §2 (claim only) | Kit (`solana-ai-kit`) + `skill-bounty`. Kit side = add submodule + registry entry. | skill-bounty side format unconfirmed (see 2.1). |

## 3. Jupiter Predict (calibration ground truth)

| # | Claim | Primary source | Confirmed value | Caveat |
|---|-------|----------------|-----------------|--------|
| 3.1 | Base URL | `developers.jup.ag/docs/prediction/events-and-markets` | `https://api.jup.ag/prediction/v1` | Requires `x-api-key` header. |
| 3.2 | Read endpoints | same | `GET /events`, `GET /events/search`, `GET /events/{eventId}`, `GET /markets/{marketId}`, `GET /orderbook/{marketId}`, `GET /trading-status` | — |
| 3.3 | Price→probability | `developers.jup.ag/docs/prediction` + events-and-markets | Prices are in native units where **1,000,000 units = $1.00**; a YES price of $0.70 ⇒ 70% implied probability. Implied prob = `buyYesPriceUsd / 1_000_000`. | Fields: `buyYesPriceUsd`, `sellYesPriceUsd`, `buyNoPriceUsd`, `sellNoPriceUsd`, `volume`. |
| 3.4 | Resolution exposure | same | `status` ∈ {`open`,`closed`,`cancelled`}; `result` ∈ {`null`,`yes`,`no`}. `result` is the ground-truth outcome; each winning contract = $1. | Resolution is **only via REST** — see 3.7. |
| 3.5 | Min order size | `developers.jup.ag/docs/prediction` | Fills floored to 0.01-contract increments (beta raised min order size). | Affects *trading*, not the read-only path. |
| 3.6 | Geo block | `developers.jup.ag/docs/prediction` | "We have restricted United States and South Korea IPs from accessing the Prediction Market API." | **This build environment is on a US IP** → cannot call the live REST API here. |
| 3.7 | On-chain resolution path | `developers.jup.ag/docs/prediction/manage-positions` + `llms.txt` index | **No public on-chain program ID / IDL for Jupiter Predict is documented.** Resolution is exposed only via the (geo-blocked) REST API. | ⚠️ Load-bearing: the contract's "on-chain resolution = ground truth" is **not directly verifiable**; ground truth = REST `result` field. Drives the centerpiece-data decision (see ADR §Risk-1). |
| 3.8 | Live response shape | LIVE `GET /events` from a permitted (GB) IP, 2026-06-30 | `{ data: [event], pagination }`; `event.metadata.title`, `event.markets[]`; market has `marketId`, `status`, `result`, `resolveAt`, `marketResultPubkey`, `pricing.{buyYesPriceUsd,…}`. Raw committed at `fixtures/raw/`, sha256 in the fixture provenance. | 200 returned **without** an `x-api-key` for these public reads. |
| 3.9 | Resolved price is settlement, not decision-time | same live capture (89 resolved markets) | A resolved market's `pricing.*Usd` has collapsed to the outcome (0 or 1,000,000), **not** the pre-resolution odds. | ⚠️ Load-bearing: post-settlement price must NOT be used as the calibration market benchmark — it would make the market a perfect oracle. `calibration.ts` reports market-relative metrics as `null` without a real decision-time price. |
| 3.10 | Real centerpiece dataset | offline reduction of the 3.8 raw via `buildFixtureFromFiles` | **89 real resolved markets** (20 yes / 69 no) → `fixtures/captured-resolutions.json`, `source:"jupiter-predict"`. | Resolves ADR Risk-1 (Option A). |

## 4. On-chain anchor

| # | Claim | Primary source | Confirmed value | Caveat |
|---|-------|----------------|-----------------|--------|
| 4.1 | SPL Memo program ID | `solana-program.com/docs/memo` + runtime read of installed pkg | `MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr` | Never hardcode — load from SDK constant (4.3). |
| 4.2 | Rust crate | same | `spl-memo` (crates.io), exposes `build_memo()`. | For Rust/PDA production path. |
| 4.3 | JS package + exports | installed `@solana-program/memo@0.11.2`, `require()`'d at runtime | Exports `MEMO_PROGRAM_ADDRESS` (= the ID in 4.1) and `getAddMemoInstruction()`. Zero deps. Published 2026-06-16. | Demo anchor uses this. |
| 4.4 | Production paths | BUILD CONTRACT (claim) | Minimal PDA program (Anchor/Pinocchio via core skill) and compressed-state (e.g. Light Protocol). | Documented as roadmap directions; **verify current SDK at adoption time** before building. Not shipped. |

## 5. Solana SDK baseline

| # | Claim | Primary source | Confirmed value | Caveat |
|---|-------|----------------|-----------------|--------|
| 5.1 | Kit standardizes on `@solana/kit` | `solana-ai-kit/README.md` "Modern Stack (2026)" + `solana-game-skill` CLAUDE.md | Frontend/client = `@solana/kit`, Next.js 15, React 19. Core skill standardizes on `@solana/kit`. We align. | — |
| 5.2 | `@solana/kit` current | npm registry + runtime | `6.10.0`, published 2026-06-16, `engines.node >= 20.18.0`. Exports `createSolanaRpc`, `generateKeyPairSigner`, `getBase58Encoder` (verified at runtime). | Successor to `@solana/web3.js`. |

## 6. Optional integrations (GO/ROADMAP)

| # | Integration | Primary source | Status | Reason |
|---|-------------|----------------|--------|--------|
| 6.1 | MCP read-path tool | npm `@modelcontextprotocol/sdk@1.29.0` (2026-03-30) | **GO** | SDK verified, low risk, high usefulness ("ask an assistant: is my agent trustworthy?"). Ships a minimal read-only MCP server. |
| 6.2 | Reversal / superseding verdict | internal schema only (no external dep) | **GO** | Pure ledger feature; no unverified surface. |
| 6.3 | x402 pay-per-verify | npm `x402@1.2.0` exists; `@x402/solana` **not found** | **ROADMAP** | Solana facilitator interface not verifiable to current; payment+geo complexity. Documented, not shipped. |
| 6.4 | SAID binding | `saidprotocol.com` exists (identity/reputation infra); Solana Agent Registry (ERC-8004 impl) adjacent | **ROADMAP** | On-chain evidence-push interface not verified. Also the **novelty anchor**: SAID/Agent Registry = identity + self-reported reputation; none compute outcome-grounded calibration. |
| 6.5 | ZK policy proofs / TEE | BUILD CONTRACT §4 | **ROADMAP (do not build)** | Explicitly out of scope for deadline. |

---

## Open items requiring operator input
- **R1 (centerpiece data):** US/SK geo-block (3.6) + no on-chain resolution path (3.7) means a *real* Jupiter Predict calibration artifact cannot be captured from this US-IP environment. See `docs/adr.md` Risk-1 for options.
- **R2 (submission format):** skill-bounty questionnaire format unverifiable (2.1).
