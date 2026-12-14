import "server-only";
import { getSupabase } from "@/lib/supabase/server";

export type Deck = { id: string; name: string; created_at: string };

export async function listDecks(): Promise<Deck[]> {
  const { data, error } = await getSupabase()
    .from("decks")
    .select("id, name, created_at")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function createDeck(name: string): Promise<Deck> {
  const { data, error } = await getSupabase()
    .from("decks")
    .insert({ name })
    .select("id, name, created_at")
    .single();
  if (error) throw error;
  return data;
}

export type Card = {
  id: string;
  deck_id: string;
  front: string;
  back: string;
  box: number;
  created_at: string;
};

const CARD_COLUMNS = "id, deck_id, front, back, box, created_at";

/** Returns null when the deck does not exist. */
export async function getDeck(id: string): Promise<Deck | null> {
  const { data, error } = await getSupabase()
    .from("decks")
    .select("id, name, created_at")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function listCards(deckId: string): Promise<Card[]> {
  const { data, error } = await getSupabase()
    .from("cards")
    .select(CARD_COLUMNS)
    .eq("deck_id", deckId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function createCard(
  deckId: string,
  front: string,
  back: string,
): Promise<Card> {
  const { data, error } = await getSupabase()
    .from("cards")
    .insert({ deck_id: deckId, front, back, box: 1 })
    .select(CARD_COLUMNS)
    .single();
  if (error) throw error;
  return data;
}

/** Returns null when the card does not exist. */
export async function getCard(id: string): Promise<Card | null> {
  const { data, error } = await getSupabase()
    .from("cards")
    .select(CARD_COLUMNS)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function updateCardBox(id: string, box: number): Promise<void> {
  const { error } = await getSupabase().from("cards").update({ box }).eq("id", id);
  if (error) throw error;
}
