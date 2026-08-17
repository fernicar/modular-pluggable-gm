// modular-pluggable-gm\game\src\core\participant.ts

export interface Participant {
  readonly id: string;
  readonly name: string;
}

/**
 * Thrown when two participants share the same id at construction.
 */
export class DuplicateParticipantError extends Error {
  public readonly name = 'DuplicateParticipantError';
  public constructor(id: string) {
    super(`Duplicate participant id: "${id}"`);
  }
}

/**
 * Thrown when `act` is called with an unknown participant id.
 */
export class UnknownParticipantError extends Error {
  public readonly name = 'UnknownParticipantError';
  public constructor(id: string) {
    super(`Unknown participant id: "${id}"`);
  }
}

/**
 * Validate a list of participants. Throws on duplicate ids or empty ids.
 */
export function validateParticipants(
  participants: ReadonlyArray<Participant>,
): void {
  const seen = new Set<string>();
  for (const p of participants) {
    if (typeof p?.id !== 'string' || p.id.length === 0) {
      throw new Error('participant.id must be a non-empty string');
    }
    if (typeof p?.name !== 'string' || p.name.length === 0) {
      throw new Error(`participant "${p.id}" must have a non-empty name`);
    }
    if (seen.has(p.id)) {
      throw new DuplicateParticipantError(p.id);
    }
    seen.add(p.id);
  }
}

/**
 * Find a participant by id.
 */
export function findParticipant(
  participants: ReadonlyArray<Participant>,
  id: string,
): Participant | undefined {
  for (const p of participants) {
    if (p.id === id) return p;
  }
  return undefined;
}
