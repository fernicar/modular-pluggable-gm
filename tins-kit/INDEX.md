# INDEX.md — the kit's selective-chooser

> **A 1-page index of every kit asset, with 1-line briefs.** A fresh LLM
> session reads this first, then selectively picks the relevant items.
> Without this, the LLM has to `ls` + `cat` every file to know what's
> available. With this, the LLM can see the whole menu at a glance.
>
> **Read time:** 3 minutes end-to-end. **Save time:** 30+ minutes of
> "what does the kit have?" exploration per fresh session.
>
> **Source:** the kit's selective-chooser discipline (D27). The INDEX
> is the entry point; the per-asset files are the substance.

---

## How to use this

1. **Read this file end-to-end** (3 minutes; 8 sections).
2. **For each asset, decide:** relevant (read in full) / not-relevant (skip).
3. **Apply the relevant patterns + modules + scripts + prompts.**
4. **If unsure, default to "read it."** A 5-minute read is cheaper than
   a 30-minute re-derivation.

When you start a new session at a project, the recommended order is:
`projectname\AGENT-BRIEF.md` (at the project root) → `projectname\tins-kit\PIPELINE.md` (this INDEX's
companion) → **this file** → the specific files you marked as relevant.

---

## 1. Patterns (21)

Architect recipes. Each is ~200–500 lines with worked examples. The
canonical 4-section structure (D19): §0 Why this exists, §1 the
substance, §2 anti-patterns, §3 when this changes.

| Pattern | When to use |
|---|---|
| `projectname\tins-kit\lib\patterns\append-only-audit-log.md` | Every mutation must leave a trail; no UPDATE/DELETE policy, use SECURITY DEFINER trigger. |
| `projectname\tins-kit\lib\patterns\client-side-aggregation.md` | Heuristic for "do this aggregation in JS or in a Postgres view?" |
| `projectname\tins-kit\lib\patterns\cross-tenant-404.md` | Return 404, never 403, when a resource exists in another tenant. |
| `projectname\tins-kit\lib\patterns\empty-states.md` | 3-tier rubric for empty states: action / hint / message. |
| `projectname\tins-kit\lib\patterns\env-vs-config.md` | 3 env files, compose vs. app env, build-time vs. runtime. |
| `projectname\tins-kit\lib\patterns\fifo-cascade-algorithm.md` | Numbered procedure for FIFO algorithms with worked JS + selftest. |
| `projectname\tins-kit\lib\patterns\FRONTEND-OVERHAUL.md` | The "big UI rewrite" pattern: do it as a spec'd sub-project, not a branch. |
| `projectname\tins-kit\lib\patterns\idempotent-migrations.md` | 6 primitives every SQL migration must use. |
| `projectname\tins-kit\lib\patterns\kit-self-application.md` | The "kit grows by mining its consumers" loop. The 2-consumer rule. |
| `projectname\tins-kit\lib\patterns\multi-tenant-rls.md` | Architect's-eye view of tenant RLS (companion to `two-prisma-clients`). |
| `projectname\tins-kit\lib\patterns\observability-first.md` | Liveness/readiness split + 5 must-have alerts + 5 runbooks. |
| `projectname\tins-kit\lib\patterns\outbox-job-queue.md` | Decouple email/webhook/cron from request handling. |
| `projectname\tins-kit\lib\patterns\pinned-deps.md` | Exact versions in `package.json`, manifest-in-lockstep, `.gitignore` for generated. |
| `projectname\tins-kit\lib\patterns\postgres-mutations.md` | Multi-table mutation with RLS bypass via SECURITY DEFINER. |
| `projectname\tins-kit\lib\patterns\prisma-extensions-rls.md` | The `$extends` + AsyncLocalStorage recipe. |
| `projectname\tins-kit\lib\patterns\private-to-public.md` | Shipping a TINS workspace without leaking methodology. |
| `projectname\tins-kit\lib\patterns\pwa-offline-graceful.md` | Read-only offline degradation (the 3-layer offline). |
| `projectname\tins-kit\lib\patterns\shortfall-pattern.md` | Never fail silently; return `{ result, shortfall, warnings }`. |
| `projectname\tins-kit\lib\patterns\supabase-auth-trigger.md` | The canonical Supabase Auth + `public.users` wiring recipe. |
| `projectname\tins-kit\lib\patterns\two-prisma-clients.md` | Multi-tenant Postgres isolation via `basePrisma` + `restrictedPrisma`. |
| `projectname\tins-kit\lib\patterns\versioned-spec-amendment.md` | Merge-ready amendment file convention. |

## 2. Lib code modules (7)

Drop-in code. Each has `index.ts` + `README.md` + `tests/`. The
consumer `cp -r`s the module into their own `projectname\lib\` (or wherever the
project keeps its code).

| Module | When to use |
|---|---|
| `projectname\tins-kit\lib\no-backend\` | localStorage state with quota + clear + SSR-safety (`useLocalState`, `clearLocalState`, `isLocalStorageAvailable`, `LocalStateError`). |
| `projectname\tins-kit\lib\money-as-decimal\` | Zod schema + `fromString` / `toString` / `format` / `sum` / `subtract` / `multiply` / `divide` / `equals` / `gt` / `lt` (the "0.1+0.2 === 0.3" trap solver). |
| `projectname\tins-kit\lib\tenant-rls\` | `basePrisma` + `restrictedPrisma` + `withTenantTx` + `tenantTxStorage` + `TENANT_SCOPED` (the multi-tenant Prisma primitive). |
| `projectname\tins-kit\lib\audit-viewer\` | `AuditLogEntry` + `applyFilter` + `paginate` + `diffRows` + `renderAuditViewer` (the pure-TS render function the framework adapter wires up). |
| `projectname\tins-kit\lib\docs-guardian\` | `DocArea` (13 controlled-vocab areas) + `DocMap` + `loadDocMap` + `checkDocFreshness` + `countReferences` (the self-maintaining docs system). |
| `projectname\tins-kit\lib\pwa-config\` | `withPwa` (Vite plugin) + `useOnlineStatus` (React hook, SSR-safe) + `<OfflineBanner />`. |
| `projectname\tins-kit\lib\auth-shell\` | `Session` + `ROLES` (8-role vocab) + `setSessionProvider` + `useSession` + `getServerSession` + `requireRole` + `<RoleGate>` + `handleFirstUserIsAdmin`. |

## 3. Prompts (12)

Paste-into-fresh-session format (D4). Each is a complete script an LLM
session can ingest. **One per scenario in the user-facing flow** (D27).

| Prompt | When to use |
|---|---|
| `projectname\tins-kit\prompts\NEW-PROJECT.md` | **Scenario 1.** Start a new TINS project from scratch using the kit shell (7-step generic copy-paste). |
| `projectname\tins-kit\prompts\PROMOTE-TO-TINS.md` | **Scenario 2.** Take an existing project (built without the kit) and turn it into a TINS project (7-step retro-fit). |
| `projectname\tins-kit\prompts\CONTINUE-TINS-PROJECT.md` | **Scenario 3.** Pick up an existing TINS project and add a new W (6-step pickup). |
| `projectname\tins-kit\prompts\KIT-GROWTH-SESSION.md` | **Scenario 4.** At the kit root: triage `projectname\tins-kit\kit-staging\inbox\`, run KITTING for accepted candidates, sync to projects, archive the inbox. |
| `projectname\tins-kit\prompts\SPEC-AUTHOR.md` | Interview the user (7 questions + A/B/C pass), then draft `SPEC.md`. |
| `projectname\tins-kit\prompts\SPEC-REVIEWER.md` | A separate reviewer session reviews a frozen-for-v1 `SPEC.md` (6 review passes). |
| `projectname\tins-kit\prompts\BUILDER-REVIEW-TEMPLATE.md` | The template for `BUILDER-DECISIONS-REVIEW.md` (with worked example D1). |
| `projectname\tins-kit\prompts\REVIEWER-REVIEW-TEMPLATE.md` | The template for `REVIEWER-DECISIONS-REVIEW.md` (with worked example R1). |
| `projectname\tins-kit\prompts\INTERVIEW-CHECKLIST.md` | The 1-page reference for `SPEC-AUTHOR`'s 7 questions + A/B/C pass + §0.3 "what I guessed". |
| `projectname\tins-kit\prompts\KITTING.md` | The per-pattern workflow for adding a new pattern to the kit (9 steps). |
| `projectname\tins-kit\prompts\KITTING-REVIEW.md` | The triage rubric for `kit-extract.mjs` candidates (3-question accept/reject/defer). |
| `projectname\tins-kit\prompts\RELEASE-CHECKLIST.md` | Pre-deploy gate (typecheck/build/test, smoke, 5-min soak, private-to-public, docs, security, observability, backout). |

## 4. Templates (12)

Consumer copies + fills. The TINS docs system.

| Template | When to use |
|---|---|
| `projectname\tins-kit\templates\SPEC.md` | The consumer's `SPEC.md` (the source of truth). |
| `projectname\tins-kit\templates\HANDOVER.md` | The consumer's handover work system (W-queue + state + gotchas + protocol). |
| `projectname\tins-kit\templates\AGENTS.md` | The consumer's 1-page LLM onboarding. |
| `projectname\tins-kit\templates\TRAININGS.md` | The consumer's debugging wisdom handbook. |
| `projectname\tins-kit\templates\BUILDER-DECISIONS-REVIEW.md` | The consumer's decision log (every non-obvious decision). |
| `projectname\tins-kit\templates\REVIEWER-DECISIONS-REVIEW.md` | The consumer's review log. |
| `projectname\tins-kit\templates\PROJECT-AGENT-BRIEF.md` | The 1-page per-project brief (a project's first read). |
| `projectname\tins-kit\templates\zod-schemas\money.zod.ts` | The Zod schema for money (`MONEY_REGEX = /^\d+\.\d{2}$/`). |
| `projectname\tins-kit\templates\sql\rls-policies.sql` | The idempotent RLS-enable migration. |
| `projectname\tins-kit\templates\sql\audit-trigger.sql` | The append-only audit log trigger (idempotent). |
| `projectname\tins-kit\templates\sql\idempotent-migration-pattern.sql` | A starter migration showing the 6 idempotency primitives. |
| `projectname\tins-kit\templates\eslint\no-float-money.js` | The ESLint rule that bans `Number()` and `parseFloat()` on money. |
| `projectname\tins-kit\templates\.gitignore` | The kit's recommended `.gitignore` (9 must-ignore categories). |

## 5. Scripts (14)

Zero-dep Node ESM (except `projectname\tins-kit\scripts\migration-runner.mjs` which uses `pg`).
Run with `node projectname\tins-kit\scripts\<name>.mjs`. All exit 0 on success, non-zero
on failure.

| Script | When to use |
|---|---|
| `projectname\tins-kit\scripts\validate.mjs` | The spec validator. `--spec=<path>` runs the spec checks; `--kit` or `--all` runs the inventory checks. The gate. |
| `projectname\tins-kit\scripts\selftest.mjs` | The self-test that proves `validate.mjs` fails on known defects. |
| `projectname\tins-kit\scripts\migration-runner.mjs` | Apply SQL migrations in order, idempotent, track in `migrations_applied` table. |
| `projectname\tins-kit\scripts\decision-log.mjs` | Append a date-stamped decision to `BUILDER-DECISIONS-REVIEW.md` or `REVIEWER-DECISIONS-REVIEW.md`. |
| `projectname\tins-kit\scripts\kit-coverage.mjs` | Given a consumer's `SPEC.md`, print which `projectname\tins-kit\lib\patterns\` entries are likely to apply. |
| `projectname\tins-kit\scripts\kit-listing.mjs` | List every pattern / prompt / schema / template / script / lib module / doc. |
| `projectname\tins-kit\scripts\kit-new-pattern.mjs` | Scaffold a new `projectname\tins-kit\lib\patterns\<name>.md` from the canonical 4-section template. |
| `projectname\tins-kit\scripts\new-project.mjs` | Scaffold a new TINS consumer in a sibling directory (templates + the chosen `projectname\tins-kit\lib\` modules). |
| `projectname\tins-kit\scripts\docs-guardian.mjs` | The CLI wrapper around `projectname\tins-kit\lib\docs-guardian\` that checks docs freshness. |
| `projectname\tins-kit\scripts\kit-extract.mjs` | The auto-miner: scores consumer decisions 0–7, produces `kit-growth-candidates.md`. |
| `projectname\tins-kit\scripts\kit-sync.mjs` | The workhorse: pushes the top-level kit to a project's vendored copy (additive + update). |
| `projectname\tins-kit\scripts\kit-ingest.mjs` | The inbox scanner: scans `projectname\tins-kit\kit-staging\inbox\`, produces a merged triage report. |
| `projectname\tins-kit\scripts\kit-new-project-shell.mjs` | The portable kit shell scaffolder (~50 KB output). |
| `projectname\tins-kit\scripts\kit-staging-export.mjs` | The consumer-side dump helper: bundles kit-worthy artefacts into a tarball. |

## 6. Schemas (4)

JSON Schema 2020-12. For static artefacts (D6, D22). Runtime input
validation is the consumer's responsibility.

| Schema | What it validates |
|---|---|
| `projectname\tins-kit\schemas\tins-markers.schema.json` | The `<!-- TINS -->` and `<!-- ZS: -->` block at the top of every `SPEC.md`. |
| `projectname\tins-kit\schemas\locked-decisions.schema.json` | The §0.2 table structure (`Decision`, `Resolution` columns). |
| `projectname\tins-kit\schemas\handover.schema.json` | The `HANDOVER.md` header + W-item structure. |
| `projectname\tins-kit\schemas\tins-spec-minimal.schema.json` | The minimum viable `SPEC.md` shape (§0, §1, §2, §4, §8, §9). |

## 7. Docs (4)

| Doc | What it covers |
|---|---|
| `projectname\tins-kit\docs\WORKFLOW.md` | The full consumer flow: spec → build → record → mine → sync. |
| `projectname\tins-kit\docs\LIBRARY-CONVENTIONS.md` | How to write a new pattern / module / prompt (canonical layouts). |
| `projectname\tins-kit\docs\KITTING.md` | The per-pattern KITTING workflow (for the kit root). |
| `projectname\tins-kit\docs\GAP-ANALYSIS.md` | The 60 gaps (G01–G60) that the kit grew from. |

## 8. Top-level files (the kit's own docs)

| File | What it covers |
|---|---|
| `projectname\tins-kit\INDEX.md` | This file. The selective-chooser. |
| `projectname\tins-kit\PIPELINE.md` | The 7-step universal methodology (read first). |
| `projectname\tins-kit\VERSIONING.md` | The 7 version control rules + the staging transport layer. |
| `projectname\tins-kit\SPEC.md` | The kit's own `SPEC.md` (the source). |
| `projectname\tins-kit\HANDOVER.md` | The kit's work system (state + W-queue + gotchas). |
| `projectname\tins-kit\AGENTS.md` | The kit's 1-page LLM onboarding. |
| `projectname\tins-kit\BUILDER-DECISIONS-REVIEW.md` | The kit's own decision log. |
| `projectname\tins-kit\kit-staging\README.md` | The transport layer spec (inbox + archive + 2 generic prompts). |

---

## The 4 generic prompts (the user-facing flow, D27)

The 4 generic prompts cover the 4 scenarios a user can be in. Pick the
one that matches where you are:

| If you are... | Use prompt... | You should have read... |
|---|---|---|
| **Scenario 1:** starting a NEW project from scratch | `projectname\tins-kit\prompts\NEW-PROJECT.md` | `projectname\tins-kit\INDEX.md` + `projectname\tins-kit\PIPELINE.md` |
| **Scenario 2:** retro-fitting an EXISTING project (no kit) | `projectname\tins-kit\prompts\PROMOTE-TO-TINS.md` | `projectname\tins-kit\INDEX.md` + `projectname\tins-kit\PIPELINE.md` |
| **Scenario 3:** continuing an EXISTING TINS project | `projectname\tins-kit\prompts\CONTINUE-TINS-PROJECT.md` | `projectname\tins-kit\INDEX.md` + `projectname\tins-kit\PIPELINE.md` + the project's `projectname\HANDOVER.md` |
| **Scenario 4:** at the kit root, triaging the inbox | `projectname\tins-kit\prompts\KIT-GROWTH-SESSION.md` | `projectname\tins-kit\INDEX.md` + `projectname\tins-kit\PIPELINE.md` + `projectname\tins-kit\kit-staging\README.md` |

The prompts are **paste-into-fresh-session format** (D4). They are
self-contained: no "see also" links across files. The INDEX is the only
thing the user has to know about before choosing a prompt.

---

## How to read the kit in 30 minutes (the fast path)

1. **Read this file** (3 min).
2. **Read `projectname\tins-kit\PIPELINE.md`** (5 min).
3. **Read the project's `projectname\AGENT-BRIEF.md`** (2 min).
4. **Read the kit's `projectname\tins-kit\HANDOVER.md`** §1 + §5 (3 min) — the state + W-queue.
5. **Run `node projectname\tins-kit\scripts\kit-coverage.mjs --spec=projectname\SPEC.md`** (1 min) — see what applies.
6. **Read the recommended patterns** in full (~20 min for 5 patterns).
7. **You're ready to build.**

Total: ~30 min. After that, the LLM is at the project's level of context.

---

## How to add a new asset to the kit (the maintenance path)

1. **Pattern**: scaffold via `projectname\tins-kit\scripts\kit-new-pattern.mjs <name>`, fill the §0/§1/§2/§3 sections, add a §8.X acceptance criterion to `projectname\tins-kit\SPEC.md`, add a validator check.
2. **Lib module**: `mkdir projectname\tins-kit\lib\<name>\`, write `index.ts` + `README.md` + `projectname\tins-kit\lib\<name>\tests\<name>.test.ts`, add a §8.X, add a selftest case.
3. **Prompt**: write `projectname\tins-kit\prompts\<name>.md` in paste-into-fresh-session format, add a §8.X, add a row to this INDEX.
4. **Script**: write `projectname\tins-kit\scripts\<name>.mjs` (zero-dep), add a §8.X, add a row to this INDEX.
5. **Template**: write `projectname\tins-kit\templates\<name>.md`, add a §8.X, add a row to this INDEX.
6. **Update this file** with the new asset's 1-line brief. **This step is non-negotiable.**

---

## When this file is wrong

If a pattern / module / prompt / script is missing from this file, the
file is wrong. If a brief is misleading, the file is wrong. Fix it.
The whole point of this file is to be the single source of truth for
"what's in the kit."

---

*— End of `projectname\tins-kit\INDEX.md`. See also: `projectname\tins-kit\PIPELINE.md` (the 7-step
methodology), `projectname\tins-kit\VERSIONING.md` (the version control + staging
transport), `projectname\tins-kit\kit-staging\README.md` (the inbox workflow), and the
4 generic prompts at `projectname\tins-kit\prompts\`. This file is referenced by every
generic prompt's "Read these files first" section.*
