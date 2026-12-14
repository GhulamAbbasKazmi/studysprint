# Ticket 1 — App skeleton, create deck, list decks
Depends on: none

## Delivers
Next.js + Tailwind + Vitest skeleton; create a deck and see the deck list, saved in Supabase.

## Scope
- `src/lib/validation.ts`: `validateDeckName`, `isUuid`
- `src/lib/supabase/server.ts` (server-only, lazy client), `src/lib/db.ts` (deck functions)
- `src/app/actions.ts`: `createDeck` (server validation)
- `CreateDeckForm` + home page (newest first, empty state)
- `supabase/schema.sql`

## Acceptance criteria
AC-D1, AC-D2, AC-D3, AC-D4, AC-S1, AC-S2. `npm test` and `npm run build` pass.

## Tests
Empty name, whitespace name, 81 chars, valid trimmed name, `isUuid` true/false.
