# Tejiendo tu Pueblo / Weave Your Village

Protect a village's digital life, one connection at a time.

Tejiendo tu Pueblo is a browser strategy game for GenHacks 2026, wrapped in a CTF-inspired rescue story. Mordibyte, the Unraveler, has captured the village and sealed it behind the lock in the logo. Players solve progressively harder security challenges, reconnect every thread, recover the final key, defeat the monster, and free the village.

English is the default language, with Spanish available at any time. Progress will be saved locally so the complete journey remains resumable without an account, backend, or AI connection.

## Current state

The first playable security thread is complete: players cross the village, enter the green house, inspect browser-delivered files, recover three fragments, and restore the thread. Its bilingual Thread Guide accepts up to six free-text questions through an optional hosted AI service, redirects unrelated questions back to the current evidence, and automatically falls back to curated built-in guidance.

## Run locally

### Web

Requirements: Node.js 24+ and npm.

```bash
cd web
npm install
npm run dev
```

Open `http://localhost:5173`.

```bash
npm run lint
npm test
npm run build
```

### Optional server

Requirements: Go 1.22+.

Create a free Groq API key and export the variables shown in `server/.env.example` before running the server. Environment files are ignored by Git. The server still runs without a key and returns offline guidance.

```bash
cd server
go run ./cmd/server
go test ./...
```

`GET http://localhost:8080/api/health` reports whether Groq is configured. `POST /api/hint` is the rate-limited tutor endpoint. The development server proxies `/api` to Go automatically; set `VITE_API_BASE_URL` to the deployed backend URL for a production web build.

The web experience does not require the server or any AI provider.

### Free hosted setup

Deploy the repository as a Railway service and set `RAILWAY_DOCKERFILE_PATH=server/Dockerfile`. Add `GROQ_API_KEY`, `GROQ_MODEL`, and the deployed frontend URL as `ALLOWED_ORIGIN`. Configure `/api/health` as the service healthcheck path. No provider key is ever sent to the browser.

## Architecture

- `web/src/engine`: pure deterministic TypeScript simulation. No React or Phaser imports are allowed here.
- `web/src/game`: Phaser rendering and the centralized asset manifest.
- `web/src/ui`: React interface components as the project grows.
- `web/src/store`: Zustand UI and bridge state.
- `web/src/i18n`: all player-facing interface text in Spanish and English.
- `server`: optional Go AI proxy with rate limits, daily budgets, response caching, grounded prompts, output guards, and offline fallback.

## AI safety checks

The Thread Guide treats player text as untrusted data, classifies whether each question belongs to the active challenge, retries one invalid provider response, strips URLs, and prevents early solution leaks. Harmless unrelated questions receive a brief AI-generated conversational bridge back to the current evidence; prompt-injection attempts and provider failures use deterministic built-in guidance. The six-question mission budget is enforced in both the browser and the API. The current automated adversarial suite passes 25/25 cases without sending those injection prompts to the provider. Run it with `cd server && go test ./test/injection`.

## Accessibility and resilience

The interface supports keyboard operation, visible focus, reduced motion, bilingual switching, and non-color state encoding. The game is designed to remain fully playable with the backend unavailable.

## Credits

See [CREDITS.md](CREDITS.md) for generated art provenance, fonts, libraries, and AI-tool disclosure.

## Event

Built during GenHacks 2026. Final live link, demo video, chosen track, security results, and playtest evidence will be added before submission.
