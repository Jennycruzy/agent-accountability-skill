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
   - Open a PR per the sponsor's required format (confirm first — see warning above).
   - Branch: `feat/agent-accountability-30-06-2026`.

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
2026-06-30. 18 tests pass; `tsc` clean; clean-clone install verified.

**Real artifacts.**
- Tamper detection: `npm run verify-chain` (clean PASS → 1-byte edit → FAIL at the edited entry).
- Calibration: `npm run score` (read-only; sample fixture labeled; real-capture path documented).
- On-chain anchor signature: `<INSERT REAL DEVNET SIGNATURE>` — produced by `npm run anchor` with a
  funded devnet key; explorer link in BUILD_LOG.md. (Pending a funded run; see BUILD_LOG Two-Strike entry.)

## Questionnaire (draft — confirm format with sponsor)

- **Skill name:** agent-accountability
- **One-line:** Tamper-evident, on-chain-anchored decision ledger + provable calibration score for Solana agents.
- **Category:** Agent infrastructure / accountability
- **Extends:** solana-dev-skill (submodule)
- **License:** MIT
- **Trigger:** "give my agent a verifiable decision log," "prove what my agent decided," "score my agent's calibration/track record," "anchor my agent's decisions on-chain"
- **Usefulness:** one command from agent → verifiable ledger + calibration score
- **Novelty:** only skill computing outcome-grounded calibration (Brier/edge vs market + real resolution)
- **Quality:** 18 tests, tamper proof, zero hardcoding, dated/pinned stack, clean-clone install
- **Fit:** mirrors solana-game-skill shape; addon via submodule; progressive SKILL.md; matches installer/README/branch conventions
- **Repo:** https://github.com/Jennycruzy/agent-accountability-skill

## Pre-submission checklist
- [x] 18 tests pass; `tsc --noEmit` clean
- [x] Clean-clone install verified (both skills + CLAUDE.md; submodule excluded from copy)
- [x] No hardcoded secrets/ids/numbers (grep-proven)
- [x] No mock presented as real (sample labeled; banners honest)
- [x] VERIFICATION_LEDGER, ADR, BUILD_LOG, AUDIT_REPORT complete
- [ ] **Real anchor signature inserted** (needs funded devnet run)
- [ ] **skill-bounty submission format confirmed with sponsor**
- [ ] Final clean-clone smoke test immediately before opening PRs
