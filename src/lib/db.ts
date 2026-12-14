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
