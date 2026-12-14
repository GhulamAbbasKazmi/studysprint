import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { CreateDeckForm } from "@/components/CreateDeckForm";
import { listDecks } from "@/lib/db";

async function DeckList() {
  await connection();
  let decks;
  try {
    decks = await listDecks();
  } catch (err) {
    console.error("listDecks failed", err);
    return <p className="text-red-600">Could not load decks.</p>;
  }
  if (decks.length === 0) {
    return <p>No decks yet — create your first one</p>;
  }
  return (
    <ul className="flex flex-col gap-2">
      {decks.map((deck) => (
        <li key={deck.id}>
          <Link
            href={`/decks/${deck.id}`}
            className="block rounded border px-4 py-3 hover:bg-gray-50"
          >
            {deck.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function HomePage() {
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 p-6">
      <h1 className="text-3xl font-bold">StudySprint</h1>
      <CreateDeckForm />
      <section aria-labelledby="decks-heading" className="flex flex-col gap-3">
        <h2 id="decks-heading" className="text-xl font-semibold">
          Your decks
        </h2>
        <Suspense fallback={<p>Loading decks…</p>}>
          <DeckList />
        </Suspense>
      </section>
    </main>
  );
}
