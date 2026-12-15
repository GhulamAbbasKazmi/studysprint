# Reflection

## 1. Which /grill-me recommendation did you disagree with, and why?
At first I accepted all the recommendations, including "each card is shown once per session", so a missed card waits until the next session. After using the app I disagreed with that one: if I miss a card I want to see it again straight away, otherwise the study session does not help me fix the mistake. I changed the PRD (AC-L6), added a `requeueMissed` function with 4 tests, and now a missed card goes to box 1 and comes back at the end of the same session.

## 2. What did you cut from scope, and why?
I cut login, editing and deleting decks and cards, statistics, and images. It was a 2-hour project, so I focused on a small app that was tested, committed and live rather than a bigger one that was not.

## 3. Name one bug or mistake that a test or git diff caught (or would have caught).
While using the finished app I found that the "Study again" button did nothing after a session ended. It was a link to the same page I was already on, so the old finished screen stayed. I fixed it by making the button reload the page and committed it as `fix: study again reloads the session`. A unit test would not have caught it, so it needed a manual run-through.

## 4. What's the difference between your CLAUDE.md rules and a skill like tdd?
CLAUDE.md has the project rules that always apply, like writing tests first and never committing secrets. A skill like tdd is a reusable recipe that only turns on when the job needs it, such as when writing code with tests.

## 5. Why must .env.local never be committed, and where do the keys live in production?
It contains my Supabase secret key, and anyone who found it in the public repo could read or delete my database. The file is listed in .gitignore, and in production the keys are stored as environment variables in Vercel's project settings.
