// modular-pluggable-gm\game\src\mechanics\coin-flip.ts
//
// The first default mechanic: `guessCoinFlip`.
// Reward: +1 if correct, +0 otherwise. Race to `winScore` (default 10).
// Works for any N (including 1) — see SPEC §2.4.1.

import {
  type Mechanic,
  type MechanicContext,
  type Outcome,
  simpleInputSchema,
} from './types.js';

export type CoinSide = 'H' | 'T';

export interface GuessCoinFlipInput {
  readonly guess: CoinSide;
}

export interface GuessCoinFlipData {
  readonly coin: CoinSide;
  readonly correct: boolean;
}

/**
 * The `guessCoinFlip` mechanic.
 *
 * Draws a card via `mimetic.draw(2)`: `0 → "H"`, `1 → "T"`. Compares to the
 * guess. Awards `+1` for a correct guess.
 */
export const guessCoinFlip: Mechanic<GuessCoinFlipInput, GuessCoinFlipData> = {
  id: 'guess-coin-flip',
  label: 'Guess a coin flip (H or T)',
  inputSchema: simpleInputSchema<GuessCoinFlipInput>(
    (input): input is GuessCoinFlipInput =>
      typeof input === 'object' &&
      input !== null &&
      'guess' in input &&
      ((input as { guess: unknown }).guess === 'H' ||
        (input as { guess: unknown }).guess === 'T'),
  ),
  run(ctx: MechanicContext, input: GuessCoinFlipInput): Outcome<GuessCoinFlipData> {
    const draw = ctx.mimetic.draw(2);
    const coin: CoinSide = draw === 0 ? 'H' : 'T';
    const correct = coin === input.guess;
    return {
      scoreDelta: correct ? 1 : 0,
      data: { coin, correct },
    };
  },
};
