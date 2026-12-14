export const MAX_CARD_LENGTH = 200;
export const MAX_DECK_NAME_LENGTH = 80;

export type ValidationResult<T, F extends string> =
  | { ok: true; value: T }
  | { ok: false; errors: Partial<Record<F, string>> };

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_RE.test(value);
}

function trimmed(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function validateDeckName(
  input: unknown,
): ValidationResult<{ name: string }, "name"> {
  const name = trimmed(input);
  if (name.length === 0) {
    return { ok: false, errors: { name: "Name is required" } };
  }
  if (name.length > MAX_DECK_NAME_LENGTH) {
    return {
      ok: false,
      errors: {
        name: `Name must be ${MAX_DECK_NAME_LENGTH} characters or fewer`,
      },
    };
  }
  return { ok: true, value: { name } };
}
