<!-- TINS Specification v1.0 -->
<!-- ZS:COMPLEXITY:MEDIUM -->
<!-- ZS:PLATFORM:ANY -->
<!-- ZS:LANGUAGE:TYPESCRIPT -->

# tins-kit — Canonical Specification (v1)

> **A library of TINS (There Is No Source) patterns, prompts, schemas, scripts, and templates,
> informed by three real reference projects.**
>
> The kit is itself a TINS project. It consumes its own methodology. If the kit is wrong, the
> document was wrong.

---

## 0. Preamble

### 0.0 Cheapest version that would work

A single TINS spec template (`modular-pluggable-gm\tins-kit\templates\SPEC.md`) with TINS markers, the §0.2 decision table
format, the §8 acceptance-criteria format, and a one-page "how to interview first" guide. That
template alone delivers ~70% of tins-kit's value. The rest of the kit (modular-pluggable-gm\tins-kit\lib\, modular-pluggable-gm\tins-kit\scripts\,
modular-pluggable-gm\tins-kit\prompts\)
is a multiplier on the same patterns.

**The expensive version below buys:**

- A **standardised interview** (`modular-pluggable-gm\tins-kit\prompts\SPEC-AUTHOR.md`) that any LLM session can run to
  produce a new consumer's SPEC.md, instead of every session re-inventing the questions.
- A **reusable validator** (`modular-pluggable-gm\tins-kit\scripts\validate.mjs`) that runs the spec's acceptance criteria
  and fails the build loudly — instead of every consumer writing their own.
- A **multi-tenant RLS primitive** (`modular-pluggable-gm\tins-kit\lib\tenant-rls\`) that ships the two-Prisma-client +
  `app.current_tenant` + `withTenantTx` pattern, tested once, used by every consumer that
  needs tenant isolation.
- A **self-maintaining docs system** (`modular-pluggable-gm\tins-kit\lib\docs-guardian\`, `modular-pluggable-gm\tins-kit\scripts\docs-guardian.mjs`,
  `modular-pluggable-gm\tins-kit\scripts\docs-update.mjs`) that catches stale docs automatically, instead of every consumer
  rediscovering the problem in 6 months.
- A **handover discipline** (`modular-pluggable-gm\tins-kit\templates\HANDOVER.md` template, `modular-pluggable-gm\tins-kit\templates\BUILDER-DECISIONS-REVIEW.md`,
  `modular-pluggable-gm\tins-kit\templates\REVIEWER-DECISIONS-REVIEW.md`) so a future session opening a consumer's repo
  cold knows the state in 10 minutes.

**What the kit is NOT:**

- Not a runtime dependency. Consumers do not `npm install tins-kit` and import from it. The
  kit ships **files** the consumer copies or links. (D1)
- Not a UI library. The kit does not ship React components. It ships *patterns* and
  *primitives* the consumer adapts.
- Not a one-size-fits-all starter. A consumer picks the modules it needs. The fish-wholesale
  app needs `modular-pluggable-gm\tins-kit\lib\tenant-rls\` but not `modular-pluggable-gm\tins-kit\lib\pwa-config\`. The student-incubation platform
  needs `modular-pluggable-gm\tins-kit\lib\tenant-rls\` and `modular-pluggable-gm\tins-kit\lib\audit-viewer\` but not the offline-first PWA. The
  exam-prep site needs none of them — it's single-user, single-tenant, static-only.

### 0.1 What this document is

This is the **canonical specification for tins-kit**. Under TINS this file *is* the source:
the kit is generated from it, and defects are fixed by editing this file and regenerating.

It supersedes and absorbs the following prior work:

| Prior work | What the kit absorbs |
|---|---|
| `modular-pluggable-gm\tins-kit\archive\exam-forge-reference\SPEC.md` (1,196 lines, exam-prep study site) | The **methodology itself**: locked-decisions table format, validator discipline, "cheapest version" line, the reviewer's lessons (#1, #2, #3 — "what is the cheapest artefact", "use a real user as a gate", "TINS must be used not just paid for") |
| `modular-pluggable-gm\tins-kit\archive\exam-forge-reference\BUILDER-DECISIONS-REVIEW.md` and `modular-pluggable-gm\tins-kit\archive\exam-forge-reference\REVIEWER-DECISIONS-REVIEW.md` | The **role-separation pattern** (Builder / Reviewer / Maintainer) and the **decision-log template** |
| `modular-pluggable-gm\tins-kit\archive\exam-forge-reference\scripts\`, `modular-pluggable-gm\tins-kit\archive\exam-forge-reference\AGENTS.md`, `modular-pluggable-gm\tins-kit\archive\exam-forge-reference\HANDOVER.md` | The **handover 2-doc system** (AGENTS 1-page + HANDOVER work system) and the **zero-dependency scripts** discipline |
| `modular-pluggable-gm\Jayshankar\SPEC.md` (1,046 lines, fish-wholesale inventory) | The **3-mode lifecycle** (Demo → Pilot → Production), **demo data is real-schema fake-content** (D14), the **per-batch pricing** pattern, the **append-only audit log with RLS-protected trigger** pattern |
| `modular-pluggable-gm\tins-kit\archive\atal-incubation-reference\specs\SPEC-v3.md` (1,706 lines, multi-tenant incubation SaaS) | The **3-doc handover extension** (adds `modular-pluggable-gm\tins-kit\archive\atal-incubation-reference\TRAININGS.md` for debugging wisdom), the **self-maintaining docs system** (`modular-pluggable-gm\tins-kit\archive\atal-incubation-reference\docs\DOC-MAP.md` + `modular-pluggable-gm\tins-kit\archive\atal-incubation-reference\docs-guardian.mjs` + `modular-pluggable-gm\tins-kit\archive\atal-incubation-reference\docs-update.mjs`), the **two-Prisma-clients + multi-tenant RLS** primitive, the **money-as-Decimal** standing rule, the **TINS markers** (`<!-- TINS Specification v1.0 -->` + `<!-- ZS: -->...<!-- /ZS: -->`) |
| `modular-pluggable-gm\tins-kit\archive\atal-incubation-reference\AGENTS.md` | The "two-pronged knowledge system" concept: the spec is the source, the train/handbook teaches the craft |

### 0.2 Locked design decisions

| # | Decision | Resolution | Source |
|---|---|---|---|
| **D1** | **tins-kit is a library of files, not a runtime dependency.** Consumers do not `npm install` it. The kit ships files (scripts, prompts, templates) that are copied, linked, or vendored into a consumer project. A consumer that does want a runtime dep can wrap individual `modular-pluggable-gm\tins-kit\lib\` modules as npm packages, but the kit's primary delivery is **git submodule or file copy**. | LOCKED | exam-forge's zero-dependency rule, reinforced by atal-incubation's "scripts/ are zero-dependency" |
| **D2** | **tins-kit consumes its own methodology.** Changes to the kit's prompts, schemas, scripts, or templates go through this SPEC.md first, the way changes to a consumer's product go through its SPEC.md. The kit's HANDOVER.md and AGENTS.md follow the same format consumers are expected to follow. | LOCKED | TINS — the methodology is the standard |
| **D3** | **`modular-pluggable-gm\tins-kit\scripts\` is zero-dependency.** Every script in `modular-pluggable-gm\tins-kit\scripts\` runs on Node 18+ ESM with built-in modules only. No `chalk`, no `lodash`, no `axios`, no `zod` in the script code. The pipeline must run before any `npm install`. | LOCKED | exam-forge's "scripts/ is zero-dependency by design — the pipeline must run before any `npm install`" |
| **D4** | **`modular-pluggable-gm\tins-kit\prompts\` are paste-into-fresh-session format.** Every prompt file in `modular-pluggable-gm\tins-kit\prompts\` is a complete message an LLM session can ingest. No "see also" links across files. If a prompt needs supporting context, that context is included in the prompt or referenced by absolute path. | LOCKED | `modular-pluggable-gm\tins-kit\prompts\SPEC-AUTHOR.md` is the canonical example; the kit's prompts are versions of it |
| **D5** | **`modular-pluggable-gm\tins-kit\lib\` modules are framework-agnostic where possible, with a thin framework adapter layer where not.** `modular-pluggable-gm\tins-kit\lib\audit-viewer\` is pure TS (no React, no Prisma — just types and a render function). `modular-pluggable-gm\tins-kit\lib\tenant-rls\` is Prisma-specific (the primitive only makes sense with Prisma + Postgres). `modular-pluggable-gm\tins-kit\lib\pwa-config\` is Vite-specific. The rule: the *core* of a module is framework-agnostic; the *adapter* is the only framework-specific part. | LOCKED | Multi-stack reference: exam-forge is Vite+React, jayshankar is Vite+React+Supabase, atal-incubation is Next.js+Prisma+Postgres. The kit must serve all three. |
| **D6** | **Schemas are JSON Schema for static artefacts, Zod for runtime inputs.** `modular-pluggable-gm\tins-kit\schemas\tins-markers.schema.json` validates the `<!-- ZS: -->` block in a SPEC.md header. `modular-pluggable-gm\tins-kit\schemas\locked-decisions.schema.json` validates the §0.2 table structure. Runtime validation (request bodies, env vars) is left to the consumer's chosen validator; tins-kit ships Zod examples in `modular-pluggable-gm\tins-kit\templates\zod-schemas\` but does not mandate Zod. | LOCKED | exam-forge and atal-incubation both use Zod at runtime; the schema layer (DB, JSON) is always static-typed |
| **D7** | **The kit ships a self-test that proves the validator fails on known defects.** `modular-pluggable-gm\tins-kit\scripts\selftest.mjs` runs validator checks against deliberately broken inputs and asserts the validator catches each one. A validator nobody has watched fail is decoration. | LOCKED | exam-forge's "the validator is the arbiter, and a self-test that proves the validator can fail" |
| **D8** | **The self-maintaining docs system is opt-in but recommended.** Consumers that adopt `modular-pluggable-gm\tins-kit\lib\docs-guardian\` (the `modular-pluggable-gm\tins-kit\lib\docs-guardian\DOC-MAP.md` + `modular-pluggable-gm\tins-kit\scripts\docs-guardian.mjs` + `modular-pluggable-gm\tins-kit\scripts\docs-update.mjs` trio) get automated stale-doc detection. Consumers that don't adopt it are responsible for keeping their docs in sync manually. The kit ships the trio because atal-incubation proved it works; the consumer decides whether to use it. | LOCKED | atal-incubation's W9 task and `docs-guardian.mjs` |
| **D9** | **The locked-decisions table format is the standard for every consumer.** Every consumer SPEC.md has a §0.2 table with rows `(#, Decision, Resolution, Source)`. The kit's templates enforce this structure. Consumers may add columns; they may not remove `Decision` or `Resolution`. | LOCKED | All three reference projects use the same format |
| **D10** | **The role-separation pattern (R1 Author / R2 Builder / R3 Reviewer / R4 Maintainer) is recommended at every mode boundary, not after every W item.** The reviewer's most valuable findings are at the meta-level ("should this exist?", "what's the cheapest version?"). Spawning a reviewer session after every work item is expensive and dilutes the role. The kit recommends reviewer sessions at end of Mode A / Mode B / Mode C (per jayshankar's lifecycle) and after any major SPEC amendment. | LOCKED | atal-incubation's "W1–W8 work queue" plus the reviewer's #1 finding in exam-forge |
| **D11** | **The "cheapest version that would work" line is mandatory at the top of every consumer SPEC.** §0.0 of every consumer's SPEC.md must name the cheapest artefact (often: a Google Sheet, a static HTML file, a CLI script) and what the expensive version buys. The reviewer checks for this on every review. | LOCKED | exam-forge REVIEWER's "Nobody ever priced the cheap version" — the kit adopts this as a hard rule |
| **D12** | **The interview is mandatory before the spec is written.** The kit's `modular-pluggable-gm\tins-kit\prompts\SPEC-AUTHOR.md` runs a 7-question interview followed by A/B/C (measure input data, check for rot, propose data format) before any feature is drafted. The LLM does not write the spec until the user has answered the interview and approved A/B/C. | LOCKED | `modular-pluggable-gm\tins-kit\prompts\SPEC-AUTHOR.md`'s "Before writing anything, interview me" |
| **D13** | **Money is `Decimal`, never `Float`.** Consumers whose domain has money adopt this rule. The kit ships a Zod schema and a Postgres migration snippet in `modular-pluggable-gm\tins-kit\templates\money-as-decimal\` for the common cases. The kit does not enforce this for domains that have no money (e.g. exam-forge's content pipeline). | LOCKED | atal-incubation's "Money is Decimal, never Float" as a standing rule |
| **D14** | **Multi-tenant RLS is opt-in.** `modular-pluggable-gm\tins-kit\lib\tenant-rls\` is one of the most valuable modules in the kit, but not every consumer needs it. Single-user apps (exam-forge) skip it. Single-tenant multi-user apps (Jayshankar's Mode A Demo) skip it. Only multi-tenant SaaS apps (atal-incubation, Jayshankar's Mode C) use it. The kit ships the primitive; the consumer decides. | LOCKED | Three reference projects show three tenancy profiles |
| **D15** | **The kit does not pick a hosting target.** The three reference projects ship to GitHub Pages (exam-forge), Netlify (jayshankar), and Docker + Kubernetes (atal-incubation). The kit ships `modular-pluggable-gm\tins-kit\lib\pwa-config\` (Vite plugin pattern) as a building block; the consumer picks the host. The kit's standing rule is "no backend by default" (D8 in jayshankar), but `modular-pluggable-gm\tins-kit\lib\tenant-rls\` requires a Postgres backend, so the rule is "no backend UNLESS you adopt a backend module". | LOCKED | All three reference projects differ on hosting; the kit must not lock in one |
| **D16** | **The kit is itself versioned using TINS.** A change to a kit module is a change to the consumer's repository too. The kit ships a migration story: when `modular-pluggable-gm\tins-kit\lib\tenant-rls\` changes, consumers run a documented migration script (or re-derive from the new kit version, TINS-style). | LOCKED | TINS is the methodology; the kit applies it to itself |
| **D17** | **The kit is evergrowing, not exhaustive, AND the loop is bidirectional.** The gap analysis (`modular-pluggable-gm\tins-kit\docs\GAP-ANALYSIS.md`) is the first snapshot of "what the kit should ship." Future sessions add more patterns / modules / scripts as new consumer projects crystallise more lessons. The loop has two halves: (1) Kit → Consumer (scaffold via `modular-pluggable-gm\tins-kit\scripts\new-project.mjs`, use via `modular-pluggable-gm\tins-kit\scripts\kit-coverage.mjs` + the patterns); (2) Consumer → Kit (auto-extract via `modular-pluggable-gm\tins-kit\scripts\kit-extract.mjs`, triage via `modular-pluggable-gm\tins-kit\prompts\KITTING-REVIEW.md`, land via the KITTING workflow). The kit promises the *closed loop* that grows it, not a fixed list. | LOCKED | The 5 reference projects (exam-forge, Jayshankar, atal-incubation, Data-cleaning-script, package5) show that patterns emerge from real consumer work, not from up-front design. The auto-extraction was added in session 8 (2026-08-15) to close the loop the user identified was missing. |
| **D18** | **The kit's `modular-pluggable-gm\tins-kit\lib\patterns\` directory is doc-only recipes (architect's-eye view); `modular-pluggable-gm\tins-kit\lib\<module>\` is code + README + tests.** The two are complementary. A pattern without a code module is a recipe with no ingredients; a code module without a pattern is ingredients with no recipe. | LOCKED | The atal-incubation `modular-pluggable-gm\tins-kit\archive\atal-incubation-reference\src\lib\prisma.ts` is 254 lines; the kit needs a focused 1-page recipe + a focused 200-line drop-in. |
| **D19** | **Every kit pattern follows the 4-section structure: §0 Why this exists, §1 The 3 lessons, §2 The 3 known anti-patterns, §3 When this pattern changes.** The validator parses for these headings. A pattern with a different structure fails the gate. | LOCKED | The atal-incubation `FRONTEND-OVERHAUL.md` was unstructured and hard to consume; the kit adopts a single canonical structure. |
| **D20** | **Every kit code module follows the layout: `index.ts` + `README.md` + `<impl>.ts` + `tests/<name>.test.ts`.** The validator parses for this layout. A module missing any file fails the gate. | LOCKED | The 3 reference code modules (no-backend, money-as-decimal, tenant-rls) all shipped with this layout. |
| **D21** | **The kit's `modular-pluggable-gm\tins-kit\scripts\` is the consumer's workflow automation.** `modular-pluggable-gm\tins-kit\scripts\migration-runner.mjs`, `modular-pluggable-gm\tins-kit\scripts\decision-log.mjs`, `modular-pluggable-gm\tins-kit\scripts\kit-coverage.mjs`, `modular-pluggable-gm\tins-kit\scripts\kit-listing.mjs`, `modular-pluggable-gm\tins-kit\scripts\kit-new-pattern.mjs` are CLI tools a consumer runs against their own repo (or against the kit). They are zero-dep (D3) and runnable in any Node 18+ shell. | LOCKED | The atal-incubation `docs-guardian.mjs` + `docs-update.mjs` proved that small, focused CLI scripts are the right delivery vehicle. |
| **D22** | **The kit's `modular-pluggable-gm\tins-kit\schemas\` is JSON Schema for static artefacts only.** Runtime input validation is the consumer's responsibility (Zod, Valibot, etc.); the kit does not ship a runtime validator. The 4 schemas (tins-markers, locked-decisions, handover, tins-spec-minimal) are for "is this a valid TINS file?" checks, not for "is this a valid request body?" checks. | LOCKED | D6 already locks this split; D22 makes it explicit. |
| **D23** | **The kit's `modular-pluggable-gm\tins-kit\docs\` is workflow + conventions, not tutorials.** `modular-pluggable-gm\tins-kit\docs\WORKFLOW.md` is the consumer's end-to-end flow (5 steps from "I have an idea" to "I have a working consumer"). `modular-pluggable-gm\tins-kit\docs\LIBRARY-CONVENTIONS.md` is the contributor's "how to write a new `modular-pluggable-gm\tins-kit\lib\` module." `modular-pluggable-gm\tins-kit\docs\KITTING.md` is the contributor's "how to add a new pattern to the kit." No "what is TINS" tutorial — that's `modular-pluggable-gm\tins-kit\prompts\SPEC-AUTHOR.md`'s job. | LOCKED | The 3 reference projects each had a "how we work" doc; the kit adopts the pattern at the meta level. |
| **D24** | **The kit's gate is `modular-pluggable-gm\tins-kit\scripts\validate.mjs` + `modular-pluggable-gm\tins-kit\scripts\selftest.mjs`.** Every change to the kit (new pattern, new module, new script, new schema) must come with: (a) a §8.X acceptance criterion in this SPEC, (b) a `validate.mjs` check, (c) a `selftest.mjs` case. A change without all three is incomplete and fails the next gate run. | LOCKED | atal-incubation's `HANDOVER.md` §5 rule "Before stopping: `pnpm typecheck` + `pnpm build` must be green" — applied to the kit itself. |
| **D25** | **The kit is the source of truth; consumer projects vendor a copy at `modular-pluggable-gm\<project>\tins-kit\`.** The kit lives at the top level of the workspace (`modular-pluggable-gm\tins-kit\`). Each consumer project is a sibling of the kit and has the kit vendored inside. The bidirectional loop (D17) is project-aware: a project's LLM session runs `modular-pluggable-gm\tins-kit\scripts\kit-extract.mjs --consumer=.` to mine learnings; the kit-growth session at the kit root runs `modular-pluggable-gm\tins-kit\scripts\kit-sync.mjs --to=<project>` to push the new kit back. The "absolutely must follow" doc for any LLM is `modular-pluggable-gm\tins-kit\PIPELINE.md` at the kit root; the per-project extension is `modular-pluggable-gm\AGENT-BRIEF.md` at the project root. | LOCKED | The 2026-08-15 restructure (session 9) lifted the kit from `modular-pluggable-gm\Jayshankar\tins-kit\` to top-level, extracted the 5 projects to siblings, vendored the kit into each, and added the `modular-pluggable-gm\tins-kit\PIPELINE.md` + `modular-pluggable-gm\tins-kit\VERSIONING.md` + `modular-pluggable-gm\tins-kit\scripts\kit-sync.mjs` machinery. |
| **D26** | **The kit has a `modular-pluggable-gm\tins-kit\kit-staging\` inbox + a portable kit shell + 2 generic prompts for the LLM.** A consumer project that doesn't have a vendored `modular-pluggable-gm\<project>\tins-kit\` (because it's on a different machine, predates the kit, or is a one-off experiment) ships its kit-worthy artefacts to `modular-pluggable-gm\tins-kit\kit-staging\inbox\<project-name>\`. The kit-growth session at the kit root runs `modular-pluggable-gm\tins-kit\scripts\kit-ingest.mjs` to scan the inbox and produce a merged triage report. The new-project flow is captured in `modular-pluggable-gm\tins-kit\prompts\NEW-PROJECT.md` (a copy-paste prompt for starting a project from the kit shell). The kit-growth flow is captured in `modular-pluggable-gm\tins-kit\prompts\KIT-GROWTH-SESSION.md` (a copy-paste prompt for triaging the inbox). The portable kit shell is scaffolded via `modular-pluggable-gm\tins-kit\scripts\kit-new-project-shell.mjs` and exported via `modular-pluggable-gm\tins-kit\scripts\kit-staging-export.mjs`. | LOCKED | The user asked (session 10) for a mechanism to handle projects on other machines / future projects / projects the kit doesn't know about yet. The staging area is the transport layer; the kit shell is the portable subset; the 2 generic prompts are the LLM-facing workflows. |
| **D27** | **The kit ships an INDEX + 4 generic prompts — one per scenario in the user-facing flow.** The INDEX is a 1-page selective-chooser at `modular-pluggable-gm\tins-kit\INDEX.md` that lists every asset with a 1-line brief, so a fresh LLM can scan the menu in 3 minutes instead of `ls`-ing the kit. The 4 generic prompts are: (1) `NEW-PROJECT` — start a new TINS project from the kit shell; (2) `PROMOTE-TO-TINS` — retro-fit an existing project (built without the kit) into a TINS project; (3) `CONTINUE-TINS-PROJECT` — pick up an existing TINS project and add a new W; (4) `KIT-GROWTH-SESSION` — at the kit root, triage the inbox. Every consumer LLM session picks one of the 4 prompts based on which scenario it's in. The prompts are paste-into-fresh-session format (D4) and self-contained. | LOCKED | The user asked (session 11) for "a generic copy-paste prompt for any project I generate in the future" + an INDEX so the LLM "selectively choose[s] which skill to take ... not reinvent the wheel." The 4 scenarios are: (1) new from scratch, (2) retro-fit existing non-TINS, (3) continue existing TINS, (4) kit-growth at the kit root. The INDEX is the entry point; the prompts are the substance. |

### 0.3 Implementation baseline

**Not yet built.** The kit's SPEC is v1. The work queue (W1, W2, ...) is in `modular-pluggable-gm\tins-kit\HANDOVER.md` §5. The first deliverable is `modular-pluggable-gm\tins-kit\prompts\SPEC-AUTHOR.md` (which already exists in the reference material at `modular-pluggable-gm\tins-kit\archive\exam-forge-reference\SPEC-AUTHOR.md` and is the ancestor of the kit's version).

The kit is informed by three real projects but is itself still a specification. **The proof of value is the first consumer project that uses it.** Until then, the kit is "this is what the patterns would be." Mode A of the kit is "ship the patterns as templates and copy-able files"; Mode B is "use them on the Jayshankar retrofit"; Mode C is "extract the lessons and stabilise."

### 0.4 What the kit absorbs from each reference project

The kit's value is the intersection of patterns that recur in 2+ reference projects. The matrix:

| Pattern | exam-forge | Jayshankar | atal-incubation | Kit absorbs? |
|---|---|---|---|---|
| TINS markers (`<!-- ZS: -->`) | ✅ | ❌ (added post-spec by kit) | ✅ | **YES** — kit standardises the markers |
| Locked-decisions table at §0.2 | ✅ (D1–D12) | ✅ (D1–D17) | ✅ (D1–D8) | **YES** — kit ships a template |
| Validator + self-test | ✅ (`modular-pluggable-gm\tins-kit\archive\exam-forge-reference\scripts\validate.mjs` + `modular-pluggable-gm\tins-kit\archive\exam-forge-reference\scripts\selftest.mjs`) | ✅ (specified in §8) | ❌ (relies on `pnpm typecheck` + `pnpm build`) | **YES** — kit ships both |
| Zero-dep scripts | ✅ | ✅ (specified) | ⚠️ (most scripts use pnpm-deps) | **YES** — kit's scripts/ are zero-dep |
| AGENTS.md (1-page onboarding) | ✅ | ✅ | ✅ | **YES** — kit ships a template |
| HANDOVER.md (work system) | ✅ | ✅ | ✅ | **YES** — kit ships a template |
| TRAININGS.md (debugging wisdom) | ❌ | ❌ | ✅ | **YES (optional)** — kit ships a template; consumers decide if they need it |
| 3-doc handover (AGENTS + HANDOVER + TRAININGS) | ❌ (2-doc) | ❌ (2-doc) | ✅ | **YES (recommended)** — kit recommends 3-doc for non-trivial projects |
| Self-maintaining docs system | ❌ | ❌ | ✅ | **YES (opt-in)** — kit ships `modular-pluggable-gm\tins-kit\lib\docs-guardian\` |
| Money as Decimal | ❌ (no money) | ✅ (D7) | ✅ (HANDOVER §5 rule 5) | **YES (opt-in)** — kit ships the pattern for money domains |
| Multi-tenant RLS | ❌ (single-user) | ⚠️ (specified for Mode C) | ✅ (two-Prisma-clients) | **YES (opt-in)** — kit ships the primitive |
| Append-only audit log | ❌ | ✅ (D5) | ✅ (NotificationOutbox etc.) | **YES (opt-in)** — kit ships a Postgres trigger template |
| Per-batch pricing (vs per-SKU) | ❌ (no money) | ✅ (D8) | ✅ (per-application) | **YES (opt-in)** — kit ships a Zod example |
| FIFO spoilage / canonical algorithms | ❌ | ✅ (SPEC §4.3) | ⚠️ (in-app helpers) | **YES (recommended)** — kit ships the "specify algorithms as numbered steps" template |
| PWA + offline graceful degradation | ❌ (static site) | ✅ (D6) | ⚠️ (PWA in §25.2) | **YES (opt-in)** — kit ships `modular-pluggable-gm\tins-kit\lib\pwa-config\` |
| 3-mode lifecycle (Demo/Pilot/Production) | ❌ | ✅ (D7) | ❌ | **YES (recommended)** — kit ships a Mode-A starter template |
| Roles-as-data (controlled vocabulary) | ❌ (single role) | ✅ (D3) | ✅ (Role enum) | **YES** — kit ships the pattern |
| No `Float` for money | n/a | ✅ (D7) | ✅ (HANDOVER §5 rule 5) | **YES** — same as money-as-Decimal |
| No `DELETE` policy, only soft-delete | ❌ | ✅ (AGENTS §3 rule 5) | ⚠️ (mostly soft-delete, some hard-delete) | **YES** — kit's standing rule for any multi-tenant consumer |
| TINS marker validation | n/a | ❌ | ❌ | **YES** — kit ships `modular-pluggable-gm\tins-kit\scripts\validate-tins-markers.mjs` |
| Cheapest-version line at §0.0 | ⚠️ (implicit) | ✅ (explicit) | ❌ (no §0.0) | **YES** — kit makes it mandatory (D11) |
| No backend by default | ✅ (D8) | ❌ (Supabase required) | ❌ (Postgres required) | **YES (with caveat)** — kit ships `modular-pluggable-gm\tins-kit\lib\no-backend\` for static-only consumers; consumers with backend modules override |
| Supabase Auth + `public.users` wiring (FK drop, trigger meta-data, service_role GRANTs) | ❌ | ✅ (decisions 8, 10, 11) | ❌ | **YES** — kit ships `modular-pluggable-gm\tins-kit\lib\patterns\supabase-auth-trigger.md` (recipe + 4 gotchas + validator checks). Pulled forward from W5 to "now" by the W1.5 live apply. Lesson 4 (the `authenticated` GRANT) added in W2 of Jayshankar (decision 16). |
| `pnpm dev` wrapping bash scripts | ❌ (npm only) | ❌ (npm) | ✅ (npm + bash) | **NO** — Windows-but-bash mixing is a footgun, not a pattern |
| Multi-table mutation with RLS bypass (SECURITY DEFINER function) | ❌ | ✅ (decisions 19, 23) | ✅ (V1 → V2) | **YES** — kit ships `modular-pluggable-gm\tins-kit\lib\patterns\postgres-mutations.md` (recipe + 3 gotchas + validator check). Pulled forward from Jayshankar W3 → W5 (2026-08-07). |
| Client-side aggregation for V1, server view for Pilot | ❌ | ✅ (decision 24) | ❌ | **YES** — kit ships `modular-pluggable-gm\tins-kit\lib\patterns\client-side-aggregation.md` (rubric + worked example + decision threshold). Pulled forward from Jayshankar W4 (2026-08-07). |
| PWA with graceful offline degradation (read-only, no write-queue) | ❌ | ✅ (decisions 26, 27) | ❌ | **YES** — kit ships `modular-pluggable-gm\tins-kit\lib\patterns\pwa-offline-graceful.md` (recipe + 3 lessons + worked example). Pulled forward from Jayshankar W5 (2026-08-07). |
| 3-tier empty-state rubric (action / hint / message) | ❌ | ✅ (decision 28) | ✅ (informal) | **YES** — kit ships `modular-pluggable-gm\tins-kit\lib\patterns\empty-states.md` (rubric + 3 lessons + common-mistakes list). Pulled forward from Jayshankar W5 (2026-08-07). |
| HS256 JWT with hardcoded fallback secret | ❌ | ❌ | ✅ (V1) | **NO** — V1 was rejected in V2; kit does not propagate a rejected pattern |
| `next.config.mjs` + subpath routing | ❌ (Vite) | ❌ (Vite) | ✅ (Next.js) | **NO** — framework-specific, not a kit pattern |
| Polymorphic `ownerId` / `ownerType` | ❌ | ❌ | ✅ (V1) | **NO** — V1's dual-ERP thesis was rejected in V2; polymorphic FK is a rejected pattern |
| **Two-Prisma-clients + AsyncLocalStorage + `withTenantTx`** | ❌ (no DB) | ⚠️ (specified for Mode C) | ✅ (canonical, 254 lines in `modular-pluggable-gm\tins-kit\archive\atal-incubation-reference\src\lib\prisma.ts`) | **YES** — kit ships `modular-pluggable-gm\tins-kit\lib\patterns\two-prisma-clients.md` (recipe) + `modular-pluggable-gm\tins-kit\lib\tenant-rls\` (code) |
| **Cross-tenant 404 (return 404 not 403)** | ❌ | ⚠️ (specified D20) | ✅ (HANDOVER §9 gotcha + security discipline) | **YES** — kit ships `modular-pluggable-gm\tins-kit\lib\patterns\cross-tenant-404.md` |
| **Outbox + JobQueue + CronLog (3 tables, SKIP LOCKED, exponential retry)** | ❌ | ⚠️ (specified) | ✅ (NotificationOutbox + JobQueue + CronLog + 3 cron workers) | **YES** — kit ships `modular-pluggable-gm\tins-kit\lib\patterns\outbox-job-queue.md` |
| **Append-only audit log (Postgres trigger, no UPDATE/DELETE policy)** | ❌ | ✅ (D5, `audit_log` table + `audit_trigger` function) | ✅ (full audit log, RLS-denies-except-trigger) | **YES** — kit ships `modular-pluggable-gm\tins-kit\lib\patterns\append-only-audit-log.md` + `modular-pluggable-gm\tins-kit\templates\sql\audit-trigger.sql` |
| **FIFO cascade (numbered procedure + JS fixture + selftest)** | ❌ | ✅ (spoilage, sale cascade, transfer — D8) | ✅ (AIM tranche release guard) | **YES** — kit ships `modular-pluggable-gm\tins-kit\lib\patterns\fifo-cascade-algorithm.md` |
| **Shortfall pattern (`{ result, shortfall, warnings }` in mutation response)** | ❌ | ✅ ("sale of 999 kg with 7 available → records 7 kg, shortfall 992.000 kg") | ✅ (tranche release returns shortfall) | **YES** — kit ships `modular-pluggable-gm\tins-kit\lib\patterns\shortfall-pattern.md` |
| **Idempotent migrations (6 primitives: IF NOT EXISTS, OR REPLACE, DROP+CREATE TRIGGER, ON CONFLICT DO NOTHING, DO $$ guard, ENABLE/FORCE RLS)** | ❌ (static) | ✅ (5 SQL files, all idempotent) | ✅ (14 migrations, all idempotent) | **YES** — kit ships `modular-pluggable-gm\tins-kit\lib\patterns\idempotent-migrations.md` + `modular-pluggable-gm\tins-kit\templates\sql\idempotent-migration-pattern.sql` |
| **Pinned dependencies (exact version in `package.json`, `.gitignore` for generated, manifest-in-lockstep)** | ❌ | ✅ (D7) | ✅ (AGENTS §3 rule 3) | **YES** — kit ships `modular-pluggable-gm\tins-kit\lib\patterns\pinned-deps.md` + `modular-pluggable-gm\tins-kit\templates\.gitignore` |
| **Observability-first (liveness vs. readiness split, 5 must-have alerts, 5 runbooks, per-tenant metric labels)** | ❌ | ⚠️ (specified) | ✅ (7 runbooks + OTel + Prometheus + Grafana) | **YES** — kit ships `modular-pluggable-gm\tins-kit\lib\patterns\observability-first.md` |
| **Env-vs-config split (3 files: `.env.example` / `.env.local` / `.env.production`; compose vs. app env; build-time vs. runtime)** | ❌ | ✅ (D7: 3 env files) | ✅ (compose-level vs. app-level env, documented in HANDOVER §9) | **YES** — kit ships `modular-pluggable-gm\tins-kit\lib\patterns\env-vs-config.md` |
| **Prisma `$extends` + AsyncLocalStorage (`$allOperations` injecting `tenantId`)** | ❌ | ⚠️ (specified for Mode C) | ✅ (the `restrictedPrisma = basePrisma.$extends(...)` pattern) | **YES** — kit ships `modular-pluggable-gm\tins-kit\lib\patterns\prisma-extensions-rls.md` (the recipe) |
| **Versioned spec amendment (merge-ready file with same section numbering, predecessor-documents footer)** | ❌ | ✅ (`modular-pluggable-gm\Jayshankar\SPEC-AMENDMENT-v2.md`, merge-ready) | ✅ (`modular-pluggable-gm\tins-kit\archive\atal-incubation-reference\specs\SPEC-v3.md` supersedes `modular-pluggable-gm\tins-kit\archive\atal-incubation-reference\specs\AICL_updated.md`) | **YES** — kit ships `modular-pluggable-gm\tins-kit\lib\patterns\versioned-spec-amendment.md` |
| **Build-time vs. runtime env (Data-cleaning-script `SECRETS_SCAN_ENABLED` flag pattern)** | n/a | ❌ | ⚠️ (similar pattern in env-vs-config) | **YES** — covered by `modular-pluggable-gm\tins-kit\lib\patterns\env-vs-config.md` §1.3 |
| **Per-tenant metric labels (every OTel attribute includes `tenant_id`)** | ❌ | ❌ | ✅ (`modular-pluggable-gm\tins-kit\archive\atal-incubation-reference\incubos\src\lib\logger.ts` always includes `tenant_id`) | **YES** — covered by `modular-pluggable-gm\tins-kit\lib\patterns\observability-first.md` §1.3 |
| **Embedded / generated manifest in lockstep (`EMBEDDED_RESOURCES` ↔ `.csproj` `/resource:`)** | n/a | ❌ | ❌ | **YES** (Data-cleaning-script) — covered by `modular-pluggable-gm\tins-kit\lib\patterns\pinned-deps.md` §1.3 |

---

## 1. Description

**tins-kit** is a library of patterns, prompts, schemas, scripts, and templates for building
software spec-first under the TINS (There Is No Source) methodology. It is informed by three
real reference projects of three different sizes, stacks, and domains.

The kit is consumed by **a new TINS project** that wants to skip the "what format should the
spec be in?" / "how do I write acceptance criteria?" / "what does a validator look like?"
discovery phase. The consumer starts with a TINS spec template (interview-first), adopts the
modules it needs (tenant RLS? audit log? self-maintaining docs?), and ships a project that
already has the methodology baked in.

The kit is **not**:
- A runtime dependency
- A UI library
- A code generator (the LLM is the generator, per the atal-incubation TINS-MCP review)
- A hosting target

The kit is **also** a TINS project — its own `modular-pluggable-gm\tins-kit\SPEC.md` follows the methodology, its own
`modular-pluggable-gm\tins-kit\HANDOVER.md` tracks its own work queue, and changes to the kit go through the spec first.

### 1.1 The three reference projects at a glance

| | **exam-forge** | **Jayshankar** | **atal-incubation** |
|---|---|---|---|
| Domain | Education (study / drill / exam) | Retail (fish wholesale inventory) | SaaS (multi-tenant incubation management) |
| Stack | Vite + React + TS + localStorage | Vite + React + TS + Supabase + PWA | Next.js + Prisma + Postgres + RLS + ERPNext |
| Users | Single-user (a student) | 3 roles (admin, vendor-rep, worker) | 7 roles (SUPER_ADMIN, INCUBATOR_ADMIN, EMPLOYEE, MENTOR, STARTUP_FOUNDER, OBSERVER, INVESTOR) |
| Tenancy | Single-user | Single-tenant | Multi-tenant with RLS |
| Money | None | Per-batch pricing (₹/kg) | Per-application (₹ lakhs) |
| Output target | Static site (GitHub Pages) | PWA (Netlify) | Docker + K8s |
| LOC of spec | 1,196 lines | 1,046 lines | 1,706 lines |
| Status | Built and shipped | Spec done, demo pending | Built, scaling |
| TINS adherence | Strict | Strict (spec only, no app yet) | TINS with stub generator |

### 1.2 The lifecycle of a kit consumer

```
Interview (modular-pluggable-gm\tins-kit\prompts\SPEC-AUTHOR.md)
       │
       ▼
Draft SPEC.md (modular-pluggable-gm\tins-kit\templates\SPEC.md)
       │
       ├──► pick modules: tenant-rls? audit? pwa? docs-guardian?
       │
       ▼
Mode A — Demo (week 1–2)
  seeded data, runnable locally, no real users
       │
       ▼
Mode B — Pilot (week 3–6)
  real data, real users, real feedback
  reviewer session at the end
       │
       ▼
Mode C — Production (week 7+)
  locked schema, hardened, observability
  reviewer session at every major SPEC amendment
```

The kit's `modular-pluggable-gm\tins-kit\templates\HANDOVER.md` template is what Mode A → B → C looks like in a consumer project.
The kit's `modular-pluggable-gm\tins-kit\prompts\REVIEWER-REVIEW-TEMPLATE.md` is what the reviewer uses at the end of
each mode.

---

## 2. What tins-kit provides

The kit is organised into five layers. A consumer may adopt any subset; the kit does not
mandate an all-or-nothing adoption.

### 2.1 Layer 1 — Prompts

**`modular-pluggable-gm\tins-kit\prompts\SPEC-AUTHOR.md`** — the interview-first spec-generation prompt. Adapted from
`modular-pluggable-gm\tins-kit\archive\exam-forge-reference\SPEC-AUTHOR.md` (which was the original). Runs a 7-question
interview (what the software does, who uses it, what data goes in, what must NOT be built,
where it's hosted, what "correct" means, what already exists), then the A/B/C pass
(measure input data, check for rot, propose data format), and only then writes the spec.

**`modular-pluggable-gm\tins-kit\prompts\BUILDER-REVIEW-TEMPLATE.md`** — the template for a consumer's
`modular-pluggable-gm\<consumer>\BUILDER-DECISIONS-REVIEW.md`. Adapted from the format in
`modular-pluggable-gm\tins-kit\archive\exam-forge-reference\BUILDER-DECISIONS-REVIEW.md`. A new LLM session building a
consumer project fills this out at the end of every mode.

**`modular-pluggable-gm\tins-kit\prompts\REVIEWER-REVIEW-TEMPLATE.md`** — the template for a consumer's
`modular-pluggable-gm\<consumer>\REVIEWER-DECISIONS-REVIEW.md`. Adapted from the format in
`modular-pluggable-gm\tins-kit\archive\exam-forge-reference\REVIEWER-DECISIONS-REVIEW.md`. A reviewer session fills
this out at the end of every mode.

**`modular-pluggable-gm\tins-kit\prompts\INTERVIEW-CHECKLIST.md`** — a one-page reference for the SPEC-AUTHOR prompt: the
7 questions, the A/B/C pass, and the "what I guessed" closing list. Useful as a sanity
check before submitting the interview answers.

**`modular-pluggable-gm\tins-kit\prompts\SPEC-REVIEWER.md`** — the prompt a *separate* reviewer LLM session runs
against a frozen-for-v1 SPEC.md. Six review passes (what-would-break-this walkthrough,
rot check, I-guessed pass, acceptance-criteria completeness, predecessor-document
check, spec-vs-reality pass) that produce a `modular-pluggable-gm\<consumer>\REVIEWER-DECISIONS-REVIEW.md` entry
saying "approved" / "approved with conditions" / "rejected" with evidence.

**`modular-pluggable-gm\tins-kit\prompts\KITTING.md`** — the machine-facing workflow an LLM session runs to add a
new pattern to the kit. The 9-step loop: pick shape, scaffold doc / code, add the
validator check, add the self-test case, update `modular-pluggable-gm\tins-kit\SPEC.md`, update `modular-pluggable-gm\tins-kit\HANDOVER.md`, update
`modular-pluggable-gm\tins-kit\BUILDER-DECISIONS-REVIEW.md`, run the gate. The kit's evergrowing loop is this prompt.

**`modular-pluggable-gm\tins-kit\prompts\RELEASE-CHECKLIST.md`** — the prompt run at the end of Mode A before
shipping publicly. Eight sections: type-check + build + test, the 5-command smoke
test, 5-minute staging soak, private-to-public sweep, documentation gate, security
sweep, observability gate, backout plan. Output: a single go / no-go decision in
`modular-pluggable-gm\<consumer>\REVIEWER-DECISIONS-REVIEW.md`.

### 2.2 Layer 2 — Schemas

**`modular-pluggable-gm\tins-kit\schemas\tins-markers.schema.json`** — JSON Schema for the `<!-- TINS Specification v1.0
-->` and `<!-- ZS: -->` block at the top of a SPEC.md. Validates that the markers are
present and well-formed.

**`modular-pluggable-gm\tins-kit\schemas\locked-decisions.schema.json`** — JSON Schema for the §0.2 table. Validates the
`(#, Decision, Resolution)` columns at minimum; consumers may add `Source`, `Date`, etc.

**`modular-pluggable-gm\tins-kit\schemas\handover.schema.json`** — JSON Schema for the `modular-pluggable-gm\tins-kit\templates\HANDOVER.md` structure. Validates
the `Last updated`, `Last worked on by`, `Queue position` header and the W-item structure
in the work queue.

**`modular-pluggable-gm\tins-kit\schemas\tins-spec-minimal.schema.json`** — JSON Schema for the **minimum viable** SPEC.md
shape. A consumer that wants to lint "is this a TINS spec?" runs this. The schema is
permissive: the spec may have any sections, but it must have §0, §1, §2, §4, §8, and §9.

### 2.3 Layer 3 — Lib

The lib is the kit's reusable code. Each module is a folder with an `index.ts` (or
multiple files), a `README.md` explaining when to use it, and a `tests/` folder with at
least one passing test.

**`modular-pluggable-gm\tins-kit\lib\no-backend\`** — for static-only consumers (exam-forge-style). The module is
`localStorage` + hash routing. No database, no auth, no RLS. The module is "a hook that
stores JSON-serialisable state under a namespaced key."

**`modular-pluggable-gm\tins-kit\lib\tenant-rls\`** — the multi-tenant Postgres RLS primitive. Provides:
- A `restrictedPrisma` factory that takes a `tenantId` and returns a Prisma client
  pinned to that tenant
- A `withTenantTx(prisma, tenantId, fn)` wrapper that opens an interactive transaction,
  sets the `app.current_tenant` session var, and runs `fn` inside
- A migration template (`modular-pluggable-gm\tins-kit\templates\sql\rls-policies.sql`) that enables RLS on every tenant-scoped table
  and creates the policies
- A guard against the two known ways this fails: (1) a tenant-scoped query inside an
  already-open transaction losing the `app.current_tenant` setting; (2) an array-form
  `$transaction([...])` call divorcing the SET from the query
- Zod-typed `RlsConfig` and `TenantContext`

The module is Prisma-specific (the primitive only makes sense with Prisma + Postgres).
Consumers on Drizzle or Kysely fork the module.

**`modular-pluggable-gm\tins-kit\lib\audit-viewer\`** — pure-TS UI component for a read-only audit log table. Props:
`(rows: AuditLogEntry[], filterControls: boolean)`. The component is React (the most
common consumer framework), but the rendering logic is framework-agnostic — a Vue/Svelte
consumer can use the same data shape.

**`modular-pluggable-gm\tins-kit\lib\docs-guardian\`** — the self-maintaining docs system. Provides:
- A `modular-pluggable-gm\tins-kit\lib\docs-guardian\DOC-MAP.md` template
- A `modular-pluggable-gm\tins-kit\scripts\docs-guardian.mjs` script that scans the code, finds stale docs, prints a report
- A `modular-pluggable-gm\tins-kit\scripts\docs-update.mjs` script that, given an area, prints a per-doc checklist
- A `DocArea` enum (e.g. `'API routes'`, `'Prisma models'`, `'Env vars'`, `'UI pages'`)
- A `modular-pluggable-gm\tins-kit\lib\docs-guardian\doc-map.json` schema for the mapping itself

**`modular-pluggable-gm\tins-kit\lib\pwa-config\`** — the offline-capable PWA Vite plugin wrapper. Provides:
- A `withPwa(viteConfig, options)` function that wraps the Vite config with
  `vite-plugin-pwa` and the right defaults for the kit's use cases
- A `useOnlineStatus()` React hook
- A `<OfflineBanner />` React component (matches the spec's "stale data — read only"
  wording)
- A service worker template

**`modular-pluggable-gm\tins-kit\lib\money-as-decimal\`** — for consumers with money in scope. Provides:
- A Zod schema for `Money` (string-encoded decimal to avoid JS float pitfalls)
- A Postgres `numeric(10,2)` migration snippet
- A `formatINR(amount)` and `formatUSD(amount)` helper (the INR formatter is mandatory;
  USD is provided as a template consumers can clone)
- A "don't import `Number.parseFloat`" ESLint rule snippet (consumer wires it up)

**`modular-pluggable-gm\tins-kit\lib\auth-shell\`** — for consumers that need auth. NOT a full auth implementation.
Provides:
- A `useSession()` React hook (read from Supabase / NextAuth / Auth0 — consumer picks)
- A `<RoleGate roles={['admin']}>` component
- A `requireRole(req, role)` API route helper
- A `getServerSession()` server-component helper
- The "first sign-up becomes admin" pattern (reusable across consumers)

#### `modular-pluggable-gm\tins-kit\lib\patterns\` — doc-only recipes (architect's-eye view)

The kit ships 20 patterns. Each is a focused, copy-paste-able recipe: the "why this
exists" rationale, 3 lessons (the 3 most-important things to know), 3 known
anti-patterns (the 3 most-common mistakes), and "when this changes" (3 triggers that
re-open the design). Patterns are *not* code — they are the design rationale the code
implements.

**Tier 1 — kit-original (added in W1–W2, the first session):**
- `modular-pluggable-gm\tins-kit\lib\patterns\supabase-auth-trigger.md` — FK drop + trigger meta + service_role GRANTs (pulled from Jayshankar D8, D10, D11).
- `modular-pluggable-gm\tins-kit\lib\patterns\postgres-mutations.md` — multi-table mutation with RLS bypass (pulled from Jayshankar D19, D23 and atal-incubation V1→V2).
- `modular-pluggable-gm\tins-kit\lib\patterns\client-side-aggregation.md` — V1 client-side, V2 server view (pulled from Jayshankar D24).
- `modular-pluggable-gm\tins-kit\lib\patterns\pwa-offline-graceful.md` — read-only offline degradation (pulled from Jayshankar D26, D27).
- `modular-pluggable-gm\tins-kit\lib\patterns\empty-states.md` — action / hint / message 3-tier rubric (pulled from Jayshankar D28).
- `modular-pluggable-gm\tins-kit\lib\patterns\private-to-public.md` — the launch checklist for the "no TODOs in prod" sweep.
- `modular-pluggable-gm\tins-kit\lib\patterns\FRONTEND-OVERHAUL.md` — the "when to rewrite" decision tree.

**Tier 2 — gap-analysis additions (added in W2 of the gap-analysis session, 2026-08-15):**
- `modular-pluggable-gm\tins-kit\lib\patterns\two-prisma-clients.md` — the multi-tenant Postgres isolation recipe.
- `modular-pluggable-gm\tins-kit\lib\patterns\cross-tenant-404.md` — return 404, never 403, when a resource exists in another tenant.
- `modular-pluggable-gm\tins-kit\lib\patterns\outbox-job-queue.md` — decouple email / webhook / cron delivery from request handling.
- `modular-pluggable-gm\tins-kit\lib\patterns\append-only-audit-log.md` — every mutation writes to `audit_log` via a SECURITY DEFINER trigger.
- `modular-pluggable-gm\tins-kit\lib\patterns\multi-tenant-rls.md` — the architect's-eye view of tenant RLS.
- `modular-pluggable-gm\tins-kit\lib\patterns\fifo-cascade-algorithm.md` — specify an algorithm as a numbered procedure + JS fixture.
- `modular-pluggable-gm\tins-kit\lib\patterns\shortfall-pattern.md` — never fail silently; return `{ result, shortfall, warnings }`.
- `modular-pluggable-gm\tins-kit\lib\patterns\idempotent-migrations.md` — the 6 primitives every migration must use.
- `modular-pluggable-gm\tins-kit\lib\patterns\pinned-deps.md` — exact versions in `package.json`, `.gitignore` for generated, manifest-in-lockstep.
- `modular-pluggable-gm\tins-kit\lib\patterns\observability-first.md` — liveness / readiness split + 5 must-have alerts + 5 runbooks.
- `modular-pluggable-gm\tins-kit\lib\patterns\env-vs-config.md` — 3 env files, compose vs. app env, build-time vs. runtime.
- `modular-pluggable-gm\tins-kit\lib\patterns\prisma-extensions-rls.md` — the `$extends` + AsyncLocalStorage recipe (companion to `two-prisma-clients`).
- `modular-pluggable-gm\tins-kit\lib\patterns\versioned-spec-amendment.md` — the merge-ready amendment file convention.

See `modular-pluggable-gm\tins-kit\docs\GAP-ANALYSIS.md` for the full cross-reference (which pattern came from
which reference project, and why).

### 2.4 Layer 4 — Scripts

All scripts are zero-dependency Node ESM. They run before any `npm install` and gate the
build.

**`modular-pluggable-gm\tins-kit\scripts\validate.mjs`** — the spec validator. Runs every consumer's acceptance criteria
that is mechanisable in a static check. Consumers add their own checks via a
`modular-pluggable-gm\<consumer>\validate.config.mjs` export.

**`modular-pluggable-gm\tins-kit\scripts\selftest.mjs`** — the validator's self-test. Runs the validator against
deliberately broken inputs and asserts the validator catches each one. (D7)

**`modular-pluggable-gm\tins-kit\scripts\migration-runner.mjs`** — applies SQL migrations in order, idempotent. The
baseline: a `modular-pluggable-gm\<consumer>\migrations\` directory, files named `<UTC-timestamp>_<description>.sql`,
each starting with `-- up`. The script applies them in order, tracks applied migrations
in a `migrations_applied` table.

**`modular-pluggable-gm\tins-kit\scripts\docs-guardian.mjs`** — part of the `modular-pluggable-gm\tins-kit\lib\docs-guardian\` system. Scans the
consumer's code, finds stale docs, prints a report.

**`modular-pluggable-gm\tins-kit\scripts\docs-update.mjs`** — given a `DocArea`, prints a per-doc checklist. The LLM
follows the checklist and updates the docs.

**`modular-pluggable-gm\tins-kit\scripts\new-project.mjs`** — scaffolds a new consumer project from the kit. Takes
`<project-name>` and writes the directory structure: `modular-pluggable-gm\<consumer>\SPEC.md`, `modular-pluggable-gm\<consumer>\HANDOVER.md`,
`modular-pluggable-gm\<consumer>\AGENTS.md`, `modular-pluggable-gm\<consumer>\package.json`, `modular-pluggable-gm\<consumer>\tsconfig.json`, the chosen `modular-pluggable-gm\<consumer>\lib\` modules, the chosen
`modular-pluggable-gm\<consumer>\scripts\`, the `modular-pluggable-gm\<consumer>\prompts\`, and the `modular-pluggable-gm\tins-kit\archive\exam-forge-reference\` and
`modular-pluggable-gm\tins-kit\archive\atal-incubation-reference\` symlinks or copies.

**`modular-pluggable-gm\tins-kit\scripts\decision-log.mjs`** — appends a decision to the consumer's
`modular-pluggable-gm\<consumer>\BUILDER-DECISIONS-REVIEW.md` or `modular-pluggable-gm\<consumer>\REVIEWER-DECISIONS-REVIEW.md`. Takes a JSON entry
and writes a date-stamped row.

**`modular-pluggable-gm\tins-kit\scripts\kit-coverage.mjs`** — given a consumer's `modular-pluggable-gm\<consumer>\SPEC.md`, prints which
`modular-pluggable-gm\tins-kit\lib\patterns\` entries from the kit are likely to apply. A keyword-based classifier
that helps the consumer decide what to copy. False positives are fine; false negatives
are not (a missing pattern is a real loss).

**`modular-pluggable-gm\tins-kit\scripts\kit-listing.mjs`** — list every pattern, prompt, schema, template,
script, lib module, and doc in the kit. The "what's in the kit?" one-liner. Supports
`--json` and `--kind=<name>` filters.

**`modular-pluggable-gm\tins-kit\scripts\kit-new-pattern.mjs`** — scaffold a new `modular-pluggable-gm\tins-kit\lib\patterns\<name>.md` from
the canonical 4-section template. The contributor fills in the content. Closes the
evergrowing-project loop.

### 2.5 Layer 5 — Templates

**`modular-pluggable-gm\tins-kit\templates\SPEC.md`** — the spec skeleton. Section headers, the TINS markers, the
locked-decisions table, the acceptance-criteria format, the out-of-scope section. The
consumer fills in the content; the kit enforces the shape.

**`modular-pluggable-gm\tins-kit\templates\HANDOVER.md`** — the handover work-system template. The `Last updated`,
`Last worked on by`, `Queue position` header. The W1–Wn work-queue format. The
state-snapshot, content-inventory, and gotchas sections.

**`modular-pluggable-gm\tins-kit\templates\AGENTS.md`** — the 1-page LLM onboarding template. The 60-second
orientation, the standing rules, the first commands, the ask-vs-try section.

**`modular-pluggable-gm\tins-kit\templates\TRAININGS.md`** — the debugging-wisdom handbook template. Optional but
recommended for non-trivial projects (the atal-incubation version is 1,200+ lines and
worth its weight).

**`modular-pluggable-gm\tins-kit\templates\BUILDER-DECISIONS-REVIEW.md`** — the build-notes template. Adapted from
`modular-pluggable-gm\tins-kit\archive\exam-forge-reference\BUILDER-DECISIONS-REVIEW.md`.

**`modular-pluggable-gm\tins-kit\templates\REVIEWER-DECISIONS-REVIEW.md`** — the meta-review template. Adapted from
`modular-pluggable-gm\tins-kit\archive\exam-forge-reference\REVIEWER-DECISIONS-REVIEW.md`.

**`modular-pluggable-gm\tins-kit\templates\zod-schemas\money.zod.ts`** — the money Zod schema.

**`modular-pluggable-gm\tins-kit\templates\sql\rls-policies.sql`** — the RLS enablement migration. Idempotent.

**`modular-pluggable-gm\tins-kit\templates\sql\audit-trigger.sql`** — the append-only audit log trigger. Idempotent.

**`modular-pluggable-gm\tins-kit\templates\eslint\no-float-money.js`** — the ESLint rule that bans `parseFloat` and
`Number()` on money-typed values.

**`modular-pluggable-gm\tins-kit\templates\.gitignore`** — the kit's recommended `.gitignore` (extends the npm default
with `.env*`, `node_modules`, `dist`, `build`, `.next`, `.turbo`, log files, and the
specific `jwt-*.pem` exclusion for the atal-incubation-style projects).

---

## 3. Universal behaviour rules

These are rules the kit enforces on consumers. A consumer that violates them gets a
warning from `modular-pluggable-gm\tins-kit\scripts\validate.mjs`.

1. **The spec is the source.** Every consumer's `modular-pluggable-gm\<consumer>\SPEC.md` is the canonical source. Code
   changes follow spec changes, never the other way around. The TINS markers at the top
   are required.
2. **The validator fails loudly.** `npm run validate` exits non-zero on any error. No
   `--force`, no "warn and continue". (D16 in Jayshankar, D3 in exam-forge.)
3. **The cheapest version is named first.** §0.0 of every consumer's `modular-pluggable-gm\<consumer>\SPEC.md` names the
   cheapest artefact (often a Google Sheet, a static HTML file, a CLI script) and what
   the expensive version buys. (D11.)
4. **Authored data is separate from derived data.** `current_stock` is computed, not
   stored. `price_history` is authored. The audit log is the only place computed
   snapshots are allowed to live, and only as a debug aid. (D17 in Jayshankar.)
5. **The locked-decisions table is at §0.2.** Every consumer's `modular-pluggable-gm\<consumer>\SPEC.md` has a table with
   rows `(#, Decision, Resolution, Source)`. The kit's `modular-pluggable-gm\tins-kit\scripts\validate.mjs` checks for this
   header. (D9.)
6. **The interview is mandatory.** `modular-pluggable-gm\tins-kit\prompts\SPEC-AUTHOR.md` is the entry point. A
   consumer cannot write a SPEC.md without first running the 7-question interview and
   the A/B/C pass.
7. **Role separation at mode boundaries.** A consumer's project that adopts the
   3-mode lifecycle spawns a reviewer session at the end of Mode A, Mode B, and Mode C,
   and after any major SPEC amendment. (D10.)
8. **Money is `Decimal`, never `Float`.** Consumers whose domain has money adopt this.
   The kit's `modular-pluggable-gm\tins-kit\lib\money-as-decimal\` ships the pattern. (D13.)
9. **Multi-tenant isolation is the consumer's choice, but if chosen, it uses RLS at
   the database.** Consumers that adopt `modular-pluggable-gm\tins-kit\lib\tenant-rls\` MUST have RLS policies on
   every tenant-scoped table. The kit's `modular-pluggable-gm\tins-kit\scripts\validate.mjs` checks the `modular-pluggable-gm\tins-kit\templates\sql\rls-policies.sql`
   migration against the Prisma schema.
10. **No DELETE on data tables.** Soft-delete only (`active = false`). The audit log
    is the only exception (no UPDATE or DELETE there either, by policy). (AGENTS §3
    rule 5 in Jayshankar.)
11. **The build must be green before stopping.** `npm run validate` exits 0, and (for
    consumers that have an app) `pnpm build` exits 0. The handover protocol in
    `modular-pluggable-gm\tins-kit\templates\HANDOVER.md` enforces this.
12. **Decisions and review findings are recorded.** Every spec amendment produces an
    entry in `modular-pluggable-gm\<consumer>\BUILDER-DECISIONS-REVIEW.md`. Every reviewer session produces an entry
    in `modular-pluggable-gm\<consumer>\REVIEWER-DECISIONS-REVIEW.md`. An unrecorded finding is a finding the next
    session pays for again.

---

## 4. Technical implementation

### 4.1 Architecture

```
tins-kit/
├── SPEC.md                              ← this file (the kit's own source)
├── HANDOVER.md                          ← the kit's work system
├── AGENTS.md                            ← the kit's 1-page onboarding
├── README.md                            ← human overview
├── prompts/
│   ├── SPEC-AUTHOR.md                   ← Layer 1
│   ├── BUILDER-REVIEW-TEMPLATE.md
│   ├── REVIEWER-REVIEW-TEMPLATE.md
│   ├── INTERVIEW-CHECKLIST.md
│   ├── SPEC-REVIEWER.md                 ← added 2026-08-15 (gap analysis)
│   ├── KITTING.md                       ← added 2026-08-15
│   └── RELEASE-CHECKLIST.md             ← added 2026-08-15
├── schemas/
│   ├── tins-markers.schema.json         ← Layer 2
│   ├── locked-decisions.schema.json
│   ├── handover.schema.json
│   └── tins-spec-minimal.schema.json
├── lib/
│   ├── no-backend/                      ← Layer 3 (code modules)
│   │   ├── index.ts
│   │   ├── useLocalState.ts
│   │   ├── clearLocalState.ts
│   │   ├── isLocalStorageAvailable.ts
│   │   ├── LocalStateError.ts
│   │   ├── README.md
│   │   └── tests/
│   ├── money-as-decimal/                ← added 2026-08-15
│   │   ├── index.ts
│   │   ├── README.md
│   │   └── tests/
│   ├── tenant-rls/                      ← added 2026-08-15
│   │   ├── index.ts
│   │   ├── README.md
│   │   └── tests/
│   ├── audit-viewer/                    ← deferred to future kit release
│   ├── docs-guardian/                   ← deferred
│   ├── pwa-config/                      ← deferred
│   ├── auth-shell/                      ← deferred
│   └── patterns/                        ← doc-only recipes (20 files)
│       ├── supabase-auth-trigger.md
│       ├── postgres-mutations.md
│       ├── client-side-aggregation.md
│       ├── pwa-offline-graceful.md
│       ├── empty-states.md
│       ├── private-to-public.md
│       ├── FRONTEND-OVERHAUL.md
│       ├── two-prisma-clients.md        ← added 2026-08-15
│       ├── cross-tenant-404.md
│       ├── outbox-job-queue.md
│       ├── append-only-audit-log.md
│       ├── multi-tenant-rls.md
│       ├── fifo-cascade-algorithm.md
│       ├── shortfall-pattern.md
│       ├── idempotent-migrations.md
│       ├── pinned-deps.md
│       ├── observability-first.md
│       ├── env-vs-config.md
│       ├── prisma-extensions-rls.md
│       └── versioned-spec-amendment.md
├── scripts/
│   ├── validate.mjs                     ← Layer 4
│   ├── selftest.mjs
│   ├── migration-runner.mjs
│   ├── docs-guardian.mjs
│   ├── docs-update.mjs
│   ├── new-project.mjs
│   ├── decision-log.mjs
│   ├── kit-coverage.mjs                 ← added 2026-08-15
│   ├── kit-listing.mjs                  ← added 2026-08-15
│   ├── kit-new-pattern.mjs              ← added 2026-08-15
│   └── package.json                     ← zero-dep marker, no install
├── templates/
│   ├── SPEC.md                          ← Layer 5
│   ├── HANDOVER.md                      ← added 2026-08-15
│   ├── AGENTS.md                        ← added 2026-08-15
│   ├── TRAININGS.md
│   ├── BUILDER-DECISIONS-REVIEW.md
│   ├── REVIEWER-DECISIONS-REVIEW.md
│   ├── zod-schemas/
│   │   └── money.zod.ts
│   ├── sql/
│   │   ├── rls-policies.sql
│   │   ├── audit-trigger.sql
│   │   └── idempotent-migration-pattern.sql  ← added 2026-08-15
│   ├── eslint/
│   │   └── no-float-money.js
│   └── .gitignore
├── archive/
│   ├── exam-forge-reference/            ← the prior TINS project, read-only
│   ├── atal-incubation-reference/       ← the second prior TINS project, read-only
│   ├── kit-test-2026-08-04/
│   └── kit-update-package-2026-08-07/
├── docs/
│   ├── WORKFLOW.md                      ← how a consumer uses the kit, end to end
│   ├── LIBRARY-CONVENTIONS.md            ← how to write a new lib/ module
│   ├── KITTING.md                       ← how to add a new pattern to the kit
│   └── GAP-ANALYSIS.md                  ← the gap analysis (2026-08-15)
└── tests/
    └── kit-smoke.mjs                    ← proves the kit's own components work together
```

The kit does NOT have a `package.json` at the root with dependencies. Consumers may add
one for their own tooling, but the kit's own scripts are zero-dep (D3). The kit ships a
`modular-pluggable-gm\tins-kit\scripts\package.json` per script if the script ever needs anything Node built-ins don't provide;
until then, plain `.mjs` files in `modular-pluggable-gm\tins-kit\scripts\`.

### 4.2 Module APIs

#### 4.2.1 `modular-pluggable-gm\tins-kit\lib\no-backend`

```ts
// index.ts
export function useLocalState<T>(key: string, initial: T): [T, (v: T) => void];
export function clearLocalState(key: string): void;
export function isLocalStorageAvailable(): boolean;  // §3.2 storage failure path
```

#### 4.2.2 `modular-pluggable-gm\tins-kit\lib\tenant-rls`

```ts
// index.ts
import { PrismaClient } from '@prisma/client';

export interface RlsConfig {
  baseUrl: string;          // superuser DATABASE_URL
  restrictedUrl: string;    // RLS-enforced DATABASE_URL_APP
  tenantId: string;         // current tenant
}

export function getRestrictedClient(config: RlsConfig): PrismaClient;
export async function withTenantTx<T>(
  prisma: PrismaClient,
  tenantId: string,
  fn: (tx: Prisma.TransactionClient) => Promise<T>,
): Promise<T>;
```

The migration is in `modular-pluggable-gm\tins-kit\templates\sql\rls-policies.sql` and is idempotent.

#### 4.2.3 `modular-pluggable-gm\tins-kit\lib\audit-viewer`

```ts
// index.ts
export interface AuditLogEntry {
  id: string;
  at: string;               // ISO timestamp
  userId: string | null;
  action: 'INSERT' | 'UPDATE' | 'DELETE';
  tableName: string;
  rowId: string;
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
}

export interface AuditViewerProps {
  rows: AuditLogEntry[];
  filterControls?: boolean;  // show filter by user, table, date
  pageSize?: number;          // default 50
}

export function AuditViewer(props: AuditViewerProps): JSX.Element;
```

The trigger is in `modular-pluggable-gm\tins-kit\templates\sql\audit-trigger.sql` and is idempotent.

#### 4.2.4 `modular-pluggable-gm\tins-kit\lib\docs-guardian`

```ts
// index.ts
export type DocArea =
  | 'API routes'
  | 'Prisma models'
  | 'Env vars'
  | 'UI pages'
  | 'Cron jobs'
  | 'SQL migrations';

export interface DocMap {
  [area: string]: {
    docFiles: string[];    // the docs that must mention this area
    staleCheck: 'manual' | 'guardian';
  };
}

export function loadDocMap(): DocMap;
export function checkDocFreshness(map: DocMap): {
  pass: string[];
  warn: string[];
  fail: string[];          // stale, must update
};
```

#### 4.2.5 `modular-pluggable-gm\tins-kit\lib\pwa-config`

```ts
// index.ts
import type { PluginOption } from 'vite';

export interface PwaConfigOptions {
  appName: string;
  themeColor: string;
  offlineMessage?: string;  // default "Offline — read only"
}

export function withPwa(config: any, options: PwaConfigOptions): any;
export function useOnlineStatus(): boolean;
export function OfflineBanner(): JSX.Element;
```

#### 4.2.6 `modular-pluggable-gm\tins-kit\lib\money-as-decimal`

```ts
// index.ts
import { z } from 'zod';

export const MoneySchema = z.string().regex(/^\d+\.\d{2}$/);
export type Money = z.infer<typeof MoneySchema>;

export function formatINR(amount: Money | number): string;
export function formatUSD(amount: Money | number): string;
export function moneyFromNumber(n: number): Money;
export function moneyToNumber(m: Money): number;
```

#### 4.2.7 `modular-pluggable-gm\tins-kit\lib\auth-shell`

```ts
// index.ts
export interface Session {
  userId: string;
  email: string;
  role: string;             // controlled vocabulary, see modular-pluggable-gm\tins-kit\lib\auth-shell\roles
  tenantId: string | null;  // null for SUPER_ADMIN
}

export function useSession(): Session | null;
export function getServerSession(): Promise<Session | null>;
export function requireRole(req: Request, role: string): Session | Response;
export function RoleGate(props: { roles: string[]; children: React.ReactNode }): JSX.Element;

export const ROLES = ['admin', 'vendor-rep', 'worker', 'super-worker'] as const;
export type Role = (typeof ROLES)[number];

// First sign-up becomes admin. Reusable across consumers.
export function handleFirstUserIsAdmin(session: Session | null, allUsers: number): Role;
```

### 4.3 How to consume the kit

The consumer's flow:

1. **Read** `modular-pluggable-gm\tins-kit\SPEC.md` and `modular-pluggable-gm\tins-kit\HANDOVER.md` (10 min context).
2. **Run** `node modular-pluggable-gm\tins-kit\scripts\new-project.mjs <project-name>` to scaffold. This
   copies `modular-pluggable-gm\tins-kit\templates\SPEC.md`, `modular-pluggable-gm\tins-kit\templates\HANDOVER.md`, `modular-pluggable-gm\tins-kit\templates\AGENTS.md`, the
   chosen `modular-pluggable-gm\tins-kit\lib\` modules, and the `modular-pluggable-gm\tins-kit\scripts\` into the new project directory.
3. **Open** the new project. Run the interview (`modular-pluggable-gm\tins-kit\prompts\SPEC-AUTHOR.md`) with the
   user. Get answers, run the A/B/C pass, get approval.
4. **Write** the SPEC.md from the template. The TINS markers, the §0.2 table, the §0.0
   "cheapest version" line, the §8 acceptance criteria, the §9 out-of-scope — all
   filled in.
5. **Validate** the spec: `node modular-pluggable-gm\tins-kit\scripts\validate.mjs --spec modular-pluggable-gm\<project>\SPEC.md`.
   Fix any errors. The validator checks the schema, the TINS markers, the decision
   table, the "cheapest version" line, the out-of-scope section.
6. **Adopt** the modules the project needs. Copy the relevant `modular-pluggable-gm\tins-kit\lib\` folders into the
   project. Each module is self-contained; copying is by hand or via
   `modular-pluggable-gm\tins-kit\scripts\new-project.mjs --with <module-list>`.
7. **Build** the project. TINS-style: spec first, code second, validator green.
8. **At each mode boundary**, run a reviewer session. The reviewer fills in
   `modular-pluggable-gm\<consumer>\REVIEWER-DECISIONS-REVIEW.md` using `modular-pluggable-gm\tins-kit\templates\REVIEWER-REVIEW-TEMPLATE.md`.

### 4.4 Dependencies

The kit's own dependencies:

- **None at runtime.** (D3.)
- **Test-only:** Node 18+ built-in test runner (`node --test`). The kit's own smoke
  test uses only built-ins.
- **Documentation-only:** Markdown. No Markdown linter; the spec is human-checked.

The kit RECOMMENDS for consumers:

- **Zod** for runtime input validation (the kit's templates use Zod; consumers may swap
  for Yup or Valibot if they prefer).
- **Prisma + Postgres** for consumers that adopt `modular-pluggable-gm\tins-kit\lib\tenant-rls\`. The kit's RLS
  primitive is Prisma-specific.
- **Supabase** for consumers that want Postgres + auth + RLS + realtime in one
  service. The Jayshankar-style projects use Supabase.
- **React** for the `modular-pluggable-gm\tins-kit\lib\audit-viewer\`, `modular-pluggable-gm\tins-kit\lib\pwa-config\`, and `modular-pluggable-gm\tins-kit\lib\auth-shell\`
  components. The kit's React usage is minimal; consumers on Vue/Svelte fork the
  components.

The kit FORBIDS for consumers:

- **`lodash`, `moment`, `axios`, `dotenv`** — all have native or kit alternatives.
- **Any UI library that ships its own design system** (MUI, Chakra, Mantine). The
  consumer uses Tailwind utility classes; the kit does not ship a component library.
- **Float-typed money** in any consumer whose domain has money. (D13.)
- **DELETE policies on data tables** in any consumer. (Rule 10.)

---

## 5. Style guide

The kit's own files follow these conventions:

- **Markdown:** CommonMark. No HTML except for `<!-- TINS markers -->` at the top of
  every `SPEC.md`.
- **TypeScript:** strict mode, ESM, no default exports.
- **Naming:** `kebab-case` for files, `camelCase` for variables, `PascalCase` for
  types/classes, `UPPER_SNAKE_CASE` for constants.
- **Line endings:** LF on every platform (`.gitattributes` pins this; consumers adopt
  the same).
- **Comments:** explain *why*, not *what*. The code is the what.
- **No emoji in code or docs** except in the README's status table (✅/⛔/🔶).

The consumer's style guide follows whatever the consumer's framework prefers. The kit
ships no opinion on color palette, font, or spacing; those are the consumer's call.
TINS is about *what* the app does and *why*, not *how* it looks.

---

## 6. Accessibility

The kit ships components (`AuditViewer`, `RoleGate`, `OfflineBanner`) that follow WCAG
2.1 AA by default:

- All interactive elements have visible focus rings.
- Color is not the only signal (e.g. an "offline" state has both a banner and a
  `data-testid="is-offline"` attribute).
- The audit viewer table is semantic (`<table>`, `<thead>`, `<th scope="col">`).
- Form inputs have `<label>` elements, not just placeholders.

Consumers that ship their own UI extend this; the kit does not enforce beyond the
shipped components.

---

## 7. Error handling

The kit's `modular-pluggable-gm\tins-kit\scripts\validate.mjs` returns a structured result:

```ts
{
  pass: string[];
  warn: string[];
  fail: string[];
  exitCode: 0 | 1;
}
```

- `pass` — checks that succeeded.
- `warn` — checks that succeeded but the consumer should look at. The validator
  exits 0.
- `fail` — checks that failed. The validator exits 1. No `--force` flag.

Consumers add their own checks via `modular-pluggable-gm\<consumer>\validate.config.mjs`:

```js
// validate.config.mjs (consumer)
export const checks = [
  // Each check is a function that takes a parsed spec and returns
  // { name: string, status: 'pass' | 'warn' | 'fail', message?: string }
  (spec) => ({
    name: 'no money as float',
    status: spec.usesFloatMoney ? 'fail' : 'pass',
    message: spec.usesFloatMoney ? 'Use Decimal for money (D13).' : undefined,
  }),
];
```

The kit's self-test (`modular-pluggable-gm\tins-kit\scripts\selftest.mjs`) is the proof that the validator catches
known defects. A consumer that extends the validator adds a corresponding self-test
case.

---

## 8. Acceptance criteria

The kit's own acceptance criteria. Numbered, mechanically checkable. The validator runs
these (and consumers can extend with their own).

### 8.1 TINS marker validation
- **§8.1a** A `modular-pluggable-gm\<consumer>\SPEC.md` without `<!-- TINS Specification v1.0 -->` at the top is
  rejected.
- **§8.1b** A `modular-pluggable-gm\<consumer>\SPEC.md` without at least one `<!-- ZS: -->` marker is rejected.
- **§8.1c** A `ZS:` marker with an unknown key is rejected (allowed: `COMPLEXITY`,
  `PLATFORM`, `LANGUAGE`; consumers may add more by extending the schema).

### 8.2 §0 structure
- **§8.2a** Every consumer `modular-pluggable-gm\<consumer>\SPEC.md` has a §0 with at least one of §0.0 (cheapest version),
  §0.1 (what this document is), §0.2 (locked decisions).
- **§8.2b** The §0.2 table has columns `Decision` and `Resolution` (additional
  columns are allowed but not required).
- **§8.2c** A consumer `modular-pluggable-gm\<consumer>\SPEC.md` that has a §0.2 with zero rows is rejected. The
  table must have at least one decision.

### 8.3 §0.0 cheapest-version line
- **§8.3a** Every consumer `modular-pluggable-gm\<consumer>\SPEC.md` has a §0.0 that names a concrete cheapest artefact
  (a tool, a file, a service — not "a database" or "an app").

### 8.4 §8 acceptance criteria
- **§8.4a** Every consumer `modular-pluggable-gm\<consumer>\SPEC.md`'s §8 has at least 5 numbered criteria, each with a
  mechanically checkable assertion.
- **§8.4b** A criterion that starts with a verb like "loads fast" or "is responsive"
  is rejected (the criterion must name a number or a checkable property).

### 8.5 §9 out-of-scope
- **§8.5a** Every consumer `modular-pluggable-gm\<consumer>\SPEC.md` has a §9 that explicitly names things NOT in the
  build. A §9 with zero items is rejected.

### 8.6 Templates
- **§8.6a** `modular-pluggable-gm\tins-kit\templates\SPEC.md`, `modular-pluggable-gm\tins-kit\templates\HANDOVER.md`, `modular-pluggable-gm\tins-kit\templates\AGENTS.md`
  exist and are non-empty.
- **§8.6b** `modular-pluggable-gm\tins-kit\templates\SPEC.md` contains the `<!-- TINS Specification v1.0 -->`
  marker.
- **§8.6c** `modular-pluggable-gm\tins-kit\templates\HANDOVER.md` has the `Last updated`, `Last worked on by`,
  `Queue position` header.
- **§8.6d** `modular-pluggable-gm\tins-kit\templates\AGENTS.md` has the `0. Sixty-second orientation` section.

### 8.7 Prompts
- **§8.7a** `modular-pluggable-gm\tins-kit\prompts\SPEC-AUTHOR.md` exists and is non-empty.
- **§8.7b** `modular-pluggable-gm\tins-kit\prompts\SPEC-AUTHOR.md` contains the 7-question interview template.
- **§8.7c** `modular-pluggable-gm\tins-kit\prompts\SPEC-AUTHOR.md` contains the A/B/C pass (measure input data,
  check for rot, propose data format).
- **§8.7d** `modular-pluggable-gm\tins-kit\prompts\BUILDER-REVIEW-TEMPLATE.md` and
  `modular-pluggable-gm\tins-kit\prompts\REVIEWER-REVIEW-TEMPLATE.md` exist and are non-empty.

### 8.8 Schemas
- **§8.8a** `modular-pluggable-gm\tins-kit\schemas\tins-markers.schema.json` is valid JSON Schema.
- **§8.8b** `modular-pluggable-gm\tins-kit\schemas\locked-decisions.schema.json` is valid JSON Schema.
- **§8.8c** `modular-pluggable-gm\tins-kit\schemas\tins-spec-minimal.schema.json` requires §0, §1, §2, §4, §8, §9
  at minimum.

### 8.9 Scripts
- **§8.9a** `modular-pluggable-gm\tins-kit\scripts\validate.mjs` exits 0 on a known-good SPEC.md.
- **§8.9b** `modular-pluggable-gm\tins-kit\scripts\validate.mjs` exits 1 on a SPEC.md missing the TINS markers.
- **§8.9c** `modular-pluggable-gm\tins-kit\scripts\validate.mjs` exits 1 on a SPEC.md missing the §0.2 decisions.
- **§8.9d** `modular-pluggable-gm\tins-kit\scripts\selftest.mjs` runs each of §8.9b, §8.9c (and more) and asserts
  the validator catches the broken input.
- **§8.9e** All scripts run on Node 18+ with `node --test` only (no `npm install`).

### 8.10 Lib modules
- **§8.10a** Each `modular-pluggable-gm\tins-kit\lib\*\index.ts` has a `README.md` explaining when to use it.
- **§8.10b** Each `modular-pluggable-gm\tins-kit\lib\*\index.ts` has at least one passing test in `modular-pluggable-gm\tins-kit\lib\*\tests\`.
- **§8.10c** `modular-pluggable-gm\tins-kit\lib\tenant-rls\rls-policies.sql` is idempotent (re-running it on a
  database with RLS already enabled is a no-op).

### 8.11 Kit self-application
- **§8.11a** The kit's own `modular-pluggable-gm\tins-kit\SPEC.md` satisfies §8.1–§8.6 (the kit is itself a TINS
  spec; the validator runs against it).
- **§8.11b** The kit's own `modular-pluggable-gm\tins-kit\HANDOVER.md` follows the template.
- **§8.11c** The kit's own `modular-pluggable-gm\tins-kit\AGENTS.md` follows the template.

### 8.12 Decision log discipline
- **§8.12a** A consumer project that adopts the kit has a `modular-pluggable-gm\<consumer>\BUILDER-DECISIONS-REVIEW.md`
  or `modular-pluggable-gm\<consumer>\REVIEWER-DECISIONS-REVIEW.md` (at least one) within 1 week of starting.
- **§8.12b** A `modular-pluggable-gm\<consumer>\SPEC.md` amendment produces an entry in
  `modular-pluggable-gm\<consumer>\BUILDER-DECISIONS-REVIEW.md` within 24 hours.

### 8.13 lib/ patterns (added 2026-08-15)
- **§8.13a** Every `modular-pluggable-gm\tins-kit\lib\patterns\<name>.md` file has the 4 required sections:
  `## 0. Why this exists`, `## 1. The 3 lessons, in detail`, `## 2. The 3 known
  anti-patterns`, `## 3. When this pattern changes`. (D19.)
- **§8.13b** Every `modular-pluggable-gm\tins-kit\lib\patterns\<name>.md` file ends with the canonical footer
  `*— End of \`<name>\` pattern. See also: ...*`.
- **§8.13c** Every `modular-pluggable-gm\tins-kit\lib\patterns\<name>.md` file is referenced in the §0.4 absorption
  table with the source project(s) it was pulled from.
- **§8.13d** The kit ships at least the 13 patterns listed in §0.4 (Tier 2 additions):
  two-prisma-clients, cross-tenant-404, outbox-job-queue, append-only-audit-log,
  multi-tenant-rls, fifo-cascade-algorithm, shortfall-pattern, idempotent-migrations,
  pinned-deps, observability-first, env-vs-config, prisma-extensions-rls,
  versioned-spec-amendment.

### 8.14 lib/ code modules (added 2026-08-15)
- **§8.14a** Every `modular-pluggable-gm\tins-kit\lib\<name>\` module has the 3 required files: `index.ts`,
  `README.md`, `modular-pluggable-gm\tins-kit\lib\<name>\tests\<name>.test.ts`. (D20.)
- **§8.14b** Every `modular-pluggable-gm\tins-kit\lib\<name>\index.ts` exports a single default object that
  contains every public function. (LIBRARY-CONVENTIONS §2.)
- **§8.14c** Every `modular-pluggable-gm\tins-kit\lib\<name>\tests\<name>.test.ts` has at least 3 cases:
  happy-path, edge-case, error-case.
- **§8.14d** The kit ships all 7 code modules: no-backend, money-as-decimal,
  tenant-rls, audit-viewer, docs-guardian, pwa-config, auth-shell.
- **§8.14e** `modular-pluggable-gm\tins-kit\scripts\new-project.mjs` scaffolder is present and scaffolds a
  new project (`modular-pluggable-gm\<consumer>\SPEC.md`, `modular-pluggable-gm\<consumer>\HANDOVER.md`, `modular-pluggable-gm\<consumer>\AGENTS.md`, the chosen `modular-pluggable-gm\<consumer>\lib\` modules, the
  `modular-pluggable-gm\<consumer>\scripts\`, the CI workflow).
- **§8.14f** `modular-pluggable-gm\tins-kit\.github\workflows\validate.yml` CI workflow is present and runs
  the kit's `modular-pluggable-gm\tins-kit\scripts\validate.mjs --all` + `modular-pluggable-gm\tins-kit\scripts\selftest.mjs` on every push and PR.

### 8.15 prompts/ additions (added 2026-08-15)
- **§8.15a** `modular-pluggable-gm\tins-kit\prompts\SPEC-REVIEWER.md` exists and is non-empty. (G17.)
- **§8.15b** `modular-pluggable-gm\tins-kit\prompts\KITTING.md` exists, has the 9-step loop, and is non-empty. (G18.)
- **§8.15c** `modular-pluggable-gm\tins-kit\prompts\RELEASE-CHECKLIST.md` exists, has the 8 sections, and is
  non-empty. (G19.)
- **§8.15d** Every prompt file in `modular-pluggable-gm\tins-kit\prompts\` is a complete, paste-into-session
  message with no "see also" cross-file links. (D4.)

### 8.16 templates/ additions (added 2026-08-15)
- **§8.16a** `modular-pluggable-gm\tins-kit\templates\HANDOVER.md` exists and is non-empty. (G20.)
- **§8.16b** `modular-pluggable-gm\tins-kit\templates\AGENTS.md` exists, has the 60-second orientation section,
  and is non-empty. (G21.)
- **§8.16c** `modular-pluggable-gm\tins-kit\templates\sql\idempotent-migration-pattern.sql` exists, demonstrates
  the 6 idempotency primitives, and is non-empty. (G27.)
- **§8.16d** `modular-pluggable-gm\tins-kit\templates\eslint\no-float-money.js` exists, blocks `Number()` and
  `parseFloat()` on money-typed fields, and is non-empty. (G25.)
- **§8.16e** `modular-pluggable-gm\tins-kit\templates\.gitignore` exists, has the 9 must-ignore categories, and is
  non-empty. (G26.)

### 8.17 scripts/ additions (added 2026-08-15)
- **§8.17a** `modular-pluggable-gm\tins-kit\scripts\kit-coverage.mjs` exists, accepts `--spec=<path>`, and prints
  the matching patterns. (G33.)
- **§8.17b** `modular-pluggable-gm\tins-kit\scripts\kit-listing.mjs` exists, accepts `--kind=<name>` and `--json`,
  and lists every file in the kit. (G34.)
- **§8.17c** `modular-pluggable-gm\tins-kit\scripts\kit-new-pattern.mjs` exists, accepts `<name>`, scaffolds
  the pattern file from the canonical 4-section template. (G35.)
- **§8.17d** `modular-pluggable-gm\tins-kit\scripts\migration-runner.mjs` exists, supports `--dry-run`,
  `--check`, `--dir=<path>`, and tracks applied migrations in a `migrations_applied`
  table. (G31.)
- **§8.17e** `modular-pluggable-gm\tins-kit\scripts\decision-log.mjs` exists, accepts `builder` or `reviewer`,
  and appends a date-stamped entry to the appropriate file. (G32.)
- **§8.17f** All 5 new scripts run on Node 18+ with zero npm dependencies. (D3.)

### 8.18 schemas/ (added 2026-08-15)
- **§8.18a** All 4 JSON Schemas are valid JSON Schema 2020-12.
- **§8.18b** `modular-pluggable-gm\tins-kit\schemas\tins-markers.schema.json` requires `tins_version`,
  `kit_version`, `consumer.name`, `consumer.path`, `kind`. (G36.)
- **§8.18c** `modular-pluggable-gm\tins-kit\schemas\locked-decisions.schema.json` requires `decisions` array
  with `id`, `title`, `choice`, `why` per entry. (G37.)
- **§8.18d** `modular-pluggable-gm\tins-kit\schemas\handover.schema.json` requires `header.last_updated`,
  `header.last_worked_on_by`, `header.current_queue_position`,
  `state_snapshot`, `work_queue`. (G38.)
- **§8.18e** `modular-pluggable-gm\tins-kit\schemas\tins-spec-minimal.schema.json` requires §0, §1, §2, §4, §8,
  §9 at minimum, and a `sections` array of size ≥ 6. (G39.)

### 8.19 docs/ (added 2026-08-15)
- **§8.19a** `modular-pluggable-gm\tins-kit\docs\WORKFLOW.md` exists, has the 5-step consumer workflow, and is
  non-empty. (G40.)
- **§8.19b** `modular-pluggable-gm\tins-kit\docs\LIBRARY-CONVENTIONS.md` exists, has the 10 conventions, and
  is non-empty. (G41.)
- **§8.19c** `modular-pluggable-gm\tins-kit\docs\KITTING.md` exists, has the 9-step add-a-pattern workflow, and
  is non-empty. (G42.)
- **§8.19d** `modular-pluggable-gm\tins-kit\docs\GAP-ANALYSIS.md` exists, lists G01–G60 (or more, as the kit
  grows), and references every gap back to a source project. (Methodology.)

### 8.20 Kit gate (added 2026-08-15)
- **§8.20a** Every change to the kit (new pattern, new module, new script, new
  schema) must come with (i) a §8.X acceptance criterion in this SPEC, (ii) a
  `modular-pluggable-gm\tins-kit\scripts\validate.mjs` check, (iii) a `modular-pluggable-gm\tins-kit\scripts\selftest.mjs` case. (D24.)
- **§8.20b** `node modular-pluggable-gm\tins-kit\scripts\validate.mjs` exits 0 on a known-good kit state.
- **§8.20c** `node modular-pluggable-gm\tins-kit\scripts\selftest.mjs` runs every case in isolation and exits 0.
- **§8.20d** The kit's gap analysis is regenerated at the end of every "growth
  session" (a session that adds new patterns / modules / scripts).

### 8.21 Auto-extraction loop (added 2026-08-15, session 8)
- **§8.21a** `modular-pluggable-gm\tins-kit\scripts\kit-extract.mjs` is present and accepts `--consumer=<path>`,
  `--out=<path>`, `--json`. (D17, second half.)
- **§8.21b** `modular-pluggable-gm\tins-kit\prompts\KITTING-REVIEW.md` is present, has the 3-question rubric
  (generalises? worked example? duplicates existing?), and is non-empty.
- **§8.21c** `modular-pluggable-gm\tins-kit\lib\patterns\kit-self-application.md` is present, has the 4-section
  structure (D19), and documents the 2-consumer rule + the 3 known anti-patterns.
- **§8.21d** Running `node modular-pluggable-gm\tins-kit\scripts\kit-extract.mjs --consumer=<a consumer with a
  modular-pluggable-gm\<consumer>\BUILDER-DECISIONS-REVIEW.md>` produces a `modular-pluggable-gm\<consumer>\kit-growth-candidates.md` file with at
  least 1 candidate section per decision with score ≥ 3.
- **§8.21e** Running `node modular-pluggable-gm\tins-kit\scripts\kit-extract.mjs` against a consumer with no
  `modular-pluggable-gm\<consumer>\BUILDER-DECISIONS-REVIEW.md` and no `modular-pluggable-gm\<consumer>\lib\patterns\` exits 2 (clear error
  message).
- **§8.21f** `modular-pluggable-gm\tins-kit\docs\WORKFLOW.md` has a "Kit → Consumer → Kit" section documenting
  the full bidirectional loop end-to-end.

### 8.22 Workspace restructure + sync (added 2026-08-15, session 9)
- **§8.22a** `modular-pluggable-gm\tins-kit\PIPELINE.md` is present at the kit root, has the 7-step
  methodology, and is non-empty. (D25.)
- **§8.22b** `modular-pluggable-gm\tins-kit\VERSIONING.md` is present at the kit root, has the 7 rules of the
  version control strategy, and is non-empty.
- **§8.22c** `modular-pluggable-gm\tins-kit\scripts\kit-sync.mjs` is present and accepts `--to=<project-path>`,
  `--json`, `--dry-run`. It is idempotent (re-running produces the same result).
- **§8.22d** `modular-pluggable-gm\tins-kit\templates\PROJECT-AGENT-BRIEF.md` is present, has the 7-step
  per-project onboarding, and is non-empty.
- **§8.22e** The kit ships with a vendored `modular-pluggable-gm\<project>\tins-kit\` copy in each of the 5
  reference projects (Jayshankar, incubos, Data-cleaning-script, package5,
  exam-forge). Each vendored copy has its own `modular-pluggable-gm\<project>\AGENT-BRIEF.md` at the project
  root that points back to `modular-pluggable-gm\tins-kit\PIPELINE.md`.
- **§8.22f** Running `node modular-pluggable-gm\tins-kit\scripts\kit-sync.mjs --to=modular-pluggable-gm\Jayshankar` after
  changing a file in the top-level kit updates the vendored copy in
  `modular-pluggable-gm\Jayshankar\tins-kit\` (the sync is additive + update; project-added files
  are preserved).

### 8.23 Staging area + portable kit shell + 2 generic prompts (added 2026-08-15, session 10)
- **§8.23a** `modular-pluggable-gm\tins-kit\kit-staging\README.md` is present, has the 4-thing-can-be-dropped
  table (BUILDER-DECISIONS-REVIEW.md / kit-growth-candidates.md / lib/patterns /
  lib/<module> / prompts), and is non-empty. (D26.)
- **§8.23b** `modular-pluggable-gm\tins-kit\kit-staging\inbox\` directory exists (empty by default).
- **§8.23c** `modular-pluggable-gm\tins-kit\kit-staging\archive\` directory exists (empty by default).
- **§8.23d** `modular-pluggable-gm\tins-kit\scripts\kit-ingest.mjs` is present and accepts `--out=<path>`,
  `--json`, `--archive`. It scans the inbox and produces a merged triage report
  that groups candidates by project.
- **§8.23e** `modular-pluggable-gm\tins-kit\scripts\kit-new-project-shell.mjs` is present and accepts
  `<project-name>`, `--out=<path>`, `--tarball=<path>`. It scaffolds a
  portable `.kit-shell/` directory (~10 files, ~50 KB) that ships with the
  project.
- **§8.23f** `modular-pluggable-gm\tins-kit\scripts\kit-staging-export.mjs` is present and accepts
  `--out=<path>`, `--auto-mine`. It produces a tarball (zip on Windows,
  tar.gz on POSIX) of the consumer's kit-worthy artefacts.
- **§8.23g** `modular-pluggable-gm\tins-kit\prompts\NEW-PROJECT.md` is present, has the 7-step generic
  workflow, and is non-empty.
- **§8.23h** `modular-pluggable-gm\tins-kit\prompts\KIT-GROWTH-SESSION.md` is present, has the 8-step
  generic workflow, and is non-empty.
- **§8.23i** Running `node modular-pluggable-gm\tins-kit\scripts\kit-ingest.mjs` against an inbox with
  one project that has a `modular-pluggable-gm\<consumer>\BUILDER-DECISIONS-REVIEW.md` with 1+ decisions
  produces a triage report with at least 1 candidate.

### 8.24 INDEX + 4 generic prompts (added 2026-08-15, session 11)
- **§8.24a** `modular-pluggable-gm\tins-kit\INDEX.md` is present at the kit root, lists all asset
  types (patterns / modules / prompts / templates / scripts / schemas /
  docs / top-level files) with 1-line briefs, and is non-trivial
  (>1 KB). (D27.)
- **§8.24b** `modular-pluggable-gm\tins-kit\prompts\PROMOTE-TO-TINS.md` is present, has the 7-step
  retro-fit workflow, and is non-trivial.
- **§8.24c** `modular-pluggable-gm\tins-kit\prompts\CONTINUE-TINS-PROJECT.md` is present, has the
  6-step pickup workflow, and is non-trivial.
- **§8.24d** The kit's 4 generic prompts (NEW-PROJECT,
  PROMOTE-TO-TINS, CONTINUE-TINS-PROJECT, KIT-GROWTH-SESSION) cover
  the 4 scenarios in the user-facing flow (D27): start from scratch,
  retro-fit existing non-TINS, continue existing TINS, kit-growth at
  the kit root. Every consumer LLM session picks one based on which
  scenario it's in.
- **§8.24e** `modular-pluggable-gm\tins-kit\INDEX.md` references all 4 generic prompts and all 7
  `modular-pluggable-gm\tins-kit\lib\` code modules by path (so a fresh LLM can `cd` into the kit
  and read them).

---

## 9. Out of scope (kit v1)

- **A web UI for the kit.** The kit is text files and small scripts; consumers do not
  interact with it through a browser. A future `tins-kit-app/` could provide a
  dashboard, but v1 is CLI-only.
- **A code generator that actually writes the consumer's app.** The LLM is the
  generator (per atal-incubation TINS-MCP review). The kit does not automate code
  generation; it ships the prompts, templates, and patterns the LLM uses.
- **A hosting service for the kit's documentation.** `modular-pluggable-gm\tins-kit\SPEC.md` is the
  source; consumers read it in the repo. A future `tins-kit-docs/` could publish a
  static site, but v1 is repo-only.
- **A CI/CD pipeline for the kit itself.** The kit's `modular-pluggable-gm\tins-kit\scripts\validate.mjs` and `modular-pluggable-gm\tins-kit\scripts\selftest.mjs`
  are the gate. A future `modular-pluggable-gm\tins-kit\.github\workflows\` could run them on every push,
  but v1 is local-only.
- **A backwards-compatibility promise for `modular-pluggable-gm\tins-kit\lib\` modules.** Breaking changes are
  expected. Consumers pin the kit version they adopt; upgrades are explicit.
- **Multi-language prompts.** `modular-pluggable-gm\tins-kit\prompts\SPEC-AUTHOR.md` is English. A future
  `modular-pluggable-gm\tins-kit\prompts\SPEC-AUTHOR.hi.md` (Hindi) or `modular-pluggable-gm\tins-kit\prompts\SPEC-AUTHOR.ta.md` (Tamil) could be
  added, but v1 is English.
- **A "TINS-certified" mark.** No third-party certification. The kit's quality is
  proven by the reference projects that adopted it, not by a badge.
- **A migration path for projects that were built WITHOUT the kit.** The kit
  assumes the consumer starts with `modular-pluggable-gm\tins-kit\scripts\new-project.mjs`. Retro-fitting an
  existing project is out of scope; the user can read the templates and copy what
  they need by hand.
- **A "TINS linter" that runs in VS Code.** A future `tins-kit-vscode/` could
  integrate the validator, but v1 is CLI-only.
- **Auto-generated API client SDKs.** The kit does not ship a tool that reads a
  consumer's API routes and generates a typed client. Consumers may adopt
  `openapi-typescript` or similar, but the kit does not provide this.
- **A hosted docs site for the kit.** The kit's docs are repo-only (this file,
  `modular-pluggable-gm\tins-kit\docs\WORKFLOW.md`, `modular-pluggable-gm\tins-kit\docs\LIBRARY-CONVENTIONS.md`, `modular-pluggable-gm\tins-kit\docs\KITTING.md`,
  `modular-pluggable-gm\tins-kit\docs\GAP-ANALYSIS.md`). A future `tins-kit-docs/` could publish a static site
  via MkDocs or Docusaurus, but v1 is repo-only.

---

## Appendix A — A consumer's first day (worked example)

Imagine a new consumer project called `my-saas/`. The flow:

```bash
# 1. Clone or vendor the kit (here: vendor as a sibling directory)
cd projects/
git clone <tins-kit-repo> tins-kit   # or: git submodule add, or: copy

# 2. Scaffold the new project
node modular-pluggable-gm\tins-kit\scripts\new-project.mjs my-saas \
  --with=tenant-rls,audit-viewer,money-as-decimal,docs-guardian \
  --no-backend=false

# 3. Open my-saas/, run the interview with the user
cd my-saas/
# (paste modular-pluggable-gm\tins-kit\prompts\SPEC-AUTHOR.md into a fresh LLM session; run the 7 questions; get answers)
# (run the A/B/C pass; get approval)
# (write SPEC.md from modular-pluggable-gm\tins-kit\templates\SPEC.md)

# 4. Validate the spec
node modular-pluggable-gm\tins-kit\scripts\validate.mjs --spec modular-pluggable-gm\my-saas\SPEC.md
# Expected: pass. Fix any fails.

# 5. Start Mode A
# (follow modular-pluggable-gm\my-saas\HANDOVER.md §5; build the demo; seed data; runnable locally)

# 6. At the end of Mode A, spawn a reviewer session
# (paste modular-pluggable-gm\tins-kit\prompts\REVIEWER-REVIEW-TEMPLATE.md into a fresh LLM session)
# (the reviewer reads the SPEC, the HANDOVER, the code; fills in modular-pluggable-gm\my-saas\REVIEWER-DECISIONS-REVIEW.md)

# 7. Mode B (pilot with real data), Mode C (production), repeat.
```

---

## Appendix B — The kit's own TINS markers

This file's first lines are:

```
<!-- TINS Specification v1.0 -->
<!-- ZS:COMPLEXITY:MEDIUM -->
<!-- ZS:PLATFORM:ANY -->
<!-- ZS:LANGUAGE:TYPESCRIPT -->
```

The kit's platform is `ANY` because the kit's consumers are not all web apps. The
language is `TYPESCRIPT` because the kit's own `modular-pluggable-gm\tins-kit\lib\` modules and `modular-pluggable-gm\tins-kit\scripts\` are TS
(scripts are `.mjs` for zero-dep Node, but the surrounding code is TS).

---

*End of tins-kit SPEC.md v1. Implementation begins in `modular-pluggable-gm\tins-kit\HANDOVER.md` §5.*
