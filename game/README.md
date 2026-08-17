# modular-pluggable-gm

A headless TypeScript library for **pluggable, N-participant, mimetic-by-default
games**. Mechanics are registered at construction; the mimetic toolkit replaces RNG
with preprinted custom card decks by default. Comes with two default mechanics: *guess
the coin flip* and *guess the d3 die*.

> **Methodology:** TINS (There Is No Source). The canonical spec is
> [`modular-pluggable-gm\game\SPEC.md`](./SPEC.md) — defects are fixed by editing the
> spec, never by patching generated code.

---

## Install

The package is a sibling of `modular-pluggable-gm\tins-kit\` and is consumed by an in-tree
CLI demo. Once published to npm it will be available as `@pluggable-gm/core`; until
then, point your `tsconfig.json` at `modular-pluggable-gm\game\src\` or copy the folder.

```bash
git clone <repo>
cd modular-pluggable-gm
npm install --prefix modular-pluggable-gm/game
```

## Quick start

```ts
import {
  Game,
  ReshuffleDeck,
  guessCoinFlip,
  guessD3,
} from '@pluggable-gm/core';

const game = new Game({
  mechanics: [guessCoinFlip, guessD3],
  participants: [
    { id: 'alice', name: 'Alice' },
    { id: 'bob',   name: 'Bob'   },
    { id: 'carol', name: 'Carol' },
  ],
  mimetic: new ReshuffleDeck({ size: 10, seed: 42 }),
  winScore: 10,
});

// Alice guesses heads.
game.act('alice', 'guess-coin-flip', { guess: 'H' });
// Bob guesses the d3 lands on 2.
game.act('bob', 'guess-d3', { guess: 2 });
// Carol guesses heads.
game.act('carol', 'guess-coin-flip', { guess: 'H' });

console.log(game.state);
```

## What's in the box

### The mimetic toolkit (`modular-pluggable-gm\game\src\mimetic\`)

A `MimeticSystem` is anything with a `draw(maxExclusive)` method that returns an
integer in `[0, maxExclusive)`. The default is `ReshuffleDeck({ size: 10, seed? })` —
a 10-card d10 deck that **appends a fresh deck and reshuffles** when the remaining
cards hit half the original deck size (≤ 5 cards triggers the refill on the next
draw).

```ts
import { ReshuffleDeck, RngFallback } from '@pluggable-gm/core';

const mimetic = new ReshuffleDeck({ size: 10, seed: 42 });
mimetic.draw(3);   // 0, 1, or 2 — derived from the top card's face value
mimetic.peek();    // inspect without consuming
mimetic.remaining(); // cards left before the next refill triggers

// Opt-in RNG fallback (NOT the default):
const rng = new RngFallback();
rng.draw(6);       // Math.random()-based, non-deterministic
```

### The mechanic registry (`modular-pluggable-gm\game\src\mechanics\`)

A mechanic is `{ id, label, inputSchema, run }`. Register any number of them on the
`Game`:

```ts
const myMechanic = {
  id: 'guess-d6',
  label: 'Guess a d6',
  inputSchema: simpleInputSchema<{ guess: number }>((input): input is { guess: number } =>
    typeof input?.guess === 'number' && input.guess >= 1 && input.guess <= 6
  ),
  run(ctx, input) {
    const face = ctx.mimetic.draw(6) + 1; // [0,6) → [1,6]
    return {
      scoreDelta: input.guess === face ? 3 : -1, // wait, -1 is invalid! see below
      data: { face },
    };
  },
};
```

### Nested mechanics (composition)

A mechanic's `run` can return an `Outcome` with a `chain` field. The engine then runs
the chained mechanic **for the same participant, immediately**:

```ts
const compound: Mechanic = {
  id: 'coin-then-d3',
  label: 'Coin then d3',
  inputSchema: simpleInputSchema<{ coin: 'H' | 'T'; d3: 1 | 2 | 3 }>(...),
  run(ctx, input) {
    return {
      scoreDelta: 0,
      chain: { mechanicId: 'guess-coin-flip', input: { guess: input.coin } },
    };
  },
};
```

This is the **pluggable nested** contract: any mechanic can compose any other
mechanic without the engine knowing the chain at registration time.

### N-participant free interaction

There is no turn queue. Any caller can invoke `game.act(...)` for any participant at
any time. The first participant whose score crosses `winScore` ends the game.

```ts
game.act('alice', 'guess-coin-flip', { guess: 'H' });  // turn 1
game.act('bob',   'guess-coin-flip', { guess: 'T' });  // turn 2
game.act('alice', 'guess-d3',        { guess: 3 });    // turn 3
```

## The two default mechanics

| Mechanic | Input | Reward | Others | Notes |
|---|---|---|---|---|
| `guessCoinFlip` | `{ guess: 'H' \| 'T' }` | `+1` if correct, `+0` otherwise | none | Works for any N (including 1) |
| `guessD3` | `{ guess: 1 \| 2 \| 3 }` | `+2` if correct | `+1` to all others on miss | Requires N ≥ 2; throws `MechanicConfigError` otherwise |

Both reach `winScore` (default 10). The first participant to cross the threshold
wins.

## Run the CLI demo

```bash
npm run build
node modular-pluggable-gm/game/dist/examples/cli-demo.js
```

Output is deterministic (seeded `ReshuffleDeck({ size: 10, seed: 42 })`).

## Run the tests

```bash
npm run test
```

This runs `tsc` first (to compile the tests), then `node --test` against the
built output. 66 cases across 6 files.

## Run the validator

```bash
npm run validate
# or directly:
node modular-pluggable-gm/game/scripts/validate.mjs --spec=modular-pluggable-gm/game/SPEC.md
```

## Run the full gate (typecheck + tests + spec validation)

```bash
npm run gate
```

All three must exit 0 before any commit.

## Project layout

```
modular-pluggable-gm/game/
├── SPEC.md                   ← the source of truth (TINS)
├── AGENTS.md                 ← 1-page LLM onboarding
├── HANDOVER.md               ← W-queue + state + gotchas
├── README.md                 ← this file
├── BUILDER-DECISIONS-REVIEW.md ← why each D was made
├── package.json              ← pinned deps (kit's pinned-deps pattern)
├── tsconfig.json             ← strict ESM, Node ≥ 18
├── .gitignore                ← kit's recommended ignores
├── src/
│   ├── index.ts              ← public surface (D14)
│   ├── core/                 ← Game + Participant + Outcome + errors
│   ├── mechanics/            ← Mechanic contract + 2 default mechanics
│   └── mimetic/              ← CustomDeck + ReshuffleDeck + RngFallback
├── tests/                    ← node:test, 6 files, ≥ 30 cases
├── examples/
│   └── cli-demo.ts           ← runnable demo
└── scripts/
    └── validate.mjs          ← zero-dep spec validator
```

## Standing rules

1. The mimetic system is the only source of randomness. No `Math.random()` in the
   engine. (D8.)
2. Scores are non-negative integers. (D13.)
3. Strict TypeScript. No `any`, no `// @ts-ignore`. (D16.)
4. Tests are `node:test`. No Jest. (D12.)
5. The validator must exit 0 before any commit. (D3.)

## License

MIT.
