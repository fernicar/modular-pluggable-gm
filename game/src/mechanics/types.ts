// modular-pluggable-gm\game\src\mechanics\types.ts
//
// The mechanic contract. A mechanic is `{ id, label, inputSchema, run }`. The
// `run` returns an `Outcome` that the engine applies. The `Outcome.chain`
// field is the "pluggable nested" composition hook (D6 in
// `modular-pluggable-gm\game\SPEC.md`).

import type { MimeticSystem } from '../mimetic/types.js';
import type { Game } from '../core/game.js';
import type { Participant } from '../core/participant.js';
import type { HistoryEntry } from '../core/types.js';

/**
 * A mechanic's input. The `InputSchema` validates this; the mechanic trusts
 * the type after the schema passes.
 */
export type MechanicInput = unknown;

/**
 * A type guard for a mechanic's input. The default `simpleInputSchema` is a
 * thin wrapper around a user-supplied predicate.
 */
export interface InputSchema<T extends MechanicInput = MechanicInput> {
  /**
   * Validate `input`. Throws an `AssertionError`-compatible error on failure;
   * the engine catches it and re-throws as `InvalidInputError`.
   */
  validate(input: MechanicInput): T;
}

/**
 * Helper: a simple `InputSchema` from a user-supplied type predicate.
 *
 * The predicate returns `true` when the input matches the expected shape.
 * When it returns `false`, `validate` throws an `Error` so the engine can
 * surface it as `InvalidInputError`. This is the ergonomic path — users write
 * a one-line predicate and we handle the throwing.
 */
export function simpleInputSchema<T extends MechanicInput>(
  guard: (input: MechanicInput) => boolean,
): InputSchema<T> {
  return {
    validate(input: MechanicInput): T {
      if (!guard(input)) {
        throw new Error(
          `Input validation failed (got ${typeof input}${input === null ? ' (null)' : ''})`,
        );
      }
      return input as T;
    },
  };
}

/**
 * The context passed to a mechanic's `run`. Includes the mimetic system and
 * the acting participant.
 */
export interface MechanicContext {
  readonly game: Readonly<Game>;
  readonly participant: Readonly<Participant>;
  readonly mimetic: MimeticSystem;
  readonly history: ReadonlyArray<HistoryEntry>;
}

/**
 * A chain request: the engine should immediately run `mechanicId` for the
 * same participant, using `input`.
 */
export interface MechanicChain {
  readonly mechanicId: string;
  readonly input: MechanicInput;
}

/**
 * What a mechanic returns. The engine applies `scoreDelta` to the acting
 * participant, `othersDelta` to every other participant (if present), and
 * follows `chain` to nest another mechanic.
 */
export interface Outcome<O = unknown> {
  /** Score change for the acting participant. Integer. May be 0. */
  readonly scoreDelta: number;

  /** Score change for every OTHER participant. Integer. Optional. */
  readonly othersDelta?: number;

  /** Optional chain to a sub-mechanic (D6). */
  readonly chain?: MechanicChain | null;

  /** Mechanic-specific return payload (e.g. `{ coin: "H" }`). */
  readonly data?: O;
}

/**
 * The mechanic contract. See SPEC §4.2.1 and §4.3.3.
 */
export interface Mechanic<I extends MechanicInput = MechanicInput, O = unknown> {
  /** Globally-unique id. */
  readonly id: string;

  /** Human-readable label. */
  readonly label: string;

  /** Validates the input. */
  readonly inputSchema: InputSchema<I>;

  /** The mechanic's logic. */
  run(ctx: MechanicContext, input: I): Outcome<O>;
}

/**
 * Thrown when the input fails `inputSchema.validate`. The original
 * `AssertionError` is preserved on `cause`.
 */
export class InvalidInputError extends Error {
  public constructor(mechanicId: string, cause: unknown) {
    const causeMsg =
      cause instanceof Error ? cause.message : 'unknown validation failure';
    super(`Invalid input for mechanic "${mechanicId}": ${causeMsg}`);
    this.name = 'InvalidInputError';
    // Node 18 supports `Error.cause`; typed as `unknown` to satisfy strict TS.
    (this as { cause?: unknown }).cause = cause;
  }
}

/**
 * Thrown when a mechanic's configuration is invalid for the current game
 * (e.g. `guessD3` with N < 2).
 */
export class MechanicConfigError extends Error {
  public constructor(mechanicId: string, message: string) {
    super(`Mechanic "${mechanicId}" is misconfigured: ${message}`);
    this.name = 'MechanicConfigError';
  }
}
