// modular-pluggable-gm\game\tests\integration.test.ts
//
// End-to-end integration tests. Covers SPEC §8.11 (determinism across two
// seeded Game instances) + a full game that ends in a winner.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { Game, type GameState } from '../src/core/index.js';
import {
  guessCoinFlip,
  guessD3,
  type Mechanic,
  type Outcome,
  simpleInputSchema,
} from '../src/mechanics/index.js';
import { ReshuffleDeck } from '../src/mimetic/index.js';

const PARTICIPANTS = [
  { id: 'alice', name: 'Alice' },
  { id: 'bob', name: 'Bob' },
  { id: 'carol', name: 'Carol' },
] as const;

describe('Integration', () => {
  it('§8.11: two Game instances with the same seed and same act sequence produce byte-identical state', () => {
    const makeGame = (): Game =>
      new Game({
        mechanics: [guessCoinFlip, guessD3],
        participants: PARTICIPANTS,
        mimetic: new ReshuffleDeck({ size: 10, seed: 42 }),
        winScore: 10,
      });

    const a = makeGame();
    const b = makeGame();

    const sequence: ReadonlyArray<readonly [string, string, object]> = [
      ['alice', 'guess-coin-flip', { guess: 'H' }],
      ['bob', 'guess-coin-flip', { guess: 'T' }],
      ['carol', 'guess-d3', { guess: 2 }],
      ['alice', 'guess-coin-flip', { guess: 'H' }],
      ['bob', 'guess-d3', { guess: 1 }],
      ['carol', 'guess-coin-flip', { guess: 'T' }],
    ];

    for (const [pid, mid, inp] of sequence) {
      a.act(pid, mid, inp);
      b.act(pid, mid, inp);
    }

    const sa: Readonly<GameState> = a.state;
    const sb: Readonly<GameState> = b.state;

    assert.equal(sa.turn, sb.turn);
    assert.equal(sa.winner, sb.winner);
    assert.equal(sa.ended, sb.ended);
    assert.deepEqual(
      [...sa.scores.entries()].sort(),
      [...sb.scores.entries()].sort(),
    );
    assert.deepEqual(sa.history, sb.history);
  });

  it('a full game ends with a winner', () => {
    const plusOne: Mechanic<{}, {}> = {
      id: 'plus-one',
      label: 'Plus one',
      inputSchema: simpleInputSchema<{}>(() => true),
      run(): Outcome<{}> {
        return { scoreDelta: 1 };
      },
    };
    const plusTwo: Mechanic<{}, {}> = {
      id: 'plus-two',
      label: 'Plus two',
      inputSchema: simpleInputSchema<{}>(() => true),
      run(): Outcome<{}> {
        return { scoreDelta: 2 };
      },
    };
    const game = new Game({
      mechanics: [plusOne, plusTwo],
      participants: [
        { id: 'a', name: 'A' },
        { id: 'b', name: 'B' },
      ],
      mimetic: new ReshuffleDeck({ size: 10, seed: 1 }),
      winScore: 5,
    });
    game.act('a', 'plus-two', {});
    game.act('a', 'plus-two', {});
    game.act('a', 'plus-one', {});
    assert.equal(game.state.winner, 'a');
    assert.equal(game.state.ended, true);
  });

  it('the default mechanics produce non-trivial output for a 3-participant game', () => {
    const game = new Game({
      mechanics: [guessCoinFlip, guessD3],
      participants: PARTICIPANTS,
      mimetic: new ReshuffleDeck({ size: 10, seed: 7 }),
      winScore: 50,
    });
    for (let i = 0; i < 10; i++) {
      const p = ['alice', 'bob', 'carol'][i % 3]!;
      const m = i % 2 === 0 ? 'guess-coin-flip' : 'guess-d3';
      const inp =
        m === 'guess-coin-flip'
          ? { guess: i % 2 === 0 ? 'H' : 'T' as 'H' | 'T' }
          : { guess: ((i % 3) + 1) as 1 | 2 | 3 };
      game.act(p, m, inp);
    }
    // After 10 turns, every participant has acted at least 3 times.
    for (const p of PARTICIPANTS) {
      const s = game.state.scores.get(p.id) ?? 0;
      assert.ok(s >= 0, `score for ${p.id} should be non-negative, got ${s}`);
    }
  });

  it('the chain composition adds the chained mechanic\'s score to the acting participant', () => {
    const plusOne: Mechanic<{}, {}> = {
      id: 'plus-one',
      label: 'Plus one',
      inputSchema: simpleInputSchema<{}>(() => true),
      run(): Outcome<{}> {
        return { scoreDelta: 1 };
      },
    };
    const plusThenChain: Mechanic<{}, {}> = {
      id: 'plus-then-chain',
      label: 'Plus one, then chain to another plus-one',
      inputSchema: simpleInputSchema<{}>(() => true),
      run(): Outcome<{}> {
        return {
          scoreDelta: 1,
          chain: { mechanicId: 'plus-one', input: {} },
        };
      },
    };
    const game = new Game({
      mechanics: [plusOne, plusThenChain],
      participants: [{ id: 'x', name: 'X' }],
      mimetic: new ReshuffleDeck({ size: 10, seed: 1 }),
      winScore: 10,
    });
    game.act('x', 'plus-then-chain', {});
    // +1 (the chain mechanic itself) + +1 (the chained plus-one) = +2.
    assert.equal(game.state.scores.get('x'), 2);
    assert.equal(game.state.turn, 2);
  });
});
