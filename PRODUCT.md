# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite, React, TypeScript, Tailwind CSS, Zustand, Phaser 3, Vitest, and Playwright for the frontend; an optional Go HTTP service for AI features. The stack is prescribed by `PROJECT_SPEC.md`.

## Users

The primary players are students and everyday people aged 13 and older learning practical digital-safety habits through play. English is the default language; Spanish remains available at any time. Hackathon judges are a secondary evaluation audience.

## Product Purpose

Tejiendo tu Pueblo is a browser adventure about everyday digital safety. Mordibyte has sealed the village behind the turquoise lock in the logo. Players reconnect eight threads, collect eight puzzle pieces and build a bridge to the final duel. Recovering the key opens the lock and returns the player to the village celebration.

## Positioning

Each challenge puts a security decision in the context of a relationship. Mara’s pharmacy account can send a believable payment request even when someone else is using it. The player can stop the payment, warn her and restore the thread to her pharmacy.

## Operating Context

The game is played in a browser, must remain fully playable without a backend or AI, and must work during a public hackathon demo even under network or provider failure. The first release defaults to English, supports Spanish, saves progress locally, and targets keyboard, pointer, desktop, and small mobile viewports.

## Capabilities and Constraints

- Pure, deterministic, seeded TypeScript simulation under `web/src/engine`, separate from React and Phaser rendering.
- Eight color- and symbol-coded thread routes, eight puzzle pieces and a village Trust score that drops on mistakes.
- CTF-inspired progression with guided introductory challenges, genuinely difficult final challenges, restored threads, a final key, and a monster confrontation that frees the village.
- Versioned local save and resume that works without an account, backend, or AI.
- A bilingual AI guide accepts free-form questions. The built-in guide takes over when the hosted service is unavailable.
- No secrets in the repository or client bundle.
- Fictional brands only: Banco Marea, TeleNodo, and PagoQR Nudo.
- Player-facing text lives only in locale or data files.
- External dependencies, assets, fonts, and AI tools must be declared in `CREDITS.md`.
- GitHub Pages hosts the client and Railway hosts the optional Go API for Groq. The prepared entry targets the GenHacks AI and cybersecurity track.

## Brand Commitments

The confirmed name is **Tejiendo tu Pueblo** / **Weave Your Village**. The identity combines a small floating-rock village, minimal casual-game clarity, and tactile woven connections. The signature visual is the relationship network rendered as threads that wrap, link, fray, and reconnect around the floating world. The setting is intentionally culturally neutral. Representation must be dignified and varied, never caricatured. The prescribed palette and typography are defined in `PROJECT_SPEC.md` sections 7.2 and 7.3.

## Evidence on Hand

- Full product and technical specification: `PROJECT_SPEC.md`.
- Sprint construction guide and seed data: `BUILD.md`.
- Project working rules: `AGENTS.md`.
- The public build, asset credits, recorded walkthrough and verification commands are linked in the [release guide](README.md).
- The [submission handoff](docs/DEVPOST.md) lists the official requirements and distinguishes the tested build from pending first-time player observations.

## Product Principles

1. Teach through consequences and recovery, not fear or trivia.
2. Make relationships the visible system that gives every security action meaning.
3. Keep the core game deterministic, testable, and resilient offline.
4. Treat accessibility, English-first bilingual parity, privacy, progress safety, and dignified representation as product behavior.
5. Build small browser-playable slices and preserve a working main branch.

## Accessibility & Inclusion

All actions must be keyboard reachable with visible focus. Motion must respect `prefers-reduced-motion`; flashing is prohibited; state cannot rely on color alone; text contrast targets WCAG AA. English and Spanish must remain structurally equivalent, with English loaded by default. Characters represent varied ages and roles through neutral, contemporary clothing and distinct silhouettes without cultural stereotypes.
