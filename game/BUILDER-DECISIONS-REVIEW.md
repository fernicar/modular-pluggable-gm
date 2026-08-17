# BUILDER-DECISIONS-REVIEW.md

> **Every non-obvious decision made while building `modular-pluggable-gm`.** Each entry
> maps to a `D<N>` in `modular-pluggable-gm\game\SPEC.md §0.2`. Read this file to learn
> *why* the design is what it is.
>
> Format: `D# — title · DATE · context · decision · alternatives · consequences`.

---

## D1 — Library delivery model · 2026-08-17

**Context:** the user asked for a "TINS for typescript modular game." The kit ships two
consumer patterns: a single-app repo (exam-forge) and a multi-package monorepo
(atal-incubation). Where does this project fit?
**Decision:** a *single* npm-publishable TypeScript library (`@pluggable-gm/core`) with
a CLI demo (`@pluggable-gm/cli-demo`) inside the same folder. No monorepo tooling.
**Alternatives:**
- *Vite+React SPA* — rejected (D4 of the user interview: headless engine, no UI).
- *Multi-package monorepo (pnpm workspaces)* — rejected (overkill for 2 packages; the
  kit's D3 "scripts are zero-dep" doesn't compose with workspace tooling).
**Consequences:** enables a clean `tsc` build, a single `package.json`, and a CLI demo
that is just another `.ts` file in `examples/`. Forecloses easy multi-runtime
distribution (a Node ESM-only package).

## D2 — Methodology · 2026-08-17

**Context:** every kit consumer adopts TINS.
**Decision:** TINS — `modular-pluggable-gm\game\SPEC.md` is the source. Defects fixed by
editing the spec, never by patching generated output.
**Alternatives:** none — the kit is built on TINS, every consumer must follow.
**Consequences:** the spec is the longest file in the repo. Future contributors who
want to change behaviour MUST read the spec first.

## D3 — Validation gate · 2026-08-17

**Context:** the kit's `validate.mjs` runs structural checks against the kit's own
SPEC.md. Consumers usually extend or copy that script.
**Decision:** ship a *consumer* `scripts/validate.mjs` modelled on the kit's, running
the same structural checks against this project's SPEC.md. Plus `tsc --noEmit` and
`node --test` as the full gate.
**Alternatives:**
- *Use the kit's validate.mjs directly* — rejected (kit scripts are pinned to the kit
  root; consumers extend, not depend).
- *Skip a custom validator, use `tsc` only* — rejected (the kit's validator is the
  canonical gate; spec-only checks belong in a spec validator).
**Consequences:** the gate has 3 commands (validator + typecheck + tests). All 3 must
exit 0 before any commit.

## D4 — Runtime parity · 2026-08-17

**Context:** the user picked "Headless TS library + CLI demo." This rules out DOM,
localStorage, fetch.
**Decision:** Node ≥ 18 ESM only. No `window`, no `document`, no `localStorage`. The
package targets `engines.node >= "18"`.
**Alternatives:**
- *Browser + Node dual-target* — rejected (would require a bundler and a DOM shim;
  doubles the surface for no consumer-visible benefit).
- *Deno-first* — rejected (Deno is less common than Node; the kit's pinned-deps pattern
  is npm).
**Consequences:** the package can run in any Node 18+ serverless environment. Forecloses
direct browser usage without a bundler.

## D5 — Pluggable mechanic contract · 2026-08-17

**Context:** the user asked for "pluggable nested game mechanic." The mechanics must be
*registered*, not auto-discovered.
**Decision:** a mechanic is `{ id, label, inputSchema, run(ctx, input) → Outcome }`.
Registration is explicit: `new Game({ mechanics: [...] })`. No file-system
auto-discovery (the kit's D4).
**Alternatives:**
- *File-system auto-discovery from `lib/mechanics/*`* — rejected (D4 of the kit; ties
  the engine to a path layout; harder to test).
- *Decorator-based registration (`@Mechanic`)* — rejected (TS decorators require
  `experimentalDecorators`; not idiomatic for plain Node libraries).
**Consequences:** mechanics are 30-line files plus tests. Adding a mechanic does not
touch the engine. The engine's contract is small enough to spec in §4.2.1.

## D6 — Nested mechanic = composition · 2026-08-17

**Context:** the user asked for "nested" mechanics. Two interpretations: (1) a parent
mechanic owns a child's state; (2) a mechanic chains to another mechanic for the same
player.
**Decision:** **composition.** A mechanic's `run` returns an `Outcome` with an optional
`chain: { mechanicId, input }` field. The engine immediately runs the chained mechanic
for the same participant.
**Alternatives:**
- *State-ownership nesting (`Mechanic.parent: Mechanic | null`)* — rejected (more
  complex; ownership rules would dominate the spec; harder to test).
- *Async mechanic chain (`Promise<Outcome>`)* — rejected (§9 — async mechanics out of
  scope).
**Consequences:** the engine adds one recursive `act` call. The chain bottoms out when
`chain === null`. The default mechanics return `chain: null`, so the engine never
recurses by default. The `MAX_CHAIN_DEPTH = 16` guard is a defensive cap.

## D7 — N-participant free interaction · 2026-08-17

**Context:** the user said "N-participants have to interact" and "round robin is
optional."
**Decision:** no turn queue. Any caller may invoke `game.act(participantId, mechanicId, input)`
at any time. The first participant to cross `winScore` ends the game.
**Alternatives:**
- *Round-robin queue (`game.act()` advances the queue)* — rejected (the user
  explicitly said round-robin is optional and N-participants freely interact).
- *Token-ring (`next participant is determined by the engine`)* — rejected (same
  reason; the user wants free interaction).
**Consequences:** the engine has no "current player" concept. The CLI demo drives the
participants in a fixed order; a network driver could drive them in any order.

## D8 — Mimetic default, RNG optional · 2026-08-17

**Context:** the user wants a mimetic toolkit replacing RNG "by default," with RNG
"optional."
**Decision:** every `Game` instance owns a `MimeticSystem`. The default is
`ReshuffleDeck({ size: 10 })`. `RngFallback` exists but is opt-in.
**Alternatives:**
- *Make RNG the default and let users opt into the mimetic* — rejected (the user
  said mimetic is the default).
- *Make both equally easy and let users pick* — rejected (default matters: it shapes
  every consumer's behaviour; the user was explicit).
**Consequences:** the engine never calls `Math.random()`. The only `Math.random` in the
source tree is in `rng.ts:draw`. Deterministic-by-default tests are easy.

## D9 — Mimetic semantics · 2026-08-17

**Context:** the user said "pop each card representing the idx number of the face of a
die." How does a card face map to a draw?
**Decision:** `draw(maxExclusive)` returns `Math.floor(face * maxExclusive / size)`.
This is the modulo-bias-free bucket mapping: each bucket in `[0, maxExclusive)` has
either `floor(size / k)` or `ceil(size / k)` cards.
**Alternatives:**
- *Modulo (`face % maxExclusive`)* — rejected (introduces bias when `size` is not a
  multiple of `maxExclusive`; the 10-card d3 deck has 3/3/4 buckets, not 3/3/3).
- *Multi-draw with rejection sampling* — rejected (wastes cards; the user said
  "preprinted," implying a fixed deck).
**Consequences:** §8.7e can assert uniform buckets across 1 000 draws.

## D10 — Mimetic refill-and-reshuffle trigger · 2026-08-17

**Context:** the user said "shuffle right before remaining card hits half preprinted
count" — i.e. when the pile is half-drained, the next draw first appends a fresh
deck and reshuffles.
**Decision:** when `pile.length ≤ floor(size / 2)`, the next `draw` (a) generates a
fresh deck of `size` cards with faces `0..size-1`, (b) appends to the pile, (c)
Fisher-Yates shuffles the *combined* pile, then (d) pops and maps.
**Alternatives:**
- *Replace the pile (discard the remaining cards)* — rejected (the user's "remaining
  cards" implies the cards currently in the pile stay; they just get shuffled in).
- *Refill at `remaining < size / 2`* — rejected (the user said "right before
  remaining card hits half," which means *at* half, not after).
**Consequences:** the pile never empties. After every refill, `remaining()` resets to
≥ `size`. The refill is invisible to the caller; the mechanic just sees a stream of
integers.

## D11 — Determinism when seeded · 2026-08-17

**Context:** the integration test wants byte-identical state across two `Game`
instances. The mimetic system must be deterministic.
**Decision:** `ReshuffleDeck({ size, seed })` uses a seeded RNG (mulberry32, inlined,
zero-dep). Given the same seed and the same sequence of `draw(n)` calls, the sequence
of returned integers is identical.
**Alternatives:**
- *Use `node:crypto.randomInt` always* — rejected (non-deterministic; can't be
  tested).
- *Use `Math.random()` with a `seedrandom`-like shim* — rejected (external dep;
  violates D4).
**Consequences:** §8.11 holds. The seed is required for tests; the CLI demo uses
`seed: 42` so the transcript is reproducible.

## D12 — Test framework · 2026-08-17

**Context:** the user wants zero-dep Node. The kit's D3 forbids external deps in
`scripts/`. Tests are not scripts, but the same principle applies.
**Decision:** built-in `node:test` + `node:assert/strict`. No Jest, no Vitest, no Mocha.
**Alternatives:**
- *Vitest* — rejected (one external dep + bundler config; unnecessary for what
  `node:test` already gives).
- *Plain `assert` calls in scripts* — rejected (no test runner = no aggregate report).
**Consequences:** tests run with `node --test tests/`. No `package.json` test
config beyond the script alias.

## D13 — Score is `number`, never `Float` · 2026-08-17

**Context:** the kit's D13 says "Money is `Decimal`, never `Float`." This project has
no money — but it does have scores.
**Decision:** integer scores only. `Number.isInteger` is asserted on every
`scoreDelta`. The largest mechanic reward is `+2`; the largest target is `10`. No
`Float` arithmetic on scores.
**Alternatives:**
- *Allow `Float` scores* — rejected (the d3 mechanic's `+2` is exactly representable,
  but a future mechanic with `+1.5` would silently accumulate `0.1 + 0.2 = 0.3…`).
- *Use `BigInt`* — rejected (overkill; integers up to 10 fit comfortably in `number`).
**Consequences:** the engine throws `NonIntegerScoreError` on a non-integer delta and
`InvalidScoreDeltaError` on a negative delta.

## D14 — Public surface is minimal · 2026-08-17

**Context:** every public export is a maintenance commitment.
**Decision:** the package exports `Game`, `Mechanic`, `Outcome`, `Participant`,
`MimeticSystem`, `ReshuffleDeck`, `RngFallback`, `guessCoinFlip`, `guessD3`,
`simpleInputSchema`, and the error classes. Nothing else.
**Alternatives:**
- *Export everything (`MechanicInternal`, `OutcomeBase`, etc.) for power users* —
  rejected (TINS discourages public surface growth).
**Consequences:** the public surface is one screenful. Internal types stay in
`src/core/types.ts` and `src/mechanics/types.ts`.

## D15 — CLI demo scope · 2026-08-17

**Context:** the user picked "Headless TS library + CLI demo" but a CLI can be
interactive (a REPL) or scripted (a fixed sequence).
**Decision:** one `examples/cli-demo.ts` that constructs a 3-participant game, drives
the participants in a fixed sequence with a seeded mimetic deck, and prints each
`act`'s outcome to stdout. Not a REPL.
**Alternatives:**
- *Interactive REPL (`> act(alice, ...)`)* — rejected (non-deterministic; can't be
  reproduced; the user said "CLI demo," not "interactive shell").
**Consequences:** the demo is reproducible; the output is the same on every run.
Anyone can read the demo and see the engine working end-to-end.

## D16 — No `any`, no `// @ts-ignore`, no `eslint-disable` · 2026-08-17

**Context:** the kit's standing rules forbid these escapes. Consumers should too.
**Decision:** strict TS. `tsc --noEmit --strict` must exit 0. `noImplicitAny`,
`strictNullChecks`, `strictFunctionTypes`, etc. all on. No `any`, no `// @ts-ignore`,
no `eslint-disable` comments.
**Alternatives:**
- *Allow `any` for `input: unknown` ergonomics* — rejected (`unknown` + a
  user-supplied type guard is the idiomatic alternative; no `any` needed).
**Consequences:** the typecheck is part of the gate. Any new code that needs `any`
must justify it in `BUILDER-DECISIONS-REVIEW.md`.

---

*— End of `BUILDER-DECISIONS-REVIEW.md`. For the full reasoning, read
`modular-pluggable-gm\game\SPEC.md §0.2`. For the kit's own decisions, read
`modular-pluggable-gm\tins-kit\BUILDER-DECISIONS-REVIEW.md`.*
