# AGENTS.md

Project: **Tejiendo tu Pueblo** (Weave Your Village), a GenHacks 2026 submission.
Full specification: read `PROJECT_SPEC.md` before any task. It is the source of truth.

## Non-negotiables
- Game logic lives in pure TypeScript under `web/src/engine`, deterministic (seeded RNG) and unit-tested. Rendering code never contains game rules.
- The game must be fully playable without the backend and without AI. AI is an optional layer with offline fallback.
- No secrets in the repo. Use `.env` and `.env.example`. Never put API keys in client code.
- Fictional brands only (Banco Altiplano, TeleAndes, PagoQR Andino).
- Declare every external asset, font, library, and AI tool in `CREDITS.md`.
- Code, comments, commits, and docs in English. Player-facing text only in `web/src/i18n/{es,en}.json` and data files.
- Ask before adding dependencies not listed in the spec. If the spec conflicts with reality (API changed, license differs), stop and ask.

## Working agreements
- Deliver small vertical slices that run in the browser. Never leave `main` broken.
- Commit often with `feat:`, `fix:`, `docs:`, `test:`, `chore:` prefixes.
- Add or update tests with every engine change. Run lint, tests, and build before finishing a task.
- Keep accessibility in every UI change: keyboard access, visible focus, reduced motion, no flashing, not color alone.
- Do not use real personal data or real company names anywhere.

## Commands (fill in as the repo grows)
- Web: `cd web && npm install && npm run dev | test | build`
- Server: `cd server && go run ./cmd/server` and `go test ./...`

## Current focus
Follow the roadmap in `PROJECT_SPEC.md` section 9. Start with Sprint 0.
