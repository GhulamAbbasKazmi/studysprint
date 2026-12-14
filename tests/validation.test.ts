import { describe, expect, it } from "vitest";
import { isUuid, validateDeckName } from "@/lib/validation";

describe("validateDeckName", () => {
  it("rejects an empty name with 'Name is required'", () => {
    expect(validateDeckName("")).toEqual({
      ok: false,
      errors: { name: "Name is required" },
    });
  });

  it("rejects a whitespace-only name", () => {
    const result = validateDeckName("   \n ");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.name).toBe("Name is required");
  });

  it("rejects a non-string value", () => {
    const result = validateDeckName(null);
    expect(result.ok).toBe(false);
  });

  it("rejects a name over 80 characters", () => {
    const result = validateDeckName("a".repeat(81));
    expect(result).toEqual({
      ok: false,
      errors: { name: "Name must be 80 characters or fewer" },
    });
  });

  it("accepts exactly 80 characters", () => {
    expect(validateDeckName("a".repeat(80)).ok).toBe(true);
  });

  it("trims a valid name", () => {
    expect(validateDeckName("  Biology  ")).toEqual({
      ok: true,
      value: { name: "Biology" },
    });
  });
});

describe("isUuid", () => {
  it("accepts a valid uuid", () => {
    expect(isUuid("123e4567-e89b-42d3-a456-426614174000")).toBe(true);
  });

  it("rejects bad values", () => {
    expect(isUuid("not-a-uuid")).toBe(false);
    expect(isUuid("")).toBe(false);
    expect(isUuid(42)).toBe(false);
    expect(isUuid(undefined)).toBe(false);
  });
});

import { validateCard } from "@/lib/validation";

describe("validateCard", () => {
  it("rejects an empty front with 'Front is required'", () => {
    const result = validateCard({ front: "", back: "Paris" });
    expect(result).toEqual({
      ok: false,
      errors: { front: "Front is required" },
    });
  });

  it("rejects a 201-character back", () => {
    const result = validateCard({ front: "Q", back: "b".repeat(201) });
    expect(result).toEqual({
      ok: false,
      errors: { back: "Back must be 200 characters or fewer" },
    });
  });

  it("rejects a whitespace-only back with 'Back is required'", () => {
    const result = validateCard({ front: "Q", back: "   " });
    expect(result).toEqual({
      ok: false,
      errors: { back: "Back is required" },
    });
  });

  it("accepts exactly 200 characters for front and back", () => {
    const result = validateCard({ front: "f".repeat(200), back: "b".repeat(200) });
    expect(result.ok).toBe(true);
  });

  it("rejects a 201-character front", () => {
    const result = validateCard({ front: "f".repeat(201), back: "A" });
    expect(result).toEqual({
      ok: false,
      errors: { front: "Front must be 200 characters or fewer" },
    });
  });

  it("returns both errors together when both are empty", () => {
    const result = validateCard({ front: "", back: "" });
    expect(result).toEqual({
      ok: false,
      errors: { front: "Front is required", back: "Back is required" },
    });
  });

  it("rejects non-string input", () => {
    const result = validateCard({ front: null, back: undefined });
    expect(result.ok).toBe(false);
  });

  it("trims front and back", () => {
    expect(validateCard({ front: "  Q  ", back: "\tA\n" })).toEqual({
      ok: true,
      value: { front: "Q", back: "A" },
    });
  });
});
