# StudySprint — Implementation Plan

Author: Opus (planning). Executor: Sonnet in Claude Code.
Source of truth for the process: the assignment brief (Parts 0–8). This plan adds the technical detail so the executor doesn't have to guess.

---

## 0. Rules for the executing model (read first)

1. Follow `CLAUDE.md` at all times. One ticket at a time. Show a plan and **wait for approval** before writing code.
2. Steps marked **🧑 HUMAN** must be done by Abbas himself. Stop, tell him exactly what to do, and wait. Do not try to do them for him. These steps are graded as *his* work (answering /grill-me, disagreeing, approving the scope, the reflection).
3. **Secrets:** never read, print, `cat` or edit `.env.local`. Never ask Abbas to paste a key into chat. Never create `.env.example` or any other `.env*` file in the repo (any `.env` file in GitHub = automatic zero for the Git section). Document env var *names* in the README instead.
4. `SUPABASE_SECRET_KEY` is used **only** in server code (server actions / server components / `src/lib/supabase/server.ts`). Never in a `"use client"` file. No `NEXT_PUBLIC_` prefix on any Supabase variable.
5. Tests first for all logic (red → green). Never delete or weaken a test to make it pass.
6. Allowed npm packages (still ask before installing): whatever `create-next-app` installs, `@supabase/supabase-js`, `vitest`, `server-only`. Nothing else without asking.
7. Use the skills named in each step: `/mattpocock-skills:grill-me`, `:to-spec`, `:to-tickets`, `:implement`, the `tdd` skill (auto), `frontend-design` (auto for UI), `diagnosing-bugs` (when something breaks), `:code-review` (stretch).
8. Commit messages use `feat:`, `fix:`, `test:`, `docs:`, `chore:`. One command per terminal line.
9. If time runs short: **cut features, not steps.** The order to cut is in §9.

---

## 1. Time budget (≈2 h)

| Part | What | Min |
|---|---|---|
| 0 | Setup check | 10 |
| 1 | Folder, git, .gitignore, skills, CLAUDE.md, commit 1 | 15 |
| 2 | PRD via grill-me → to-spec, commit 2 | 20 |
| 3 | Tickets via to-tickets, commit 3 | 10 |
| 4 | Supabase project + SQL + .env.local | 10 |
| 5 | GitHub repo + first push | 10 |
| 6 | Build tickets 1→4 with tests (deploy right after ticket 1) | 35 |
| 7 | Vercel deploy (done after ticket 1) | 10 |
| 8 | Final checks, screenshots, reflection | 5 |

---

## 2. Target architecture (what we are building toward)

### Stack
Next.js (App Router, TypeScript, `src/` dir) + Tailwind + Supabase Postgres via `@supabase/supabase-js` (server only) + Vitest. Deployed on Vercel. npm.

### Folder layout (target)
```
studysprint/
├─ .gitignore
├─ CLAUDE.md
├─ README.md
├─ docs/
│  ├─ IMPLEMENTATION_PLAN.md   (this file)
│  ├─ PRD.md                   (from /to-spec — name may differ, keep what the skill makes)
│  └─ tickets/                 (one .md per ticket, from /to-tickets)
├─ supabase/
│  └─ schema.sql               (the SQL from §5, for the record — no secrets)
├─ src/
│  ├─ lib/
│  │  ├─ leitner.ts            (pure logic — no imports from Next or Supabase)
│  │  ├─ validation.ts         (pure logic)
│  │  ├─ supabase/server.ts    (server-only client factory)
│  │  └─ db.ts                 (server-only data access: decks + cards)
│  └─ app/
│     ├─ actions.ts            ("use server" — createDeck, addCard, answerCard)
│     ├─ layout.tsx
│     ├─ page.tsx              (deck list + create deck form)
│     └─ decks/[id]/
│        ├─ page.tsx           (deck detail: cards list + add card form + Study button)
│        └─ study/page.tsx     (server: loads + orders cards → <StudySession/>)
│  └─ components/
│     ├─ CreateDeckForm.tsx    ("use client", useActionState)
│     ├─ AddCardForm.tsx       ("use client", useActionState)
│     └─ StudySession.tsx      ("use client", flip card + Got it / Missed it)
├─ tests/
│  ├─ leitner.test.ts
│  └─ validation.test.ts
└─ vitest.config.ts
```
Keep every file under ~200 lines.

### Pure logic — exact contracts (the "test seams")

`src/lib/leitner.ts`
```ts
export const MIN_BOX = 1;
export const MAX_BOX = 5;

export type StudyCard = { id: string; box: number; created_at: string };

/** Right: box + 1, capped at 5. Wrong: back to 1. Throws RangeError if box is not an integer 1–5. */
export function nextBox(box: number, correct: boolean): number;

/** Returns a NEW array: lowest box first; ties broken by created_at ascending (oldest first). Does not mutate input. */
export function orderForStudy<T extends StudyCard>(cards: T[]): T[];

/** First card of orderForStudy, or null for an empty list. */
export function pickNextCard<T extends StudyCard>(cards: T[]): T | null;
```

`src/lib/validation.ts`
```ts
export const MAX_CARD_LENGTH = 200;
export const MAX_DECK_NAME_LENGTH = 80;

type Result<T, F extends string> =
  | { ok: true; value: T }
  | { ok: false; errors: Partial<Record<F, string>> };

/** Trims both sides first. Messages are exact strings (tests check them). */
export function validateCard(input: { front: unknown; back: unknown }):
  Result<{ front: string; back: string }, "front" | "back">;

export function validateDeckName(input: unknown): Result<{ name: string }, "name">;

export function isUuid(value: unknown): value is string;
```
Exact error messages:
- `"Front is required"` / `"Back is required"` (empty or whitespace-only, or not a string)
- `"Front must be 200 characters or fewer"` / `"Back must be 200 characters or fewer"`
- `"Name is required"` / `"Name must be 80 characters or fewer"`

Length is measured **after trimming**, in characters (`[...str].length` is fine; plain `.length` is acceptable for MVP).

### Study session behaviour (exact)
- Study page loads all cards of the deck and orders them with `orderForStudy`.
- The session walks that ordered list **once** (each card shown once per session) — this avoids an endless loop on a missed box-1 card.
- Card shows the front. Button "Show answer" flips to the back. Then "Got it" / "Missed it".
- Clicking calls server action `answerCard(cardId, correct)`; the server reads the card's current box, computes `nextBox`, saves it, returns the new box. The UI shows e.g. "Moved to box 3" briefly and advances.
- After the last card: "Session complete — X got it, Y missed" + buttons "Study again" (reload) and "Back to deck".
- Deck with 0 cards: "No cards yet" + link to add cards.

### Server side
- `src/lib/supabase/server.ts`: `import "server-only";` then a `getSupabase()` that creates the client **lazily** (inside the function, not at module top level) with `process.env.SUPABASE_URL` and `process.env.SUPABASE_SECRET_KEY`, `{ auth: { persistSession: false } }`. If either is missing, throw `new Error("Missing SUPABASE_URL or SUPABASE_SECRET_KEY")` (never include the values).
- `src/lib/db.ts` (`import "server-only"`): `listDecks()`, `getDeck(id)`, `createDeck(name)`, `listCards(deckId)`, `createCard(deckId, front, back)`, `getCard(id)`, `updateCardBox(id, box)`.
- `src/app/actions.ts` (`"use server"`): every action validates input **on the server** with the validation functions (and `isUuid` for ids) before touching the DB. On DB error: `console.error` server-side, return `{ error: "Could not save. Please try again." }` — never send raw DB errors to the browser. After a successful write: `revalidatePath(...)`.
- Pages that read from the DB: this Next.js version has `cacheComponents` enabled, so `force-dynamic` is not available. Instead, put the DB read in an async component wrapped in `<Suspense>` that calls `await connection()` (from `next/server`) first, so `next build` never queries Supabase.
- Route params are async in current Next.js: `({ params }: { params: Promise<{ id: string }> })` → `const { id } = await params;`. Invalid uuid or missing deck → `notFound()`.
- Forms: client components using `useActionState` from `react` to show field errors under the inputs.

---

## 3. Part 0 — Setup check (🧑 HUMAN, 10 min)

Abbas runs, one per line:
```
node -v
git --version
claude --version
git config --global user.name "Ghulam Abbas"
git config --global user.email "<his GitHub email>"
```
Accounts ready: GitHub, Supabase (sign in with GitHub), Vercel (Hobby, sign up with GitHub).

---

## 4. Part 1 — Folder, git, skills, CLAUDE.md (15 min)

1. 🧑 HUMAN (terminal):
   ```
   mkdir studysprint
   cd studysprint
   git init
   ```
2. Create `.gitignore` **before anything else**, exactly:
   ```
   .env*
   node_modules
   .next
   .vercel
   .DS_Store
   ```
3. 🧑 HUMAN: start `claude` in the folder, then run one at a time:
   ```
   /plugin install mattpocock-skills@claude-plugins-official
   /plugin install frontend-design@claude-plugins-official
   ```
   If "Restart to apply": `/exit`, then `claude` again. Then:
   ```
   /mattpocock-skills:setup-matt-pocock-skills
   ```
   Issue tracker → **local markdown files**. If triage skill missing, carry on.
4. Create `CLAUDE.md` with the exact content in Appendix A.
5. Put this plan at `docs/IMPLEMENTATION_PLAN.md`.
6. 🧑 HUMAN (second terminal):
   ```
   git status
   git add .
   git commit -m "chore: project setup, skills config and CLAUDE.md"
   ```
✅ `git log --oneline` shows 1 commit.

---

## 5. Part 2 — PRD (20 min)

1. `/clear`, then 🧑 HUMAN pastes the grill-me prompt from the brief (Part 2.1).
2. 🧑 HUMAN answers ~8 questions. **He must disagree with at least one recommendation and say why** (graded; he writes it in his own words). Executor: do not answer for him.
   Decisions this plan assumes (Abbas may accept these when they come up):
   - No login, single shared data set (anyone with the URL sees the same decks).
   - Deck: name only (1–80 chars). Card: front + back (1–200 chars each, trimmed).
   - New cards start in box 1. Right → +1 (max 5). Wrong → box 1.
   - Study order: lowest box first, oldest card first within a box. Each card once per session.
   - No editing/deleting in MVP.
   - All DB access on the server with the secret key; RLS on with no policies.
3. After ~8 questions or 12 minutes, 🧑 HUMAN pastes the stop prompt from the brief.
4. Scope cut (🧑 HUMAN reviews): remove login/accounts/sharing, editing/deleting decks, images/rich text/import/export, stats/charts/streaks/reminders, any paid service or extra API key.
5. Run `/mattpocock-skills:to-spec`. Accept the test seams `leitner.ts` and `validation.ts` from §2.
6. Check the PRD contains — add anything missing:
   - [ ] Problem and users (one paragraph)
   - [ ] User stories ("As a student, I can …") for: create deck, see decks, add card, study deck
   - [ ] **Testable** acceptance criteria with exact messages, e.g. "Saving a card with an empty front shows 'Front is required'", "A card in box 5 answered correctly stays in box 5"
   - [ ] Out-of-scope list
   - [ ] Data model (both tables, all columns, constraints) — match §6 SQL
   - [ ] Leitner rules written exactly (boxes 1–5, right, wrong, order, once-per-session)
7. 🧑 HUMAN:
   ```
   git add .
   git commit -m "docs: PRD for StudySprint"
   ```

---

## 6. Part 3 — Tickets (10 min)

Run `/mattpocock-skills:to-tickets`. Steer it to this breakdown (vertical slices, one file per ticket in a folder, ideally `docs/tickets/`; if it writes one big file, ask it to split):

| # | Ticket | Depends on | Acceptance criteria (summary) |
|---|---|---|---|
| 1 | App skeleton + create deck + list decks (Supabase) | — | Next.js app runs; Vitest set up; `validateDeckName` tested; home page lists decks newest first; creating a deck with empty name shows "Name is required"; deck saved in Supabase. Includes `supabase/schema.sql`. |
| 2 | Add cards to a deck, with validation | 1 | Deck page shows deck name + its cards (front, box); add-card form; `validateCard` tests incl. exact messages and 200/201 boundary; server re-validates; new card is box 1. |
| 3 | Study mode with Leitner boxes | 2 | `nextBox`/`orderForStudy`/`pickNextCard` tests; study page shows lowest box first; flip; Got it/Missed it updates box in DB; session-complete screen; empty-deck message. |
| 4 | Polished UI (frontend-design skill) | 3 | Calm study look, one accent colour, big centred flip card, works at 375 px wide; no logic changes; all tests still pass. |
| 5 | Deploy to Vercel | **1 only** | Live URL; env vars set in Vercel; creating a deck works on the live site; README has the live URL. |

🧑 HUMAN approves the breakdown, then:
```
git add .
git commit -m "docs: tickets"
```

---

## 7. Part 4 — Supabase (🧑 HUMAN, 10 min)

1. supabase.com/dashboard → New project → name `studysprint`, save DB password somewhere safe, nearest region (e.g. Mumbai/Singapore).
2. SQL Editor → New query → run:
```sql
create table decks (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  created_at timestamptz default now()
);

create table cards (
  id uuid primary key default gen_random_uuid(),
  deck_id uuid not null references decks(id) on delete cascade,
  front text not null check (char_length(front) between 1 and 200),
  back text not null check (char_length(back) between 1 and 200),
  box int not null default 1 check (box between 1 and 5),
  created_at timestamptz default now()
);

create index cards_deck_id_idx on cards(deck_id);

alter table decks enable row level security;
alter table cards enable row level security;
```
3. Project Settings → API Keys: copy **Project URL** and **Secret key** (`sb_secret_…`, or `service_role` on old projects).
4. Abbas creates `.env.local` himself (editor, not chat):
   ```
   SUPABASE_URL=https://xxxx.supabase.co
   SUPABASE_SECRET_KEY=sb_secret_xxxx
   ```
5. `git status` → `.env.local` must **not** appear. If it does, fix `.gitignore` before anything else.

Executor: the same SQL goes into `supabase/schema.sql` during ticket 1.

---

## 8. Part 5 — GitHub (🧑 HUMAN, 10 min)

1. github.com → New repository → `studysprint`, **Public**, no README/.gitignore/license.
2. ```
   git remote add origin https://github.com/<username>/studysprint.git
   git branch -M main
   git push -u origin main
   ```
   Password prompt → `gh auth login`, then push again.
✅ Repo shows CLAUDE.md, docs, PRD, tickets — and **no** `.env.local`.

---

## 9. Part 6 — Build the tickets (35 min)

### The rhythm (every ticket)
```
git checkout main
git checkout -b ticket-N
```
`/clear` → `/mattpocock-skills:implement docs/tickets/<ticket-N file>` → executor shows plan → 🧑 HUMAN approves → tests first (red) → code (green) →
```
npm test
npm run dev
```
🧑 HUMAN tries it at http://localhost:3000 → `git status` → `git diff` (q to exit) → commit(s) →
```
git push -u origin ticket-N
git checkout main
git merge --no-ff ticket-N -m "Merge ticket-N: <title>"
git push
```
(`--no-ff` keeps a visible merge per ticket, and pushing the branch first makes the branches show on GitHub — both help the "branches used for tickets" grade.)

Aim for **2 commits per ticket** (a `test:` commit when tests are red/green on the logic, then a `feat:` commit) → easily ≥ 6 commits total.

Before every push, run this safety check (must print nothing):
```
git ls-files | grep -i "\.env"
git grep -n "sb_secret_"
```

### Ticket 1 — skeleton + decks
1. Scaffold Next.js. `create-next-app` refuses non-empty folders that contain unknown files (`CLAUDE.md`), so scaffold in a temp folder and move it in:
   ```
   npx create-next-app@latest ../ss-tmp --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm
   ```
   (If a flag is rejected, check `npx create-next-app@latest --help`.) Copy everything from `../ss-tmp` into `studysprint` **except** `.git` and `.gitignore`; then append any extra lines from its `.gitignore` to ours (keep `.env*`). Delete `../ss-tmp`. Run `npm install`.
2. Install (with approval): `npm install @supabase/supabase-js server-only` and `npm install -D vitest`.
3. `vitest.config.ts`: `environment: "node"`, `include: ["tests/**/*.test.ts"]`, alias `@` → `./src` via `path.resolve` (no extra plugin). `package.json` → `"test": "vitest run"`.
4. Tests first — `tests/validation.test.ts` (deck part): empty name → "Name is required"; whitespace name → "Name is required"; 81 chars → "Name must be 80 characters or fewer"; valid name is trimmed; `isUuid` true/false cases.
5. Implement `validateDeckName`, `isUuid`, `supabase/server.ts`, `db.ts` (deck functions), `createDeck` action, `CreateDeckForm`, home page (list decks newest first, each links to `/decks/[id]`; empty state "No decks yet — create your first one").
6. Add `supabase/schema.sql` (SQL from §7).
7. `npm run build` must pass locally.
8. Commits: `test: deck name validation`, `feat: create and list decks`.
9. Merge + push → **go do Part 7 (deploy) now.**

### Ticket 2 — cards
1. Tests first in `tests/validation.test.ts`:
   - empty front → "Front is required" ⭐ (required by brief)
   - 201-char back → "Back must be 200 characters or fewer" ⭐ (required by brief)
   - whitespace-only back → "Back is required"
   - exactly 200 chars accepted
   - both errors returned together when both empty
   - values are trimmed
2. Implement `validateCard`, db card functions, `addCard(deckId, prevState, formData)` action, `AddCardForm`, deck page (name, card list with "Box N" badge, card count, "Study this deck" button, back link).
3. Commits: `test: card validation`, `feat: add cards to a deck`.

### Ticket 3 — study mode
1. Tests first in `tests/leitner.test.ts`:
   - box 2 correct → 3 ⭐
   - box 5 correct → stays 5 ⭐
   - box 4 wrong → 1 ⭐
   - box 1 wrong → stays 1
   - `nextBox(0, true)` and `nextBox(6, true)` and `nextBox(2.5, true)` throw RangeError
   - cards in boxes 3, 1, 2 → `pickNextCard` returns the box-1 card ⭐
   - same box → older `created_at` first
   - `orderForStudy` does not mutate its input
   - `pickNextCard([])` → null
2. Implement `leitner.ts`, `answerCard(cardId, correct)` action (validate uuid + boolean; read current box; `nextBox`; update; `revalidatePath`), study page (server loads + orders), `StudySession` client component per §2.
3. Commits: `test: Leitner box rules and study order`, `feat: study mode with Leitner boxes`.

### Ticket 4 — UI polish
Prompt (from brief): calm study app, warm off-white background, one strong accent colour, big readable card centred in study mode that flips to show the answer, clear "Got it" / "Missed it" buttons, works on a phone. Plan first and list components. Keep accessibility basics: real `<button>`s, labels on inputs, visible focus, good contrast. No logic changes; `npm test` and `npm run build` still pass.
Commit: `feat: polished UI with frontend-design`.

### Required test checklist (≥ 6, all passing)
⭐ marked above = the six the brief requires. Final count should be ~15+.

### When something breaks
Paste the real error: "Use diagnosing-bugs. When I … I get: <error>. Find the root cause before changing anything, and add a test that would have caught it." Undo uncommitted mess: `git restore .`

---

## 10. Part 7 — Deploy to Vercel (🧑 HUMAN, right after ticket 1)

1. vercel.com → Add New… → Project → Import `studysprint` (Adjust GitHub App Permissions if missing). Preset: Next.js.
2. Environment Variables (before Deploy): `SUPABASE_URL`, `SUPABASE_SECRET_KEY` — same values as `.env.local`, all environments.
3. Deploy → open the live URL → create a deck → it appears after refresh.
4. Fails? Build error → run `npm run build` locally and paste error. Saving fails → env vars missing/misspelled → fix → Deployments → ⋯ → Redeploy. Otherwise → deployment Logs → paste red lines.
5. Every later `git push` to main redeploys automatically. Re-test the live site after tickets 2, 3, 4 (create deck → add cards → study).

---

## 11. Finish (after ticket 4)

1. Branch `docs-readme` → `README.md`: what it is, live URL, stack, how to run locally (`npm install`, create `.env.local` with `SUPABASE_URL` and `SUPABASE_SECRET_KEY` — names only), `npm test`, link to PRD and tickets. Commit `docs: README with live URL`. Merge + push.
2. Final safety check (§9) prints nothing. `git status` → "nothing to commit, working tree clean" and "up to date with 'origin/main'".
3. 🧑 HUMAN screenshots: `npm test` passing; `git log --oneline` (≥ 6 commits).
4. 🧑 HUMAN writes the reflection (5 answers, 1–2 sentences each, his own words):
   1. Which /grill-me recommendation he disagreed with, and why.
   2. What he cut from scope, and why.
   3. One bug or mistake a test or `git diff` caught (or would have caught).
   4. Difference between CLAUDE.md rules (always-on project rules) and a skill like tdd (a reusable recipe loaded when the job fits).
   5. Why `.env.local` must never be committed, and where keys live in production (Vercel env vars).
   Tip: jot these down during the build as they happen.
5. Submit: repo link, live URL, PRD path, tickets folder path, 2 screenshots, reflection.

### Stretch (only if everything above is done)
- GitHub Action `.github/workflows/test.yml` running `npm ci` + `npm test` on push (`ci:`/`chore:` commit).
- Box counts per deck on the deck page.
- `/mattpocock-skills:code-review` on a branch, fix findings.
- Delete deck with "Are you sure?" step.

---

## 12. If you run out of time — cut in this order
1. Stretch goals
2. Ticket 4 polish → keep plain Tailwind defaults
3. "Moved to box N" feedback and session summary → just advance to next card
Never cut: PRD sections, tickets folder, the 6 required tests, branches + commits, the live deploy, the reflection.

---

## Appendix A — CLAUDE.md (exact content)

```markdown
# StudySprint

A flashcard app: decks of cards, study mode with Leitner boxes.
The PRD and tickets are in this repo (created by /to-spec and /to-tickets).

## Stack
Next.js (App Router, TypeScript), Tailwind, Supabase Postgres, Vitest.
Deployed on Vercel. Package manager: npm. No AI or paid APIs.

## Commands
npm run dev | npm test | npm run lint | npm run build

## Rules
- One ticket at a time. Show a plan and wait for approval before coding.
- Write tests first for all logic. Never delete or weaken a test to make it pass.
- Secrets only from process.env. Never print or commit .env files.
- SUPABASE_SECRET_KEY is server-only: use it only in server code, never in client components.
- Validate input on the server: card front and back are required, max 200 characters.
- Ask before adding any new npm package.
- Keep files under ~200 lines. Prefer simple, readable code.
```

## Appendix B — Expected commit log (≥ 6)
```
docs: README with live URL
Merge ticket-4: polished UI
feat: polished UI with frontend-design
Merge ticket-3: study mode
feat: study mode with Leitner boxes
test: Leitner box rules and study order
Merge ticket-2: add cards
feat: add cards to a deck
test: card validation
Merge ticket-1: decks
feat: create and list decks
test: deck name validation
docs: tickets
docs: PRD for StudySprint
chore: project setup, skills config and CLAUDE.md
```
