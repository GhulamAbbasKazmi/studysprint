"use client";

import { useActionState } from "react";
import { createDeckAction, type FormState } from "@/app/actions";

const initial: FormState = {};

export function CreateDeckForm() {
  const [state, action, pending] = useActionState(createDeckAction, initial);
  return (
    <form action={action} className="flex flex-col gap-1">
      <label htmlFor="name" className="label">
        New deck name
      </label>
      <div className="flex gap-2">
        <input
          id="name"
          name="name"
          type="text"
          className="field"
          aria-describedby="name-error"
          key={state.ok ? "reset" : "keep"}
        />
        <button type="submit" disabled={pending} className="btn btn-primary shrink-0">
          {pending ? "Creating…" : "Create deck"}
        </button>
      </div>
      <p id="name-error" role="alert" className="field-error">
        {state.errors?.name ?? state.message ?? ""}
      </p>
    </form>
  );
}
