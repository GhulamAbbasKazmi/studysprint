# Ticket 2 — Add cards to a deck
Depends on: Ticket 1

## Delivers
Deck page with its cards (front, box) and an add-card form with validation.

## Scope
- `validateCard` in `src/lib/validation.ts`
- card functions in `src/lib/db.ts`, `addCard` server action
- `AddCardForm`, `/decks/[id]` page, "Study this deck" link

## Acceptance criteria
AC-C1 to AC-C6, AC-S2.

## Tests
Empty front ("Front is required"), 201-char back, whitespace back, exactly 200 accepted, both errors together, trimming.
