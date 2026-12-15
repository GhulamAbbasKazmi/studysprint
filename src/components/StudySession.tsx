"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { answerCardAction } from "@/app/actions";
import { requeueMissed } from "@/lib/leitner";

export type SessionCard = { id: string; front: string; back: string; box: number };

const BOXES = [1, 2, 3, 4, 5];

function BoxRail({ box }: { box: number }) {
  return (
    <div className="rail" role="img" aria-label={`Box ${box} of 5`}>
      {BOXES.map((n) => (
        <div key={n} className="rail-slot" aria-current={n === box ? "step" : undefined}>
          {n}
        </div>
      ))}
    </div>
  );
}

export function StudySession({
  cards: initialCards,
  deckId,
}: {
  cards: SessionCard[];
  deckId: string;
}) {
  const [queue, setQueue] = useState(initialCards);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [gotIt, setGotIt] = useState(0);
  const [missed, setMissed] = useState(0);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  if (index >= queue.length) {
    return (
      <div className="flex flex-col gap-4">
        <h2 className="subtitle">Session complete</h2>
        <p>
          You got {gotIt} right and missed {missed}.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="btn btn-primary"
          >
            Study again
          </button>
          <Link href={`/decks/${deckId}`} className="btn btn-secondary">
            Back to deck
          </Link>
        </div>
      </div>
    );
  }

  const card = queue[index];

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
      setQueue((q) => requeueMissed(q, index, correct, result.box));
      setNote(
        correct
          ? `Moved to box ${result.box}`
          : "Back to box 1. This card comes up again at the end.",
      );
      setRevealed(false);
      setIndex((i) => i + 1);
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between">
        <p className="muted text-sm">
          Card {index + 1} of {queue.length}
        </p>
        <p role="status" className="muted text-sm">
          {note}
        </p>
      </div>
      <BoxRail box={card.box} />
      <div className="flip">
        {/* key remounts the card unflipped, so the next answer never shows mid-turn */}
        <div key={`${card.id}-${index}`} className="flip-inner" data-flipped={revealed}>
          <div className="face" aria-hidden={revealed}>
            <p className="face-tag">Question</p>
            <p>{card.front}</p>
          </div>
          <div className="face face-back" aria-hidden={!revealed}>
            <p className="face-tag">Answer</p>
            <p>{card.back}</p>
          </div>
        </div>
      </div>
      {error && (
        <p role="alert" className="field-error">
          {error}
        </p>
      )}
      {revealed ? (
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={pending}
            onClick={() => answer(true)}
            className="btn btn-primary"
          >
            Got it
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => answer(false)}
            className="btn btn-secondary"
          >
            Missed it
          </button>
        </div>
      ) : (
        <button type="button" onClick={() => setRevealed(true)} className="btn btn-primary">
          Show answer
        </button>
      )}
    </div>
  );
}
