# AGENTS.md — One-page onboarding for a new LLM session

> **Read this file first.** It is the shortest path to understanding the project state
> without re-deriving it. If you are a human, this file is the machine-facing counterpart
> to the `modular-pluggable-gm\game\README.md` (which teaches a human to use it).
>
> **Last updated:** 2026-08-17

---

## 0. The 60-second orientation

- **Product:** `modular-pluggable-gm` — a headless TypeScript library for pluggable,
  N-participant, mimetic-by-default games. Two default mechanics: *guess the coin flip*
  and *guess the d3 die*.
- **Methodology:** TINS (There Is No Source) — spec-first.
  `modular-pluggable-gm\game\SPEC.md` is the canonical source for behaviour; code is
  generated from it.
- **Stack:** TypeScript (strict, ESM) · Node ≥ 18 · `node:test` · `node:crypto` ·
  zero runtime deps.
- **Dev port:** N/A (headless library).
- **State:** all 7 W-items ✅. Green.

---

## 1. The 5 files you must read (in this order)

| # | File | Why | Time |
|---|---|---|---|
| 1 | `modular-pluggable-gm\game\HANDOVER.md` | Operational state, W-queue, gotchas, handover protocol | 10 min |
| 2 | `modular-pluggable-gm\game\SPEC.md` | The spec, single source of truth for behaviour | 15 min skim |
| 3 | `modular-pluggable-gm\game\README.md` | User-facing usage guide | 10 min |
| 4 | `modular-pluggable-gm\game\BUILDER-DECISIONS-REVIEW.md` | Why each of the 16 decisions in §0.2 was made | 10 min |
| 5 | `modular-pluggable-gm\game\AGENTS.md` | This file | done |

---

## 2. The 5 commands you should run first

```powershell
# 1. Run the full gate (typecheck + tests + spec validation)
npm --prefix modular-pluggable-gm\game run gate

# Or individually:
npm --prefix modular-pluggable-gm\game run typecheck
npm --prefix modular-pluggable-gm\game run build
npm --prefix modular-pluggable-gm\game run test
npm --prefix modular-pluggable-gm\game run validate

# 2. Run the CLI demo (seeded, deterministic)
node modular-pluggable-gm\game\dist\examples\cli-demo.js

# 3. Confirm the package layout
Get-ChildItem -Recurse modular-pluggable-gm\game\src | Select-Object FullName
```

If any of these fail, consult `modular-pluggable-gm\game\HANDOVER.md` §4 gotchas before
doing anything else.

---

## 3. The standing rules (non-negotiable)

1. **The spec is the source of truth.** Never edit generated code to fix a defect; edit
   `modular-pluggable-gm\game\SPEC.md` and regenerate. (D2.)
2. **The mimetic system is the only source of randomness.** No `Math.random()` in the
   engine or in any default mechanic. RNG fallback exists, but is opt-in. (D8.)
3. **Mechanics are pure-ish.** A mechanic's `run` MUST NOT mutate `Game.state.history`
   directly; it returns an `Outcome` and the engine applies it. (Rule 4.)
4. **Scores are non-negative integers.** No negative `scoreDelta`, no `Float`
   arithmetic on scores. (D13.)
5. **Strict TypeScript.** No `any`, no `// @ts-ignore`, no `eslint-disable`. (D16.)
6. **Tests are `node:test`.** No Jest, no Vitest. (D12.)
7. **The validator must exit 0 before any commit.** (D3.)
8. **The two default mechanics are non-cryptographic.** This is a *game* library, not
   gambling software. The mimetic deck makes draws reproducible, not regulatory-fair.

---

## 4. Quick reference for the LLM

- **Pluggable mechanic:** `{ id, label, inputSchema, run(ctx, input) → Outcome }`. See
  `modular-pluggable-gm\game\src\mechanics\types.ts`.
- **Nested mechanic (composition):** `Outcome.chain = { mechanicId, input } | null`. The
  engine immediately runs the chained mechanic for the same participant. (D6.)
- **Mimetic default:** `new ReshuffleDeck({ size: 10, seed: ... })`. A 10-card d10 deck.
  Mechanics call `mimetic.draw(n)` to get an integer in `[0, n)`. (D8, D9, D10.)
- **RNG fallback:** `new RngFallback()` — opt-in only. (D8.)
- **Game end:** first participant whose score crosses `winScore` ends the game; next
  `act` throws `GameEndedError`. (Rule 3, D7.)
- **N-participant free interaction:** any caller may invoke `game.act(...)` at any time.
  No turn queue. (D7.)
- **Default mechanics:** `guessCoinFlip` (+1 correct, race to 10) and `guessD3` (+2
  correct, +1 to *others* on miss, race to 10). d3 requires N ≥ 2.

---

## 5. If you find a bug or learn something new

Append it to:
- `modular-pluggable-gm\game\HANDOVER.md §4` if it's a gotcha
- `modular-pluggable-gm\game\BUILDER-DECISIONS-REVIEW.md` if it's a new non-obvious decision
- `modular-pluggable-gm\game\SPEC.md §0.2` (new D-row) + `§0.4` (new row) if it's a
  behaviour that isn't already specified or a brief-reveal that changed the design

Then update `modular-pluggable-gm\game\HANDOVER.md` (§1 state, §3 snapshot) to reflect
what changed.

Standing rule: leave the repo green — `validate.mjs` + `tsc --noEmit` + `node --test`
must all exit 0.

---

*— End of `AGENTS.md`. See also: `modular-pluggable-gm\tins-kit\AGENTS.md` (the kit's
own self-application, the gold standard), `modular-pluggable-gm\game\SPEC.md` (the spec).*
