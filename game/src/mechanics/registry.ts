// modular-pluggable-gm\game\src\mechanics\registry.ts
//
// Lightweight registry helpers. The `Game` constructor is the source of truth
// (it validates uniqueness); this module just provides the lookup the engine
// uses on every `act`.

import type { Mechanic, MechanicInput, MechanicContext } from './types.js';
import { MechanicConfigError } from './types.js';

/**
 * Validate a list of mechanics. Throws `DuplicateMechanicError` if two
 * mechanics share an `id`; throws `MechanicConfigError` for malformed entries.
 */
export function validateMechanics(mechanics: ReadonlyArray<Mechanic>): void {
  const seen = new Set<string>();
  for (const m of mechanics) {
    if (typeof m?.id !== 'string' || m.id.length === 0) {
      throw new MechanicConfigError(
        typeof m?.id === 'string' ? m.id : '<unknown>',
        'mechanic.id must be a non-empty string',
      );
    }
    if (seen.has(m.id)) {
      throw new DuplicateMechanicError(m.id);
    }
    seen.add(m.id);
    if (typeof m.label !== 'string' || m.label.length === 0) {
      throw new MechanicConfigError(m.id, 'mechanic.label must be a non-empty string');
    }
    if (!m.inputSchema || typeof m.inputSchema.validate !== 'function') {
      throw new MechanicConfigError(
        m.id,
        'mechanic.inputSchema must have a validate(input) function',
      );
    }
    if (typeof m.run !== 'function') {
      throw new MechanicConfigError(m.id, 'mechanic.run must be a function');
    }
  }
}

/**
 * Find a mechanic by id. Returns `undefined` if absent; the engine throws.
 */
export function findMechanic(
  mechanics: ReadonlyArray<Mechanic>,
  id: string,
): Mechanic | undefined {
  for (const m of mechanics) {
    if (m.id === id) return m;
  }
  return undefined;
}

/**
 * Thrown when two mechanics share the same `id`.
 */
export class DuplicateMechanicError extends Error {
  public readonly name = 'DuplicateMechanicError';
  public constructor(id: string) {
    super(`Duplicate mechanic id: "${id}"`);
  }
}

/**
 * Convenience: a `MechanicContext` is mostly read-only views. This helper
 * lets a test construct one without a real `Game`.
 */
export interface MinimalMechanicContext {
  readonly mimetic: MechanicContext['mimetic'];
  readonly participant: MechanicContext['participant'];
  readonly history: MechanicContext['history'];
  readonly game: MechanicContext['game'];
}

/**
 * Re-export so consumers don't have to dig into `types.ts`.
 */
export type { Mechanic, MechanicInput, MechanicContext };
