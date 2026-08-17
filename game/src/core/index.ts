// modular-pluggable-gm\game\src\core\index.ts
//
// Barrel for the core engine.

export { Game, type GameConfig, MAX_CHAIN_DEPTH } from './game.js';
export {
  type Participant,
  DuplicateParticipantError,
  UnknownParticipantError,
  findParticipant,
  validateParticipants,
} from './participant.js';
export type { GameState, HistoryEntry } from './types.js';
export {
  GameError,
  GameEndedError,
  UnknownMechanicError,
  InvalidWinScoreError,
  NonIntegerScoreError,
  InvalidScoreDeltaError,
  ChainDepthExceededError,
} from './errors.js';
