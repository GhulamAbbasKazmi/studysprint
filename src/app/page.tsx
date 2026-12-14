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
    return <p className="field-error">Could not load decks. Check the Supabase settings and reload.</p>;
  }
  if (decks.length === 0) {
    return <p className="muted">No decks yet — create your first one</p>;
  }
  return (
    <ul className="flex flex-col gap-3">
      {decks.map((deck) => (
        <li key={deck.id}>
          <Link
            href={`/decks/${deck.id}`}
            className="panel link-panel"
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
    <main className="page">
      <h1 className="title">StudySprint</h1>
      <CreateDeckForm />
      <section aria-labelledby="decks-heading" className="flex flex-col gap-3">
        <h2 id="decks-heading" className="subtitle">
          Your decks
        </h2>
        <Suspense fallback={<p className="muted">Loading decks…</p>}>
          <DeckList />
        </Suspense>
      </section>
    </main>
  );
}
