// modular-pluggable-gm\game\src\index.ts
//
// The public surface (D14 in `modular-pluggable-gm\game\SPEC.md`).

// Core
export {
  Game,
  type GameConfig,
  MAX_CHAIN_DEPTH,
  type Participant,
  DuplicateParticipantError,
  UnknownParticipantError,
  type GameState,
  type HistoryEntry,
  GameError,
  GameEndedError,
  UnknownMechanicError,
  InvalidWinScoreError,
  NonIntegerScoreError,
  InvalidScoreDeltaError,
  ChainDepthExceededError,
} from './core/index.js';

// Mimetic
export {
  CustomDeck,
  ReshuffleDeck,
  type ReshuffleDeckOptions,
  RngFallback,
  InvalidDrawRangeError,
  type MimeticSystem,
} from './mimetic/index.js';

// Mechanics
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
  type MinimalMechanicContext,
  DuplicateMechanicError,
  findMechanic,
  validateMechanics,
  guessCoinFlip,
  type CoinSide,
  type GuessCoinFlipInput,
  type GuessCoinFlipData,
  guessD3,
  GUESS_D3_MIN_PARTICIPANTS,
  type D3Face,
  type GuessD3Input,
  type GuessD3Data,
} from './mechanics/index.js';
