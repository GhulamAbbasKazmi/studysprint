# Ticket 3 — Study mode with Leitner boxes
Depends on: Ticket 2

## Delivers
Study page: flip card, Got it / Missed it, box updates saved, session summary.

## Scope
- `src/lib/leitner.ts`: `nextBox`, `orderForStudy`, `pickNextCard`
- `answerCard` server action, `/decks/[id]/study` page, `StudySession` component

## Acceptance criteria
AC-L1 to AC-L8.

## Tests
2→3, 5 stays 5, 4→1, 1 stays 1, invalid box throws, boxes 3/1/2 pick box 1, same-box oldest first, no mutation, empty list → null.
