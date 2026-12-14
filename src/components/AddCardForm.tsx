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
    <form action={action} className="flex flex-col gap-1">
      <label htmlFor="front" className="label">
        Front (question)
      </label>
      <textarea
        id="front"
        name="front"
        rows={2}
        key={`front-${reset}`}
        className="field"
        aria-describedby="front-error"
      />
      <p id="front-error" role="alert" className="field-error">
        {state.errors?.front ?? ""}
      </p>
      <label htmlFor="back" className="label">
        Back (answer)
      </label>
      <textarea
        id="back"
        name="back"
        rows={2}
        key={`back-${reset}`}
        className="field"
        aria-describedby="back-error"
      />
      <p id="back-error" role="alert" className="field-error">
        {state.errors?.back ?? ""}
      </p>
      <p role="alert" className="field-error">
        {state.message ?? ""}
      </p>
      <button type="submit" disabled={pending} className="btn btn-primary self-start">
        {pending ? "Saving…" : "Add card"}
      </button>
    </form>
  );
}
