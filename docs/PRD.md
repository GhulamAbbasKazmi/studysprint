# StudySprint — Product Requirements Document

## 1. Problem and users
Students who want to memorise facts need a quick way to make flashcards and revisit hard cards more often than easy ones. StudySprint is a tiny web app where a student creates a deck, adds cards (question on the front, answer on the back) and studies the deck using Leitner boxes: cards answered correctly move up a box and return less often; cards answered wrongly go back to box 1. There is no login and no AI; it is a 2-hour MVP deployed on Vercel with data in Supabase Postgres.

## 2. Decisions from the grilling
| Question | Decision |
|---|---|
| Order within a box | Oldest card first (lowest box first overall) |
| Missed card in a session | A missed card drops to box 1 and returns at the end of the same session until answered correctly (changed from "once per session" after trying the app) |
| Who sees decks (no login) | One shared set of decks for everyone with the URL |
| Deleting | Out of MVP (stretch goal only) |

## 3. User stories
1. As a student, I can create a deck with a name so I can group cards by topic.
2. As a student, I can see a list of all decks, newest first.
3. As a student, I can add a card (front = question, back = answer) to a deck.
4. As a student, I see the cards in a deck and which box each is in.
5. As a student, I can study a deck: see the front, reveal the back, then mark "Got it" or "Missed it".
6. As a student, I see a summary when a study session ends.

## 4. Acceptance criteria
**Decks**
- AC-D1: Submitting an empty or whitespace-only deck name shows "Name is required" and saves nothing.
- AC-D2: A deck name longer than 80 characters (after trimming) shows "Name must be 80 characters or fewer".
- AC-D3: A valid name is trimmed, saved, and appears at the top of the deck list.
- AC-D4: With no decks, the home page shows "No decks yet — create your first one".

**Cards**
- AC-C1: Saving a card with an empty front shows "Front is required".
- AC-C2: Saving a card with an empty back shows "Back is required".
- AC-C3: A front or back of exactly 200 characters is accepted; 201 characters shows "Front must be 200 characters or fewer" / "Back must be 200 characters or fewer".
- AC-C4: Front and back are trimmed before saving; when both are invalid both errors are shown together.
- AC-C5: A new card is saved in box 1.
- AC-C6: Validation runs on the server as well as the form; a deck id that is not a UUID or does not exist returns a not-found page.

**Study / Leitner**
- AC-L1: A card in box 2 answered correctly moves to box 3.
- AC-L2: A card in box 5 answered correctly stays in box 5.
- AC-L3: A card in any box answered wrongly moves to box 1 (e.g. box 4 → 1; box 1 stays 1).
- AC-L4: Given cards in boxes 3, 1, 2, the first card shown is the box-1 card.
- AC-L5: Cards in the same box are ordered oldest first.
- AC-L6: A card answered correctly is not shown again in the session. A card answered wrongly goes to box 1 and is added to the end of the same session's queue. After the last card a summary shows how many answers were "Got it" and how many were "Missed it".
- AC-L7: A deck with no cards shows "No cards yet" with a link to add cards.
- AC-L8: A box value outside the integers 1–5 is rejected by the logic (RangeError).

**Security / platform**
- AC-S1: The Supabase secret key is only read in server code and is never sent to the browser or committed.
- AC-S2: Database errors are logged on the server; the user only sees "Could not save. Please try again."

## 5. Leitner rules (exact)
- Boxes are the integers 1 to 5. A new card starts in box 1.
- Correct answer: box = min(box + 1, 5).
- Wrong answer: box = 1.
- Study order: ascending box; ties broken by `created_at` ascending (oldest first).
- A session walks the ordered list once, but a missed card is appended to the end of the queue (in box 1) and shown again until answered correctly. Box changes are saved immediately after each answer.

## 6. Data model (Supabase Postgres)
**decks**: `id uuid pk default gen_random_uuid()`, `name text not null check (1..80 chars)`, `created_at timestamptz default now()`.
**cards**: `id uuid pk default gen_random_uuid()`, `deck_id uuid not null references decks(id) on delete cascade`, `front text not null check (1..200)`, `back text not null check (1..200)`, `box int not null default 1 check (1..5)`, `created_at timestamptz default now()`.
Row level security is enabled on both tables with no policies: only the server using the secret key can read or write.

## 7. Test seams
- `src/lib/leitner.ts`: `nextBox`, `orderForStudy`, `pickNextCard`, `requeueMissed` (pure).
- `src/lib/validation.ts`: `validateCard`, `validateDeckName`, `isUuid` (pure).

## 8. Out of scope
Login/accounts/sharing; editing or deleting decks and cards (delete is a stretch goal); images, rich text, import/export; statistics, charts, streaks, reminders; any paid service or API key other than Supabase; AI features.

## 9. Constraints
Free tiers only (GitHub, Supabase, Vercel Hobby). Next.js App Router + TypeScript + Tailwind, Vitest. Secrets only via environment variables.
