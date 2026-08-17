// modular-pluggable-gm\game\src\core\errors.ts
//
// The full `GameError` hierarchy. All errors thrown by the engine extend
// `GameError` so consumers can catch one base class.
//
// Each subclass sets its own `name` in the constructor — declaring `name` as
// a class field with a literal type confuses TS's `override` check on
// `Error.name` (which is `string`, not a literal).

/** Base class for every error thrown by the engine. */
export class GameError extends Error {
  public constructor(message?: string) {
    super(message);
    this.name = 'GameError';
  }
}

export class GameEndedError extends GameError {
  public constructor(winnerId: string, endTurn: number) {
    super(`Game already ended: winner "${winnerId}" on turn ${endTurn}`);
    this.name = 'GameEndedError';
  }
}

export class UnknownMechanicError extends GameError {
  public constructor(id: string) {
    super(`Unknown mechanic id: "${id}"`);
    this.name = 'UnknownMechanicError';
  }
}

export class InvalidWinScoreError extends GameError {
  public constructor(winScore: number) {
    super(`winScore must be a positive integer, got ${winScore}`);
    this.name = 'InvalidWinScoreError';
  }
}

export class NonIntegerScoreError extends GameError {
  public constructor(value: number, context: string) {
    super(`Non-integer ${context}: ${value}`);
    this.name = 'NonIntegerScoreError';
  }
}

export class InvalidScoreDeltaError extends GameError {
  public constructor(field: 'scoreDelta' | 'othersDelta', value: number) {
    super(`${field} must be a non-negative integer, got ${value}`);
    this.name = 'InvalidScoreDeltaError';
  }
}

export class ChainDepthExceededError extends GameError {
  public constructor(depth: number) {
    super(
      `Mechanic chain exceeded ${depth} levels — likely a self-referencing mechanic; aborting`,
    );
    this.name = 'ChainDepthExceededError';
  }
}
