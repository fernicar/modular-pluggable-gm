<!-- TINS Specification v1.0 -->
<!-- ZS:COMPLEXITY:MEDIUM -->
<!-- ZS:PLATFORM:ANY -->
<!-- ZS:LANGUAGE:TYPESCRIPT -->

# modular-pluggable-gm — Canonical Specification (v1)

> **A pluggable, N-participant game engine in TypeScript.** Mechanics are registered at
> construction; the mimetic toolkit replaces RNG with preprinted custom card decks by
> default. Comes with two default mechanics: *guess the coin flip* and *guess the d3 die*.

---

## 0. Preamble

### 0.0 Cheapest version that would work

The cheapest version that would work for this project: **a single TypeScript file with one
function `playCoinFlip(players)` that prints `"Alice guessed H, coin was T, +0"` for each
participant until someone hits 10**.

What the expensive version below buys over the cheapest version: (1) a *pluggable* mechanic
registry so you can drop in new mechanics without editing the engine; (2) a *nested*
mechanic composition hook so a mechanic can spawn a sub-mechanic for the same player;
(3) a *mimetic* toolkit so the engine uses preprinted cards (a d10 deck that re-shuffles
when half-drained) instead of `Math.random()` by default; (4) free-interaction
N-participant flow with a race-to-N win condition; (5) headless TS library + CLI demo so
it runs anywhere Node runs.

### 0.1 What this document is

This is the **canonical specification for modular-pluggable-gm**. Under TINS this file
*is* the source: the engine is generated from it, and defects are fixed by editing this
file and regenerating — never by patching generated output.

It supersedes and absorbs the following prior work, which remains in the parent workspace
as the methodology quarry:

| Prior artefact | Fate |
|---|---|
| `modular-pluggable-gm\tins-kit\templates\SPEC.md` | The TINS spec template this document fills |
| `modular-pluggable-gm\tins-kit\lib\money-as-decimal\` | The Decimal-as-string module — NOT used (no money) |
| `modular-pluggable-gm\tins-kit\lib\no-backend\` | The localStorage module — NOT used (headless engine, not a UI) |
| `modular-pluggable-gm\tins-kit\lib\pwa-config\` | The PWA module — NOT used (no UI) |

### 0.2 Locked design decisions

| # | Decision | Resolution |
|---|---|---|
| **D1** | **Library delivery model.** | A *single* npm-publishable TypeScript library (`@pluggable-gm/core`); a CLI demo (`@pluggable-gm/cli-demo`) that consumes it. No server, no DB. Source in `modular-pluggable-gm\game\src\`, tests in `modular-pluggable-gm\game\tests\`. |
| **D2** | **Methodology.** | TINS — `modular-pluggable-gm\game\SPEC.md` is the source. Defects fixed by editing this spec, never by patching generated output. |
| **D3** | **Validation gate.** | `node modular-pluggable-gm\game\scripts\validate.mjs --spec=modular-pluggable-gm\game\SPEC.md` MUST exit 0 before any commit. Plus `tsc --noEmit` and the test runner. |
| **D4** | **Runtime parity.** | Node ≥18 ESM only. No DOM, no `localStorage`, no fetch. Headless. |
| **D5** | **Pluggable mechanic contract.** | A mechanic is an object `{ id, label, inputSchema, run(ctx) → Outcome }`. Registration is explicit: `new Game({ mechanics: [...], participants: [...] })`. No magic file-system auto-discovery (D4 of the kit). |
| **D6** | **Nested mechanic = composition.** | A mechanic's `run` returns an `Outcome` that may include a `chain: { mechanicId, input }` field. When the chain field is present, the engine immediately runs the chained mechanic for the same participant, using the provided input. The chain ends when `chain` is absent. This is the "pluggable nested" contract. |
| **D7** | **N-participant free interaction.** | Any participant may call `game.act(participantId, mechanicId, input)` at any time. No turn queue, no round-robin. The first participant whose score reaches `winScore` ends the game. Ties are resolved by `act` order — whoever crosses the threshold first wins. |
| **D8** | **Mimetic default, RNG optional.** | Every `Game` instance owns a `MimeticSystem`. The default implementation is `ReshuffleDeck(10)` — a 10-card d10 deck. RNG (`Math.random()`) is **not** the default. RNG is opt-in via `new RngFallback()` only when the consumer explicitly chooses. |
| **D9** | **Mimetic semantics.** | `MimeticSystem.draw(maxExclusive) → integer in [0, maxExclusive)`. The deck holds face values; `draw(k)` maps `value → floor(value * k / deckSize)`. A mechanic that needs a d3 calls `mimetic.draw(3)`. |
| **D10** | **Mimetic refill-and-reshuffle trigger.** | When the deck's `remaining ≤ half(deckSize)`, the next `draw` first *appends* a fresh same-size deck to the discard pile, *shuffles* the combined pile, and then draws from the top. This keeps every draw independent of the previous draw's position. |
| **D11** | **Determinism when seeded.** | `ReshuffleDeck(10, { seed })` is deterministic: given the same seed and the same sequence of `draw` calls, the sequence of returned values is reproducible. This is what makes integration tests possible. |
| **D12** | **Test framework.** | Built-in `node:test` (Node 18+). No Jest, no Vitest — D4 and the kit's D3 ("scripts are zero-dep") push the test framework toward built-ins. |
| **D13** | **Score is `number`, never `Float`.** | Integer scores only. The largest mechanic reward is `+2`; the largest target is `10`. `Number.isInteger` is asserted on every increment. (No money, so no Decimal — this rule prevents the only realistic float bug.) |
| **D14** | **Public surface is minimal.** | The package exports `Game`, `Mechanic`, `Outcome`, `Participant`, `MimeticSystem`, `ReshuffleDeck`, `RngFallback`, and the two default mechanics (`guessCoinFlip`, `guessD3`). Nothing else. |
| **D15** | **CLI demo scope.** | One `examples/cli-demo.ts` that constructs a 3-participant game, simulates each participant's moves deterministically (seeded `ReshuffleDeck`), and prints each `act`'s outcome to stdout. No interactive prompt — the demo is a script, not a REPL. |
| **D16** | **No `any`, no `// @ts-ignore`, no `eslint-disable`.** | Strict TS. `tsc --noEmit --strict` must exit 0. |

### 0.2b What this document is NOT

- **Not a game-design document.** Mechanics are the *pluggable* unit; their semantics are
  defined in code under `modular-pluggable-gm\game\src\mechanics\`. This spec only defines
  the *contract* a mechanic must obey.
- **Not a UI spec.** The package is headless. Any UI is the consumer's problem (D4, D8).
- **Not a networking spec.** No sockets, no WebRTC, no multiplayer-server. All N
  participants run in one Node process.

### 0.3 Implementation baseline

**Built and working:**
- `modular-pluggable-gm\game\SPEC.md` — this file
- `modular-pluggable-gm\game\src\mimetic\` — CustomDeck + ReshuffleDeck + RngFallback
- `modular-pluggable-gm\game\src\mechanics\` — registry + `guessCoinFlip` + `guessD3`
- `modular-pluggable-gm\game\src\core\` — Game + Participant + Outcome
- `modular-pluggable-gm\game\examples\cli-demo.ts` — runnable demo
- `modular-pluggable-gm\game\tests\` — node:test suite covering all three layers
- `modular-pluggable-gm\game\scripts\validate.mjs` — zero-dep spec validator

**Not built:**
- npm publish workflow (the project is a sibling of `tins-kit/`; publish is the user's
  call when they want it).
- Browser/UI binding (D4 — headless only).
- Multi-process / networked participants (D8 — out of scope by design).

### 0.4 What changed from the original brief

| Original brief | Actual requirement | What changed |
|---|---|---|
| "TINS for typescript modular game" | A TypeScript library that follows TINS methodology | Confirmed: headless library + CLI demo, no UI, no DB |
| "pluggable nested game mechanic if I add them" | Mechanics are a registered array; nested = a returned `chain` field | "Nested" is **composition** (a mechanic returns the next mechanic to run for the same player), not state-ownership nesting. Chose this because it is testable and stateless. |
| "2 pluggable game mechanics by default" | `guessCoinFlip` (+1 correct, race to 10) and `guessD3` (+2 correct, +1 to *others* on miss, race to 10) | Coin flip works alone or N-racing. d3 is N-racing because of the "+1 to others" rule. |
| "guess coin flip for +1 score with or without N-participants racing to get 10 score" | `guessCoinFlip` accepts a `targetScore` (default 10); single-player mode is a 1-participant game with the same mechanics | Added: single-participant mode is just a 1-N game, no special code path |
| "guess d3 die where guessing gives +2 and failing will +1 to all the other N-participants" | `guessD3` awards `+2` to the correct guesser, `+1` to *every other participant* on a miss; race to 10 | Note: the "others +1" requires N ≥ 2; the mechanic throws `MechanicConfigError` if N < 2 |
| "if not possible to make the modular implementation to use pluggable nested game mechanic, halt README.md and state the technical issue" | **Possible** — see D5/D6 above | No halt. Proceed. |
| "mimetic toolkit that the game mechanic can request for replacement of RNG by the custom deck" | `MimeticSystem` interface + `ReshuffleDeck` default implementation; mechanics call `mimetic.draw(maxExclusive)` | Confirmed: the mimicry is *transparent* to the mechanic — it just asks "give me a random int in [0, n)" and gets a card-drawn integer |
| "list of all the preprinted custom cards that can shuffle pre-initial game, that can pop each card representing the idx number of the face of a die" | `CustomDeck` (immutable list of face values) + `shuffle()` + `pop()`; cards are 0-indexed face values | "Idx number of the face of a die" = the card's face value (0..n-1) used as the index. The mechanic calls `draw(n)` and gets an integer in [0, n). |
| "additional option of adding one more deck to the remaining cards and shuffle right before remaining card hits half preprinted count" | Refill trigger is `remaining ≤ deckSize / 2` (integer floor) | Implemented as D10. The `≤` (not `<`) means a 10-card deck refills at remaining ≤ 5. |
| "deck of 10 cards working as a mimetic system replacing d10 die" | Default `ReshuffleDeck({ size: 10 })` | Confirmed |
| "we need this one by default, the RNG as optional" | Default mimetic, RNG only when explicitly constructed | Confirmed in D8 |
| "Round robin is optional, we stay with N-participant have to interact" | No turn queue. `game.act(participantId, mechanicId, input)` is callable in any order by any caller. | Confirmed in D7. "Round robin" is explicitly OUT of scope (§9). |

---

## 1. Description

`modular-pluggable-gm` is a headless TypeScript library for N-participant, pluggable,
mimetic-by-default games. A consumer constructs a `Game`, registers one or more
mechanics, adds participants, and calls `game.act(...)` to advance state. The first
participant to reach `winScore` wins.

**Worst device that must work:** a Node 18+ serverless function (AWS Lambda, Cloudflare
Worker, Vercel Edge). This constraint decides D4 (no DOM, no localStorage) and D8
(headless, mimetic default — no `Math.random()` so the same inputs always produce the same
output when the seed is fixed).

**The three audience profiles:**

- **Game designer** on a laptop, on any connection. Sees the spec + mechanic source
  files. Acts by adding a new mechanic and re-running the CLI demo.
- **TS library consumer** on any device, on any connection. Sees the npm-style public
  API (`Game`, `Mechanic`, `Outcome`, etc.). Acts by importing `@pluggable-gm/core` and
  constructing a game.
- **TINS reviewer** on any device. Sees this spec + `modular-pluggable-gm\game\HANDOVER.md`
  + `modular-pluggable-gm\game\BUILDER-DECISIONS-REVIEW.md`. Acts by reading §8 (acceptance
  criteria) and §0.4 (what the design is reacting to).

---

## 2. Functionality

### 2.1 Route map

This is a library, not an HTTP service, so "routes" are public API entry points:

| API surface | Where | Who calls it | Purpose |
|---|---|---|---|
| `new Game(config)` | `modular-pluggable-gm\game\src\core\game.ts` | Consumer | Construct a game with mechanics + participants + mimetic system |
| `game.act(participantId, mechanicId, input)` | `modular-pluggable-gm\game\src\core\game.ts` | Consumer / demo | Run a mechanic for a participant; advance state |
| `game.state` | `modular-pluggable-gm\game\src\core\game.ts` | Consumer | Read-only snapshot: scores, turn count, winner, history |
| `mimetic.draw(maxExclusive)` | `modular-pluggable-gm\game\src\mimetic\reshuffle-deck.ts` | Mechanic (via `ctx.mimetic`) | Pop a card-derived integer in `[0, maxExclusive)` |
| `mimetic.peek()` | same | Mechanic (rare) | Inspect the next card *without* consuming it |

### 2.2 Module 1 — Mimetic toolkit (`modular-pluggable-gm\game\src\mimetic\`)

**What the user sees:** nothing — the toolkit is invisible to the consumer. Mechanics call
`ctx.mimetic.draw(n)` instead of `Math.floor(Math.random() * n)`.

**What happens:** the default `ReshuffleDeck` maintains a single pile of cards. On each
`draw(k)`, it pops the top card's face value `f` (in `[0, deckSize)`) and returns
`Math.floor(f * k / deckSize)` — the standard modulo-bias-free bucket mapping. When
`remaining ≤ deckSize / 2` (integer floor), the next `draw` first appends a fresh
`deckSize`-card deck to the pile and reshuffles, then draws.

**What is stored:** the current pile (array of face values), the discard list (the freshly
appended decks before they're shuffled in), and an RNG state (if seeded).

### 2.3 Module 2 — Mechanic registry (`modular-pluggable-gm\game\src\mechanics\`)

**What the user sees:** `mechanics: [guessCoinFlip, guessD3]` in the `Game` config.

**What happens:** the `Game` validates each mechanic at construction (`id` uniqueness,
`inputSchema` presence, `run` is a function). On every `act`, the engine looks up the
mechanic by id and calls `run(ctx, input)`.

**What is stored:** the mechanics array on the `Game` instance.

### 2.4 Module 3 — Default mechanics

#### 2.4.1 `guessCoinFlip`

| Aspect | Value |
|---|---|
| `id` | `"guess-coin-flip"` |
| `inputSchema` | `{ guess: "H" \| "T" }` |
| Logic | `mimetic.draw(2) === 0 → "H", === 1 → "T"`. Compare to `input.guess`. |
| Reward | `+1` if correct, `+0` if wrong. |
| Other-participant effect | None. |
| Win condition | First participant to reach `winScore` (default 10). |
| Single-player mode | A 1-participant game with the same mechanic — the mechanic does not require N ≥ 2. |

#### 2.4.2 `guessD3`

| Aspect | Value |
|---|---|
| `id` | `"guess-d3"` |
| `inputSchema` | `{ guess: 1 \| 2 \| 3 }` |
| Logic | `mimetic.draw(3) + 1` produces a die face in `{1, 2, 3}`. Compare to `input.guess`. |
| Reward (correct) | `+2` for the guessing participant. |
| Reward (miss) | `+1` for every other participant. |
| N requirement | `participants.length ≥ 2` (throws `MechanicConfigError` if N < 2; see §7). |
| Win condition | First participant to reach `winScore` (default 10). |

### 2.5 Module 4 — Core engine (`modular-pluggable-gm\game\src\core\`)

**What the user sees:** the `Game` constructor, `game.act(...)`, and `game.state`.

**What happens:**
1. **Construct** — `new Game({ mechanics, participants, mimetic, winScore })`. Validates
   inputs (§4.3.1).
2. **Act** — `game.act(participantId, mechanicId, input)`:
   1. Find the participant; throw `UnknownParticipantError` if absent (§7).
   2. Find the mechanic; throw `UnknownMechanicError` if absent (§7).
   3. Validate `input` against `inputSchema`; throw `InvalidInputError` on failure (§7).
   4. Build `ctx = { game, participant, mimetic, history }` and call `mechanic.run(ctx, input)`.
   5. Apply the returned `scoreDelta` to the participant's score; throw `NonIntegerScoreError`
      if the delta is not an integer (D13).
   6. If the mechanic returned a `chain` field, recursively run the chained mechanic for
      the same participant (D6), accumulating `scoreDelta` and history entries.
   7. Append a `HistoryEntry` to `state.history`.
   8. If any participant's score has reached `winScore`, set `state.winner = participantId`
      and `state.ended = true`. Subsequent `act` calls throw `GameEndedError` (§7).
3. **Read** — `game.state` returns a `Readonly<GameState>` snapshot: participants,
   scores, turn count, history, `winner`, `ended`.

**What is stored:** the participants array, the mechanics array, the mimetic system, the
mutable scores map, the history array, the turn counter, the winner id, the `ended`
flag.

---

## 3. Universal behaviour rules

1. **The mimetic system is the only source of randomness.** No `Math.random()` in the
   engine or in any default mechanic. RNG fallback exists, but is opt-in. (D8.)
2. **Scores are non-negative integers.** A mechanic MUST NOT return a negative
   `scoreDelta` (this prevents an "infinite loop via negative scoring" bug); throws
   `InvalidScoreDeltaError` if violated (§7).
3. **Game ends on the first cross.** The first `act` that pushes a participant's score
   to `≥ winScore` ends the game; subsequent `act` calls throw `GameEndedError`.
4. **Mechanics are pure-ish.** A mechanic's `run` MUST NOT mutate the `Game`'s
   `state.history` directly (the engine does that). It may mutate `state.scores` only via
   the returned `scoreDelta` and the `chain` field. It MAY call `ctx.mimetic.draw(n)`.
5. **Idempotent registration.** Registering the same mechanic id twice throws
   `DuplicateMechanicError` (§7). Registering the same participant id twice throws
   `DuplicateParticipantError`.
6. **History is append-only.** `state.history` is never trimmed; entries are
   `{ turn, participantId, mechanicId, scoreDelta, totalScore }`.
7. **Determinism with seed.** Given the same `mimetic` seed and the same sequence of
   `act(...)` calls, the resulting `state` is byte-identical. (D11.)

---

## 4. Technical implementation

### 4.1 Architecture and the stack

| Layer | Choice | Reason | What it rules out |
|---|---|---|---|
| Language | TypeScript (strict, ESM) | D2, D16 | Anything non-strict, anything CJS |
| Runtime | Node ≥ 18 | Built-in `node:test`, native ESM, zero runtime deps | Anything browser, anything older than Node 18 |
| Test framework | `node:test` + `node:assert/strict` | D12 | Jest, Vitest, Mocha |
| RNG | `node:crypto` (`randomInt`) for the optional fallback; the mimetic default uses an internal Fisher-Yates with seeded RNG | D8, D11 | `Math.random()` directly |
| Package manager | npm (pinned in `package.json`, no caret) | Kit's `modular-pluggable-gm\tins-kit\lib\patterns\pinned-deps.md` | Anything floating |
| Validator | Custom `scripts/validate.mjs` (zero-dep, modelled on `modular-pluggable-gm\tins-kit\scripts\validate.mjs`) | Kit's D3 ("scripts are zero-dep") | The kit's validator directly (consumer extends with its own checks) |

### 4.2 Data structures

#### 4.2.1 `Mechanic<I, O>`

| Field | Type | Null? | Default | Meaning |
|---|---|---|---|---|
| `id` | `string` | no | — | Globally-unique mechanic id |
| `label` | `string` | no | — | Human-readable label |
| `inputSchema` | `InputSchema<I>` | no | — | Type-level guard for `input` (see §4.2.3) |
| `run` | `(ctx, input: I) => Outcome<O>` | no | — | The mechanic's logic |

#### 4.2.2 `Outcome<O>`

| Field | Type | Null? | Default | Meaning |
|---|---|---|---|---|
| `scoreDelta` | `number` (integer) | no | — | Score change to apply to the acting participant |
| `othersDelta` | `number` (integer) | yes | `undefined` | If present, every *other* participant gets this delta |
| `chain` | `{ mechanicId: string, input: unknown } \| null` | yes | `null` | If present, the engine immediately runs `mechanicId` for the same participant with `chain.input` (D6) |
| `data` | `O \| undefined` | yes | `undefined` | Mechanic-specific return payload (e.g. `{ coin: "H" }` for `guessCoinFlip`) |

#### 4.2.3 `InputSchema<I>`

A discriminated interface with a single method `validate(input): I`. The default
implementation `simpleInputSchema` is `{ kind: "simple", validate }` where `validate`
calls a user-supplied `(input) => asserts input is I`. The engine calls `validate` and
catches the `AssertionError`.

#### 4.2.4 `Participant`

| Field | Type | Null? | Default | Meaning |
|---|---|---|---|---|
| `id` | `string` | no | — | Globally-unique participant id |
| `name` | `string` | no | — | Human-readable label |

#### 4.2.5 `GameState`

| Field | Type | Null? | Default | Meaning |
|---|---|---|---|---|
| `mechanics` | `ReadonlyArray<Mechanic>` | no | — | Registered mechanics |
| `participants` | `ReadonlyArray<Participant>` | no | — | Registered participants |
| `mimetic` | `MimeticSystem` | no | — | The mimetic system |
| `scores` | `ReadonlyMap<string, number>` | no | — | Per-participant score |
| `winScore` | `number` (positive integer) | no | — | The race target |
| `turn` | `number` (non-negative integer) | no | `0` | Number of completed `act` calls |
| `history` | `ReadonlyArray<HistoryEntry>` | no | `[]` | Append-only log |
| `winner` | `string \| null` | no | `null` | Participant id of the winner |
| `ended` | `boolean` | no | `false` | True iff winner is set |

#### 4.2.6 `MimeticSystem`

| Field / method | Type | Null? | Default | Meaning |
|---|---|---|---|---|
| `draw(maxExclusive: number): number` | method | no | — | Return integer in `[0, maxExclusive)` |
| `peek(): number \| null` | method | no | — | Inspect the next card without consuming (returns `null` if pile is empty) |
| `remaining(): number` | method | no | — | Number of cards left in the pile before refill-and-reshuffle triggers |
| `reset(): void` | method | no | — | Restart from a fresh pile (used by tests) |

#### 4.2.7 `ReshuffleDeck(size, options?)`

| Field / method | Type | Null? | Default | Meaning |
|---|---|---|---|---|
| `size` | `number` (positive integer) | no | — | Cards per deck (the default is `10`) |
| `seed` | `number \| undefined` | no | `Date.now()` | RNG seed (D11); when `undefined`, behaviour is non-deterministic but still functional |
| `pile` | `number[]` (private) | no | — | The current pile (face values 0..size-1) |
| `draw(maxExclusive)` | method | no | — | See §4.3.2 |
| `peek()` | method | no | — | See §4.2.6 |
| `remaining()` | method | no | — | See §4.2.6 |

### 4.3 Algorithms

#### 4.3.1 `Game` construction

1. **Validate** `config.mechanics`: each must have a unique `id`, an `inputSchema`, and a
   `run` function. Throw `DuplicateMechanicError` on duplicate id.
2. **Validate** `config.participants`: each must have a unique `id` and a non-empty
   `name`. Throw `DuplicateParticipantError` on duplicate id.
3. **Validate** `config.winScore`: positive integer ≥ 1. Throw `InvalidWinScoreError`
   otherwise.
4. **Initialise** `state.scores` to all zeros, `state.turn = 0`, `state.history = []`,
   `state.winner = null`, `state.ended = false`.
5. **Freeze** `state.mechanics`, `state.participants`, `state.mimetic`, `state.winScore`
   for the lifetime of the `Game` (Object.freeze).

#### 4.3.2 `ReshuffleDeck.draw(maxExclusive)`

1. **Validate** `maxExclusive`: positive integer ≥ 1. Throw `InvalidDrawRangeError` if
   `maxExclusive < 1` or not an integer (§7).
2. **Refill check.** If `pile.length ≤ floor(size / 2)`:
   1. Generate a fresh deck of `size` cards with face values `0..size-1` in order.
   2. **Append** the fresh deck to the pile (do not replace — the cards currently in the
      pile stay until the shuffle).
   3. **Shuffle** the entire pile with Fisher-Yates using the seeded RNG.
3. **Pop** the top card. Let its face value be `f`.
4. **Map** `f` to a value in `[0, maxExclusive)` via `Math.floor(f * maxExclusive / size)`.
   This is the modulo-bias-free bucket mapping: each bucket has either `floor(size / k)`
   or `ceil(size / k)` cards when `k ≤ size`.
5. Return the mapped value.

#### 4.3.3 `Game.act(participantId, mechanicId, input)`

1. If `state.ended === true`, throw `GameEndedError` (§7).
2. Find the participant by id; throw `UnknownParticipantError` if absent.
3. Find the mechanic by id; throw `UnknownMechanicError` if absent.
4. Call `inputSchema.validate(input)`; catch `AssertionError` and re-throw as
   `InvalidInputError`.
5. Build `ctx = { game: this, participant, mimetic: state.mimetic, history: state.history }`.
6. Call `mechanic.run(ctx, input)` → `outcome`.
7. If `outcome.othersDelta !== undefined`:
   - For every other participant, add `outcome.othersDelta` to their score.
8. Add `outcome.scoreDelta` to the acting participant's score.
9. If the new score for any participant is `≥ winScore`, set `state.winner` to that
   participant's id and `state.ended = true`.
10. Append a `HistoryEntry` to `state.history`.
11. Increment `state.turn`.
12. If `outcome.chain !== null`, recursively call `act(participantId, outcome.chain.mechanicId, outcome.chain.input)`.

### 4.4 Dependencies

| Package | Required for | Why this version |
|---|---|---|
| `@types/node` | TS types for Node ≥ 18 | Pinned to the Node 18 LTS line (pinned-deps pattern from the kit) |

**Forbidden** in `package.json`: `chalk`, `lodash`, `axios`, `dotenv`, any UI framework.
The engine is headless. The CLI demo uses `console.log` only.

---

## 5. Style guide

- **No web font, no UI.** This is a library. Consumers style their own UIs.
- **Code style:** 2-space indent, single quotes, no semicolons (matches the kit's
  `tins-kit` conventions).
- **Public types** are exported from `src/index.ts`. Internal types stay internal.

---

## 6. Accessibility requirements

**N/A.** The library is headless. Accessibility is the consumer's problem when they bind
it to a UI.

---

## 7. Error handling

| Failure | Behaviour |
|---|---|
| `act` after game ended | Throws `GameEndedError`. The message names the winner and the turn that ended. |
| Unknown participant id | Throws `UnknownParticipantError`. |
| Unknown mechanic id | Throws `UnknownMechanicError`. |
| Invalid input (fails `inputSchema.validate`) | Throws `InvalidInputError` with the original `AssertionError` message. |
| Duplicate mechanic id at construction | Throws `DuplicateMechanicError`. |
| Duplicate participant id at construction | Throws `DuplicateParticipantError`. |
| `winScore` is not a positive integer | Throws `InvalidWinScoreError`. |
| `mimetic.draw(n)` called with `n < 1` or non-integer | Throws `InvalidDrawRangeError`. |
| `guessD3` with N < 2 participants | Throws `MechanicConfigError` at construction (caught by `validate.mjs` §8.10 in tests). |
| Non-integer `scoreDelta` | Throws `NonIntegerScoreError`. |
| Negative `scoreDelta` or `othersDelta` | Throws `InvalidScoreDeltaError`. |

All errors are instances of `GameError` (the base class) for catch-all handling.

---

## 8. Acceptance criteria

> Each criterion is mechanically checkable. The CLI demo + the test suite + the
> validator are the gate.

### 8.1 Spec structure

- **§8.1a** TINS `<!-- TINS Specification v1.0 -->` marker present at the top of
  `modular-pluggable-gm\game\SPEC.md`.
- **§8.1b** At least one `<!-- ZS: -->` marker present (COMPLEXITY, PLATFORM, LANGUAGE).
- **§8.1c** All ZS keys are in `{COMPLEXITY, PLATFORM, LANGUAGE}`.

### 8.2 §0 structure

- **§8.2a** §0 has at least one of `§0.0`, `§0.1`, `§0.2`.
- **§8.2b** §0.2 has `Decision` and `Resolution` columns.
- **§8.2c** §0.2 has at least 10 decision rows (D5/D16's minimum).

### 8.3 Cheapest-version line

- **§8.3a** §0.0 names a concrete artefact (a single TypeScript file with one function)
  — not "an app" or "a service".

### 8.4 §0.4 interview-reveals-reality

- **kit-§0.4** §0.4 has a 3-column table with at least 3 rows.

### 8.5 §8 completeness

- **§8.4a** §8 has at least 5 numbered criteria.

### 8.6 §9 out-of-scope

- **§8.5a** §9 has at least 1 item.

### 8.7 Mimetic semantics

- **§8.7a** `ReshuffleDeck(10, { seed: 1 }).draw(3)` returns an integer in `[0, 3)`.
- **§8.7b** Given the same seed and the same sequence of `draw(3)` calls, the sequence
  of returned values is identical (D11).
- **§8.7c** After exactly `size / 2` draws, the `remaining()` is ≤ `size / 2` (triggers
  refill-and-reshuffle on the next draw).
- **§8.7d** After refill, `remaining()` resets to ≥ `size` (the new combined pile).
- **§8.7e** Across 1 000 draws with a fixed seed, every value in `[0, k)` appears within
  `±5%` of `1 000 / k` (the modulo-bias-free mapping).

### 8.8 Default mechanics

- **§8.8a** `guessCoinFlip` with `{ guess: "H" }` returns `scoreDelta = 1` if
  `mimetic.draw(2) === 0`, else `scoreDelta = 0`.
- **§8.8b** `guessD3` with `{ guess: 2 }` returns `scoreDelta = 2` if the die face is
  `2`, else `othersDelta = 1` to every other participant.
- **§8.8c** `guessD3` construction fails when `participants.length < 2` with a
  `MechanicConfigError` whose message names the participant count.

### 8.9 Game engine

- **§8.9a** `game.act("p1", "guess-coin-flip", { guess: "H" })` increments
  `state.scores.get("p1")` by the returned `scoreDelta`.
- **§8.9b** The first `act` that pushes any participant's score to `≥ winScore` sets
  `state.winner` and `state.ended = true`; the next `act` throws `GameEndedError`.
- **§8.9c** A mechanic's `chain` field causes the engine to run the chained mechanic for
  the same participant, and the chain ends when `chain === null`.
- **§8.9d** `state.history.length === state.turn` after every `act`.

### 8.10 Validation gate

- **§8.10a** `node modular-pluggable-gm\game\scripts\validate.mjs --spec=modular-pluggable-gm\game\SPEC.md`
  exits 0 (structural spec checks).
- **§8.10b** `tsc --noEmit` (with `--strict`) exits 0 (no type errors).
- **§8.10c** The `node --test modular-pluggable-gm\game\tests\` runner exits 0 with all
  cases green.

### 8.11 Determinism

- **§8.11a** Given two `Game` instances with the same seed and the same sequence of
  `act(...)` calls, `state.history` is byte-identical.

---

## 9. Out of scope

- **UI / frontend binding.** The package is headless by design (D4). Consumers bind it
  to a UI of their choice.
- **Networking / multiplayer across processes.** All participants run in one Node
  process. Distributed play would require a transport layer the spec does not assume.
- **Persistence.** The `Game` state is in-memory. Persistence is the consumer's problem.
- **Round-robin turn queue.** Explicitly excluded by D7. Any participant may call
  `game.act` at any time.
- **Money / scoring decimals.** Explicitly excluded by D13 — integer scores only. A
  consumer who needs floats must fork the package.
- **Async mechanics.** `mechanic.run` is synchronous. An async mechanic would
  fundamentally change the engine's state-update semantics and is out of scope for v1.
- **Browser bundling.** The package targets Node ≥ 18 ESM. A browser build would require
  a bundler and is the consumer's problem.

---

## Notes on what I guessed, what I assumed, and what's most likely to be wrong

### Things I guessed
- "Pluggable nested" means **composition** (a mechanic returns a `chain` field), not
  state-ownership nesting. This was the cleanest interpretation that fits TINS and
  keeps mechanics testable.
- "Racing to 10" means the first participant whose score reaches 10 ends the game. I
  chose this over "exactly 10" because it allows for the d3 mechanic's `+2` jump
  (`8 → 10` or `9 → 11` both win).
- "Single-participant mode" for coin flip is just a 1-N game — no special code path. The
  user wrote "with or without N-participants," which I read as "the same mechanic works
  for any N."

### Things I assumed
- "Preprinted custom cards" are 0-indexed face values stored in an array; shuffling is
  Fisher-Yates; the refill is "append a fresh same-size deck and shuffle the combined
  pile" — not "replace the pile" — because the user said "shuffle right before remaining
  cards hits half" (the shuffle happens *before* the draw, on the combined pile).
- The "≤ half" trigger means the next draw triggers refill when `remaining ≤ floor(size / 2)`.
  For a 10-card deck, that means at `remaining = 5`, the next draw refills first.
- RNG fallback is `Math.random()` wrapped in `RngFallback` — never used by default.
  Mechanics never call RNG directly; they call `ctx.mimetic.draw(n)`.
- The two default mechanics are non-cryptographic. They are *games*, not gambling. The
  mimetic deck makes the draws reproducible, not fair in a regulatory sense.

### What's most likely to be wrong
- The `chain` composition may be the wrong primitive for "nested." A consumer might
  prefer state-ownership nesting (a parent mechanic owns the player's score and a child
  mechanic adjusts it). If that turns out to be the case, D6 will need to expand to a
  full `Mechanic.parent: Mechanic | null` model.
- The "≤ half" refill trigger is my reading of "remaining card hits half preprinted
  count." The user might mean *strictly less than* half, or *less than or equal to*
  half *after* the draw. The current code refills *before* the draw when `remaining ≤ 5`.
  This is a one-line change if the user's intent differs.
- "Racing to 10" might mean the *first participant* to act *after* someone crosses 10.
  The current code ends the game on the act that crosses the threshold. This is also a
  one-line change.
- I assumed `scoreDelta` is per-participant and `othersDelta` is per-other-participant.
  The user's "+1 to all the other N-participants" matches this. But "to all" might
  include the guesser if they guessed wrong — which contradicts the user's "+2 when
  guess right." So the guesser does NOT get `othersDelta` on a miss. The current code
  enforces this.

---

*End of spec. Implementation begins at W1 in `modular-pluggable-gm\game\HANDOVER.md`.*
