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

export function validateCard(input: {
  front: unknown;
  back: unknown;
}): ValidationResult<{ front: string; back: string }, "front" | "back"> {
  const front = trimmed(input.front);
  const back = trimmed(input.back);
  const errors: Partial<Record<"front" | "back", string>> = {};

  if (front.length === 0) errors.front = "Front is required";
  else if (front.length > MAX_CARD_LENGTH)
    errors.front = `Front must be ${MAX_CARD_LENGTH} characters or fewer`;

  if (back.length === 0) errors.back = "Back is required";
  else if (back.length > MAX_CARD_LENGTH)
    errors.back = `Back must be ${MAX_CARD_LENGTH} characters or fewer`;

  if (errors.front || errors.back) return { ok: false, errors };
  return { ok: true, value: { front, back } };
}
