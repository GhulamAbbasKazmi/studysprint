# StudySprint

A small flashcard app. Create decks, add cards (question on the front, answer on the back) and study them with Leitner boxes: a right answer moves a card up a box (max 5), a wrong answer sends it back to box 1, and lower boxes are shown first. No login, no AI, no paid services.

**Live site:** https://studysprint-smoky.vercel.app/

## Stack
Next.js (App Router, TypeScript), Tailwind, Supabase Postgres, Vitest. Deployed on Vercel.

## Docs
- [PRD](docs/PRD.md)
- [Tickets](docs/tickets/)
- [Implementation plan](docs/IMPLEMENTATION_PLAN.md)

## Run locally
1. `npm install`
2. Create the tables by running [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL editor.
3. Create a file named `.env.local` (it is git-ignored) with these two variables, using your own values:
   - `SUPABASE_URL`
   - `SUPABASE_SECRET_KEY`
4. `npm run dev` and open http://localhost:3000

The secret key is only read in server code (`src/lib/supabase/server.ts`). Never commit it. On Vercel, set the same two variables in Project Settings → Environment Variables.

## Scripts
`npm run dev` · `npm test` · `npm run lint` · `npm run build`

## Tests
`npm test` runs Vitest on the pure logic: Leitner rules and study order (`src/lib/leitner.ts`) and input validation (`src/lib/validation.ts`).
