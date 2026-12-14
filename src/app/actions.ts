"use server";

import { revalidatePath } from "next/cache";
import { createDeck } from "@/lib/db";
import { validateDeckName } from "@/lib/validation";

export type FormState = {
  errors?: Record<string, string>;
  message?: string;
  ok?: boolean;
};

const SAVE_ERROR = "Could not save. Please try again.";

export async function createDeckAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const result = validateDeckName(formData.get("name"));
  if (!result.ok) return { errors: result.errors as Record<string, string> };
  try {
    await createDeck(result.value.name);
  } catch (err) {
    console.error("createDeck failed", err);
    return { message: SAVE_ERROR };
  }
  revalidatePath("/");
  return { ok: true };
}
