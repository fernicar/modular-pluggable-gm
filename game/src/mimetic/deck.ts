// modular-pluggable-gm\game\src\mimetic\deck.ts
//
// `CustomDeck` — the immutable list of preprinted card face values.
//
// A "card" is just an integer in `[0, size)`. The deck is immutable; shuffling
// returns a *new* array. This keeps the public surface honest: the deck never
// mutates under your feet.

/**
 * An immutable deck of preprinted card face values.
 *
 * Use `shuffle(rng)` to get a randomized copy; use `pop()` to draw from a pile
 * one card at a time. The face value is the card's "index" in `[0, size)`.
 *
 * The deck is the *list* of faces; the *pile* (the thing that gets popped) is a
 * `ReshuffleDeck`'s internal state — see `reshuffle-deck.ts`.
 */
export class CustomDeck {
  private readonly faces: ReadonlyArray<number>;
  public readonly size: number;

  public constructor(faces: ReadonlyArray<number>) {
    if (faces.length === 0) {
      throw new Error('CustomDeck: faces must be non-empty');
    }
    for (let i = 0; i < faces.length; i++) {
      const f = faces[i];
      if (typeof f !== 'number' || !Number.isInteger(f) || f < 0 || f >= faces.length) {
        throw new Error(
          `CustomDeck: face values must be integers in [0, ${faces.length}), got ${f} at index ${i}`,
        );
      }
    }
    this.faces = Object.freeze([...faces]);
    this.size = faces.length;
  }

  /**
   * A new deck of `size` cards with face values `0..size-1` in order.
   * The canonical starting point for `ReshuffleDeck`.
   */
  public static fresh(size: number): CustomDeck {
    if (!Number.isInteger(size) || size < 1) {
      throw new Error(`CustomDeck.fresh: size must be a positive integer, got ${size}`);
    }
    const faces: number[] = new Array<number>(size);
    for (let i = 0; i < size; i++) faces[i] = i;
    return new CustomDeck(faces);
  }

  /**
   * Read-only view of the face values, in order.
   */
  public values(): ReadonlyArray<number> {
    return this.faces;
  }

  /**
   * Return a *new* shuffled array of the face values. The receiver is unchanged.
   *
   * `rng` is a function `(maxExclusive) => integer in [0, maxExclusive)`. The
   * default argument wraps `Math.random`; for deterministic shuffles, pass a
   * seeded RNG (see `ReshuffleDeck` for the inlined mulberry32).
   */
  public shuffle(
    rng: (maxExclusive: number) => number = (n) => Math.floor(Math.random() * n),
  ): number[] {
    const out: number[] = [];
    for (let i = 0; i < this.faces.length; i++) {
      out.push(this.faces[i] as number);
    }
    // Fisher-Yates. The kit's `tins-kit\lib\patterns\` covers the algorithm; we
    // inline the textbook version because there is no upstream dependency
    // (D3 / D4 in SPEC).
    for (let i = out.length - 1; i > 0; i--) {
      const j = rng(i + 1); // [0, i+1) → [0, i]
      const a = out[i] as number;
      const b = out[j] as number;
      out[i] = b;
      out[j] = a;
    }
    return out;
  }
}
