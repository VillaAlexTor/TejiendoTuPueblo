# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite, React, TypeScript, Tailwind CSS, Zustand, Phaser 3, Vitest, and Playwright for the frontend; an optional Go HTTP service for AI features. The stack is prescribed by `PROJECT_SPEC.md`.

## Users

The primary players are students and everyday people aged 13 and older, especially Spanish- and English-speaking players learning practical digital-safety habits through play. Hackathon judges are a secondary evaluation audience.

## Product Purpose

Tejiendo tu Pueblo is a seven-day browser strategy game in which the player protects a small, neutral floating village from common digital scams. Success means the player can understand how attacks spread through trusted relationships, practice five defensive habits, and finish with a useful real-life takeaway.

## Positioning

Unlike quiz-based cyber-awareness games, attacks visibly travel through a living network of relationships. Every villager is a thread, every relationship is a crossing, and the player keeps the community fabric from unraveling.

## Operating Context

The game is played in a browser, must remain fully playable without a backend or AI, and must work during a public hackathon demo even under network or provider failure. The first release supports Spanish and English and targets keyboard, pointer, desktop, and small mobile viewports.

## Capabilities and Constraints

- Pure, deterministic, seeded TypeScript simulation under `web/src/engine`, separate from React and Phaser rendering.
- Seven-day loop with villagers, trust edges, resources, five attacks, spread, reports, scoring, hints, and lessons.
- Optional AI hints and tutor with a complete offline fallback.
- No secrets in the repository or client bundle.
- Fictional brands only: Banco Marea, TeleNodo, and PagoQR Nudo.
- Player-facing text lives only in locale or data files.
- External dependencies, assets, fonts, and AI tools must be declared in `CREDITS.md`.
- Final hosting target, secondary AI provider, player-avatar mascot, and submission track remain explicit owner decisions.

## Brand Commitments

The confirmed name is **Tejiendo tu Pueblo** / **Weave Your Village**. The identity combines a small floating-rock village, minimal casual-game clarity, and tactile woven connections. The signature visual is the relationship network rendered as threads that wrap, link, fray, and reconnect around the floating world. The setting is intentionally culturally neutral. Representation must be dignified and varied, never caricatured. The prescribed palette and typography are defined in `PROJECT_SPEC.md` sections 7.2 and 7.3.

## Evidence on Hand

- Full product and technical specification: `PROJECT_SPEC.md`.
- Sprint construction guide and seed data: `BUILD.md`.
- Project working rules: `AGENTS.md`.
- GenHacks requirements were supplied by the owner as a pasted source attachment.
- No real playtest results, testimonials, final art, or deployment evidence exists yet and none may be fabricated.

## Product Principles

1. Teach through consequences and recovery, not fear or trivia.
2. Make relationships the visible system that gives every security action meaning.
3. Keep the core game deterministic, testable, and resilient offline.
4. Treat accessibility, bilingual parity, privacy, and dignified representation as product behavior.
5. Build small browser-playable slices and preserve a working main branch.

## Accessibility & Inclusion

All actions must be keyboard reachable with visible focus. Motion must respect `prefers-reduced-motion`; flashing is prohibited; state cannot rely on color alone; text contrast targets WCAG AA. Spanish and English must remain structurally equivalent. Characters represent varied ages and roles through neutral, contemporary clothing and distinct silhouettes without cultural stereotypes.
