// modular-pluggable-gm\game\src\mimetic\reshuffle-deck.ts
//
// The default `MimeticSystem`: a `ReshuffleDeck` that mimics a die by drawing
// from a 10-card deck, appending a fresh deck and reshuffling the combined
// pile when the remaining cards hit half the deck size.
//
// Algorithm: SPEC §4.3.2.

import { CustomDeck } from './deck.js';
import {
  InvalidDrawRangeError,
  type MimeticSystem,
} from './types.js';

/**
 * Options for `ReshuffleDeck`.
 */
export interface ReshuffleDeckOptions {
  /**
   * Cards per deck. The default is `10` (a d10). Must be a positive integer.
   */
  readonly size?: number;

  /**
   * RNG seed for deterministic draws (D11). When omitted, behaviour is
   * functional but non-deterministic.
   */
  readonly seed?: number;
}

/**
 * The default `MimeticSystem`. Mimics a die by drawing from a `size`-card deck.
 *
 * Refill trigger (D10): when `remaining ≤ floor(size / 2)`, the next `draw`
 * first appends a fresh same-size deck to the pile, Fisher-Yates shuffles the
 * *combined* pile, then pops.
 *
 * Mapping (D9): the popped face value `f ∈ [0, size)` is mapped to
 * `Math.floor(f * maxExclusive / size)` — the modulo-bias-free bucket mapping.
 */
export class ReshuffleDeck implements MimeticSystem {
  public readonly size: number;
  public readonly seed: number;
  private pile: number[];
  private rngState: number;

  public constructor(options: ReshuffleDeckOptions = {}) {
    const size = options.size ?? 10;
    if (!Number.isInteger(size) || size < 1) {
      throw new Error(
        `ReshuffleDeck: size must be a positive integer, got ${size}`,
      );
    }
    const seed = options.seed ?? Date.now();
    if (!Number.isFinite(seed)) {
      throw new Error(
        `ReshuffleDeck: seed must be a finite number, got ${seed}`,
      );
    }
    this.size = size;
    this.seed = seed;
    this.rngState = seed >>> 0;
    this.pile = CustomDeck.fresh(size).shuffle((n) => this.nextRng(n));
  }

  /**
   * Map a face value in `[0, size)` to a bucket in `[0, maxExclusive)`.
   *
   * The mapping `Math.floor(f * k / size)` is the standard bias-free bucket
   * mapping (D9 in SPEC): each bucket has either `floor(size / k)` or
   * `ceil(size / k)` cards when `k ≤ size`.
   */
  public draw(maxExclusive: number): number {
    if (!Number.isInteger(maxExclusive) || maxExclusive < 1) {
      throw new InvalidDrawRangeError(maxExclusive);
    }
    // Refill trigger: when remaining ≤ floor(size / 2) (D10).
    if (this.pile.length <= Math.floor(this.size / 2)) {
      this.refillAndShuffle();
    }
    const face = this.pile.pop();
    if (typeof face !== 'number') {
      // The refill above guarantees the pile is non-empty here. This branch is
      // defensive — if a subclass overrides `refillAndShuffle`, it must keep
      // the pile non-empty.
      throw new Error('ReshuffleDeck.draw: pile is empty after refill');
    }
    return Math.floor((face * maxExclusive) / this.size);
  }

  public peek(): number | null {
    const top = this.pile[this.pile.length - 1];
    return typeof top === 'number' ? top : null;
  }

  public remaining(): number {
    return this.pile.length;
  }

  public reset(): void {
    this.rngState = this.seed >>> 0;
    this.pile = CustomDeck.fresh(this.size).shuffle((n) => this.nextRng(n));
  }

  /**
   * Append a fresh deck to the pile and Fisher-Yates shuffle the combined
   * pile. Called from `draw` when the trigger fires.
   */
  private refillAndShuffle(): void {
    const fresh = CustomDeck.fresh(this.size);
    this.pile.push(...fresh.values());
    // In-place Fisher-Yates on the combined pile.
    for (let i = this.pile.length - 1; i > 0; i--) {
      const j = this.nextRng(i + 1); // [0, i+1) → [0, i]
      const a = this.pile[i] as number;
      const b = this.pile[j] as number;
      this.pile[i] = b;
      this.pile[j] = a;
    }
  }

  /**
   * Inlined mulberry32 PRNG — zero-dep (D12/D4). Returns a float in `[0, 1)`.
   * Public so a test can verify determinism; private callers should use
   * `nextRng(n)` which wraps this.
   */
  private nextFloat(): number {
    let t = (this.rngState = (this.rngState + 0x6d2b79f5) | 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /**
   * Integer in `[0, maxExclusive)`, derived from `nextFloat`.
   */
  private nextRng(maxExclusive: number): number {
    return Math.floor(this.nextFloat() * maxExclusive);
  }
}
