// modular-pluggable-gm\game\tests\core.test.ts
//
// Tests for the core `Game` engine. Covers SPEC §8.9 + §8.11 + Rule 3
// (game ends on first cross).

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  Game,
  GameEndedError,
  InvalidWinScoreError,
  UnknownMechanicError,
  UnknownParticipantError,
  NonIntegerScoreError,
  ChainDepthExceededError,
  DuplicateParticipantError,
  type Participant,
  type HistoryEntry,
} from '../src/core/index.js';
import {
  type Mechanic,
  type Outcome,
  InvalidInputError,
  simpleInputSchema,
} from '../src/mechanics/index.js';
import {
  ReshuffleDeck,
  RngFallback,
  type MimeticSystem,
} from '../src/mimetic/index.js';

const THREE_PARTICIPANTS: ReadonlyArray<Participant> = [
  { id: 'alice', name: 'Alice' },
  { id: 'bob', name: 'Bob' },
  { id: 'carol', name: 'Carol' },
];

describe('Game construction', () => {
  it('rejects a non-positive-integer winScore', () => {
    assert.throws(
      () =>
        new Game({
          mechanics: [],
          participants: THREE_PARTICIPANTS,
          mimetic: new ReshuffleDeck({ size: 10, seed: 1 }),
          winScore: 0,
        }),
      InvalidWinScoreError,
    );
    assert.throws(
      () =>
        new Game({
          mechanics: [],
          participants: THREE_PARTICIPANTS,
          mimetic: new ReshuffleDeck({ size: 10, seed: 1 }),
          winScore: -1,
        }),
      InvalidWinScoreError,
    );
    assert.throws(
      () =>
        new Game({
          mechanics: [],
          participants: THREE_PARTICIPANTS,
          mimetic: new ReshuffleDeck({ size: 10, seed: 1 }),
          winScore: 1.5,
        }),
      InvalidWinScoreError,
    );
  });

  it('rejects duplicate participant ids', () => {
    assert.throws(
      () =>
        new Game({
          mechanics: [],
          participants: [
            { id: 'a', name: 'A' },
            { id: 'a', name: 'A again' },
          ],
          mimetic: new ReshuffleDeck({ size: 10, seed: 1 }),
        }),
      DuplicateParticipantError,
    );
  });

  it('uses ReshuffleDeck(10) as the default mimetic system', () => {
    const game = new Game({
      mechanics: [],
      participants: THREE_PARTICIPANTS,
    });
    assert.ok(game.state.mimetic instanceof ReshuffleDeck);
  });

  it('initialises scores to 0, turn to 0, history to [], winner to null, ended to false', () => {
    const game = new Game({
      mechanics: [],
      participants: THREE_PARTICIPANTS,
    });
    for (const p of THREE_PARTICIPANTS) {
      assert.equal(game.state.scores.get(p.id), 0);
    }
    assert.equal(game.state.turn, 0);
    assert.equal(game.state.history.length, 0);
    assert.equal(game.state.winner, null);
    assert.equal(game.state.ended, false);
  });

  it('state is a snapshot — mutating it does not affect the game', () => {
    const game = new Game({
      mechanics: [],
      participants: THREE_PARTICIPANTS,
    });
    const snap = game.state;
    (snap.scores as Map<string, number>).set('alice', 999);
    assert.equal(game.state.scores.get('alice'), 0);
  });
});

describe('Game.act (SPEC §8.9)', () => {
  // A trivial mechanic that always grants +1.
  const plusOne: Mechanic<{}, { delta: number }> = {
    id: 'plus-one',
    label: 'Plus one',
    inputSchema: simpleInputSchema<{}>(() => true),
    run(_ctx, _input): Outcome<{ delta: number }> {
      return { scoreDelta: 1, data: { delta: 1 } };
    },
  };

  it('§8.9a: act increments the score by scoreDelta', () => {
    const game = new Game({
      mechanics: [plusOne],
      participants: [{ id: 'x', name: 'X' }],
      mimetic: new ReshuffleDeck({ size: 10, seed: 1 }),
      winScore: 10,
    });
    game.act('x', 'plus-one', {});
    assert.equal(game.state.scores.get('x'), 1);
    game.act('x', 'plus-one', {});
    assert.equal(game.state.scores.get('x'), 2);
  });

  it('§8.9b: first act that crosses winScore ends the game; next act throws GameEndedError', () => {
    const game = new Game({
      mechanics: [plusOne],
      participants: [
        { id: 'a', name: 'A' },
        { id: 'b', name: 'B' },
      ],
      mimetic: new ReshuffleDeck({ size: 10, seed: 1 }),
      winScore: 3,
    });
    game.act('a', 'plus-one', {});
    game.act('a', 'plus-one', {});
    game.act('a', 'plus-one', {});
    assert.equal(game.state.ended, true);
    assert.equal(game.state.winner, 'a');
    assert.throws(() => game.act('a', 'plus-one', {}), GameEndedError);
  });

  it('throws UnknownParticipantError on bad participant id', () => {
    const game = new Game({
      mechanics: [plusOne],
      participants: [{ id: 'x', name: 'X' }],
      mimetic: new ReshuffleDeck({ size: 10, seed: 1 }),
    });
    assert.throws(() => game.act('nobody', 'plus-one', {}), UnknownParticipantError);
  });

  it('throws UnknownMechanicError on bad mechanic id', () => {
    const game = new Game({
      mechanics: [plusOne],
      participants: [{ id: 'x', name: 'X' }],
      mimetic: new ReshuffleDeck({ size: 10, seed: 1 }),
    });
    assert.throws(() => game.act('x', 'no-such-mechanic', {}), UnknownMechanicError);
  });

  it('throws InvalidInputError on input that fails schema', () => {
    const picky: Mechanic<{ n: number }, {}> = {
      id: 'picky',
      label: 'Picky',
      inputSchema: simpleInputSchema<{ n: number }>(
        (input): input is { n: number } =>
          typeof input === 'object' && input !== null && 'n' in input &&
          typeof (input as { n: unknown }).n === 'number',
      ),
      run(): Outcome<{}> {
        return { scoreDelta: 0 };
      },
    };
    const game = new Game({
      mechanics: [picky],
      participants: [{ id: 'x', name: 'X' }],
      mimetic: new ReshuffleDeck({ size: 10, seed: 1 }),
    });
    assert.throws(
      () => game.act('x', 'picky', { n: 'not a number' }),
      (err: unknown) => err instanceof InvalidInputError,
    );
  });

  it('throws NonIntegerScoreError on non-integer scoreDelta', () => {
    const fractional: Mechanic<{}, {}> = {
      id: 'fractional',
      label: 'Fractional',
      inputSchema: simpleInputSchema<{}>(() => true),
      run(): Outcome<{}> {
        return { scoreDelta: 0.5 };
      },
    };
    const game = new Game({
      mechanics: [fractional],
      participants: [{ id: 'x', name: 'X' }],
      mimetic: new ReshuffleDeck({ size: 10, seed: 1 }),
    });
    assert.throws(() => game.act('x', 'fractional', {}), NonIntegerScoreError);
  });

  it('§8.9c: chain bottoms out at chain === null', () => {
    let count = 0;
    const looping: Mechanic<{}, {}> = {
      id: 'looping',
      label: 'Loop until chain stops',
      inputSchema: simpleInputSchema<{}>(() => true),
      run(_ctx): Outcome<{}> {
        count++;
        if (count < 3) {
          return { scoreDelta: 0, chain: { mechanicId: 'looping', input: {} } };
        }
        return { scoreDelta: 0 };
      },
    };
    const game = new Game({
      mechanics: [looping],
      participants: [{ id: 'x', name: 'X' }],
      mimetic: new ReshuffleDeck({ size: 10, seed: 1 }),
      winScore: 10,
    });
    game.act('x', 'looping', {});
    assert.equal(count, 3);
  });

  it('throws ChainDepthExceededError when a self-referencing mechanic loops forever', () => {
    const infinite: Mechanic<{}, {}> = {
      id: 'infinite',
      label: 'Infinite',
      inputSchema: simpleInputSchema<{}>(() => true),
      run(): Outcome<{}> {
        return { scoreDelta: 0, chain: { mechanicId: 'infinite', input: {} } };
      },
    };
    const game = new Game({
      mechanics: [infinite],
      participants: [{ id: 'x', name: 'X' }],
      mimetic: new ReshuffleDeck({ size: 10, seed: 1 }),
      winScore: 10,
    });
    assert.throws(() => game.act('x', 'infinite', {}), ChainDepthExceededError);
  });

  it('§8.9d: history.length === turn after every act', () => {
    const game = new Game({
      mechanics: [plusOne],
      participants: [
        { id: 'a', name: 'A' },
        { id: 'b', name: 'B' },
      ],
      mimetic: new ReshuffleDeck({ size: 10, seed: 1 }),
      winScore: 100,
    });
    for (let i = 0; i < 7; i++) {
      game.act('a', 'plus-one', {});
      assert.equal(game.state.history.length, game.state.turn);
    }
  });

  it('N-participant free interaction: any participant can act at any time (D7)', () => {
    const game = new Game({
      mechanics: [plusOne],
      participants: [
        { id: 'a', name: 'A' },
        { id: 'b', name: 'B' },
        { id: 'c', name: 'C' },
      ],
      mimetic: new ReshuffleDeck({ size: 10, seed: 1 }),
      winScore: 100,
    });
    game.act('b', 'plus-one', {});
    game.act('a', 'plus-one', {});
    game.act('c', 'plus-one', {});
    game.act('a', 'plus-one', {});
    assert.equal(game.state.scores.get('a'), 2);
    assert.equal(game.state.scores.get('b'), 1);
    assert.equal(game.state.scores.get('c'), 1);
  });

  it('othersDelta applies to every participant except the actor', () => {
    const give: Mechanic<{ amount: number }, {}> = {
      id: 'give',
      label: 'Give to others',
      inputSchema: simpleInputSchema<{ amount: number }>(
        (input): input is { amount: number } =>
          typeof input === 'object' && input !== null && 'amount' in input &&
          typeof (input as { amount: unknown }).amount === 'number',
      ),
      run(_ctx, input): Outcome<{}> {
        return { scoreDelta: 0, othersDelta: input.amount };
      },
    };
    const game = new Game({
      mechanics: [give],
      participants: [
        { id: 'a', name: 'A' },
        { id: 'b', name: 'B' },
        { id: 'c', name: 'C' },
      ],
      mimetic: new ReshuffleDeck({ size: 10, seed: 1 }),
      winScore: 100,
    });
    game.act('a', 'give', { amount: 3 });
    assert.equal(game.state.scores.get('a'), 0);
    assert.equal(game.state.scores.get('b'), 3);
    assert.equal(game.state.scores.get('c'), 3);
  });
});

describe('Game history', () => {
  const plusOne: Mechanic<{}, { delta: number }> = {
    id: 'plus-one',
    label: 'Plus one',
    inputSchema: simpleInputSchema<{}>(() => true),
    run(_ctx, _input): Outcome<{ delta: number }> {
      return { scoreDelta: 1, data: { delta: 1 } };
    },
  };

  it('each history entry has turn, participantId, mechanicId, scoreDelta, totalScore', () => {
    const game = new Game({
      mechanics: [plusOne],
      participants: [{ id: 'x', name: 'X' }],
      mimetic: new ReshuffleDeck({ size: 10, seed: 1 }),
      winScore: 10,
    });
    game.act('x', 'plus-one', {});
    const entry = game.state.history[0] as HistoryEntry;
    assert.equal(entry.turn, 1);
    assert.equal(entry.participantId, 'x');
    assert.equal(entry.mechanicId, 'plus-one');
    assert.equal(entry.scoreDelta, 1);
    assert.equal(entry.totalScore, 1);
  });
});

describe('MimeticSystem injection', () => {
  it('a RngFallback is honoured when passed in', () => {
    const game = new Game({
      mechanics: [],
      participants: [{ id: 'x', name: 'X' }],
      mimetic: new RngFallback(),
    });
    assert.ok(game.state.mimetic instanceof RngFallback);
  });

  it('a custom MimeticSystem is honoured', () => {
    const stub: MimeticSystem = {
      draw: (_max) => 0,
      peek: () => 0,
      remaining: () => 100,
      reset: () => undefined,
    };
    const game = new Game({
      mechanics: [],
      participants: [{ id: 'x', name: 'X' }],
      mimetic: stub,
    });
    assert.equal(game.state.mimetic, stub);
  });
});
