"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { answerCardAction } from "@/app/actions";

export type SessionCard = { id: string; front: string; back: string; box: number };

export function StudySession({
  cards,
  deckId,
}: {
  cards: SessionCard[];
  deckId: string;
}) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [gotIt, setGotIt] = useState(0);
  const [missed, setMissed] = useState(0);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  if (index >= cards.length) {
    return (
      <div className="flex flex-col gap-4">
        <h2 className="text-2xl font-semibold">Session complete</h2>
        <p>
          {gotIt} got it, {missed} missed
        </p>
        <div className="flex gap-3">
          <Link href={`/decks/${deckId}/study`} className="rounded bg-black px-4 py-2 text-white">
            Study again
          </Link>
          <Link href={`/decks/${deckId}`} className="rounded border px-4 py-2">
            Back to deck
          </Link>
        </div>
      </div>
    );
  }

  const card = cards[index];

  function answer(correct: boolean) {
    setError("");
    startTransition(async () => {
      const result = await answerCardAction(card.id, correct);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      if (correct) setGotIt((n) => n + 1);
      else setMissed((n) => n + 1);
      setNote(`Moved to box ${result.box}`);
      setRevealed(false);
      setIndex((i) => i + 1);
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-gray-600">
        Card {index + 1} of {cards.length} · Box {card.box}
      </p>
      <div className="flex min-h-48 flex-col justify-center rounded border p-6 text-center text-xl">
        <p className="text-xs uppercase text-gray-500">{revealed ? "Answer" : "Question"}</p>
        <p className="mt-2">{revealed ? card.back : card.front}</p>
      </div>
      {note && (
        <p role="status" className="text-sm text-gray-600">
          {note}
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      {revealed ? (
        <div className="flex gap-3">
          <button
            type="button"
            disabled={pending}
            onClick={() => answer(true)}
            className="flex-1 rounded bg-green-700 px-4 py-3 text-white disabled:opacity-50"
          >
            Got it
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => answer(false)}
            className="flex-1 rounded bg-red-700 px-4 py-3 text-white disabled:opacity-50"
          >
            Missed it
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setRevealed(true)}
          className="rounded bg-black px-4 py-3 text-white"
        >
          Show answer
        </button>
      )}
    </div>
  );
}
