import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { AddCardForm } from "@/components/AddCardForm";
import { getDeck, listCards } from "@/lib/db";
import { isUuid } from "@/lib/validation";

async function DeckDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await connection();
  if (!isUuid(id)) notFound();

  let deck;
  let cards;
  try {
    deck = await getDeck(id);
    cards = deck ? await listCards(id) : [];
  } catch (err) {
    console.error("load deck failed", err);
    return <p className="text-red-600">Could not load this deck.</p>;
  }
  if (!deck) notFound();

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">{deck.name}</h1>
        <Link
          href={`/decks/${deck.id}/study`}
          className="rounded bg-black px-4 py-2 text-white"
        >
          Study this deck
        </Link>
      </div>
      <section aria-labelledby="add-heading" className="flex flex-col gap-3">
        <h2 id="add-heading" className="text-xl font-semibold">
          Add a card
        </h2>
        <AddCardForm deckId={deck.id} />
      </section>
      <section aria-labelledby="cards-heading" className="flex flex-col gap-3">
        <h2 id="cards-heading" className="text-xl font-semibold">
          Cards ({cards.length})
        </h2>
        {cards.length === 0 ? (
          <p>No cards yet</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {cards.map((card) => (
              <li key={card.id} className="rounded border p-3">
                <p className="font-medium">{card.front}</p>
                <p className="text-gray-600">{card.back}</p>
                <p className="mt-1 text-xs text-gray-500">Box {card.box}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

export default function DeckPage(props: PageProps<"/decks/[id]">) {
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 p-6">
      <Link href="/" className="text-sm underline">
        ← All decks
      </Link>
      <Suspense fallback={<p>Loading deck…</p>}>
        <DeckDetail params={props.params} />
      </Suspense>
    </main>
  );
}
