import { nanoid } from 'nanoid';

/**
 * Generate a unique element ID.
 * Uses nanoid with a 10-character prefix for readability.
 */
export function generateId(): string {
  return `el_${nanoid(10)}`;
}
