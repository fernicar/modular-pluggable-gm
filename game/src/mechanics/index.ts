// modular-pluggable-gm\game\src\mechanics\index.ts
//
// Barrel for the mechanic registry + the 2 default mechanics.

export {
  type Mechanic,
  type MechanicContext,
  type MechanicInput,
  type MechanicChain,
  type Outcome,
  type InputSchema,
  InvalidInputError,
  MechanicConfigError,
  simpleInputSchema,
} from './types.js';

export {
  type MinimalMechanicContext,
  DuplicateMechanicError,
  findMechanic,
  validateMechanics,
} from './registry.js';

export {
  guessCoinFlip,
  type CoinSide,
  type GuessCoinFlipInput,
  type GuessCoinFlipData,
} from './coin-flip.js';

export {
  guessD3,
  GUESS_D3_MIN_PARTICIPANTS,
  type D3Face,
  type GuessD3Input,
  type GuessD3Data,
} from './d3-die.js';
