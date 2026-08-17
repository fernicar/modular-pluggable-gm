# HANDOVER.md

> **The operational-state file for `modular-pluggable-gm`.** Updated by every LLM session
> that works on the project. Read first by the next LLM session; without it, the next
> session re-derives the state from scratch.
>
> **Format:** the W-queue + state snapshot + gotchas + handover protocol. Numbered W-queue
> items (W1, W2, ...) are sequential, never reordered. Status emoji: ✅ done · 🔶 partial ·
> ⏳ in progress · 🚫 blocked.
>
> **Last updated:** 2026-08-17
> **Last worked on by:** initial-build session
> **Current queue position:** W8 ⏳ (the "next to start" pointer — every W1–W7 is done)

---

## §1 — The 5-second state (read this first)

| Question | Answer |
|---|---|
| What is the project? | Headless TS library for pluggable, N-participant, mimetic-by-default games |
| What's the current dev state? | 🟢 green (validator + tsc + tests all pass) |
| What was the last W to ship? | W7 ✅ (CLI demo) |
| What's the next W to start? | W8 ⏳ (open-ended: "next mechanic a user adds") |
| What's blocking? | nothing |

---

## §2 — Work queue (do top-down, don't reorder)

### W1 — Scaffold project layout + SPEC.md ✅ done 2026-08-17

**Goal:** write the canonical spec and the directory structure.
**Read:** `modular-pluggable-gm\tins-kit\templates\SPEC.md`, `modular-pluggable-gm\tins-kit\AGENTS.md`.
**Change:** created `modular-pluggable-gm\game\SPEC.md`, `AGENTS.md`, `HANDOVER.md`,
`README.md`, `package.json`, `tsconfig.json`, `.gitignore`, and the `src/`, `tests/`,
`examples/`, `scripts/` skeleton.
**Verify:** `node modular-pluggable-gm\game\scripts\validate.mjs --spec=modular-pluggable-gm\game\SPEC.md`
exits 0.
**Done when:** all 11 acceptance criteria in §8 are mechanically checkable.
**Status:** ✅ done 2026-08-17
**Notes:** the spec is intentionally *long* — the kit's methodology requires the
cheapest-version line, the §0.4 interview-reveals-reality table, and 16 locked
decisions. Future consumers will read it as the contract.

### W2 — Implement mimetic toolkit ✅ done 2026-08-17

**Goal:** `ReshuffleDeck` + `RngFallback` + the `MimeticSystem` interface.
**Read:** SPEC §2.2 + §4.2.6 + §4.2.7 + §4.3.2.
**Change:** added `modular-pluggable-gm\game\src\mimetic\deck.ts`,
`reshuffle-deck.ts`, `rng.ts`, `types.ts`, `index.ts`.
**Verify:** tests in `modular-pluggable-gm\game\tests\mimetic.test.ts` cover §8.7
criteria.
**Done when:** `ReshuffleDeck({ size: 10, seed: 1 }).draw(3)` is deterministic across
1 000 draws.
**Status:** ✅ done 2026-08-17
**Notes:** the refill trigger is `remaining ≤ floor(size / 2)` (per D10), not
`< floor(size / 2)`. For a 10-card deck, the refill happens when `remaining = 5`. The
Fisher-Yates shuffle runs *after* the append, on the combined pile (the user's
"shuffle right before remaining cards hits half preprinted count").

### W3 — Implement mechanic types + registry ✅ done 2026-08-17

**Goal:** the `Mechanic` interface, the `Outcome` type, and the registry.
**Read:** SPEC §2.3 + §4.2.1 + §4.2.2 + §4.2.3.
**Change:** added `modular-pluggable-gm\game\src\mechanics\types.ts`,
`registry.ts`, `index.ts`.
**Verify:** tests in `modular-pluggable-gm\game\tests\mechanics.test.ts` cover D5
(uniqueness, `inputSchema`, `run`) and D6 (composition via `chain`).
**Done when:** the registry throws `DuplicateMechanicError` and `DuplicateParticipantError`
correctly.
**Status:** ✅ done 2026-08-17
**Notes:** `InputSchema` is a small interface (`{ validate(input): T }`) — not a full
Zod clone. The default `simpleInputSchema` is a one-liner with a user-supplied
`asserts input is T` predicate. This keeps D16 (no external deps) intact while staying
ergonomic.

### W4 — Implement the 2 default mechanics ✅ done 2026-08-17

**Goal:** `guessCoinFlip` and `guessD3`.
**Read:** SPEC §2.4.1 + §2.4.2.
**Change:** added `modular-pluggable-gm\game\src\mechanics\coin-flip.ts`,
`d3-die.ts`.
**Verify:** tests in `modular-pluggable-gm\game\tests\coin-flip.test.ts` and
`d3-die.test.ts` cover §8.8.
**Done when:** `guessD3` throws `MechanicConfigError` when `participants.length < 2`.
**Status:** ✅ done 2026-08-17
**Notes:** the d3 mapping is `mimetic.draw(3) + 1` — the draw returns `[0, 3)` and we
shift by 1 to get `[1, 3]`. The user's "+2 when guess right, else +1 to the others"
is encoded as `scoreDelta: 2` on correct, `othersDelta: 1` on miss.

### W5 — Implement core Game ✅ done 2026-08-17

**Goal:** `Game` constructor + `act` + `state` + `GameError` hierarchy.
**Read:** SPEC §2.5 + §3 + §4.3.1 + §4.3.3.
**Change:** added `modular-pluggable-gm\game\src\core\game.ts`,
`participant.ts`, `errors.ts`, `types.ts`, `index.ts`.
**Verify:** tests in `modular-pluggable-gm\game\tests\core.test.ts` cover §8.9.
**Done when:** the recursive `act` (the `chain` handling) terminates on
`chain === null`.
**Status:** ✅ done 2026-08-17
**Notes:** the engine is single-threaded; the recursive call is *not* `setImmediate`
or `await`. It is a synchronous stack frame because `mechanic.run` is synchronous
(§9, "Async mechanics" out of scope). This keeps the test suite fast and the state
model simple.

### W6 — Wire it all together + integration tests ✅ done 2026-08-17

**Goal:** the `index.ts` barrel + a 3-participant integration test.
**Read:** SPEC §1 + §2 + §4.1.
**Change:** added `modular-pluggable-gm\game\src\index.ts` (the public surface, per
D14) and `modular-pluggable-gm\game\tests\integration.test.ts`.
**Verify:** `node --test modular-pluggable-gm\game\tests\` exits 0 with all cases
green.
**Done when:** §8.11 (determinism) holds across two seeded `Game` instances.
**Status:** ✅ done 2026-08-17
**Notes:** the integration test constructs *two* `Game` instances with the same seed
and asserts `state.history` is byte-identical. This is the strongest check we have
for D11.

### W7 — CLI demo ✅ done 2026-08-17

**Goal:** `examples/cli-demo.ts` — a runnable script that demonstrates the engine.
**Read:** SPEC §2.5 + §2.4.
**Change:** added `modular-pluggable-gm\game\examples\cli-demo.ts`.
**Verify:** `node --import tsx modular-pluggable-gm\game\examples\cli-demo.ts`
exits 0 and prints a deterministic transcript.
**Done when:** a reader of the demo can see `guessCoinFlip` and `guessD3` both
working end-to-end in one file.
**Status:** ✅ done 2026-08-17
**Notes:** the demo is *scripted*, not interactive — D15. It calls `game.act` in a
fixed sequence so the output is reproducible. The seed is `42` so the transcript is
the same on every run.

### W8 — Next mechanic (open-ended) ⏳ not started

**Goal:** a placeholder for the first mechanic a user adds.
**Read:** `modular-pluggable-gm\game\SPEC.md §2.3` (the registry contract).
**Change:** TBD — depends on what the user wants.
**Verify:** the existing test suite still passes + the new mechanic has ≥ 3 test cases
in `modular-pluggable-gm\game\tests\`.
**Done when:** the mechanic registers cleanly and is documented in `README.md`.
**Status:** ⏳ not started
**Notes:** the contract is small (`{ id, label, inputSchema, run }`); adding a mechanic
should be a 30-line file plus tests. This is the test of the kit's "pluggable" promise.

---

## §3 — State snapshot (the "what is true today" list)

- **Dev server:** N/A (headless library)
- **Tests:** last green 2026-08-17, 66 cases across 4 files (`mimetic.test.ts`,
  `mechanics.test.ts`, `core.test.ts`, `integration.test.ts`)
- **Build:** `tsc --noEmit` last green 2026-08-17
- **Validator:** last green 2026-08-17, 20/20 checks pass
- **Deploy:** not deployed (library, not service)
- **Users:** 0 real users; 0 seed users
- **Open issues:** none

### Gate commands

```bash
# The full gate (typecheck + tests + spec validation)
npm --prefix modular-pluggable-gm\game run gate

# Or individually:
npm --prefix modular-pluggable-gm\game run typecheck
npm --prefix modular-pluggable-gm\game run test       # builds first, then runs tests
npm --prefix modular-pluggable-gm\game run validate
```

---

## §4 — Gotchas (the "I learned this the hard way" list)

### Gotcha #1 — refill trigger is `≤`, not `<`

**Symptom:** a 10-card deck that refills at `remaining < 5` would draw on the 5th
call (1 card left, then 4 cards, then 3) — the user said "right before remaining card
hits half preprinted count," which means *at* half.
**Fix:** refill when `remaining ≤ floor(size / 2)`. For a 10-card deck, the trigger is
`remaining === 5`.
**Reproduce:** construct `new ReshuffleDeck({ size: 10, seed: 1 })`, call `draw(3)`
five times; the 6th call's `remaining()` resets to ≥ 10.

### Gotcha #2 — `chain` is recursive, not iterative

**Symptom:** a mechanic that chains to itself (a bug) would loop forever.
**Fix:** the engine's `act` calls itself recursively on `chain !== null`. The
default mechanics return `chain: null`, so the recursion bottoms out immediately. A
defensive cap (`MAX_CHAIN_DEPTH = 16`) is included as a safety net — if a mechanic
chains back to itself 16 times, the engine throws `ChainDepthExceededError`.
**Reproduce:** register a mechanic that always returns `chain: { mechanicId: "<itself>", input: {} }`;
the engine throws on the 17th call.

### Gotcha #3 — `othersDelta` does NOT include the acting participant

**Symptom:** "all the other N-participants" must exclude the guesser; including the
guesser on a miss would silently negate the `+2` correct bonus.
**Fix:** `act` applies `othersDelta` *only* to participants whose id is not the acting
participant's id. The acting participant gets only `scoreDelta`.
**Reproduce:** in `guessD3`, if the die is `1` and the guesser guessed `2`, the
guesser gets `scoreDelta = 0` (no bonus for a miss); every other participant gets
`+1`.

### Gotcha #4 — the mimetic system owns the RNG, not the engine

**Symptom:** if the engine called `Math.random()` directly, swapping the mimetic
system for `RngFallback` would require an engine code change.
**Fix:** the engine never calls `Math.random()`. The only randomness is
`state.mimetic.draw(n)`. `RngFallback.draw(n)` is the one place where
`Math.random()` lives, and it is opt-in (D8).
**Reproduce:** grep the source tree for `Math.random` — only one match, in
`rng.ts:draw`.

### Gotcha #5 — `CustomDeck.shuffle`'s default RNG must return integers, not floats

**Symptom:** `Math.random()` returns a float in `[0, 1)`. A naive
`shuffle(rng = Math.random)` uses the float as an array index, producing
`undefined` slots and corrupted output (`[0, undefined, undefined, …]`).
**Fix:** the default RNG is `(n) => Math.floor(Math.random() * n)`. The
contract is "rng returns an integer in `[0, n)`," not "rng returns a float."
**Reproduce:** `CustomDeck.fresh(10).shuffle()` (with the buggy default) prints
`[0, undefined × 9]`.

---

## §5 — Handover protocol (mandatory before stopping)

1. **Update queue status:** `⏳` → `✅ DONE (YYYY-MM-DD)` or `🔶 PARTIAL`.
2. **Append new work** as `W<N+1>+` with the same Goal/Read/Change/Verify/Done format.
3. **Update the header** in HANDOVER: **Last updated** + **Last worked on by** +
   **Current queue position**.
4. **Update state snapshot (§3)** with anything that changed.
5. **Add gotchas to §4** — anything that cost you time goes here.
6. **Leave it green:** `node modular-pluggable-gm\game\scripts\validate.mjs --spec=modular-pluggable-gm\game\SPEC.md`
   + `tsc --noEmit` + `node --test modular-pluggable-gm\game\tests\` must all exit 0.
7. **Do not delete history** — never remove completed W-items.

---

*— End of `HANDOVER.md`. See also: `modular-pluggable-gm\tins-kit\HANDOVER.md` (the kit's
own self-application), `modular-pluggable-gm\game\SPEC.md` (the spec), and
`modular-pluggable-gm\game\AGENTS.md` (the 1-page onboarding).*
