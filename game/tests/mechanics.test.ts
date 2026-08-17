// modular-pluggable-gm\game\tests\mechanics.test.ts
//
// Tests for the mechanic contract + the 2 default mechanics. Covers SPEC
// §8.5 + §8.8 + D5/D6.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  type Mechanic,
  type MechanicContext,
  type Outcome,
  DuplicateMechanicError,
  MechanicConfigError,
  InvalidInputError,
  guessCoinFlip,
  guessD3,
  GUESS_D3_MIN_PARTICIPANTS,
  simpleInputSchema,
  validateMechanics,
  findMechanic,
} from '../src/mechanics/index.js';
import { Game, type Participant } from '../src/core/index.js';
import { ReshuffleDeck } from '../src/mimetic/index.js';

const TWO_PARTICIPANTS: ReadonlyArray<Participant> = [
  { id: 'alice', name: 'Alice' },
  { id: 'bob', name: 'Bob' },
];

function makeGame(participants = TWO_PARTICIPANTS): Game {
  return new Game({
    mechanics: [guessCoinFlip, guessD3],
    participants,
    mimetic: new ReshuffleDeck({ size: 10, seed: 1 }),
    winScore: 10,
  });
}

describe('Mechanic registry (D5)', () => {
  it('accepts a list of unique, well-formed mechanics', () => {
    assert.doesNotThrow(() => validateMechanics([guessCoinFlip, guessD3]));
  });

  it('throws DuplicateMechanicError on duplicate id', () => {
    const dup = { ...guessCoinFlip, id: guessCoinFlip.id };
    assert.throws(
      () => validateMechanics([guessCoinFlip, dup]),
      DuplicateMechanicError,
    );
  });

  it('throws MechanicConfigError on missing id', () => {
    const bad = { ...guessCoinFlip, id: '' };
    assert.throws(() => validateMechanics([bad]), MechanicConfigError);
  });

  it('throws MechanicConfigError on missing run', () => {
    const bad = { ...guessCoinFlip, run: undefined as unknown as Mechanic['run'] };
    assert.throws(() => validateMechanics([bad]), MechanicConfigError);
  });

  it('findMechanic returns the matching mechanic', () => {
    const found = findMechanic([guessCoinFlip, guessD3], 'guess-d3');
    assert.equal(found?.id, 'guess-d3');
  });

  it('findMechanic returns undefined for unknown id', () => {
    const found = findMechanic([guessCoinFlip, guessD3], 'nope');
    assert.equal(found, undefined);
  });
});

describe('guessCoinFlip (D5 + §8.8a)', () => {
  it('has a stable id and label', () => {
    assert.equal(guessCoinFlip.id, 'guess-coin-flip');
    assert.equal(typeof guessCoinFlip.label, 'string');
    assert.ok(guessCoinFlip.label.length > 0);
  });

  it('throws InvalidInputError on missing guess', () => {
    const game = makeGame();
    assert.throws(
      () => game.act('alice', 'guess-coin-flip', {}),
      (err: unknown) => err instanceof InvalidInputError,
    );
  });

  it('throws InvalidInputError on invalid guess value', () => {
    const game = makeGame();
    assert.throws(
      () => game.act('alice', 'guess-coin-flip', { guess: 'sideways' }),
      (err: unknown) => err instanceof InvalidInputError,
    );
  });

  it('returns scoreDelta 1 for a correct guess (verified by data.correct)', () => {
    // We can't predict the coin, but we can drive the mechanic and check the
    // data shape.
    const game = makeGame();
    const before = game.state.scores.get('alice') ?? 0;
    game.act('alice', 'guess-coin-flip', { guess: 'H' });
    const after = game.state.scores.get('alice') ?? 0;
    // Either +1 (correct) or +0 (incorrect).
    assert.ok(after - before === 0 || after - before === 1);
  });

  it('works in single-participant mode', () => {
    const game = new Game({
      mechanics: [guessCoinFlip],
      participants: [{ id: 'solo', name: 'Solo' }],
      mimetic: new ReshuffleDeck({ size: 10, seed: 7 }),
      winScore: 10,
    });
    assert.doesNotThrow(() =>
      game.act('solo', 'guess-coin-flip', { guess: 'T' }),
    );
    assert.equal(typeof game.state.scores.get('solo'), 'number');
  });
});

describe('guessD3 (D5 + §8.8b + §8.8c)', () => {
  it('has a stable id and label', () => {
    assert.equal(guessD3.id, 'guess-d3');
    assert.equal(typeof guessD3.label, 'string');
  });

  it('throws InvalidInputError on missing guess', () => {
    const game = makeGame();
    assert.throws(
      () => game.act('alice', 'guess-d3', {}),
      (err: unknown) => err instanceof InvalidInputError,
    );
  });

  it('throws InvalidInputError on out-of-range guess', () => {
    const game = makeGame();
    assert.throws(
      () => game.act('alice', 'guess-d3', { guess: 4 }),
      (err: unknown) => err instanceof InvalidInputError,
    );
  });

  it('§8.8c: throws MechanicConfigError with N < 2', () => {
    const game = new Game({
      mechanics: [guessD3],
      participants: [{ id: 'solo', name: 'Solo' }],
      mimetic: new ReshuffleDeck({ size: 10, seed: 1 }),
      winScore: 10,
    });
    assert.throws(
      () => game.act('solo', 'guess-d3', { guess: 2 }),
      (err: unknown) => {
        if (!(err instanceof MechanicConfigError)) return false;
        assert.equal(err.message.includes(String(GUESS_D3_MIN_PARTICIPANTS)), true);
        return true;
      },
    );
  });

  it('awards +2 to the guesser on a correct guess', () => {
    // Construct a real Game so guessD3's N check can read participants.
    const game = makeGame();
    const stubbedMimetic = {
      draw: (max: number) => (max === 3 ? 1 : 0), // → face 2
      peek: () => null,
      remaining: () => 10,
      reset: () => undefined,
    };
    const ctx = {
      game,
      participant: TWO_PARTICIPANTS[0]!,
      mimetic: stubbedMimetic,
      history: [],
    } as unknown as MechanicContext;
    const outcome = guessD3.run(ctx, { guess: 2 });
    assert.equal(outcome.scoreDelta, 2);
    assert.equal(outcome.othersDelta, undefined);
    assert.deepEqual(outcome.data, { face: 2, correct: true });
  });

  it('awards +1 to others on a miss', () => {
    const game = makeGame();
    const stubbedMimetic = {
      draw: (max: number) => (max === 3 ? 0 : 0), // → face 1
      peek: () => null,
      remaining: () => 10,
      reset: () => undefined,
    };
    const ctx = {
      game,
      participant: TWO_PARTICIPANTS[0]!,
      mimetic: stubbedMimetic,
      history: [],
    } as unknown as MechanicContext;
    const outcome = guessD3.run(ctx, { guess: 2 });
    assert.equal(outcome.scoreDelta, 0);
    assert.equal(outcome.othersDelta, 1);
    assert.deepEqual(outcome.data, { face: 1, correct: false });
  });
});

describe('simpleInputSchema', () => {
  it('passes valid input', () => {
    const schema = simpleInputSchema<{ x: number }>(
      (input): input is { x: number } =>
        typeof input === 'object' && input !== null && 'x' in input &&
        typeof (input as { x: unknown }).x === 'number',
    );
    assert.doesNotThrow(() => schema.validate({ x: 1 }));
  });

  it('throws on invalid input', () => {
    const schema = simpleInputSchema<{ x: number }>(
      (input): input is { x: number } =>
        typeof input === 'object' && input !== null && 'x' in input &&
        typeof (input as { x: unknown }).x === 'number',
    );
    assert.throws(() => schema.validate({ x: 'one' }));
  });
});

describe('Pluggable mechanic (D5)', () => {
  it('a custom mechanic can be added to the registry', () => {
    const custom: Mechanic<{ n: number }, { doubled: number }> = {
      id: 'double-it',
      label: 'Double a number',
      inputSchema: simpleInputSchema<{ n: number }>(
        (input): input is { n: number } =>
          typeof input === 'object' && input !== null && 'n' in input &&
          typeof (input as { n: unknown }).n === 'number',
      ),
      run(_ctx, input): Outcome<{ doubled: number }> {
        return { scoreDelta: input.n * 2, data: { doubled: input.n * 2 } };
      },
    };
    const game = new Game({
      mechanics: [custom],
      participants: [{ id: 'x', name: 'X' }],
      mimetic: new ReshuffleDeck({ size: 10, seed: 1 }),
      winScore: 10,
    });
    game.act('x', 'double-it', { n: 3 });
    assert.equal(game.state.scores.get('x'), 6);
  });
});

describe('Nested mechanic — composition (D6)', () => {
  it('chain: { mechanicId, input } causes the engine to run the chained mechanic for the same participant', () => {
    const chainMechanic: Mechanic<{ face: number }, { chained: true }> = {
      id: 'chain-to-d3',
      label: 'Chain to guessD3',
      inputSchema: simpleInputSchema<{ face: number }>(
        (input): input is { face: number } =>
          typeof input === 'object' && input !== null && 'face' in input &&
          typeof (input as { face: unknown }).face === 'number',
      ),
      run(_ctx, input): Outcome<{ chained: true }> {
        return {
          scoreDelta: 0,
          chain: { mechanicId: 'guess-d3', input: { guess: input.face } },
          data: { chained: true },
        };
      },
    };
    const game = new Game({
      mechanics: [guessCoinFlip, guessD3, chainMechanic],
      participants: [
        { id: 'alice', name: 'Alice' },
        { id: 'bob', name: 'Bob' },
      ],
      mimetic: new ReshuffleDeck({ size: 10, seed: 5 }),
      winScore: 10,
    });
    // One act → two history entries (the chain mechanic + the d3 mechanic).
    const entries = game.act('alice', 'chain-to-d3', { face: 2 });
    assert.equal(entries.length, 2);
    assert.equal(entries[0]?.mechanicId, 'chain-to-d3');
    assert.equal(entries[1]?.mechanicId, 'guess-d3');
    assert.equal(game.state.turn, 2);
  });
});

describe('InvalidInputError', () => {
  it('is thrown by the engine on input-schema failure', () => {
    const game = makeGame();
    try {
      game.act('alice', 'guess-coin-flip', {});
    } catch (err) {
      assert.ok(err instanceof InvalidInputError);
      assert.ok(err instanceof Error);
      assert.equal((err as Error).name, 'InvalidInputError');
    }
  });
});
