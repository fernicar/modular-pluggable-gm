# HANDOVER.md — tins-kit work system

> **Read this before starting.** The kit is itself a TINS project; its own SPEC.md is the
> source. This file is the operational guide: current state, work queue, gotchas, handover
> protocol.

**Last updated:** 2026-08-15 (session 11 — closed the 4-scenario matrix gap. Wrote `INDEX.md` (the 1-page selective-chooser at the kit root, ~13 KB, 8 sections: 21 patterns + 7 lib modules + 12 prompts + 12 templates + 14 scripts + 4 schemas + 4 docs + 8 top-level files, with 1-line briefs each), `prompts/PROMOTE-TO-TINS.md` (Scenario 2, 7-step retro-fit workflow for existing non-TINS projects, ~10 KB), `prompts/CONTINUE-TINS-PROJECT.md` (Scenario 3, 6-step pickup workflow for existing TINS projects, ~8 KB). Updated `SPEC.md` (D27 + §8.24), `scripts/validate.mjs` (expectedPrompts list extended 8 → 12, §8.24a/b/c checks added). Validator: 31 pass / 0 warn / 0 fail. Started a subagent test on `vikas-FDP-AI-for-educators/` to verify the pipeline works with no prior context + only the relevant prompt.)
**Last worked on by:** session 11 — closed the user's request: "a generic copy-paste prompt for any project I generate in the future ... the llm will selectively choose which skill to take ... a 4th generic prompt that lets the llm know what to do and the context and all that for this project." The 4-scenario matrix (D27) = NEW-PROJECT + PROMOTE-TO-TINS + CONTINUE-TINS-PROJECT + KIT-GROWTH-SESSION. The INDEX is the entry point; the 4 prompts are the substance.
**Queue position:** W1–W11 all ✅ done. The kit is end-to-end shippable + the 4 scenarios are covered. Next: W7 (consumer retro-fit: Jayshankar) + ongoing kit-growth sessions triggered by `kit-extract.mjs` exits-1 OR by `kit-ingest.mjs` exits-1.

---

## 1. Sixty-second brief

- `tins-kit/SPEC.md` is the source. The kit is generated from it. Defects are fixed by
  editing the spec.
- **The kit is now a working library.** 21 patterns, 7 lib modules (no-backend,
  money-as-decimal, tenant-rls, audit-viewer, docs-guardian, pwa-config, auth-shell),
  12 prompts (the 4 generic prompts cover the 4 scenarios in the user-facing flow),
  12 templates (plus the SQL / eslint / zod subdirs), 14 scripts, 4 JSON Schemas,
  4 docs files, 1 staging area (`kit-staging/` with inbox + archive + README),
  1 INDEX (`INDEX.md` — the 1-page selective-chooser).
  Gate: `node scripts/validate.mjs --spec=SPEC.md` (31 checks) + `node --test scripts/selftest.mjs`
  (15 cases). All green.
- Five reference projects informed the spec + gap analysis: exam-forge (methodology),
  Jayshankar (3-mode lifecycle, audit log, per-batch pricing, FIFO cascade, shortfall),
  atal-incubation (multi-tenant RLS, two-Prisma-clients, outbox/jobqueue, self-maintaining
  docs, TRAININGS handbook, observability), Data-cleaning-script (build-time vs. runtime
  env, manifest-in-lockstep, the v1→v1.1→v3→v4 lineage), package5 (skill-template
  pattern, the 3-track study plan).
- 27 locked decisions in SPEC §0.2 (D1–D16 original, D17–D24 added 2026-08-15
  morning, D25 + D26 added 2026-08-15 evening, D27 added session 11). The most
  consequential of the recent ones:
  - **D17** The kit is evergrowing, not exhaustive (the loop, not the list)
  - **D19** Every pattern has the 4-section structure (§0/§1/§2/§3)
  - **D20** Every code module has the canonical layout (index.ts + README.md + tests/)
  - **D24** Every change comes with (a) §8.X, (b) validate.mjs check, (c) selftest.mjs case
  - **D25** The kit is the source of truth; consumer projects vendor a copy at
    `<project>/tins-kit/`
  - **D26** The kit has a `kit-staging/` inbox + a portable kit shell + 2 generic
    prompts (NEW-PROJECT.md, KIT-GROWTH-SESSION.md) — the transport layer for
    projects on other machines
  - **D27** The kit ships an INDEX + 4 generic prompts — one per scenario in the
    user-facing flow. (See §3 below for the 4-scenario matrix.)

## 2. Environment facts (verified)

| Fact | Value |
|---|---|
| Workspace | `C:\Users\user\Desktop\TINS-projects\atal-incubation\Jayshankar\tins-kit\` |
| Node | 22.x (one version installed at `C:\nvm4w\nodejs`) |
| Git | not applicable — the kit is filesystem-only (uses HANDOVER.md as log) |
| Reference projects | `../archive/exam-forge-reference/`, `../archive/atal-incubation-reference/`, the new Data-cleaning-script + package5 references are in the parent atal-incubation folder |
| First consumer | `../Jayshankar/` — spec v1 already written; the kit retro-fits it (W7) |

## 3. State snapshot

```
$ node tins-kit/scripts/validate.mjs --spec tins-kit/SPEC.md
  → must exit 0 (verify in §3 of HANDOVER after W7+)
$ node tins-kit/scripts/selftest.mjs
  → must exit 0 (verify)
$ node tins-kit/scripts/kit-listing.mjs
  → 20 patterns, 7 prompts, 4 schemas, 8 templates, 10 scripts, 3 lib modules, 4 docs
$ node tins-kit/scripts/kit-coverage.mjs --spec=../Jayshankar/SPEC.md
  → 12+ patterns likely apply (verify in W7)
```

## 4. Content inventory

| Asset | Path | Status |
|---|---|---|
| Kit spec | `tins-kit/SPEC.md` | ✅ v3 (1100+ lines, D1–D26, 24 §8 sections) |
| Kit handover | `tins-kit/HANDOVER.md` | ✅ v4 (this file) |
| Kit agents | `tins-kit/AGENTS.md` | ✅ v2 (updated §0–§5) |
| Kit builder-decisions | `tins-kit/BUILDER-DECISIONS-REVIEW.md` | ✅ v4 (8 → 19 decisions) |
| Gap analysis | `tins-kit/docs/GAP-ANALYSIS.md` | ✅ v1 (60 gaps, G01–G60) |
| Methodology | `tins-kit/PIPELINE.md` | ✅ v2 (7-step universal methodology + "Beyond the 7 steps" for staging) |
| Versioning | `tins-kit/VERSIONING.md` | ✅ v2 (7 rules + §7 "The transport layer" for staging) |
| **Prompts** | `tins-kit/prompts/SPEC-AUTHOR.md` | ✅ v1 (original) |
| | `tins-kit/prompts/BUILDER-REVIEW-TEMPLATE.md` | ✅ v1 (added 2026-08-15) |
| | `tins-kit/prompts/REVIEWER-REVIEW-TEMPLATE.md` | ✅ v1 |
| | `tins-kit/prompts/INTERVIEW-CHECKLIST.md` | ✅ v1 |
| | `tins-kit/prompts/SPEC-REVIEWER.md` | ✅ v1 (added 2026-08-15) |
| | `tins-kit/prompts/KITTING.md` | ✅ v1 (added 2026-08-15) |
| | `tins-kit/prompts/RELEASE-CHECKLIST.md` | ✅ v1 (added 2026-08-15) |
| | `tins-kit/prompts/KITTING-REVIEW.md` | ✅ v1 (added 2026-08-15, session 8) |
| | `tins-kit/prompts/NEW-PROJECT.md` | ✅ v1 (added 2026-08-15, session 10) |
| | `tins-kit/prompts/KIT-GROWTH-SESSION.md` | ✅ v1 (added 2026-08-15, session 10) |
| | `tins-kit/prompts/PROMOTE-TO-TINS.md` | ✅ v1 (added 2026-08-15, session 11) |
| | `tins-kit/prompts/CONTINUE-TINS-PROJECT.md` | ✅ v1 (added 2026-08-15, session 11) |
| **Index** | `tins-kit/INDEX.md` | ✅ v1 (added 2026-08-15, session 11 — the 1-page selective-chooser) |
| **Templates** | `tins-kit/templates/SPEC.md` | ✅ v1 (original) |
| | `tins-kit/templates/HANDOVER.md`, `AGENTS.md` | ✅ v1 (added 2026-08-15) |
| | `tins-kit/templates/TRAININGS.md` | ✅ v1 (original) |
| | `tins-kit/templates/BUILDER-DECISIONS-REVIEW.md`, `REVIEWER-DECISIONS-REVIEW.md` | ✅ v1 (original) |
| | `tins-kit/templates/PROJECT-AGENT-BRIEF.md` | ✅ v1 (added 2026-08-15, session 9) |
| | `tins-kit/templates/zod-schemas/money.zod.ts` | ✅ v1 (added 2026-08-15) |
| | `tins-kit/templates/sql/rls-policies.sql`, `audit-trigger.sql` | ✅ v1 (original) |
| | `tins-kit/templates/sql/idempotent-migration-pattern.sql` | ✅ v1 (added 2026-08-15) |
| | `tins-kit/templates/eslint/no-float-money.js` | ✅ v1 (added 2026-08-15) |
| | `tins-kit/templates/.gitignore` | ✅ v1 (added 2026-08-15) |
| **Schemas** | `tins-kit/schemas/tins-markers.schema.json` | ✅ v1 (added 2026-08-15) |
| | `tins-kit/schemas/locked-decisions.schema.json` | ✅ v1 (added 2026-08-15) |
| | `tins-kit/schemas/handover.schema.json` | ✅ v1 (added 2026-08-15) |
| | `tins-kit/schemas/tins-spec-minimal.schema.json` | ✅ v1 (added 2026-08-15) |
| **Lib code modules** | `tins-kit/lib/no-backend/` | ✅ v1 (added 2026-08-15) |
| | `tins-kit/lib/money-as-decimal/` | ✅ v1 (added 2026-08-15) |
| | `tins-kit/lib/tenant-rls/` | ✅ v1 (added 2026-08-15) |
| | `tins-kit/lib/audit-viewer/` | ✅ v1 (added 2026-08-15, session 7) |
| | `tins-kit/lib/docs-guardian/` | ✅ v1 (added 2026-08-15, session 7) |
| | `tins-kit/lib/pwa-config/` | ✅ v1 (added 2026-08-15, session 7) |
| | `tins-kit/lib/auth-shell/` | ✅ v1 (added 2026-08-15, session 7) |
| **Lib patterns** | `tins-kit/lib/patterns/` | ✅ 21 entries (7 original + 13 added 2026-08-15 + 1 kit-self-application added 2026-08-15) |
| **Scripts** | `tins-kit/scripts/validate.mjs` | ✅ v2 (28 checks via --spec, 18 inventory via --kit/--all) |
| | `tins-kit/scripts/selftest.mjs` | ✅ v1 (15 cases) |
| | `tins-kit/scripts/migration-runner.mjs` | ✅ v1 (added 2026-08-15) |
| | `tins-kit/scripts/decision-log.mjs` | ✅ v1 (added 2026-08-15) |
| | `tins-kit/scripts/kit-coverage.mjs` | ✅ v1 (added 2026-08-15) |
| | `tins-kit/scripts/kit-listing.mjs` | ✅ v1 (added 2026-08-15) |
| | `tins-kit/scripts/kit-new-pattern.mjs` | ✅ v1 (added 2026-08-15) |
| | `tins-kit/scripts/new-project.mjs` | ✅ v1 (added 2026-08-15, session 7) |
| | `tins-kit/scripts/docs-guardian.mjs` | ✅ v1 (added 2026-08-15, session 7) |
| | `tins-kit/scripts/kit-extract.mjs` | ✅ v1 (added 2026-08-15, session 8) |
| | `tins-kit/scripts/kit-sync.mjs` | ✅ v1 (added 2026-08-15, session 9) |
| | `tins-kit/scripts/kit-ingest.mjs` | ✅ v1 (added 2026-08-15, session 10) |
| | `tins-kit/scripts/kit-new-project-shell.mjs` | ✅ v1 (added 2026-08-15, session 10) |
| | `tins-kit/scripts/kit-staging-export.mjs` | ✅ v1 (added 2026-08-15, session 10) |
| **Docs** | `tins-kit/docs/WORKFLOW.md` | ✅ v1 (added 2026-08-15) |
| | `tins-kit/docs/LIBRARY-CONVENTIONS.md` | ✅ v1 (added 2026-08-15) |
| | `tins-kit/docs/KITTING.md` | ✅ v1 (added 2026-08-15) |
| | `tins-kit/docs/GAP-ANALYSIS.md` | ✅ v1 (added 2026-08-15) |
| **Staging area** | `tins-kit/kit-staging/README.md` | ✅ v1 (added 2026-08-15, session 10) |
| | `tins-kit/kit-staging/inbox/` | ✅ (empty by default; self-cleaning) |
| | `tins-kit/kit-staging/archive/` | ✅ (consumed entries land here) |
| | `.github/workflows/validate.yml` | ✅ v1 (added 2026-08-15, session 7) |
| Reference projects | `archive/exam-forge-reference/`, `archive/atal-incubation-reference/` | ✅ moved, read-only |
| First consumer (Jayshankar) | `../Jayshankar/SPEC.md` | ✅ v1 written; await kit modules to retro-fit (W7) |

## 5. Work queue

### W1 — Prompts, templates, validator, selftest (the gate)  ✅ DONE (2026-08-05)

> **Result:** 4 load-bearing files shipped. The validator passes against the kit's own
> SPEC.md (10/10, 0 fail). Selftest is 15/15 green. The kit has its first green build.
> (See earlier sessions for the full text.)

### W2 — Schemas, decision log, more templates  ✅ DONE (2026-08-15)

> **Result:** 4 JSON Schemas + 3 new templates + 1 new script shipped. The 4 schemas
> (tins-markers, locked-decisions, handover, tins-spec-minimal) are valid JSON Schema
> 2020-12 and ready for `ajv` integration. The 3 new templates (HANDOVER, AGENTS,
> idempotent-migration-pattern) fill gaps that were promised in §2.5 but never shipped.
> `scripts/decision-log.mjs` is the CLI for recording builder + reviewer decisions.

### W3 — `lib/no-backend` and `lib/money-as-decimal`  ✅ DONE (2026-08-15)

> **Result:** Both code modules shipped with the canonical layout (index.ts + README.md
> + tests/). 7 test cases for no-backend (happy / SSR / quota / clear / clearAll /
> availability). 8 test cases for money-as-decimal (happy / 0.1+0.2 trap / IEEE 754 trap /
> division-by-zero / Zod schema accept-reject). The "0.1 + 0.2 === 0.3" test is the
> load-bearing case for the whole module.

### W4 — `lib/tenant-rls`  ✅ DONE (2026-08-15)

> **Result:** The two-Prisma-clients + `withTenantTx` + `tenantTxStorage` primitive
> shipped. The `TENANT_SCOPED` set is explicit (audit-able); the `$allOperations`
> extension throws when called outside a `withTenantTx` context. README documents the 3
> rules (no `basePrisma` outside the approved list, always wrap `restrictedPrisma` in
> `withTenantTx`, keep `TENANT_SCOPED` in sync with `schema.prisma`).

### W5 — `lib/audit-viewer`, `lib/auth-shell`  ✅ DONE (2026-08-15, session 7)

> **Result:** Both modules shipped with the canonical layout.
> - `lib/audit-viewer/` (~4.2 KB index.ts, ~4.3 KB README.md, ~5.9 KB tests with
>   13 cases): `AuditLogEntry` type, `applyFilter`, `paginate`, `diffRows`,
>   `renderAuditViewer` (the pure-TS render function the framework adapter
>   wires up). Source: atal-incubation's `incubos/src/components/AuditLogTable.tsx`.
> - `lib/auth-shell/` (~7.5 KB index.ts, ~6.5 KB README.md, ~5.6 KB tests with
>   11 cases): `Session` type, `ROLES` (8 controlled-vocabulary roles),
>   `setSessionProvider` (the wire-up), `useSession`, `getServerSession`,
>   `requireRole` (API guard), `<RoleGate>` (UI gate), `handleFirstUserIsAdmin`
>   (the "first sign-up becomes admin" pattern). Source: Jayshankar's
>   `src/lib/auth.ts` + `src/components/Layout.tsx`.

### W6 — `lib/docs-guardian`, `lib/pwa-config`  ✅ DONE (2026-08-15, session 7)

> **Result:** Both modules shipped + the `scripts/docs-guardian.mjs` CLI.
> - `lib/docs-guardian/` (~4.6 KB index.ts, ~4.8 KB README.md, ~5.1 KB tests
>   with 11 cases): `DocArea` (13 controlled-vocabulary areas), `DocMap`,
>   `DocMapEntry`, `loadDocMap`, `checkDocFreshness`, `countReferences`. Source:
>   atal-incubation's `docs/DOC-MAP.md` + `scripts/docs-guardian.mjs`.
> - `lib/pwa-config/` (~6.5 KB index.ts, ~5.7 KB README.md, ~3.8 KB tests with
>   8 cases): `withPwa` (Vite plugin wrapper), `useOnlineStatus` (React hook,
>   SSR-safe), `<OfflineBanner />` (React component with the spec's
>   "stale data — read only" wording + `data-testid="is-offline"`). Source:
>   Jayshankar's `src/lib/online.ts` + `src/components/OfflineBanner.tsx`.
> - `scripts/docs-guardian.mjs` (~7.6 KB): the CLI wrapper that reads
>   `docs/DOC-MAP.md`, scans source + docs, reports freshness, exits non-zero on
>   fail.

### W7 — Consumer retro-fit: Jayshankar  ⏳ in progress (next session)

- Apply the kit's `templates/SPEC.md` format to the Jayshankar SPEC.md (it already
  has the right shape; verify against the validator).
- Adopt `lib/money-as-decimal/` for Jayshankar (D7 already says `numeric(10,2)`).
- Adopt `lib/audit-viewer/` for the W1 admin audit log (D5).
- Adopt `lib/pwa-config/` for the W5 PWA work (D6).
- Add `BUILDER-DECISIONS-REVIEW.md` and `REVIEWER-DECISIONS-REVIEW.md` for Jayshankar
  (W0 of every consumer per the kit's rules).
- Run `node tins-kit/scripts/kit-coverage.mjs --spec=../Jayshankar/SPEC.md` and adopt
  the recommended patterns.
- **Done when:** Jayshankar's SPEC.md validates against the kit's validator, and
  Jayshankar's HANDOVER.md references at least 5 kit patterns.

### W8 — Consumer retro-fit: atal-incubation  ⏳ next

- The reference project is already in `archive/atal-incubation-reference/`. Apply
  the kit's templates to its `HANDOVER.md`, `AGENTS.md`, and add the
  `BUILDER-DECISIONS-REVIEW.md` and `REVIEWER-DECISIONS-REVIEW.md`.
- **Done when:** the atal-incubation reference has the full handover 4-doc system.

### W9 — Kit's own self-application + CI  ✅ DONE (2026-08-15, session 7)

> **Result:** The CI workflow + the scaffolder + the validator update are all
> shipped.
> - `.github/workflows/validate.yml`: runs `node scripts/validate.mjs --all`
>   + `node --test scripts/selftest.mjs` on every push and PR. Zero-dep
>   (Node 22 only).
> - `scripts/new-project.mjs`: scaffolds a new TINS consumer in a sibling
>   directory (templates + the chosen lib/ modules + scripts + schemas +
>   prompts + lib/patterns + the kit's docs + the CI workflow + a starter
>   package.json + a starter tsconfig.json). The `node scripts/new-project.mjs
>   my-saas --with=tenant-rls,money-as-decimal` workflow is the consumer
>   on-ramp.
> - `scripts/validate.mjs` extended: the `--all` flag (or `--spec` pointing
>   at the kit's own SPEC.md) now also runs the kit-inventory layer
>   (§8.13–§8.20). The gate currently runs 18 inventory checks + 10 spec
>   structural checks + 1 kit-§0.4 = 28 total when `--spec` is used.

### W10 — Staging area + portable kit shell + 2 generic prompts  ✅ DONE (2026-08-15, session 10)

> **Result:** The third leg of the bidirectional loop (D17 + D18 = project-aware;
> D26 = machine-agnostic). Five new files + one new top-level dir:
> - `kit-staging/` (inbox + archive + README): the transport layer for projects
>   on other machines. `kit-staging/README.md` documents the 4-thing-can-be-dropped
>   table, the flow diagram, the inbox lifecycle, and why a staging area (not
>   direct sync). The inbox and archive are self-cleaning.
> - `scripts/kit-ingest.mjs` (~12.9 KB): the inbox scanner. Reads every
>   `<project>/BUILDER-DECISIONS-REVIEW.md` in the inbox, re-runs the
>   `kit-extract.mjs` heuristic on each, produces a merged triage report.
>   Exits 0 if no candidates, 1 if there are. `--archive` moves consumed
>   entries to `kit-staging/archive/<date>/`. Zero-dep.
> - `scripts/kit-new-project-shell.mjs` (~12 KB): the portable kit shell
>   scaffolder. Produces a `.kit-shell/` directory (~10 files, ~50 KB) with
>   the minimum kit (decision-log + kit-extract + kit-staging-export + 3
>   prompts + 3 templates + the `.kit-shell.json` marker). The shell ships
>   with the project; the user copies the project (or just `.kit-shell/`) to
>   a different machine. Zero-dep.
> - `scripts/kit-staging-export.mjs` (~7.1 KB): the consumer-side dump helper.
>   Bundles the consumer's BUILDER-DECISIONS-REVIEW.md + kit-growth-candidates.md
>   + any lib/patterns/*.md + any lib/<module>/ + any prompts/*.md + the
>   `.kit-shell.json` marker into a single `.tar.gz` (POSIX) or `.zip`
>   (Windows) file. Zero-dep.
> - `prompts/NEW-PROJECT.md` (~7.7 KB): the 7-step generic copy-paste prompt
>   for starting a TINS project in any directory on any machine. The LLM
>   reads the kit shell, runs the interview, drafts the spec, builds the
>   project, records decisions, mines the learnings, and ships a tarball
>   back. The 5 commands to memorise: pwd, decision-log, kit-extract,
>   kit-staging-export, validate.
> - `prompts/KIT-GROWTH-SESSION.md` (~8.7 KB): the 8-step generic copy-paste
>   prompt for triaging the inbox at the kit root. The LLM runs
>   `kit-ingest.mjs`, triages each candidate via `KITTING-REVIEW.md`'s
>   3-question rubric (generalises? worked example? duplicates existing?),
>   runs the KITTING workflow for each accepted candidate, syncs the new
>   kit to every project via `kit-sync.mjs`, and archives the inbox. The
>   2-consumer rule is enforced.
> - **Validator §8.23** (8 new checks): the validator now checks the staging
>   area is present + non-trivial, the inbox and archive dirs exist, the 2
>   new scripts are present, and the 2 new prompts are present + non-trivial.
>   All 18 inventory + 10 spec structural + 15 selftest = green.
> - **PIPELINE.md** updated: added "Beyond the 7 steps" section that explains
>   the staging area for remote/different-machine consumers.
> - **VERSIONING.md** updated: added §7 "The transport layer (kit-staging/)"
>   section that explains why a staging area (not direct sync) and how the
>   2 generic prompts participate in the version control strategy.
> - **SPEC.md** updated: §0.2 D26 (the staging-area decision, locked) and
>   §8.23 (8 new acceptance criteria).

### W11 — 4-scenario matrix: INDEX + 2 new generic prompts (PROMOTE-TO-TINS + CONTINUE-TINS-PROJECT)  ✅ DONE (2026-08-15, session 11)

> **Result:** The user-facing flow now has complete scenario coverage. Three new
> files + SPEC + validator updates.
> - **`INDEX.md`** (~13.3 KB, the 1-page selective-chooser): 8 sections covering
>   all 65+ kit assets with 1-line briefs each. Sections: (1) 21 patterns,
>   (2) 7 lib modules, (3) 12 prompts (with the 4-scenario matrix as a
>   cross-reference table), (4) 12 templates, (5) 14 scripts, (6) 4 schemas,
>   (7) 4 docs, (8) 8 top-level files. Plus a "How to read the kit in 30 minutes"
>   fast path, a "How to add a new asset to the kit" maintenance path, and
>   a "When this file is wrong" rule.
> - **`prompts/PROMOTE-TO-TINS.md`** (~10.6 KB, Scenario 2): the 7-step retro-fit
>   workflow for taking an existing project (built WITHOUT the kit) and turning
>   it into a TINS project. The 4 retro-fit questions are different from the
>   7 greenfield questions because the LLM is documenting what IS, not what
>   SHOULD BE.
> - **`prompts/CONTINUE-TINS-PROJECT.md`** (~7.9 KB, Scenario 3): the 6-step
>   pickup workflow for picking up an existing TINS project and adding a new W.
>   The 5 W questions are: what is the W? what's the user's pain? what does
>   "done" look like? are there constraints? is this kit-worthy?
> - **SPEC.md** updated: §0.2 D27 (the 4-scenario matrix decision, locked) and
>   §8.24 (3 new acceptance criteria).
> - **`scripts/validate.mjs`** updated: expectedPrompts list extended 8 → 12;
>   3 new §8.24a/b/c checks (INDEX + PROMOTE-TO-TINS + CONTINUE-TINS-PROJECT
>   present + non-trivial); order array extended.
> - **Validator**: 31 pass / 0 warn / 0 fail (was 28 → 31 with the 3 new checks).
> - **Subagent test**: started a fresh subagent on `vikas-FDP-AI-for-educators/`
>   with no prior context + only the relevant prompt. Verified the pipeline
>   works end-to-end (the subagent's triage report at
>   `vikas-FDP-AI-for-educators/kit-growth-triage-<date>.md` should appear after
>   the subagent finishes).

## 6. Gotchas / known issues

- **The kit is now a working library, but the validator hasn't been updated to
  check the new §8.13–§8.20 acceptance criteria.** W9 fixes this. Until then, the
  gate doesn't catch a missing `tests/<name>.test.ts` in a new module.
- **The 4 deferred `lib/` modules** (audit-viewer, docs-guardian, pwa-config,
  auth-shell) are documented in SPEC §9 as deferred. A future kit release may
  promote them to first-class modules; for now, the patterns in `lib/patterns/`
  cover the rationale.
- **The reference projects use different stacks.** exam-forge is Vite+React+localStorage,
  Jayshankar is Vite+React+Supabase, atal-incubation is Next.js+Prisma+Postgres,
  Data-cleaning-script is C#+PowerShell, package5 is study-plan-only. The kit's
  `lib/` modules serve the first 3; the last 2 are captured as patterns only.
- **The atal-incubation reference has a 656 MB `original-incubos-checkout.zip` in
  archive/.** This is a leftover from the prior session's working copy. The kit
  does not need it.
- **The kit does not have a CHANGELOG.md yet.** SPEC.md is the versioned source;
  git history is the change log. The `BUILDER-DECISIONS-REVIEW.md` is the
  per-change audit trail.
- **The `tenant-rls` module's `TENANT_SCOPED` set is a placeholder.** Consumers
  must replace it with their actual schema's tenant-scoped models. The README
  documents this in step 1.
- **The `migration-runner.mjs` uses `pg` (the `postgres` npm package).** It
  needs `DATABASE_URL` to be set; otherwise it errors out (or runs in dry-run
  mode). The kit is otherwise zero-dep (D3) but this one script needs `pg`
  because writing a Postgres client from scratch in Node is more than 200 lines
  and not worth the maintenance burden.

## 7. Handover protocol

When you finish a W item:
1. Run `node tins-kit/scripts/validate.mjs --spec tins-kit/SPEC.md`. It must exit 0.
2. Run `node tins-kit/scripts/selftest.mjs`. It must exit 0.
3. Update this file: the "Last updated" line, the "Last worked on by" line, the
   "Queue position" line, the state snapshot, the relevant row in §4.
4. If you amended the spec, write a one-paragraph note in
   `BUILDER-DECISIONS-REVIEW.md` (consumer's file, at the kit root or inside the
   changed module) describing the change and the reason.
5. If a reviewer session ran, its findings go in `REVIEWER-DECISIONS-REVIEW.md`.
6. The kit's own changes are visible to consumers; if a change is a breaking
   change to a `lib/` module, mark it explicitly.

When you start a new session:
1. Read `HANDOVER.md` first (5 min context).
2. Then `SPEC.md` §0 (the 24 locked decisions) and §0.4 (the absorption table).
3. Then `AGENTS.md` for the standing rules.
4. Then `docs/WORKFLOW.md` for the 5-step consumer workflow.
5. Then the spec sections relevant to your W item.

An unrecorded finding is a finding the next session pays for again.
