// modular-pluggable-gm\game\src\mimetic\rng.ts
//
// `RngFallback` — the *opt-in* `Math.random()`-based `MimeticSystem`. NOT the
// default. The user said the mimetic toolkit is the default and RNG is
// optional (D8 in `modular-pluggable-gm\game\SPEC.md`). Mechanics never touch
// this directly; consumers construct one explicitly when they want RNG.

import {
  InvalidDrawRangeError,
  type MimeticSystem,
} from './types.js';

/**
 * The `Math.random()`-based `MimeticSystem`. Opt-in only.
 *
 * Use this when you want non-deterministic, non-reproducible draws — e.g. for
 * a casual game where determinism doesn't matter.
 *
 * For deterministic draws (tests, reproducible demos), use `ReshuffleDeck`
 * with a seed instead.
 */
export class RngFallback implements MimeticSystem {
  public draw(maxExclusive: number): number {
    if (!Number.isInteger(maxExclusive) || maxExclusive < 1) {
      throw new InvalidDrawRangeError(maxExclusive);
    }
    return Math.floor(Math.random() * maxExclusive);
  }

  public peek(): number | null {
    // RNG has no peek concept. Return a fresh draw that does NOT consume a
    // "card" — but we have nothing to pop. The contract is "returns the next
    // value without consuming" and RNG doesn't have that. Return `null` to
    // signal "unknown."
    return null;
  }

  public remaining(): number {
    // Infinity would be misleading; use a sentinel that downstream code can
    // recognise. `Number.POSITIVE_INFINITY` is the conventional "unbounded"
    // answer.
    return Number.POSITIVE_INFINITY;
  }

  public reset(): void {
    // Nothing to reset. RNG is stateless from the consumer's perspective.
  }
}
