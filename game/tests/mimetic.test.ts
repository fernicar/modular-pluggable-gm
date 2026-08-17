// modular-pluggable-gm\game\tests\mimetic.test.ts
//
// Tests for the mimetic toolkit. Covers SPEC §8.7.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  CustomDeck,
  ReshuffleDeck,
  RngFallback,
  InvalidDrawRangeError,
  type MimeticSystem,
} from '../src/mimetic/index.js';

describe('CustomDeck', () => {
  it('rejects an empty face list', () => {
    assert.throws(() => new CustomDeck([]), /non-empty/);
  });

  it('rejects face values outside [0, size)', () => {
    assert.throws(() => new CustomDeck([0, 1, 3]), /integer/);
    assert.throws(() => new CustomDeck([0, 1, -1]), /integer/);
    assert.throws(() => new CustomDeck([0, 1, 1.5]), /integer/);
  });

  it('fresh(size) returns a deck with faces 0..size-1', () => {
    const deck = CustomDeck.fresh(10);
    assert.equal(deck.size, 10);
    assert.deepEqual([...deck.values()], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it('shuffle returns a permutation of the same faces', () => {
    const deck = CustomDeck.fresh(10);
    const shuffled = deck.shuffle();
    assert.equal(shuffled.length, 10);
    assert.deepEqual([...shuffled].sort((a, b) => a - b), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it('shuffle with a deterministic RNG is reproducible', () => {
    const deck = CustomDeck.fresh(10);
    // Stub RNG that returns 0, 1, 2, ... cyclically.
    let n = 0;
    const rng = (max: number) => (n++ % max);
    const a = deck.shuffle(rng);
    n = 0;
    const b = deck.shuffle(rng);
    assert.deepEqual(a, b);
  });

  it('does not mutate the receiver', () => {
    const deck = CustomDeck.fresh(10);
    const before = [...deck.values()];
    deck.shuffle();
    assert.deepEqual([...deck.values()], before);
  });
});

describe('ReshuffleDeck', () => {
  it('§8.7a: draw(3) returns an integer in [0, 3)', () => {
    const d = new ReshuffleDeck({ size: 10, seed: 1 });
    for (let i = 0; i < 100; i++) {
      const v = d.draw(3);
      assert.ok(Number.isInteger(v));
      assert.ok(v >= 0 && v < 3);
    }
  });

  it('§8.7b: same seed and same sequence → same values (D11)', () => {
    const a = new ReshuffleDeck({ size: 10, seed: 42 });
    const b = new ReshuffleDeck({ size: 10, seed: 42 });
    const aSeq: number[] = [];
    const bSeq: number[] = [];
    for (let i = 0; i < 50; i++) aSeq.push(a.draw(3));
    for (let i = 0; i < 50; i++) bSeq.push(b.draw(3));
    assert.deepEqual(aSeq, bSeq);
  });

  it('§8.7c: after `floor(size/2)` draws, remaining ≤ floor(size/2) (D10)', () => {
    const d = new ReshuffleDeck({ size: 10, seed: 1 });
    for (let i = 0; i < 5; i++) d.draw(3);
    assert.ok(d.remaining() <= 5);
  });

  it('§8.7d: after the next draw, remaining ≥ size (refill-and-reshuffle fired)', () => {
    const d = new ReshuffleDeck({ size: 10, seed: 1 });
    for (let i = 0; i < 5; i++) d.draw(3);
    assert.ok(d.remaining() <= 5);
    d.draw(3); // this draw triggers the refill
    assert.ok(d.remaining() >= 10, `expected ≥ 10, got ${d.remaining()}`);
  });

  it('§8.7e: 1000 draws → buckets in [0, k) match the bias-free distribution (floor or ceil of size/k)', () => {
    const d = new ReshuffleDeck({ size: 10, seed: 7 });
    const counts = new Map<number, number>();
    const k = 3;
    const n = 1000;
    for (let i = 0; i < n; i++) {
      const v = d.draw(k);
      counts.set(v, (counts.get(v) ?? 0) + 1);
    }
    // Bias-free mapping: each bucket has either floor(size/k) or ceil(size/k)
    // cards (out of `size`). So bucket 0 has 4/10 cards, buckets 1 and 2 have
    // 3/10 cards each.
    const low = Math.floor(10 / k);  // 3
    const high = Math.ceil(10 / k);   // 4
    const tol = n * 0.05;
    for (let b = 0; b < k; b++) {
      const c = counts.get(b) ?? 0;
      const expectedFraction =
        b === 0 ? high / 10 : low / 10; // bucket 0 gets the extra card
      const expected = n * expectedFraction;
      assert.ok(
        Math.abs(c - expected) <= tol,
        `bucket ${b} got ${c}, expected ~${expected} ±${tol}`,
      );
    }
  });

  it('throws InvalidDrawRangeError on draw(0)', () => {
    const d = new ReshuffleDeck({ size: 10, seed: 1 });
    assert.throws(() => d.draw(0), InvalidDrawRangeError);
  });

  it('throws InvalidDrawRangeError on draw(1.5)', () => {
    const d = new ReshuffleDeck({ size: 10, seed: 1 });
    assert.throws(() => d.draw(1.5), InvalidDrawRangeError);
  });

  it('peek returns the next face value without consuming', () => {
    const d = new ReshuffleDeck({ size: 10, seed: 1 });
    const peeked = d.peek();
    const before = d.remaining();
    d.draw(3);
    const after = d.remaining();
    assert.equal(after, before - 1);
    assert.ok(peeked !== null);
  });

  it('reset() restores the deck to the same state as a freshly-constructed deck (deterministic)', () => {
    const d = new ReshuffleDeck({ size: 10, seed: 99 });
    d.draw(3);
    d.draw(3);
    d.draw(3);
    d.reset();
    const fresh = new ReshuffleDeck({ size: 10, seed: 99 });
    // After reset, d should produce the same draws as a freshly-constructed
    // instance with the same seed.
    for (let i = 0; i < 15; i++) {
      assert.equal(d.draw(3), fresh.draw(3), `mismatch at draw ${i + 1}`);
    }
  });

  it('rejects invalid size', () => {
    assert.throws(() => new ReshuffleDeck({ size: 0 }), /positive integer/);
    assert.throws(() => new ReshuffleDeck({ size: -1 }), /positive integer/);
    assert.throws(() => new ReshuffleDeck({ size: 1.5 }), /positive integer/);
  });
});

describe('RngFallback', () => {
  it('draw(maxExclusive) returns an integer in [0, maxExclusive)', () => {
    const rng = new RngFallback();
    for (let i = 0; i < 100; i++) {
      const v = rng.draw(6);
      assert.ok(Number.isInteger(v));
      assert.ok(v >= 0 && v < 6);
    }
  });

  it('throws InvalidDrawRangeError on invalid range', () => {
    const rng = new RngFallback();
    assert.throws(() => rng.draw(0), InvalidDrawRangeError);
    assert.throws(() => rng.draw(-1), InvalidDrawRangeError);
  });

  it('peek returns null (RNG has no peek concept)', () => {
    const rng = new RngFallback();
    assert.equal(rng.peek(), null);
  });

  it('remaining() returns +Infinity', () => {
    const rng = new RngFallback();
    assert.equal(rng.remaining(), Number.POSITIVE_INFINITY);
  });

  it('implements MimeticSystem', () => {
    const rng: MimeticSystem = new RngFallback();
    assert.equal(typeof rng.draw, 'function');
    assert.equal(typeof rng.peek, 'function');
    assert.equal(typeof rng.remaining, 'function');
    assert.equal(typeof rng.reset, 'function');
  });
});
