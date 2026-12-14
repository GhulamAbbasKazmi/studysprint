import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { StudySession } from "@/components/StudySession";
import { getDeck, listCards } from "@/lib/db";
import { orderForStudy } from "@/lib/leitner";
import { isUuid } from "@/lib/validation";

async function StudyLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await connection();
  if (!isUuid(id)) notFound();

  let deck;
  let cards;
  try {
    deck = await getDeck(id);
    cards = deck ? await listCards(id) : [];
  } catch (err) {
    console.error("load study deck failed", err);
    return <p className="text-red-600">Could not load this deck.</p>;
  }
  if (!deck) notFound();

  if (cards.length === 0) {
    return (
      <>
        <h1 className="text-3xl font-bold">{deck.name}</h1>
        <p>No cards yet</p>
        <Link href={`/decks/${deck.id}`} className="underline">
          Add cards
        </Link>
      </>
    );
  }

  const ordered = orderForStudy(cards).map((c) => ({
    id: c.id,
    front: c.front,
    back: c.back,
    box: c.box,
  }));
  return (
    <>
      <h1 className="text-3xl font-bold">Studying: {deck.name}</h1>
      <StudySession cards={ordered} deckId={deck.id} />
    </>
  );
}

export default function StudyPage(props: PageProps<"/decks/[id]/study">) {
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 p-6">
      <Suspense fallback={<p>Loading cards…</p>}>
        <StudyLoader params={props.params} />
      </Suspense>
    </main>
  );
}
