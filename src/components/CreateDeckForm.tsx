"use client";

import { useActionState } from "react";
import { createDeckAction, type FormState } from "@/app/actions";

const initial: FormState = {};

export function CreateDeckForm() {
  const [state, action, pending] = useActionState(createDeckAction, initial);
  return (
    <form action={action} className="flex flex-col gap-2">
      <label htmlFor="name" className="text-sm font-medium">
        New deck name
      </label>
      <div className="flex gap-2">
        <input
          id="name"
          name="name"
          type="text"
          className="flex-1 rounded border px-3 py-2"
          aria-describedby="name-error"
          key={state.ok ? "reset" : "keep"}
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
        >
          {pending ? "Creating…" : "Create deck"}
        </button>
      </div>
      <p id="name-error" role="alert" className="min-h-5 text-sm text-red-600">
        {state.errors?.name ?? state.message ?? ""}
      </p>
    </form>
  );
}
