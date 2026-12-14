"use server";

import { revalidatePath } from "next/cache";
import { createCard, createDeck, getCard, getDeck, updateCardBox } from "@/lib/db";
import { nextBox } from "@/lib/leitner";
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

export type AnswerResult =
  | { ok: true; box: number }
  | { ok: false; message: string };

export async function answerCardAction(
  cardId: string,
  correct: boolean,
): Promise<AnswerResult> {
  if (!isUuid(cardId) || typeof correct !== "boolean") {
    return { ok: false, message: "Invalid answer." };
  }
  try {
    const card = await getCard(cardId);
    if (!card) return { ok: false, message: "Card not found." };
    const box = nextBox(card.box, correct);
    await updateCardBox(cardId, box);
    revalidatePath(`/decks/${card.deck_id}`);
    return { ok: true, box };
  } catch (err) {
    console.error("answerCard failed", err);
    return { ok: false, message: SAVE_ERROR };
  }
}
