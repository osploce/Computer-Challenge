# Informatika Igra — Edukativne Igre

Interaktivna Croatian-language educational informatics game app for elementary school students (ages 8–14). 10 mini-game levels (each harder), cumulative scoring (+10 correct, -5 wrong, -5 hint), animations, solo and multiplayer modes, and a diploma on completion.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/informatika-igra run dev` — run the frontend (port 22066)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Wouter routing, Framer Motion, Tailwind CSS, TanStack Query
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/informatika-igra/src/pages/` — Home, Lobby, Game (router), Leaderboard, Diploma, Multiplayer
- `artifacts/informatika-igra/src/games/` — 10 game components (osmosmjerka, memory, vjesala, razvrstavanje, krizaljka, utrka, kviz, pacman, milionar, escape-room)
- `artifacts/informatika-igra/src/data/game-content.ts` — all game data (questions, words, puzzles)
- `artifacts/informatika-igra/src/components/celebration.tsx` — Celebration, WrongAnimation, LevelCompleteOverlay
- `artifacts/api-server/src/routes/` — players, leaderboard, sessions
- `lib/db/src/schema.ts` — players + game_sessions tables
- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth)
- `lib/api-client-react/src/generated/api.ts` — generated hooks

## Architecture decisions

- Contract-first: OpenAPI spec drives all client hooks and server validation via Orval codegen.
- Player identity is stored in localStorage (`playerId`, `playerNickname`); no server-side auth.
- `useGetPlayerProgress` / `useGetPlayer` require `queryKey` in the query options object due to Orval-generated hook shape.
- `useSubmitScore`, `useJoinSession` are called with no args; `mutate()` takes `{playerId, data}` / `{sessionCode, data}`.
- Score updates navigate back to lobby after 3s delay following game completion.

## Product

10 educational mini-games in Croatian:
1. **Osmosmjerka** — word search grid (find hidden IT terms)
2. **Memory** — card pair matching (IT terms ↔ definitions)
3. **Vješala** — hangman with Croatian IT vocabulary
4. **Razvrstavanje** — drag-and-drop categorisation (input/output/storage)
5. **Križaljka** — crossword with IT clues
6. **Utrka tipkanja** — 60-second typing race
7. **Kviz** — multiple-choice 10-question quiz
8. **Pacman labirint** — maze navigation; green dots = +10, red dots = -5
9. **Milijunaš** — Who Wants to Be a Millionaire format with lifelines
10. **Escape room** — 5 sequential logic/coding puzzles

## User preferences

_Populate as you build._

## Gotchas

- Do NOT run `pnpm run dev` at workspace root — use `restart_workflow` or the workflow UI.
- CSS `@import url(...)` for Google Fonts must come before all other `@import` statements.
- Orval generates `useGetPlayerProgress(playerId, { query: { ..., queryKey: [...] } })` — the `queryKey` field inside `query` is required by TypeScript even when using the default key.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
