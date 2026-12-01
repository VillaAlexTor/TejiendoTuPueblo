# Tejiendo tu Pueblo / Weave Your Village

Protect a village's digital life, one connection at a time.

Tejiendo tu Pueblo is a browser strategy game for GenHacks 2026, wrapped in a CTF-inspired rescue story. Mordibyte, the Unraveler, has captured the village and sealed it behind the lock in the logo. Players solve progressively harder security challenges, reconnect every thread, recover the final key, defeat the monster, and free the village.

English is the default language, with Spanish available at any time. Progress will be saved locally so the complete journey remains resumable without an account, backend, or AI connection.

## Current state

Sprint 0 foundation is complete. The repository contains a responsive bilingual title screen, a visual Phaser scene, the documented design system, local fonts, and a minimal optional Go health service. Gameplay simulation starts in the next vertical slice.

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

```bash
cd server
go run ./cmd/server
go test ./...
```

`GET http://localhost:8080/api/health` returns `{ "status": "ok" }`.

The web experience does not require the server or any AI provider.

## Architecture

- `web/src/engine`: pure deterministic TypeScript simulation. No React or Phaser imports are allowed here.
- `web/src/game`: Phaser rendering and the centralized asset manifest.
- `web/src/ui`: React interface components as the project grows.
- `web/src/store`: Zustand UI and bridge state.
- `web/src/i18n`: all player-facing interface text in Spanish and English.
- `server`: optional Go proxy, beginning with a health endpoint.

## Accessibility and resilience

The interface supports keyboard operation, visible focus, reduced motion, bilingual switching, and non-color state encoding. The game is designed to remain fully playable with the backend unavailable.

## Credits

See [CREDITS.md](CREDITS.md) for generated art provenance, fonts, libraries, and AI-tool disclosure.

## Event

Built during GenHacks 2026. Final live link, demo video, chosen track, security results, and playtest evidence will be added before submission.
