// modular-pluggable-gm\game\src\mechanics\d3-die.ts
//
// The second default mechanic: `guessD3`.
// Reward: +2 if correct, +1 to every OTHER participant on a miss.
// Requires N ≥ 2 (throws `MechanicConfigError` otherwise).
// Race to `winScore` (default 10). See SPEC §2.4.2.

import {
  type Mechanic,
  type MechanicContext,
  type Outcome,
  MechanicConfigError,
  simpleInputSchema,
} from './types.js';

export type D3Face = 1 | 2 | 3;

export interface GuessD3Input {
  readonly guess: D3Face;
}

export interface GuessD3Data {
  readonly face: D3Face;
  readonly correct: boolean;
}

export const GUESS_D3_MIN_PARTICIPANTS = 2;

/**
 * The `guessD3` mechanic.
 *
 * Draws a card via `mimetic.draw(3) + 1`: maps `[0, 3)` to `{1, 2, 3}`. On a
 * correct guess, awards `+2` to the guesser. On a miss, awards `+1` to every
 * other participant.
 *
 * Construction-time validation: requires `game.state.participants.length ≥ 2`.
 * The mechanic throws `MechanicConfigError` at the *first* `run` call when N
 * is too low (this is the cheapest place to detect it).
 */
export const guessD3: Mechanic<GuessD3Input, GuessD3Data> = {
  id: 'guess-d3',
  label: 'Guess a d3 die (1, 2, or 3)',
  inputSchema: simpleInputSchema<GuessD3Input>(
    (input): input is GuessD3Input =>
      typeof input === 'object' &&
      input !== null &&
      'guess' in input &&
      ((input as { guess: unknown }).guess === 1 ||
        (input as { guess: unknown }).guess === 2 ||
        (input as { guess: unknown }).guess === 3),
  ),
  run(ctx: MechanicContext, input: GuessD3Input): Outcome<GuessD3Data> {
    const participantCount = ctx.game.state.participants.length;
    if (participantCount < GUESS_D3_MIN_PARTICIPANTS) {
      throw new MechanicConfigError(
        'guess-d3',
        `requires at least ${GUESS_D3_MIN_PARTICIPANTS} participants, got ${participantCount}`,
      );
    }
    const draw = ctx.mimetic.draw(3);
    const face: D3Face = (draw + 1) as D3Face;
    const correct = face === input.guess;
    return correct
      ? {
          scoreDelta: 2,
          data: { face, correct: true },
        }
      : {
          scoreDelta: 0,
          othersDelta: 1,
          data: { face, correct: false },
        };
  },
};
