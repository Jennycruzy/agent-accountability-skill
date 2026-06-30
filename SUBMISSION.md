# SUBMISSION.md

Submission prep (Phase 5). Two PR targets, the PR description, and a best-effort questionnaire.

> ⚠️ **Unverifiable submission format (VERIFICATION_LEDGER.md §2.1):** the `solanabr/skill-bounty` repo
> currently contains only a LICENSE — no README, questionnaire template, or listing format. The
> questionnaire below is a good-faith draft. **Confirm the actual required format with the sponsor /
> Superteam Brasil before opening the skill-bounty PR.** Nothing here invents a verified process.

## PR targets

1. **The kit — `solanabr/solana-ai-kit`** (add as an external skill)
   - Add a submodule entry to `.gitmodules`:
     ```
     [submodule ".claude/skills/ext/agent-accountability"]
         path = .claude/skills/ext/agent-accountability
         url = https://github.com/Jennycruzy/agent-accountability-skill.git
     ```
   - Add a row to the README "External Skill Submodules" table.
   - Add an entry to `.claude/skills/skill-registry.json` (per the repo's existing schema — match it).
   - Branch: `feat/agent-accountability-30-06-2026`.

2. **The bounty — `solanabr/skill-bounty`** (submission/listing)
   - Open a PR with this repo link and concise submission metadata. The repo itself has no template, but
     the Superteam Earn listing explicitly asks novel skills to also submit a PR there.
   - Branch: `feat/agent-accountability-30-06-2026`.

3. **Superteam Earn form**
   - Submit the public repo/PR link on the listing.
   - Fill the questionnaire fields from the draft below.
   - Tweet link is optional unless you have a public launch post.

## PR description (draft)

**Title:** Add agent-accountability skill — tamper-evident decision ledger + outcome-grounded calibration

**Problem.** Agent skills help you build and secure agents, but none let you *prove what an agent decided,
why, and whether it's actually any good*. There's no portable way to show a tamper-evident decision
history or a calibration track record grounded in real outcomes.

**What this adds.** An addon skill (extends `solana-dev-skill`) that scaffolds:
- a hash-chained, append-only **decision ledger** (canonical JSON + SHA-256) with `verify-chain` and
  linked reversals — editing any past entry breaks verification;
- an **on-chain anchor** of the chain head (SPL Memo demo; PDA/compressed documented for production);
- **outcome-grounded calibration** — Brier score, edge over the market-implied probability, and a
  rolling Sharpe-style track record, benchmarked against Jupiter Predict resolutions, computed read-only
  (no trade, no geo-restricted call).

**Why novel.** Adjacent work covers identity (SAID, Agent Registry) and code security (auditor skills).
None compute calibration against real market outcomes. This produces the *evidence* such registries could
consume.

**What's verified (see VERIFICATION_LEDGER.md).** Reference skill shape + submodule mechanism; Jupiter
Predict REST endpoints/fields/geo-block; SPL Memo program id (from the SDK constant, not hardcoded);
`@solana/kit` 6.10.0, `@solana-program/memo` 0.11.2, `@modelcontextprotocol/sdk` 1.29.0 — all checked
2026-06-30. 33 tests pass; `tsc` clean; clean-clone install verified.

**Real artifacts.**
- Tamper detection: `npm run verify-chain` (clean PASS → 1-byte edit → FAIL at the edited entry).
- Calibration: `npm run score` (read-only; 89 real Jupiter Predict resolutions; illustrative
  outcome-blind decisions). `captured-prices.json` now holds 248 real open-market prices; current overlap
  with resolved markets is 0, so market-relative metrics remain `n/a` until those market IDs resolve.
- On-chain anchor signature: `3kHeLeh9QgfX7APQdwfjQLixo59dUxw3koYaEHomptQfG6eUM3Ux2hPy4zX1bU5nn7oFcLTak9GRNgoDef7aqtLx`
  on devnet:
  https://explorer.solana.com/tx/3kHeLeh9QgfX7APQdwfjQLixo59dUxw3koYaEHomptQfG6eUM3Ux2hPy4zX1bU5nn7oFcLTak9GRNgoDef7aqtLx?cluster=devnet

## Questionnaire (draft — confirm format with sponsor)

- **Skill name:** agent-accountability
- **One-line:** Tamper-evident decision ledger with a Solana anchor path + provable calibration score for Solana agents.
- **Category:** Agent infrastructure / accountability
- **Extends:** solana-dev-skill (submodule)
- **License:** MIT
- **Trigger:** "give my agent a verifiable decision log," "prove what my agent decided," "score my agent's calibration/track record," "anchor my agent's decisions on-chain"
- **Usefulness:** one command from agent → verifiable ledger + calibration score
- **Novelty:** only skill computing outcome-grounded calibration (Brier/edge vs market + real resolution)
- **Quality:** 33 tests, tamper proof, zero hardcoding, dated/pinned stack, clean-clone install
- **Fit:** mirrors solana-game-skill shape; addon via submodule; progressive SKILL.md; matches installer/README/branch conventions
- **Repo:** https://github.com/Jennycruzy/agent-accountability-skill

## Superteam Earn questionnaire draft

**Link to Your Submission**
Use the public GitHub repo link, or the Solana AI Kit PR link if opened first.

**Tweet Link**
Optional. Add launch/proof thread if available.

**Did you contribute towards existing repos or is it a new idea?**
New idea: `agent-accountability-skill`, a Solana AI Kit-compatible skill for tamper-evident agent
decision logs, Solana anchoring, and outcome-grounded calibration.

**What is your closest "competing" skill?**
Closest adjacent skills are `solana-dev-skill` for core Solana building and security/auditor skills for
code review. This is different: it scores an agent's own decisions against real market outcomes and
produces tamper-evident evidence registries can consume.

**Founder market fit / proofs**
Point to the README, `npm test` 33/33, `npm run verify-chain`, `npm run score`, the real Jupiter Predict
fixture provenance, and the real devnet Memo signature.

**Anything Else?**
No fabricated artifacts. Current real artifacts: real devnet Memo signature, 89 resolved Jupiter Predict
outcomes, 248 open-market price snapshots, tamper-detection demo, and self-hashed attestation. Pending:
market-relative metrics after captured open markets resolve.

## Pre-submission checklist
- [x] 33 tests pass; `tsc --noEmit` clean
- [x] Clean-clone install verified (both skills + CLAUDE.md; submodule excluded from copy)
- [x] No hardcoded secrets/ids/numbers (grep-proven)
- [x] No mock presented as real (sample labeled; banners honest)
- [x] VERIFICATION_LEDGER, ADR, BUILD_LOG, AUDIT_REPORT complete
- [x] Superteam Earn questionnaire fields mapped from listing
- [x] Real open-market decision-time price snapshot captured (`248` prices; `0` currently resolved overlap)
- [x] Real anchor signature inserted
- [ ] **skill-bounty PR opened**
- [ ] **Superteam Earn form submitted**
- [ ] Final clean-clone smoke test immediately before opening PRs
