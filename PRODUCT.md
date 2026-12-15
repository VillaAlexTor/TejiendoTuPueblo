# Product

<!-- impeccable:product-schema 1 -->

## Platform

Web · **GenHacks 2026 release** · [Play](https://villaalextor.github.io/TejiendoTuPueblo/?play) · [Submitted on Devpost](https://devpost.com/software/tejiendo-tu-pueblo-weave-your-village)

## Stack

Vite, React, TypeScript, Tailwind CSS, Zustand, Phaser 3, Vitest, and Playwright for the frontend; an optional Go HTTP service for AI features. The stack is prescribed by `PROJECT_SPEC.md`.

## Users

The primary players are students and everyday people aged 13 and older learning practical digital-safety habits through play. English is the default language; Spanish remains available at any time. Hackathon judges are a secondary evaluation audience.

## Product Purpose

Tejiendo tu Pueblo is a browser adventure about everyday digital safety. Mordibyte has sealed the village behind the turquoise lock in the logo. Across 13 investigations, players reconnect eight threads, collect eight puzzle pieces, assemble a hammer and weave a bridge to the three-round duel. Recovering the key opens the lock and returns the player to the village celebration.

## Positioning

Each challenge puts a security decision in the context of a relationship. Mara’s pharmacy account can send a believable payment request even when someone else is using it. The player can stop the payment, warn her and restore the thread to her pharmacy.

## Operating Context

GitHub Pages serves the game and its media. Once the game has loaded, players can complete the campaign even if the optional guide service is unreachable. The game starts in English, supports Spanish, saves progress locally and supports keyboard, pointer and touch input.

## Capabilities and Constraints

- Pure, deterministic TypeScript rules under `web/src/engine`, separate from React and Phaser rendering.
- Eight color- and symbol-coded thread routes, eight puzzle pieces and a village Trust score that drops on mistakes.
- The final duel asks players to protect an account, contain a virus and verify the guide’s advice against village records. The last weave reveals the key to the village.
- Versioned local save and resume that works without an account, backend, or AI.
- A bilingual AI guide accepts free-form questions. The built-in guide takes over when the hosted service is unavailable.
- No secrets in the repository or client bundle.
- Fictional brands only: Banco Marea, TeleNodo, and PagoQR Nudo.
- Player-facing text lives only in locale or data files.
- External dependencies, assets, fonts, and AI tools must be declared in `CREDITS.md`.
- Railway hosts the optional Go API for Groq. The GenHacks entry covers AI and cybersecurity.

## Brand Commitments

The confirmed name is **Tejiendo tu Pueblo** / **Weave Your Village**. The identity combines a small floating-rock village, minimal casual-game clarity, and tactile woven connections. The signature visual is the relationship network rendered as threads that wrap, link, fray, and reconnect around the floating world. The setting is intentionally culturally neutral. Representation must be dignified and varied, never caricatured. The prescribed palette and typography are defined in `PROJECT_SPEC.md` sections 7.2 and 7.3.

## Evidence on Hand

- Full product and technical specification: `PROJECT_SPEC.md`.
- [Build, test and deployment guide](BUILD.md).
- Project working rules: `AGENTS.md`.
- The public build, asset credits, recorded walkthrough and verification commands are linked in the [release guide](README.md).
- The [submitted entry](docs/DEVPOST.md) links both narrated demos. The [browser report](docs/playtests.md) and [guide evaluation](docs/guide-evaluation.md) document the results.

## Product Principles

1. Teach through consequences and recovery, not fear or trivia.
2. Make relationships the visible system that gives every security action meaning.
3. Keep the core game deterministic, testable, and resilient offline.
4. Treat accessibility, English-first bilingual parity, privacy, progress safety, and dignified representation as product behavior.
5. Build small browser-playable slices and preserve a working main branch.

## Accessibility & Inclusion

All actions must be keyboard reachable with visible focus. Motion must respect `prefers-reduced-motion`; flashing is prohibited; state cannot rely on color alone; text contrast targets WCAG AA. English and Spanish must remain structurally equivalent, with English loaded by default. Characters represent varied ages and roles through neutral, contemporary clothing and distinct silhouettes without cultural stereotypes.
