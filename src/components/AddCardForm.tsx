"use client";

import { useActionState } from "react";
import { addCardAction, type FormState } from "@/app/actions";

const initial: FormState = {};

export function AddCardForm({ deckId }: { deckId: string }) {
  const [state, action, pending] = useActionState(
    addCardAction.bind(null, deckId),
    initial,
  );
  const reset = state.ok ? "reset" : "keep";
  return (
    <form action={action} className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <label htmlFor="front" className="text-sm font-medium">
          Front (question)
        </label>
        <textarea
          id="front"
          name="front"
          rows={2}
          key={`front-${reset}`}
          className="rounded border px-3 py-2"
          aria-describedby="front-error"
        />
        <p id="front-error" role="alert" className="min-h-5 text-sm text-red-600">
          {state.errors?.front ?? ""}
        </p>
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="back" className="text-sm font-medium">
          Back (answer)
        </label>
        <textarea
          id="back"
          name="back"
          rows={2}
          key={`back-${reset}`}
          className="rounded border px-3 py-2"
          aria-describedby="back-error"
        />
        <p id="back-error" role="alert" className="min-h-5 text-sm text-red-600">
          {state.errors?.back ?? ""}
        </p>
      </div>
      <p role="alert" className="min-h-5 text-sm text-red-600">
        {state.message ?? ""}
      </p>
      <button
        type="submit"
        disabled={pending}
        className="self-start rounded bg-black px-4 py-2 text-white disabled:opacity-50"
      >
        {pending ? "Saving…" : "Add card"}
      </button>
    </form>
  );
}
