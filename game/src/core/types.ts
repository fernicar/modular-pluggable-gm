// modular-pluggable-gm\game\src\core\types.ts
//
// The shared types for the core engine.

import type { Mechanic } from '../mechanics/types.js';
import type { Participant } from './participant.js';
import type { MimeticSystem } from '../mimetic/types.js';

/**
 * One row in the append-only `history`.
 */
export interface HistoryEntry {
  readonly turn: number;
  readonly participantId: string;
  readonly mechanicId: string;
  readonly scoreDelta: number;
  readonly othersDelta?: number;
  readonly totalScore: number;
}

/**
 * The mutable game state. Returned from `Game.state` as a `Readonly`
 * snapshot.
 */
export interface GameState {
  readonly mechanics: ReadonlyArray<Mechanic>;
  readonly participants: ReadonlyArray<Participant>;
  readonly mimetic: MimeticSystem;
  readonly winScore: number;
  readonly scores: ReadonlyMap<string, number>;
  readonly turn: number;
  readonly history: ReadonlyArray<HistoryEntry>;
  readonly winner: string | null;
  readonly ended: boolean;
}
