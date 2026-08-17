# BUILDER-DECISIONS-REVIEW.md — the kit's own build decisions

> **The kit consumes its own methodology (D2).** This file applies the
> `modular-pluggable-gm\tins-kit\templates\BUILDER-DECISIONS-REVIEW.md` format to the kit's own
> non-obvious build decisions. The format is self-referential by design:
> the kit's templates are the templates the kit uses.
>
> **Source:** `modular-pluggable-gm\tins-kit\SPEC.md` D2 ("tins-kit consumes its own methodology").

---

## D1 — Pull forward `modular-pluggable-gm\tins-kit\lib\patterns\supabase-auth-trigger.md` from W5 to "now"

**What changed.** Wrote `modular-pluggable-gm\tins-kit\lib\patterns\supabase-auth-trigger.md` (~480 lines) — the canonical Supabase Auth + `public.users` wiring recipe, bundling 3 lessons crystallised in Jayshankar's W1.5 live apply. Updated `modular-pluggable-gm\tins-kit\SPEC.md` (added `modular-pluggable-gm\tins-kit\lib\patterns\` to the directory tree, added a row to the §0.4 absorption table). Updated `modular-pluggable-gm\tins-kit\HANDOVER.md`.

**Why.** The 3 W1.5 decisions (FK drop, trigger meta-data, GRANT service_role) are too valuable to leave in a consumer's `modular-pluggable-gm\<consumer>\BUILDER-DECISIONS-REVIEW.md` where only that consumer's next session will read them.

**Impact on downstream.** Future TINS consumers on Supabase ship with the 3 fixes pre-applied.

**Cross-references:** `modular-pluggable-gm\tins-kit\SPEC.md` §0.4, `modular-pluggable-gm\tins-kit\lib\patterns\supabase-auth-trigger.md`.

## D2 — Pull forward W2 templates: BUILDER/REVIEWER-DECISIONS-REVIEW, TRAININGS

**What changed.** Wrote 3 templates under `modular-pluggable-gm\tins-kit\templates\`. Also wrote this file — the kit's first self-application of its own templates.

**Why.** The user asked "is recording lessons learned a pattern that's already in tins-kit project creation?" The honest answer was: partially. Pulling the templates forward from W2 to "now" crystallises the pattern while the lessons are fresh.

**Cross-references:** `modular-pluggable-gm\tins-kit\SPEC.md` §2.5, `modular-pluggable-gm\tins-kit\templates\BUILDER-DECISIONS-REVIEW.md`.

## D3 — Add the 2 lesson-recording validator checks to Jayshankar's `modular-pluggable-gm\Jayshankar\validate.mjs` (not the kit's)

**What changed.** The kit's `modular-pluggable-gm\tins-kit\scripts\validate.mjs` is SPEC-focused. The 2 new checks were added to Jayshankar's `modular-pluggable-gm\Jayshankar\validate.mjs` (the consumer's validator), not the kit's.

**Why not in the kit's validator.** A check that looks for `modular-pluggable-gm\<consumer>\BUILDER-DECISIONS-REVIEW.md` in some consumer directory is out of scope for the kit's structural validator.

**Cross-references:** `modular-pluggable-gm\tins-kit\SPEC.md` §0.2 D3, `modular-pluggable-gm\tins-kit\scripts\validate.mjs`.

## D4 — Pull forward `modular-pluggable-gm\tins-kit\lib\patterns\postgres-mutations.md` (SECURITY DEFINER pattern)

**What changed.** Wrote `modular-pluggable-gm\tins-kit\lib\patterns\postgres-mutations.md` (~310 lines).

**Why.** The transfer form was the first user action that touched 2 tables with different RLS policies. The function approach is the only one that gives race-condition safety AND RLS bypass AND a clean error message.

**Cross-references:** `modular-pluggable-gm\tins-kit\SPEC.md` §0.4, `modular-pluggable-gm\tins-kit\lib\patterns\postgres-mutations.md`, Jayshankar decision 23.

## D5 — Pull forward `modular-pluggable-gm\tins-kit\lib\patterns\client-side-aggregation.md` (JS-first heuristic)

**What changed.** Wrote `modular-pluggable-gm\tins-kit\lib\patterns\client-side-aggregation.md` (~190 lines).

**Why.** A heuristic for "do this aggregation in JavaScript or in a Postgres view?" with a worked example (Jayshankar's `StockBySku`).

**Cross-references:** `modular-pluggable-gm\tins-kit\SPEC.md` §0.4, `modular-pluggable-gm\tins-kit\lib\patterns\client-side-aggregation.md`, Jayshankar decision 24.

## D6 — Pull forward `modular-pluggable-gm\tins-kit\lib\patterns\pwa-offline-graceful.md` (3-layer offline)

**What changed.** Wrote `modular-pluggable-gm\tins-kit\lib\patterns\pwa-offline-graceful.md` (~260 lines).

**Why.** PWA offline degradation is common to many TINS consumers.

**Cross-references:** `modular-pluggable-gm\tins-kit\SPEC.md` §0.4, `modular-pluggable-gm\tins-kit\lib\patterns\pwa-offline-graceful.md`, Jayshankar decisions 26, 27.

## D7 — Pull forward `modular-pluggable-gm\tins-kit\lib\patterns\empty-states.md` (3-tier rubric)

**What changed.** Wrote `modular-pluggable-gm\tins-kit\lib\patterns\empty-states.md` (~190 lines).

**Why.** A 3-tier rubric for empty states: action / hint / message. Worked example: Jayshankar's three empty states.

**Cross-references:** `modular-pluggable-gm\tins-kit\SPEC.md` §0.4, `modular-pluggable-gm\tins-kit\lib\patterns\empty-states.md`, Jayshankar decision 28.

## D8 — Add Lesson 4 to `modular-pluggable-gm\tins-kit\lib\patterns\supabase-auth-trigger.md` (the `authenticated` GRANT)

**What changed.** Updated `modular-pluggable-gm\tins-kit\lib\patterns\supabase-auth-trigger.md` to add a 4th lesson: `authenticated` ALSO needs explicit GRANTs on `public.*`.

**Why.** The first time the browser called `supabase.from('skus').select('*')`, the request returned `SQLSTATE 42501`. The RLS layer is downstream of the GRANT layer; without the GRANT, RLS is moot.

**Cross-references:** Jayshankar decision 16, `modular-pluggable-gm\tins-kit\lib\patterns\supabase-auth-trigger.md`.

## D9 — Add `modular-pluggable-gm\tins-kit\lib\patterns\private-to-public.md` (shipping a TINS workspace)

**What changed.** Wrote `modular-pluggable-gm\tins-kit\lib\patterns\private-to-public.md` (~480 lines, 9 sections) — the canonical workflow for producing a public-ready sibling folder from a private working copy. Bundles 5 lessons from the Jayshankar Mode A release on 2026-08-13.

**Why.** The first TINS consumer to reach "ship publicly" — the consumer's working copy had `modular-pluggable-gm\Jayshankar\AGENTS.md`, `modular-pluggable-gm\Jayshankar\HANDOVER.md`, `modular-pluggable-gm\Jayshankar\SPEC.md`, `modular-pluggable-gm\Jayshankar\tins-kit\`, `modular-pluggable-gm\Jayshankar\archive\`, plus probe scripts and a v0.dev reference zip, none of which belong in a public repo. The first attempt took ~2 hours. The pattern is the checklist that didn't exist.

**Cross-references:** `modular-pluggable-gm\tins-kit\SPEC.md` §0.4, `modular-pluggable-gm\tins-kit\lib\patterns\private-to-public.md`, Jayshankar Mode A.

## D10 — Pull forward the 13 new patterns from the gap analysis (G01–G13)

**What changed.** Wrote 13 new `modular-pluggable-gm\tins-kit\lib\patterns\<name>.md` files, all bundling 2+ lessons from 2+ reference projects, with the 4-section structure (D19) and the canonical footer:
- `modular-pluggable-gm\tins-kit\lib\patterns\two-prisma-clients.md` (G01) — multi-tenant Postgres isolation via two Prisma clients + `withTenantTx` + `app.current_tenant`. Source: atal-incubation.
- `modular-pluggable-gm\tins-kit\lib\patterns\cross-tenant-404.md` (G02) — return 404, never 403, when a resource exists in another tenant. Source: atal-incubation `modular-pluggable-gm\tins-kit\archive\atal-incubation-reference\HANDOVER.md` §9.
- `modular-pluggable-gm\tins-kit\lib\patterns\outbox-job-queue.md` (G03) — decouple email/webhook/cron from request handling. Source: atal-incubation NotificationOutbox + JobQueue + CronLog.
- `modular-pluggable-gm\tins-kit\lib\patterns\append-only-audit-log.md` (G04) — every mutation writes via a SECURITY DEFINER trigger; no UPDATE/DELETE policy. Source: atal-incubation + Jayshankar.
- `modular-pluggable-gm\tins-kit\lib\patterns\multi-tenant-rls.md` (G05) — architect's-eye view of tenant RLS (companion to `modular-pluggable-gm\tins-kit\lib\patterns\two-prisma-clients.md`).
- `modular-pluggable-gm\tins-kit\lib\patterns\fifo-cascade-algorithm.md` (G06) — numbered procedure + JS fixture + selftest for FIFO algorithms. Source: Jayshankar + atal-incubation.
- `modular-pluggable-gm\tins-kit\lib\patterns\shortfall-pattern.md` (G07) — never fail silently; return `{ result, shortfall, warnings }`. Source: Jayshankar + Data-cleaning-script.
- `modular-pluggable-gm\tins-kit\lib\patterns\idempotent-migrations.md` (G08) — 6 primitives every migration must use. Source: Jayshankar + atal-incubation.
- `modular-pluggable-gm\tins-kit\lib\patterns\pinned-deps.md` (G09) — exact versions in `package.json`, `.gitignore` for generated, manifest-in-lockstep. Source: atal-incubation + Data-cleaning-script.
- `modular-pluggable-gm\tins-kit\lib\patterns\observability-first.md` (G10) — liveness/readiness split + 5 must-have alerts + 5 runbooks + per-tenant metric labels. Source: atal-incubation.
- `modular-pluggable-gm\tins-kit\lib\patterns\env-vs-config.md` (G11) — 3 env files, compose vs. app env, build-time vs. runtime. Source: atal-incubation + Data-cleaning-script.
- `modular-pluggable-gm\tins-kit\lib\patterns\prisma-extensions-rls.md` (G12) — the `$extends` + AsyncLocalStorage recipe. Source: atal-incubation.
- `modular-pluggable-gm\tins-kit\lib\patterns\versioned-spec-amendment.md` (G13) — merge-ready amendment file convention. Source: `modular-pluggable-gm\Jayshankar\SPEC-AMENDMENT-v2.md` + `modular-pluggable-gm\tins-kit\archive\atal-incubation-reference\specs\SPEC-v3.md` supersedes `modular-pluggable-gm\tins-kit\archive\atal-incubation-reference\specs\AICL_updated.md`.

**Why.** The 5 reference projects (exam-forge, Jayshankar, atal-incubation, Data-cleaning-script, package5) crystallised 60 patterns that recur in 2+ projects but were not in the kit. The gap analysis (`modular-pluggable-gm\tins-kit\docs\GAP-ANALYSIS.md`) is the live record. This is the evergrowing loop (D17) in action.

**Impact on downstream.** Any TINS consumer can `cp -r modular-pluggable-gm\tins-kit\lib\patterns\<name>.md modular-pluggable-gm\<consumer>\src\lib\patterns\` and follow the recipe. The kit's `modular-pluggable-gm\tins-kit\scripts\kit-coverage.mjs` automatically recommends which patterns apply to a given consumer's `modular-pluggable-gm\<consumer>\SPEC.md`.

**Cross-references:** `modular-pluggable-gm\tins-kit\SPEC.md` §0.4 (13 new rows), §0.2 D17–D19 (the decisions), §2.3 (the patterns section), §4.1 (the directory tree), §8.13 (the acceptance criteria), `modular-pluggable-gm\tins-kit\docs\GAP-ANALYSIS.md` (the source).

## D11 — Pull forward the 6 new prompts (G14–G19)

**What changed.** Wrote 6 new `modular-pluggable-gm\tins-kit\prompts\<name>.md` files, all complete paste-into-fresh-session prompts (D4):
- `modular-pluggable-gm\tins-kit\prompts\BUILDER-REVIEW-TEMPLATE.md` (G14) — the consumer's `modular-pluggable-gm\<consumer>\BUILDER-DECISIONS-REVIEW.md` template, with worked example D1.
- `modular-pluggable-gm\tins-kit\prompts\REVIEWER-REVIEW-TEMPLATE.md` (G15) — the consumer's `modular-pluggable-gm\<consumer>\REVIEWER-DECISIONS-REVIEW.md` template, with worked example R1.
- `modular-pluggable-gm\tins-kit\prompts\INTERVIEW-CHECKLIST.md` (G16) — the one-page reference for `modular-pluggable-gm\tins-kit\prompts\SPEC-AUTHOR.md`'s 7 questions + A/B/C pass + §0.3 "what I guessed".
- `modular-pluggable-gm\tins-kit\prompts\SPEC-REVIEWER.md` (G17) — the prompt a separate reviewer session runs against a frozen-for-v1 `modular-pluggable-gm\<consumer>\SPEC.md` (6 review passes).
- `modular-pluggable-gm\tins-kit\prompts\KITTING.md` (G18) — the machine-facing workflow for adding a new pattern to the kit (9 steps).
- `modular-pluggable-gm\tins-kit\prompts\RELEASE-CHECKLIST.md` (G19) — the pre-deploy gate (8 sections: typecheck/build/test, smoke test, 5-min soak, private-to-public, docs, security, observability, backout).

**Why.** The kit's `modular-pluggable-gm\tins-kit\SPEC.md` §2.1 promised these prompts but they weren't shipped. The gap analysis identified the gap; this decision closes it.

**Impact on downstream.** Every TINS consumer gets a complete prompt library. The `SPEC-REVIEWER` prompt is the discipline that prevents "writer's bias" (a separate session reviews the spec).

**Cross-references:** `modular-pluggable-gm\tins-kit\SPEC.md` §0.2 D4 (paste-into-session format), §2.1 (the prompts layer), §8.7 + §8.15 (the acceptance criteria), `modular-pluggable-gm\tins-kit\docs\WORKFLOW.md` (where the prompts fit in the consumer flow).

## D12 — Pull forward the 8 new templates (G20–G27)

**What changed.** Wrote 8 new files under `modular-pluggable-gm\tins-kit\templates\`:
- `modular-pluggable-gm\tins-kit\templates\HANDOVER.md` (G20) — the consumer's HANDOVER work system (W-queue + state snapshot + gotchas + protocol).
- `modular-pluggable-gm\tins-kit\templates\AGENTS.md` (G21) — the consumer's 1-page LLM onboarding (60-second orientation + reading list + standing rules + ask-vs-try).
- `modular-pluggable-gm\tins-kit\templates\zod-schemas\money.zod.ts` (G22) — the Zod schema for money, with the `MONEY_REGEX = /^\d+\.\d{2}$/` contract.
- `modular-pluggable-gm\tins-kit\templates\sql\rls-policies.sql` (G23) — the idempotent RLS-enable migration (now in `modular-pluggable-gm\tins-kit\templates\`, not `modular-pluggable-gm\tins-kit\lib\`).
- `modular-pluggable-gm\tins-kit\templates\sql\audit-trigger.sql` (G24) — the append-only audit log trigger, idempotent.
- `modular-pluggable-gm\tins-kit\templates\eslint\no-float-money.js` (G25) — the ESLint rule that bans `Number()` and `parseFloat()` on money fields.
- `modular-pluggable-gm\tins-kit\templates\.gitignore` (G26) — the kit's recommended `.gitignore` (9 must-ignore categories).
- `modular-pluggable-gm\tins-kit\templates\sql\idempotent-migration-pattern.sql` (G27) — a starter migration showing the 6 idempotency primitives.

**Why.** The `modular-pluggable-gm\tins-kit\SPEC.md` §2.5 promised these templates; the gap analysis identified the gap. The consumer retro-fit (W7) needs every template present and non-empty.

**Impact on downstream.** Consumers copy the templates, fill in the project-specific values, and have a complete TINS workspace on day 1.

**Cross-references:** `modular-pluggable-gm\tins-kit\SPEC.md` §2.5 (the templates layer), §8.6 + §8.16 (the acceptance criteria), `modular-pluggable-gm\tins-kit\docs\WORKFLOW.md` §4.

## D13 — Pull forward the 3 lib code modules (G28–G30)

**What changed.** Wrote 3 new `modular-pluggable-gm\tins-kit\lib\<name>\` modules, each with `index.ts` + `README.md` + `tests\<name>.test.ts` (D20):
- `modular-pluggable-gm\tins-kit\lib\no-backend\` (G28) — `useLocalState` + `clearLocalState` + `isLocalStorageAvailable` + `LocalStateError`. 5 source files, 7 test cases. Source: exam-forge + Jayshankar.
- `modular-pluggable-gm\tins-kit\lib\money-as-decimal\` (G29) — Zod schema + `fromString` / `toString` / `format` / `sum` / `subtract` / `multiply` / `divide` / `equals` / `gt` / `lt` + `ZERO`. 1 source file, 8 test cases including the load-bearing "0.1 + 0.2 === 0.3" test. Source: atal-incubation + Jayshankar.
- `modular-pluggable-gm\tins-kit\lib\tenant-rls\` (G30) — `basePrisma` + `restrictedPrisma` + `getPrismaClient` + `withTenantTx` + `tenantTxStorage`. 1 source file, 3 test cases. Source: atal-incubation.

**Why.** The `modular-pluggable-gm\tins-kit\SPEC.md` §2.3 promised the modules; the gap analysis identified the gap. The 4 deferred modules (audit-viewer, docs-guardian, pwa-config, auth-shell) are documented in `modular-pluggable-gm\tins-kit\SPEC.md` §9.

**Impact on downstream.** Consumers `cp -r modular-pluggable-gm\tins-kit\lib\<name>\ modular-pluggable-gm\<consumer>\src\lib\<name>\` and have a tested, documented drop-in. The `tenant-rls` module is the most consequential: it ships the two-Prisma-clients + AsyncLocalStorage + `withTenantTx` primitive, the `TENANT_SCOPED` set, and the rules (no `basePrisma` outside the approved list, always wrap `restrictedPrisma` in `withTenantTx`, keep `TENANT_SCOPED` in sync).

**Cross-references:** `modular-pluggable-gm\tins-kit\SPEC.md` §2.3 (the lib layer), §8.14 (the acceptance criteria), `modular-pluggable-gm\tins-kit\docs\LIBRARY-CONVENTIONS.md` (the conventions).

## D14 — Pull forward the 5 new scripts (G31–G35)

**What changed.** Wrote 5 new `modular-pluggable-gm\tins-kit\scripts\<name>.mjs` files, all zero-dep Node ESM (D3) except `migration-runner.mjs` (which uses `pg`):
- `modular-pluggable-gm\tins-kit\scripts\migration-runner.mjs` (G31) — apply SQL migrations in order, idempotent, track in `migrations_applied` table. Supports `--dry-run`, `--check`, `--dir=<path>`. Source: Jayshankar supabase CLI + atal-incubation prisma migrate.
- `modular-pluggable-gm\tins-kit\scripts\decision-log.mjs` (G32) — append a date-stamped decision to `modular-pluggable-gm\<consumer>\BUILDER-DECISIONS-REVIEW.md` or `modular-pluggable-gm\<consumer>\REVIEWER-DECISIONS-REVIEW.md`. Source: atal-incubation `modular-pluggable-gm\tins-kit\archive\atal-incubation-reference\scripts\decision-log.mjs` (already existed, promoted to first-class).
- `modular-pluggable-gm\tins-kit\scripts\kit-coverage.mjs` (G33) — given a consumer's `modular-pluggable-gm\<consumer>\SPEC.md`, print which `modular-pluggable-gm\tins-kit\lib\patterns\` entries are likely to apply (keyword-based classifier). Source: new.
- `modular-pluggable-gm\tins-kit\scripts\kit-listing.mjs` (G34) — list every pattern / prompt / schema / template / script / lib module / doc. Supports `--json` and `--kind=<name>`. Source: new.
- `modular-pluggable-gm\tins-kit\scripts\kit-new-pattern.mjs` (G35) — scaffold a new `modular-pluggable-gm\tins-kit\lib\patterns\<name>.md` from the canonical 4-section template. Source: new. Closes the evergrowing-project loop (D17).

**Why.** The `modular-pluggable-gm\tins-kit\SPEC.md` §2.4 promised these scripts; the gap analysis identified the gap.

**Impact on downstream.** The `migration-runner.mjs` is the consumer's CI gate for SQL changes. The `decision-log.mjs` is the consumer's discipline for recording decisions. The `kit-coverage.mjs` + `kit-listing.mjs` + `kit-new-pattern.mjs` are the kit's self-maintenance tools.

**Cross-references:** `modular-pluggable-gm\tins-kit\SPEC.md` §2.4 (the scripts layer), §8.17 (the acceptance criteria), `modular-pluggable-gm\tins-kit\docs\KITTING.md` §5–6 (where kit-new-pattern.mjs fits).

## D15 — Pull forward the 4 new schemas (G36–G39)

**What changed.** Wrote 4 new `modular-pluggable-gm\tins-kit\schemas\<name>.schema.json` files, all valid JSON Schema 2020-12:
- `modular-pluggable-gm\tins-kit\schemas\tins-markers.schema.json` (G36) — validates the `<!-- TINS -->` and `<!-- ZS: -->` block.
- `modular-pluggable-gm\tins-kit\schemas\locked-decisions.schema.json` (G37) — validates the §0.2 table structure.
- `modular-pluggable-gm\tins-kit\schemas\handover.schema.json` (G38) — validates the HANDOVER header + W-item structure.
- `modular-pluggable-gm\tins-kit\schemas\tins-spec-minimal.schema.json` (G39) — validates the minimum viable SPEC.md shape (§0, §1, §2, §4, §8, §9).

**Why.** The `modular-pluggable-gm\tins-kit\SPEC.md` §2.2 promised these schemas; the gap analysis identified the gap. The schemas are for static artefacts only (D6, D22); runtime input validation is the consumer's responsibility (Zod, Valibot, etc.).

**Impact on downstream.** Consumers can use `ajv` to lint "is this a valid TINS file?" without writing their own parser.

**Cross-references:** `modular-pluggable-gm\tins-kit\SPEC.md` §2.2 (the schemas layer), §8.18 (the acceptance criteria).

## D16 — Close the deferral gap: ship all 4 deferred `modular-pluggable-gm\tins-kit\lib\` modules + scaffolder + CI

**What changed.** Session 6 had inherited the "defer the 4 lib modules" decision from
the original `modular-pluggable-gm\tins-kit\SPEC.md` §2.3 and the gap analysis's G28–G30 list, and propagated it forward
without challenging it. Session 7 closed the gap:

- **`modular-pluggable-gm\tins-kit\lib\audit-viewer\`** (~4.2 KB index, 13 test cases): `AuditLogEntry` type +
  `applyFilter` + `paginate` + `diffRows` + `renderAuditViewer` (the pure-TS render
  function the framework adapter layer wires up). Source:
  `modular-pluggable-gm\tins-kit\archive\atal-incubation-reference\incubos\src\components\AuditLogTable.tsx`.
- **`modular-pluggable-gm\tins-kit\lib\docs-guardian\`** (~4.6 KB index, 11 test cases): `DocArea` (13 controlled-
  vocabulary areas), `DocMap`, `loadDocMap`, `checkDocFreshness`, `countReferences`.
  Source: `modular-pluggable-gm\tins-kit\archive\atal-incubation-reference\incubos\docs\DOC-MAP.md` + `modular-pluggable-gm\tins-kit\archive\atal-incubation-reference\scripts\docs-guardian.mjs`.
- **`modular-pluggable-gm\tins-kit\lib\pwa-config\`** (~6.5 KB index, 8 test cases): `withPwa` (Vite plugin
  wrapper) + `useOnlineStatus` (React hook, SSR-safe) + `<OfflineBanner />` (React
  component with `data-testid="is-offline"`). Source: Jayshankar's
  `modular-pluggable-gm\Jayshankar\src\lib\online.ts` + `modular-pluggable-gm\Jayshankar\src\components\OfflineBanner.tsx`.
- **`modular-pluggable-gm\tins-kit\lib\auth-shell\`** (~7.5 KB index, 11 test cases): `Session` + `ROLES`
  (8-role controlled vocabulary) + `setSessionProvider` (the wire-up) + `useSession` +
  `getServerSession` + `requireRole` (API guard) + `<RoleGate>` (UI gate) +
  `handleFirstUserIsAdmin`. Source: Jayshankar's `modular-pluggable-gm\Jayshankar\src\lib\auth.ts`.
- **`modular-pluggable-gm\tins-kit\scripts\new-project.mjs`** (~9.7 KB): the scaffolder. `node modular-pluggable-gm\tins-kit\scripts\new-project.mjs
  my-saas --with=tenant-rls,money-as-decimal` creates a sibling directory with all
  templates + the chosen modules + scripts + schemas + prompts + `modular-pluggable-gm\tins-kit\lib\patterns\` + the
  CI workflow + a starter package.json + a starter tsconfig.json. Zero-dep.
- **`modular-pluggable-gm\tins-kit\scripts\docs-guardian.mjs`** (~7.6 KB): the CLI wrapper around `modular-pluggable-gm\tins-kit\lib\docs-guardian\`
  that reads `modular-pluggable-gm\tins-kit\lib\docs-guardian\DOC-MAP.md`, scans source + docs, reports freshness, exits
  non-zero on fail.
- **`modular-pluggable-gm\tins-kit\.github\workflows\validate.yml`**: CI that runs `node modular-pluggable-gm\tins-kit\scripts\validate.mjs --all`
  + `node --test modular-pluggable-gm\tins-kit\scripts\selftest.mjs` on every push and PR.

**Why.** The user pointed out (rightly) that "deferred to a future kit release" is
leaving the kit half-built. The references existed (atal-incubation has the full
audit-viewer + docs-guardian; Jayshankar has the PWA + auth code; exam-forge has the
scaffolder approach). I had the material; I just didn't apply it. The user's
constraint was "kit it out properly" — that means shipping, not deferring.

**Impact on downstream.** Kit is now fully shipped. Zero deferred items. The 11-check
inventory gate (validator §8.13–§8.20) is green. Consumers can `cp -r modular-pluggable-gm\tins-kit\lib\<name>\`
for any of the 7 modules and have a tested, documented drop-in.

**Cross-references:** `modular-pluggable-gm\tins-kit\SPEC.md` §2.3 (the lib layer, no longer deferred), §8.14d–§8.14f
(the acceptance criteria for the 7 modules + scaffolder + CI), §9 (the out-of-scope
list, the deferred items removed), `modular-pluggable-gm\tins-kit\HANDOVER.md` §5 (W5, W6, W9 marked ✅ done),
`modular-pluggable-gm\tins-kit\AGENTS.md` §0 ("Built and working" updated to 7 lib modules).

## D17 — Close the auto-extraction half of the bidirectional loop (D17 fully realised)

**What changed.** Session 6 had established D17 ("the kit is evergrowing, not
exhaustive") and shipped the *manual* KITTING workflow (`modular-pluggable-gm\tins-kit\prompts\KITTING.md` +
`modular-pluggable-gm\tins-kit\scripts\kit-new-pattern.mjs`). But the *extraction* half was missing: a consumer
that crystallised a new pattern had to have a human (or LLM) read its
`modular-pluggable-gm\<consumer>\BUILDER-DECISIONS-REVIEW.md` and decide which decisions were kit-worthy. Session 8
shipped:

- **`modular-pluggable-gm\tins-kit\scripts\kit-extract.mjs`** (~13 KB): the heuristic classifier. Reads a
  consumer's `modular-pluggable-gm\<consumer>\BUILDER-DECISIONS-REVIEW.md` + `modular-pluggable-gm\<consumer>\lib\patterns\` + `modular-pluggable-gm\<consumer>\lib\`, scores
  each decision 0-7 (title keywords +2, body substance +1 each, lesson/anti-pattern
  keywords +1, worked example +2, project-specific penalty -3, deferred/rejected
  penalty -2, novel bonus +1), and produces a `modular-pluggable-gm\<consumer>\kit-growth-candidates.md` report
  with the triage template. Exits 0 if no candidates, 1 if there are — so a CI
  step can trigger the kit-growth session.
- **`modular-pluggable-gm\tins-kit\prompts\KITTING-REVIEW.md`** (~6 KB): the triage prompt a fresh LLM
  session runs. 3-question rubric (generalises? worked example? duplicates
  existing pattern?), accept/reject/defer per candidate, then for each accepted
  one runs the KITTING workflow.
- **`modular-pluggable-gm\tins-kit\lib\patterns\kit-self-application.md`** (~9 KB): the canonical pattern for
  the loop end-to-end. Documents the 2-consumer rule, the heuristic
  classifier, and the 3 known anti-patterns (in-place editing of the kit,
  skipping the decision log, auto-extracting from 1 consumer).
- **`modular-pluggable-gm\tins-kit\docs\WORKFLOW.md`**: updated with the full bidirectional loop end-to-end
  (Kit → Consumer → Kit), with the worked example being the kit's own growth
  across sessions 1, 6, 7, 8.

**Why.** The user pointed out (rightly) that the kit had a one-way loop: it
could scaffold a new consumer, but the consumer's learnings had no automated
path back to the kit. Without the auto-extraction, the kit would stay frozen
at the patterns from session 6; the third consumer would repeat the same
mistakes the first two had already made and documented. With the auto-extraction,
the kit grows by 5-10 patterns per consumer session, and the third consumer
is dramatically better-served than the first.

**Impact on downstream.** The kit's loop is now closed. The next consumer that
finishes Mode A + records its decisions will trigger `modular-pluggable-gm\tins-kit\scripts\kit-extract.mjs` (the
exits-1 design means CI can flag "growth candidates available") and the
kit-growth session will triage the report. The kit's pattern count will grow
organically as more consumers adopt it.

**Cross-references:** `modular-pluggable-gm\tins-kit\SPEC.md` §0.2 D17 (now fully realised), §2.1 (the
prompts layer, KITTING-REVIEW.md added), §2.4 (the scripts layer,
kit-extract.mjs added), §2.3 (the lib patterns, kit-self-application.md
added), §4.3 (the consume-the-kit flow), `modular-pluggable-gm\tins-kit\HANDOVER.md` §5 (this is session 8's
deliverable), `modular-pluggable-gm\tins-kit\docs\WORKFLOW.md` (the full loop documented).

## D18 — Restructure the workspace: lift the kit to top-level, extract the 5 projects to siblings, vendor the kit into each, ship the methodology + sync machinery

**What changed.** Session 9 (2026-08-15) executed the user's request:
"separate the projects into separate folders, include tins-kit in each,
and a new LLM session from any project can update the kit when there's
progress."

**The restructure:**

1. **Lifted `modular-pluggable-gm\tins-kit\` to top-level.** Was at
   `modular-pluggable-gm\Jayshankar\tins-kit\`;
   now at `modular-pluggable-gm\tins-kit\`.
2. **Extracted the 5 reference projects to siblings of the kit:**
   - `modular-pluggable-gm\Jayshankar\` (stays; was the parent of `modular-pluggable-gm\tins-kit\`)
   - `modular-pluggable-gm\incubos\` (stays; was the atal-incubation app)
   - `modular-pluggable-gm\Data-cleaning-script\` (lifted from `modular-pluggable-gm\Jayshankar\Data-cleaning-script\`)
   - `modular-pluggable-gm\package5\` (lifted from `modular-pluggable-gm\Jayshankar\package5\`)
   - `modular-pluggable-gm\exam-forge\` (extracted from `modular-pluggable-gm\Jayshankar\archive\exam-forge-reference\`)
3. **Vendored the kit into each project** (105 files × 5 projects =
   525 vendored files; each project has `modular-pluggable-gm\<project>\tins-kit\`).
4. **Wrote the 4 new top-level files:**
   - `modular-pluggable-gm\tins-kit\PIPELINE.md` (~9.5 KB): the 7-step methodology the LLM absolutely
     follows. Universal — applies at kit root AND at consumer root.
   - `modular-pluggable-gm\tins-kit\VERSIONING.md` (~13 KB): the version control strategy. The 7
     rules (top-level is source of truth, vendored is read-only for the
     kit, kit-sync.mjs is the workhorse, kit-extract.mjs is the pull-back,
     filesystem-versioned, etc.). The 3 worked examples. The 4 edge cases.
   - `modular-pluggable-gm\tins-kit\scripts\kit-sync.mjs` (~6.4 KB): the workhorse. Idempotent. SHA-256
     diffing. Additive + update (preserves project-added files). Writes
     a `.kit-sync.json` marker for "when was this last synced."
   - `modular-pluggable-gm\tins-kit\templates\PROJECT-AGENT-BRIEF.md` (~5.7 KB): the per-project
     "absolutely must follow" template.
5. **Generated per-project `AGENT-BRIEF.md`** for all 5 projects. Each
   one says "you are at PROJECT-X; here's the project-specific stuff; the
   methodology is in `modular-pluggable-gm\<project>\tins-kit\PIPELINE.md`; the kit's growth is in
   `modular-pluggable-gm\<project>\tins-kit\HANDOVER.md`; the version control is in `modular-pluggable-gm\<project>\tins-kit\VERSIONING.md`."
6. **Synced all 5 projects** to pick up the new files (4 per project:
   PIPELINE.md, VERSIONING.md, HANDOVER.md, kit-sync.mjs).

**Why.** The kit had the auto-extraction loop (D17) but it was only
usable from the kit root. The user pointed out (rightly) that any LLM
working at a consumer project root should be able to mine its learnings
back to the kit. That requires:
- The kit to be physically present at the consumer root (so the
  consumer can run `node modular-pluggable-gm\<project>\tins-kit\scripts\...`).
- The methodology to be a single, sharp doc the LLM reads first
  (`modular-pluggable-gm\tins-kit\PIPELINE.md` replaces the longer `modular-pluggable-gm\tins-kit\docs\WORKFLOW.md` for the "what do I do?"
  question).
- The version control strategy to be explicit (`modular-pluggable-gm\tins-kit\VERSIONING.md`, with
  the 7 rules, the `modular-pluggable-gm\tins-kit\scripts\kit-sync.mjs` script, the worked example).
- The per-project brief to be a 1-page starter (`modular-pluggable-gm\<project>\AGENT-BRIEF.md`), not a
  long `modular-pluggable-gm\<project>\AGENTS.md` that no one reads.

**Impact on downstream.** The kit's loop is now project-aware. A new
LLM session at any of the 5 consumer projects can:
1. Read `modular-pluggable-gm\<project>\tins-kit\PIPELINE.md` (universal methodology).
2. Read `modular-pluggable-gm\<project>\AGENT-BRIEF.md` (project-specific).
3. Build + record decisions.
4. Run `node modular-pluggable-gm\<project>\tins-kit\scripts\kit-extract.mjs --consumer=.` to produce
   the growth candidates.
5. The kit-growth session at the kit root accepts the candidates and
   runs `node modular-pluggable-gm\tins-kit\scripts\kit-sync.mjs --to=<project>` to push the new kit.

The new 6th project (a future domain) scaffolds with
`node modular-pluggable-gm\tins-kit\scripts\new-project.mjs <name> --with=<modules>` and gets
the vendored kit on day 1.

**Cross-references:** `modular-pluggable-gm\tins-kit\SPEC.md` §0.2 D25 (the workspace structure decision),
§2 (the new PIPELINE.md, VERSIONING.md, kit-sync.mjs, PROJECT-AGENT-BRIEF.md),
§8.22 (the §8 acceptance criteria for the methodology + version control),
`modular-pluggable-gm\tins-kit\HANDOVER.md` (session 9 deliverable), `modular-pluggable-gm\tins-kit\BUILDER-DECISIONS-REVIEW.md` (this entry),
the 5 per-project `modular-pluggable-gm\<project>\AGENT-BRIEF.md` files at the project roots.

## D19 — Close the staging-area gap: kit-staging/ inbox + portable kit shell + 2 generic prompts (D26 realised)

**What changed.** Session 10 (2026-08-15) shipped the third leg of the
bidirectional loop that D17 + D18 set up but didn't finish: the
**transport layer** for projects that aren't adjacent to the kit
(different machine, future project, project the kit doesn't know about
yet, project that predates the kit).

- **`modular-pluggable-gm\tins-kit\kit-staging\`** (new top-level dir): the inbox. `modular-pluggable-gm\tins-kit\kit-staging\README.md`
  documents the 4-thing-can-be-dropped table (BUILDER-DECISIONS-REVIEW.md /
  kit-growth-candidates.md / lib/patterns / lib/<module> / prompts), the
  flow diagram, the inbox lifecycle, and why a staging area (not direct
  sync). `modular-pluggable-gm\tins-kit\kit-staging\inbox\` and `modular-pluggable-gm\tins-kit\kit-staging\archive\` are self-cleaning.
- **`modular-pluggable-gm\tins-kit\scripts\kit-ingest.mjs`** (~12.9 KB): the inbox scanner. Reads every
  `modular-pluggable-gm\tins-kit\kit-staging\inbox\<project>\BUILDER-DECISIONS-REVIEW.md` in the inbox, re-runs the
  `modular-pluggable-gm\tins-kit\scripts\kit-extract.mjs` heuristic on each, and produces a merged triage
  report at `modular-pluggable-gm\tins-kit\kit-staging\triage-<date>.md`. Exits 0 if no candidates,
  1 if there are. `--archive` moves the consumed entries to
  `modular-pluggable-gm\tins-kit\kit-staging\archive\<date>\`. Zero-dep.
- **`modular-pluggable-gm\tins-kit\scripts\kit-new-project-shell.mjs`** (~12 KB): the portable kit
  shell scaffolder. Produces a `modular-pluggable-gm\<project>\.kit-shell\` directory (~10 files,
  ~50 KB) containing the minimum kit: `modular-pluggable-gm\<project>\.kit-shell\decision-log.mjs`,
  `modular-pluggable-gm\<project>\.kit-shell\kit-extract.mjs`, `modular-pluggable-gm\<project>\.kit-shell\kit-staging-export.mjs`, the 3 prompts
  (SPEC-AUTHOR, INTERVIEW-CHECKLIST, BUILDER-REVIEW-TEMPLATE), the
  templates (HANDOVER, BUILDER-DECISIONS-REVIEW, SPEC), and the
  `.kit-shell.json` marker. The shell ships with the project; the user
  copies the whole project (or just `modular-pluggable-gm\<project>\.kit-shell\`) to a different
  machine. Zero-dep.
- **`modular-pluggable-gm\tins-kit\scripts\kit-staging-export.mjs`** (~7.1 KB): the consumer-side
  dump helper. Bundles the consumer's `modular-pluggable-gm\<consumer>\BUILDER-DECISIONS-REVIEW.md`
  + `modular-pluggable-gm\<consumer>\kit-growth-candidates.md` + any `modular-pluggable-gm\<consumer>\lib\patterns\*.md` + any
  `modular-pluggable-gm\<consumer>\lib\<module>\` + any `modular-pluggable-gm\<consumer>\prompts\*.md` + the `modular-pluggable-gm\<consumer>\.kit-shell\.kit-shell.json` marker
  into a single `.tar.gz` (POSIX) or `.zip` (Windows) file. The user
  copies that file to the kit machine and extracts it into
  `modular-pluggable-gm\tins-kit\kit-staging\inbox\<project-name>\`. Zero-dep.
- **`modular-pluggable-gm\tins-kit\prompts\NEW-PROJECT.md`** (~7.7 KB): the 7-step generic
  copy-paste prompt for starting a TINS project in any directory on
  any machine. The LLM reads the kit shell, runs the interview
  (`modular-pluggable-gm\tins-kit\prompts\SPEC-AUTHOR.md`), drafts the spec, builds the project, records
  decisions, mines the learnings, and ships a tarball back. The
  5 commands to memorise: pwd, decision-log, kit-extract,
  kit-staging-export, validate.
- **`modular-pluggable-gm\tins-kit\prompts\KIT-GROWTH-SESSION.md`** (~8.7 KB): the 8-step generic
  copy-paste prompt for triaging the inbox at the kit root. The LLM
  runs `modular-pluggable-gm\tins-kit\scripts\kit-ingest.mjs`, triages each candidate via
  `modular-pluggable-gm\tins-kit\prompts\KITTING-REVIEW.md`'s 3-question rubric (generalises? worked example?
  duplicates existing?), runs the KITTING workflow for each accepted
  candidate, syncs the new kit to every project via `modular-pluggable-gm\tins-kit\scripts\kit-sync.mjs`,
  and archives the inbox. The 2-consumer rule is enforced.
- **Validator §8.23** (8 new checks): the validator now checks
  `modular-pluggable-gm\tins-kit\kit-staging\README.md` is present + non-trivial, the inbox and
  archive dirs exist, the 2 new scripts are present, and the 2 new
  prompts are present + non-trivial.

**Why.** The user pointed out (rightly) that the kit's loop, while
project-aware (D18), still assumed the consumer was a sibling of the
kit (`modular-pluggable-gm\<project>\`). That doesn't work for:
- A project on a **different machine** (the user has a laptop + a server).
- A **future project** (one the user hasn't scaffolded yet but wants to
  start with the kit's discipline).
- A **project the kit doesn't know about yet** (a friend sent a tarball).
- A **project that predates the kit** (a working app the user wants to
  bring into the growth loop retroactively).

The staging area is the solution. It's the inbox any project, anywhere,
can drop its kit-worthy artefacts into. The portable kit shell is the
minimum kit a project needs to participate in the loop without
installing the full kit. The 2 generic prompts are the LLM-facing
workflows that make the participation drop-in.

**Impact on downstream.** The kit's loop is now machine-agnostic. A
fresh LLM session, on any machine, with just the kit shell + the
NEW-PROJECT prompt, can start a TINS project from scratch, build it,
record decisions, mine learnings, and ship them back to the kit
machine via a single tarball. The next kit-growth session at the kit
root triages the tarball and adds the keepers. The kit grows by
N patterns per remote project. The 2-consumer rule still holds (a
remote project is still 1 consumer; the second observation may come
later from a different remote project).

**Cross-references:** `modular-pluggable-gm\tins-kit\SPEC.md` §0.2 D26 (the staging-area decision,
locked this session), §8.23 (the new acceptance criteria, 8 checks
across the staging area + the 2 new scripts + the 2 new prompts),
`modular-pluggable-gm\tins-kit\kit-staging\README.md` (the transport-layer spec), `modular-pluggable-gm\tins-kit\prompts\NEW-PROJECT.md`
(the 7-step generic workflow), `modular-pluggable-gm\tins-kit\prompts\KIT-GROWTH-SESSION.md` (the
8-step generic workflow), the 3 new scripts (`modular-pluggable-gm\tins-kit\scripts\kit-ingest.mjs`,
`modular-pluggable-gm\tins-kit\scripts\kit-new-project-shell.mjs`, `modular-pluggable-gm\tins-kit\scripts\kit-staging-export.mjs`), the
`modular-pluggable-gm\tins-kit\PIPELINE.md` "Beyond the 7 steps" section (added this session),
the `modular-pluggable-gm\tins-kit\VERSIONING.md` §7 "The transport layer" section (added this session).

## D20 — Close the 4-scenario matrix gap: INDEX + 2 new generic prompts (D27 realised)

**What changed.** Session 11 (2026-08-15) shipped the entry point + the
remaining 2 scenarios that the prior sessions didn't cover.

The user pointed out (rightly) that the kit had 2 generic prompts
(NEW-PROJECT for Scenario 1, KIT-GROWTH-SESSION for Scenario 4) but
was missing Scenarios 2 and 3, plus an INDEX so a fresh LLM could
"selectively choose which skill to take ... not reinvent the wheel."

- **`modular-pluggable-gm\tins-kit\INDEX.md`** (~13.3 KB, the 1-page selective-chooser): 8 sections
  covering all 65+ kit assets with 1-line briefs each:
  1. **Patterns (21)**: when to use each architect recipe.
  2. **Lib code modules (7)**: when to use each drop-in code module.
  3. **Prompts (12)**: when to use each paste-into-session prompt,
     including a "The 4 generic prompts (the user-facing flow)"
     cross-reference that maps each prompt to its scenario.
  4. **Templates (12)**: when to use each TINS doc template.
  5. **Scripts (14)**: when to use each zero-dep Node ESM script.
  6. **Schemas (4)**: what each JSON Schema validates.
  7. **Docs (4)**: what each top-level doc covers.
  8. **Top-level files (8)**: INDEX, PIPELINE, VERSIONING, SPEC,
     HANDOVER, AGENTS, BUILDER-DECISIONS-REVIEW, kit-staging/README.

  Plus a "How to read the kit in 30 minutes" fast path, a "How to
  add a new asset to the kit" maintenance path, and a "When this
  file is wrong" rule (the INDEX is the source of truth for
  "what's in the kit"; if an asset is missing, the file is wrong).

- **`modular-pluggable-gm\tins-kit\prompts\PROMOTE-TO-TINS.md`** (~10.6 KB, Scenario 2): the 7-step
  retro-fit workflow for taking an existing project (built WITHOUT
  the kit) and turning it into a TINS project. The 7 steps are
  confirm location → read the kit shell → read the existing project →
  interview the user (4 retro-fit questions) → draft `modular-pluggable-gm\<consumer>\SPEC.md`
  (describing what IS) → run `modular-pluggable-gm\tins-kit\scripts\kit-coverage.mjs` → create the kit's
  standard handover docs + extract decisions to `modular-pluggable-gm\<consumer>\BUILDER-DECISIONS-REVIEW.md`
  → mine learnings + ship via `modular-pluggable-gm\tins-kit\scripts\kit-staging-export.mjs`. The 4 retro-fit
  questions are different from the 7 greenfield questions because
  you're not asking "what do you want to build?" — you're asking
  "what does this project ALREADY do, and what kit value do you want
  to extract from it?"

- **`modular-pluggable-gm\tins-kit\prompts\CONTINUE-TINS-PROJECT.md`** (~7.9 KB, Scenario 3): the
  6-step pickup workflow for picking up an existing TINS project
  and adding a new W. The 6 steps are confirm location → read
  the project shell → pick the right W (or run coverage) → interview
  the user (5 W questions) → spec first + code second + record decisions
  → mine learnings + leave the gate green. The 5 W questions are:
  what is the W? what's the user's pain? what does "done" look like?
  are there constraints? is this kit-worthy?

- **Validator §8.24** (3 new checks): `modular-pluggable-gm\tins-kit\INDEX.md` is present and
  non-trivial, `modular-pluggable-gm\tins-kit\prompts\PROMOTE-TO-TINS.md` is present and non-trivial,
  `modular-pluggable-gm\tins-kit\prompts\CONTINUE-TINS-PROJECT.md` is present and non-trivial. The
  expectedPrompts list extended from 8 to 12 (4 generic + 8 other).
  The order array extended with the 3 new §8.24 IDs.

**Why.** The user pointed out (rightly) that:
1. A fresh LLM at a new project root, with only the kit vendored,
   has to "ls + cat" every file to know what's available. That's
   30+ minutes of exploration per session. With INDEX.md, the LLM
   can see the whole menu in 3 minutes and selectively pick.
2. The kit had 2 generic prompts but the user-facing flow has 4
   scenarios. Scenarios 2 and 3 (existing non-TINS project, existing
   TINS project) were unaddressed.
3. The user's stated constraint: "selectively choose which skill
   to take ... not reinvent the wheel" — the INDEX is the wheel
   catalogue, the 4 prompts are the workflows.

**Impact on downstream.** The kit now has complete scenario coverage.
Every consumer LLM session can pick one of 4 prompts based on which
scenario it's in:
- New project from scratch → NEW-PROJECT
- Existing non-TINS project → PROMOTE-TO-TINS
- Existing TINS project → CONTINUE-TINS-PROJECT
- At the kit root, triaging the inbox → KIT-GROWTH-SESSION

The INDEX is the entry point: a fresh LLM reads INDEX first (3 min),
picks a prompt, runs it, and gets to work in 30 min instead of 60+.

**Cross-references:** `modular-pluggable-gm\tins-kit\SPEC.md` §0.2 D27 (the 4-scenario matrix
decision, locked this session), §8.24 (3 new acceptance criteria:
§8.24a INDEX, §8.24b PROMOTE-TO-TINS, §8.24c CONTINUE-TINS-PROJECT),
`modular-pluggable-gm\tins-kit\INDEX.md` (the selective-chooser, 8 sections), `modular-pluggable-gm\tins-kit\prompts\PROMOTE-TO-TINS.md`
(Scenario 2, 7-step retro-fit), `modular-pluggable-gm\tins-kit\prompts\CONTINUE-TINS-PROJECT.md`
(Scenario 3, 6-step pickup), `modular-pluggable-gm\tins-kit\prompts\NEW-PROJECT.md` (Scenario 1,
already existed), `modular-pluggable-gm\tins-kit\prompts\KIT-GROWTH-SESSION.md` (Scenario 4, already
existed), `modular-pluggable-gm\tins-kit\scripts\validate.mjs` (3 new checks + extended expectedPrompts
list), `modular-pluggable-gm\tins-kit\PIPELINE.md` (the 4 prompts are referenced in "Beyond the 7
steps"), `modular-pluggable-gm\tins-kit\VERSIONING.md` (the 4 prompts are part of the staging
transport's version control).
