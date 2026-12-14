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
    return <p className="field-error">Could not load this deck. Reload to try again.</p>;
  }
  if (!deck) notFound();

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="title">{deck.name}</h1>
        <Link
          href={`/decks/${deck.id}/study`}
          className="btn btn-primary"
        >
          Study this deck
        </Link>
      </div>
      <section aria-labelledby="add-heading" className="flex flex-col gap-3">
        <h2 id="add-heading" className="subtitle">
          Add a card
        </h2>
        <AddCardForm deckId={deck.id} />
      </section>
      <section aria-labelledby="cards-heading" className="flex flex-col gap-3">
        <h2 id="cards-heading" className="subtitle">
          Cards ({cards.length})
        </h2>
        {cards.length === 0 ? (
          <p className="muted">No cards yet — add the first one above</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {cards.map((card) => (
              <li key={card.id} className="panel">
                <p className="font-semibold">{card.front}</p>
                <p className="muted">{card.back}</p>
                <p className="muted mt-1 text-sm">Box {card.box}</p>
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
    <main className="page">
      <Link href="/" className="text-sm underline">
        ← All decks
      </Link>
      <Suspense fallback={<p className="muted">Loading deck…</p>}>
        <DeckDetail params={props.params} />
      </Suspense>
    </main>
  );
}
