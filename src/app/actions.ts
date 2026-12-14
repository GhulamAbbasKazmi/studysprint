"use server";

import { revalidatePath } from "next/cache";
import { createCard, createDeck, getDeck } from "@/lib/db";
import { isUuid, validateCard, validateDeckName } from "@/lib/validation";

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

export async function addCardAction(
  deckId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  if (!isUuid(deckId)) return { message: "Deck not found." };
  const result = validateCard({
    front: formData.get("front"),
    back: formData.get("back"),
  });
  if (!result.ok) return { errors: result.errors as Record<string, string> };
  try {
    const deck = await getDeck(deckId);
    if (!deck) return { message: "Deck not found." };
    await createCard(deckId, result.value.front, result.value.back);
  } catch (err) {
    console.error("addCard failed", err);
    return { message: SAVE_ERROR };
  }
  revalidatePath(`/decks/${deckId}`);
  return { ok: true };
}
