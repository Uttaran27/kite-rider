/** Shared rules for turning user input into the values we store and look up. */

/** Emails are stored and compared lowercase and trimmed. */
export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}
