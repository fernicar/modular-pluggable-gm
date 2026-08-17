// modular-pluggable-gm\game\src\mimetic\types.ts
//
// The mimetic toolkit's contract. A `MimeticSystem` is anything that turns a
// call into an integer in `[0, maxExclusive)`. The default implementation
// (`ReshuffleDeck`) replaces RNG with preprinted custom card decks — see D8/D9
// in `modular-pluggable-gm\game\SPEC.md`.

/**
 * A source of "random" integers for game mechanics.
 *
 * The mimetic default (`ReshuffleDeck`) uses preprinted card decks, not RNG.
 * Mechanics MUST go through this interface — never call `Math.random()` directly.
 */
export interface MimeticSystem {
  /**
   * Pop the next card and map it to an integer in `[0, maxExclusive)`.
   *
   * Throws `InvalidDrawRangeError` if `maxExclusive < 1` or non-integer.
   */
  draw(maxExclusive: number): number;

  /**
   * Inspect the next card's face value without consuming it.
   * Returns `null` if the pile is empty (which should not happen because the
   * refill happens lazily in `draw`, but the caller might check).
   */
  peek(): number | null;

  /**
   * Cards left in the pile *before* a refill-and-reshuffle would trigger.
   * Useful for tests and for a UI overlay.
   */
  remaining(): number;

  /**
   * Restart from a fresh single-deck pile. Used by tests to reset between
   * scenarios; not normally called by application code.
   */
  reset(): void;
}

/**
 * Thrown when `draw(maxExclusive)` is called with an invalid range.
 */
export class InvalidDrawRangeError extends Error {
  public constructor(maxExclusive: number) {
    super(
      `mimetic.draw: maxExclusive must be a positive integer, got ${maxExclusive}`,
    );
    this.name = 'InvalidDrawRangeError';
  }
}
