# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

These files track the project. Each fact lives in only one of them:

- `product-roadmap.md`: goal, users, tech stack, and stage progress.
- `product-backlog.md`: agreed features and their status. Refer to features elsewhere by ID (`BB-001`).
- `design-principles/`: design decisions, one file per area. Read only the files your task needs:
  - `ui-ux.md`: screens, colours, components.
  - `data.md`: data structure, on the phone and in Supabase.
  - `coding.md`: folder structure, naming, languages. Read before writing any code.
  - `work-split.md`: which agent owns which files. Read before splitting work or running agents in parallel.

Rules:

- Keep it simple. Don't add documents, folders or process unless the user asks.
- Record only what the user has confirmed. Don't write app code before the goal, users and stack are agreed.
- The user communicates in Vietnamese; write project docs in Vietnamese.
- Run from `app/`: `npm run dev` (http://localhost:5173, also open to phones on the same Wi-Fi at the `Network` address it prints), `npm run typecheck`, `npm test`, `npm run build`. Single test file: `npx vitest run src/data/time.test.ts`.
