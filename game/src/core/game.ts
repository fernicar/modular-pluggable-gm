// modular-pluggable-gm\game\src\core\game.ts
//
// The core `Game` engine. See SPEC §2.5 + §3 + §4.3.1 + §4.3.3.

import { ReshuffleDeck } from '../mimetic/reshuffle-deck.js';
import type { MimeticSystem } from '../mimetic/types.js';
import {
  type Mechanic,
  type MechanicContext,
  type MechanicInput,
  type Outcome,
  InvalidInputError,
} from '../mechanics/types.js';
import {
  findMechanic,
  validateMechanics,
} from '../mechanics/registry.js';
import {
  type Participant,
  findParticipant,
  UnknownParticipantError,
  validateParticipants,
} from './participant.js';
import type { GameState, HistoryEntry } from './types.js';
import {
  ChainDepthExceededError,
  GameEndedError,
  InvalidScoreDeltaError,
  InvalidWinScoreError,
  NonIntegerScoreError,
  UnknownMechanicError,
} from './errors.js';

/**
 * Configuration for `new Game(...)`.
 */
export interface GameConfig {
  readonly mechanics: ReadonlyArray<Mechanic>;
  readonly participants: ReadonlyArray<Participant>;
  readonly mimetic?: MimeticSystem;
  readonly winScore?: number;
}

/** Defensive cap on mechanic-chain depth (HANDOVER §4 gotcha #2). */
export const MAX_CHAIN_DEPTH = 16;

/**
 * The core game engine.
 */
export class Game {
  private readonly _mechanics: ReadonlyArray<Mechanic>;
  private readonly _participants: ReadonlyArray<Participant>;
  private readonly _mimetic: MimeticSystem;
  private readonly _winScore: number;
  private readonly _scores: Map<string, number>;
  private readonly _history: HistoryEntry[];
  private _turn: number;
  private _winner: string | null;
  private _ended: boolean;

  public constructor(config: GameConfig) {
    validateMechanics(config.mechanics);
    validateParticipants(config.participants);
    const winScore = config.winScore ?? 10;
    if (!Number.isInteger(winScore) || winScore < 1) {
      throw new InvalidWinScoreError(winScore);
    }
    this._mechanics = Object.freeze([...config.mechanics]) as ReadonlyArray<Mechanic>;
    this._participants = Object.freeze([...config.participants]) as ReadonlyArray<Participant>;
    this._mimetic = config.mimetic ?? new ReshuffleDeck({ size: 10 });
    this._winScore = winScore;
    this._scores = new Map<string, number>();
    for (const p of config.participants) {
      this._scores.set(p.id, 0);
    }
    this._history = [];
    this._turn = 0;
    this._winner = null;
    this._ended = false;
  }

  /** Read-only snapshot of the game state. */
  public get state(): Readonly<GameState> {
    return {
      mechanics: this._mechanics,
      participants: this._participants,
      mimetic: this._mimetic,
      winScore: this._winScore,
      scores: new Map(this._scores),
      turn: this._turn,
      history: [...this._history],
      winner: this._winner,
      ended: this._ended,
    };
  }

  /**
   * Run a mechanic for a participant. May recurse via `chain` (D6).
   *
   * Algorithm: SPEC §4.3.3.
   */
  public act(
    participantId: string,
    mechanicId: string,
    input: MechanicInput,
  ): HistoryEntry[] {
    const entries = this.actInternal(participantId, mechanicId, input, 0);
    return entries;
  }

  private actInternal(
    participantId: string,
    mechanicId: string,
    input: MechanicInput,
    depth: number,
  ): HistoryEntry[] {
    if (this._ended) {
      throw new GameEndedError(this._winner ?? '<unknown>', this._turn);
    }
    if (depth >= MAX_CHAIN_DEPTH) {
      throw new ChainDepthExceededError(MAX_CHAIN_DEPTH);
    }

    const participant = findParticipant(this._participants, participantId);
    if (!participant) {
      throw new UnknownParticipantError(participantId);
    }

    const mechanic = findMechanic(this._mechanics, mechanicId);
    if (!mechanic) {
      throw new UnknownMechanicError(mechanicId);
    }

    let validatedInput: MechanicInput;
    try {
      validatedInput = mechanic.inputSchema.validate(input);
    } catch (err) {
      throw new InvalidInputError(mechanicId, err);
    }

    const ctx: MechanicContext = {
      game: this,
      participant,
      mimetic: this._mimetic,
      history: this._history,
    };

    const outcome = mechanic.run(ctx, validatedInput);
    this.applyOutcome(participantId, mechanicId, outcome);

    const entries = [...this._history].slice(-this.entriesAddedThisTurn());
    let chained: HistoryEntry[] = [];
    if (outcome.chain !== null && outcome.chain !== undefined) {
      chained = this.actInternal(
        participantId,
        outcome.chain.mechanicId,
        outcome.chain.input,
        depth + 1,
      );
    }
    return [...entries, ...chained];
  }

  private applyOutcome(
    participantId: string,
    mechanicId: string,
    outcome: Outcome,
  ): void {
    this.assertIntegerScore(outcome.scoreDelta, 'scoreDelta');
    if (outcome.othersDelta !== undefined) {
      this.assertIntegerScore(outcome.othersDelta, 'othersDelta');
    }

    // Apply othersDelta first (so the winner check captures the cascade).
    if (outcome.othersDelta !== undefined && outcome.othersDelta !== 0) {
      for (const p of this._participants) {
        if (p.id !== participantId) {
          this.applyDelta(p.id, outcome.othersDelta);
        }
      }
    }

    // Then apply scoreDelta to the actor.
    this.applyDelta(participantId, outcome.scoreDelta);

    // Check for winner. The first participant to reach `winScore` wins.
    if (this._winner === null) {
      for (const p of this._participants) {
        const score = this._scores.get(p.id) ?? 0;
        if (score >= this._winScore) {
          this._winner = p.id;
          this._ended = true;
          break;
        }
      }
    }

    // Append a history entry (one per `act`, not one per chain step). The
    // chained mechanic appends its own entry in the recursive call.
    const totalScore = this._scores.get(participantId) ?? 0;
    const entry: HistoryEntry = outcome.othersDelta !== undefined
      ? {
          turn: this._turn + 1,
          participantId,
          mechanicId,
          scoreDelta: outcome.scoreDelta,
          othersDelta: outcome.othersDelta,
          totalScore,
        }
      : {
          turn: this._turn + 1,
          participantId,
          mechanicId,
          scoreDelta: outcome.scoreDelta,
          totalScore,
        };
    this._history.push(entry);
    this._turn++;
  }

  private applyDelta(participantId: string, delta: number): void {
    if (delta < 0) {
      throw new InvalidScoreDeltaError('scoreDelta', delta);
    }
    if (!Number.isInteger(delta)) {
      throw new NonIntegerScoreError(delta, 'scoreDelta');
    }
    const current = this._scores.get(participantId) ?? 0;
    this._scores.set(participantId, current + delta);
  }

  private assertIntegerScore(value: number, field: 'scoreDelta' | 'othersDelta'): void {
    if (typeof value !== 'number' || !Number.isInteger(value)) {
      throw new NonIntegerScoreError(value, field);
    }
    if (value < 0) {
      throw new InvalidScoreDeltaError(field, value);
    }
  }

  private entriesAddedThisTurn(): number {
    // The history entry added by applyOutcome. The recursive chain will add
    // its own; this is used to slice off "the entry I just added" so the
    // caller gets a clean array.
    return 1;
  }
}
