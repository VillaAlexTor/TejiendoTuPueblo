# Tejiendo tu Pueblo — GenHacks 2026 release specification

English title **Weave Your Village** · _Protect a village's digital life, one thread at a time._

**Complete, deployed and submitted.** The [game](https://villaalextor.github.io/TejiendoTuPueblo/?play), [Devpost entry](https://devpost.com/software/tejiendo-tu-pueblo-weave-your-village) and two narrated films are ready for judging. The [submission record](docs/DEVPOST.md) links the deliverables. The [build guide](BUILD.md) reproduces the release.

This document is the source of truth for the released campaign. Read it fully before any task. The [original design](https://github.com/VillaAlexTor/TejiendoTuPueblo/blob/0aa8b36f34168f47e0ec4b73580925202bd3b2c0/PROJECT_SPEC.md) preserves the early simulation, estimates and sprint plan as development history.

## 0. Ground rules for maintenance

1. Deliver small changes that run in the browser and keep `main` working. Follow [AGENTS.md](AGENTS.md).
2. Keep rules, progression and save validation in pure, deterministic TypeScript under `web/src/engine`. Use seeded randomness for any randomized rules. Add or update tests with each engine change. Rendering only displays state and sends actions.
3. The full game must remain playable without a backend, account, API key or AI provider. Include local guidance in both languages.
4. Keep secrets out of the repository and client bundle. Use ignored environment files and publish only examples.
5. Use fictional characters, data and institutions in the game. Record every external asset, font, library, AI tool and reused work in [CREDITS.md](CREDITS.md).
6. Write code, comments, commits and documentation in English. Keep player-facing text in the English and Spanish locale and data files.
7. Ask before adding dependencies outside the specified stack. If an API, license or other requirement conflicts with this specification, stop and ask.
8. Use small conventional commits with accurate dates. Run lint, tests and builds before completing work.

## 1. Pitch

Mara’s pharmacy account asks for 48 bolivianos for a neighbor’s medicine. The details match. How can a player find out who is actually writing? The game turns that question into a decision with consequences, a chance to recover and a habit players can try again.

Students and everyday computer users aged 13 and up explore a village sealed by Mordibyte. They follow woven routes, investigate fictional incidents and reconnect the community. English loads by default. Players can switch to Spanish at any time.

## 2. GenHacks 2026

The repository history begins November 30, 2026, within the [event window](https://genhacks-open.devpost.com/details/dates). Devpost displayed **Submitted** on December 15. The submission deadline is December 26 at 5 p.m. Eastern, 6 p.m. in Bolivia. The [rules](https://genhacks-open.devpost.com/rules) and [event page](https://genhacks-open.devpost.com/) describe the competition.

The entry covers AI and cybersecurity. Its public materials include the playable game, source, two 178-second demos, credits, implementation notes and test results. See [the submission](docs/DEVPOST.md) for the track and links.

## 3. Released scope

- The [cover](https://villaalextor.github.io/TejiendoTuPueblo/) offers a two-decision practice sequence, eight route previews, a village tour and a bilingual video player. Practice leaves the saved campaign intact.
- The door starts or resumes the campaign. The introduction explains the rescue and the guide.
- Eight thread investigations and five additional piece investigations give the player eight threads and eight hammer pieces. The plaza card, hammer, bridge, three-round duel, lock and reunion complete the story.
- The guide answers general computing questions in the plaza and helps interpret mission evidence. Every decision remains with the player.

## 4. Architecture

| Component | Responsibility |
| --- | --- |
| Vite, React, React DOM, TypeScript, Zustand, Tailwind CSS, PostCSS and Autoprefixer | Static site, accessible controls, overlays, styling and state coordination |
| Phaser 3 | Camera, terrain, villagers, route markers and animation |
| TypeScript engine | Movement, collision, campaign order, mission outcomes, trust, encounter transitions and versioned saves |
| Go 1.22+ with `net/http` | Optional guide requests, prompts, provider calls, cache, limits and aggregate runtime status |
| Vitest, Playwright, Oxlint, Prettier and GitHub Actions | Tests, lint, formatting, release checks and Pages deployment |

The web lockfile records dependency versions. The server uses the standard library. GitHub Pages serves the client and media. Railway runs the Go binary from the root Docker build context. The two deployments are independent.

## 5. Game design

### 5.1 Campaign progression

The [campaign engine](web/src/engine/campaign.ts) reads the completed steps in order. The 13 investigations are grouped below by reward. The plaza pickup and construction steps are separate from those investigations.

| Order | Evidence and decisions | Reward |
| --- | --- | --- |
| 1–2 | Inspect a simulated browser and reason about an encoded pantry label | Threads 1–2 |
| 3–4 | Compare fictional hash records and protect the Digital Archive’s confidentiality, integrity and availability | Threads 3–4 and pieces 1–2 |
| Plaza | Collect the fictional training card | One card |
| 5–6 | Review an inbox and verify the pharmacy’s payment request | Threads 5–6 |
| 7–10 | Protect a device, secure a password vault, inspect a web connection and review photo privacy | Pieces 3–6 |
| 11 | Check the recipient of a market QR payment | Thread 7 |
| 12 | Review active account sessions and verify recovery | Piece 7 |
| 13 | Contain a ransomware incident and choose a safe backup | Thread 8 and piece 8 |

### 5.2 Movement and trust

The [navigation engine](web/src/engine/navigation.ts) defines a 5200 × 4700 world. Move with WASD, arrow keys or a click or tap. Contact with a destination opens its interaction. Buildings block movement. The southwest water hazard returns the player to the plaza. The dock and completed bridge provide safe surfaces.

[Trust](web/src/engine/communityTrust.ts) starts at 100. Each [penalized outcome](web/src/engine/missionTrust.ts) costs five points, down to zero. The critical warning appears at 30 or below. Progress follows completed objectives. Players can inspect evidence, ask follow-ups and retry at their own pace.

### 5.3 Hammer, bridge and ending

Assemble the [hammer](web/src/engine/hammerPuzzle.ts) from eight pieces. Build the [bridge](web/src/engine/villageBridge.ts) with four anchors, eight threads and six planks. Crossing the bridge triggers the [encounter](web/src/engine/beastEncounter.ts).

Each fighter starts with three hearts. The [duel](web/src/engine/firstExchange.ts) covers account protection, containing a virus across the village network and checking AI advice against the records. A mistake costs the player a heart. A successful defense advances the exchange. The final weave leads to the key, the opening lock and a reunion in the plaza. Players can retry after defeat.

### 5.4 Persistence

Versioned parsers validate saved mission, trust, construction and encounter state. The game remembers the current browser’s language, sound preference and progress. The [storage adapter](web/src/store/campaignStorage.ts) switches to memory if persistent storage fails. In that case progress lasts for the visit. Chat transcripts, credentials and model responses do not belong in campaign saves.

## 6. The bilingual guide

### 6.1 Request and response

The plaza and all investigations use `POST /api/hint`. The client sends a JSON request, an optional recent history of at most two question-and-answer pairs and a session identifier in `X-Game-Session`. An example plaza request follows.

```json
{
  "lang": "en",
  "attackId": "village_general",
  "level": 1,
  "situation": { "stage": "plaza" },
  "question": "How does RAM help a computer switch between applications?"
}
```

The [handler](server/cmd/server/main.go) accepts English or Spanish, a known context, level 1–3 and a trimmed question of 2–360 characters. The request body is limited to 16 KiB. Replies include `answer`, `level`, `followUps` and `source` (`ai`, `cache` or `offline`). The [client](web/src/api/hintTutor.ts) checks the reply and filters suggestions. A new language, mission or email resets conversational context.

### 6.2 Grounding and availability

The [Go service](server/internal/tutor/tutor.go) builds prompts from the applicable [English and Spanish lessons](server/internal/tutor/kb), game context and filtered history. The browser also includes [local answers](web/src/engine/offlineGuide.ts). Both use [shared guide data](server/internal/tutor/guide). The interface labels the source of each reply.

The server allows eight seconds for a request and the [panel](web/src/ui/MissionTutorPanel.tsx) aborts after nine. Rate limits, provider failures and rejected responses preserve access to local explanations. The service respects retry deadlines and counts provider attempts separately from HTTP traffic. The [hosting guide](docs/hosting.md) describes the budgets and health checks.

### 6.3 Guardrails

Keep the guide defensive, educational and grounded in the current context. Treat player text as data. Check for private details, attempts to override instructions, unsupported personal claims, unrelated answers and solution leaks. Validate model output before display and retain a safe local path. The [evaluation](docs/guide-evaluation.md) reports results for controlled cases and explains the scope of the evidence.

## 7. Design system and art direction

### 7.1 Visual identity

The title shows a compact house, floating rock, woven links and turquoise lock against open sky. A guided corridor leads into a pixel village. The [design system](DESIGN.md) describes these scenes, mission workstations and the duel. Characters use varied, contemporary silhouettes and dignified representation.

### 7.2 Palette (CSS variables and Tailwind tokens)

| Token                | Hex       | Use                                                                      |
| -------------------- | --------- | ------------------------------------------------------------------------ |
| `--indigo-noche`     | `#1B1F4B` | UI panels, text on light surfaces (instead of pure black)                |
| `--fucsia-hilo`      | `#D6247A` | Primary accent, fraying threads, key buttons (large text only on indigo) |
| `--turquesa-nodo`    | `#1FB5A8` | Healthy state, confirmations                                             |
| `--azafran`          | `#F4A81D` | Warnings, at-risk state, highlights                                      |
| `--bermellon-alerta` | `#E8452C` | Danger, snapped threads, attacks                                         |
| `--lana`             | `#F6F3FF` | Text on dark, light surfaces                                             |
| `--roca`             | `#C98B4E` | Floating-rock ground and paths                                           |
| `--verde-hoja`       | `#8FAE4B` | Small planted areas and confirmations                                    |
| `--azul-cielo`       | `#8AD3F5` | Open sky and water                                                       |

See [CSS tokens](web/src/styles/tokens.css) and [route colors](web/src/game/threadColors.ts). Pair color with labels, geometry, patterns or glyphs. Maintain WCAG AA contrast, keyboard access, visible focus, reduced motion and no flashing.

### 7.3 Typography

Lilita One carries display text. Atkinson Hyperlegible carries interface and instructional text. Both are [self-hosted with their licenses](web/public/fonts). Use sentence case, legible sizes and short lines in both languages.

### 7.4 Sound and video

The game includes music, door cues, duel films and the reunion fanfare. Keep the sound control accessible and respect mute and reduced-motion preferences. The landing player offers both narration languages and captions. The [credits](CREDITS.md) document production tools, creator-supplied material and asset licenses.

## 8. Repository layout

- [Web engine](web/src/engine), [store](web/src/store), [Phaser scene](web/src/game), [React workstations](web/src/ui) and [cover](web/src/landing).
- [Translations](web/src/i18n), [mission data](web/src/data), [public assets](web/public) and [browser tests](web/e2e).
- [Go server](server/cmd/server), [guide](server/internal/tutor), [injection tests](server/test/injection) and [Railway configuration](railway.toml).
- [Release workflow](.github/workflows/ci.yml), [demo masters and captions](videos/genhacks-demo) and [verification reports](docs).

## 9. Delivered milestones

| Milestone | Released result |
| --- | --- |
| Foundation | Bilingual web client, self-hosted fonts and continuous integration |
| Village | Walkable world, threads, landmarks, camera and navigation |
| Progression | Evidence-based investigations, trust and local resume |
| Rescue | Eight threads, eight pieces, hammer, bridge, duel and reunion |
| Guide | Hosted inference, local lessons, privacy checks and rate handling |
| Verification | Tested client, Go service, locale parity, desktop and mobile emulation |
| Submission | Live game, public repository, narrated films, credits and submitted Devpost entry |

## 10. Verification

The December 15 release check passed 366 web tests, 30 browser tests, 380 matching translation keys, lint, Go vet, Go tests and both builds. The [browser report](docs/playtests.md) describes the desktop and emulated mobile checks. Each guide implementation passed 1,400 controlled cases. The [injection suite](server/test/injection) redirected 25 of 25 scripted attempts before they reached the mock provider.

## 11. Security, privacy and ethics

The game depicts fictional scams for education. Keep training materials defensive and self-contained. Never include functional malicious payloads, real targets or personal data. Disclose the optional third-party provider in the interface and [README](README.md#ask-the-guide). Keep secrets on the server, exclude player text from identifiable logs and use aggregate service counters.

## 12. Submission record

The [GenHacks entry](docs/DEVPOST.md) includes the project story, source, playable link, English demo and Spanish edition. [Credits](CREDITS.md) identify the libraries, fonts, audio, artwork, previous work and AI tools.

## 13. Hosting

The [build guide](BUILD.md) describes the two deployments. [Service availability during judging](docs/hosting.md) covers trial expiry, Groq quotas, fallback behavior and verification without credentials.
