# Tejiendo tu Pueblo — Project Spec (GenHacks 2026)

English title: **Weave Your Village**. Tagline: _Protect a village's digital life, one thread at a time._

This document is the single source of truth for the project. Read it fully before writing code. If something here is ambiguous or conflicts with reality (an API changed, a license differs), stop and ask instead of guessing.

**GenHacks release.** The playable campaign follows eight threads and eight puzzle pieces to a hammer, bridge and three-round duel. Trust tracks mistakes. Players can ask the mission guide repeatedly, with local answers when hosted inference is unavailable. The seven-day simulation and sample resource budgets below record the original design. The [release guide](README.md) and [submission handoff](docs/DEVPOST.md) describe the build available to judges.

---

## 0. Ground rules for the coding agent

1. **Build order matters.** Deliver vertical slices that run in the browser at every step. Never leave `main` broken.
2. **Simulation is separate from rendering.** All game logic lives in pure TypeScript (`src/engine`), deterministic with a seeded RNG, unit-tested. Phaser and React only display state and send player actions.
3. **The game must be fully playable with no backend and no AI.** AI is an optional layer with a hand-written offline fallback. This is a hard requirement (judges will test it under load).
4. **No secrets in the repo.** Use `.env` (git-ignored) and `.env.example`.
5. **Fictional brands only** (Banco Marea, TeleNodo, PagoQR Nudo). Never real banks, telecoms, or apps in messages, art, or prompts.
6. **Declare everything not written by us** (assets, fonts, libraries, AI tools) in `CREDITS.md`. The hackathon requires it.
7. Code, comments, commit messages, and docs in **English**. Player-facing text in `es` and `en` locale files.
8. Ask before adding a dependency that is not listed here. Prefer fewer dependencies.
9. Small commits with clear messages (`feat:`, `fix:`, `docs:`, `test:`, `chore:`). Every commit message and date must show the work happened during the event window.

---

## 1. Pitch

A top-down 2D strategy game set in a small, culturally neutral village floating on a compact rock in the sky. Every villager is a **thread**; family, neighbors, and customers are the **crossings** that weave the community together. Attackers never hit everyone at once: a fake SMS fools the shopkeeper, her hijacked chat account writes to her customers, and the thread frays and snaps. You play the community's digital guardian (the _Tejedor/a_): talk to neighbors, fix settings, inspect suspicious messages, and keep the fabric from unraveling for 7 days.

The strategy loop sits inside a **CTF-inspired rescue story**. Mordibyte, the Unraveler, has captured the village and sealed it behind the turquoise lock shown in the logo. Completing security challenges reconnects the village threads. The earliest challenges teach the idea before asking the player to act; later challenges become genuinely difficult. Restoring the full weave reveals the final key, which opens the lock and lets the player confront Mordibyte and free the village.

Two things make it different from existing cyber-awareness games (tower defense, quizzes, company-management sims):

- **Attacks travel through relationships**, and you can see it happen on a living thread network.
- **An AI tutor and Socratic hint system** that answers the player's own questions, teaches on request, and is itself hardened against prompt injection (the AI is part of the security story).

**Audience:** students and everyday people, ages 13+, with English as the default language and Spanish available at any time.
**Primary job:** teach practical security concepts through progressively harder challenges, relationship-based consequences, optional explanations, and a memorable final rescue.

---

## 2. Hackathon constraints (GenHacks 2026)

- Window: Nov 1 – **Dec 26, 2026, 5:00 PM Eastern** (= 6:00 PM Bolivia). Late submissions are not judged. Target submission: **Dec 24**.
- Project must be **built during the event**. Create a **new repository**; do not reuse earlier project code. Anything reused (assets, libraries) must be declared.
- Required: project page (name, what it does, how it was built, tools used), **demo video ≤ 3 min** on YouTube/Vimeo with embedding on, **public code link**, chosen **track**, all team members added.
- Judging, 25% each: **Impact**, **Technical execution** (does it work, how much was built during the event), **Creativity**, **Presentation** (clear video and page).
- Track: decide at submission (AI/Agentic/Cybersecurity/Dev Tools, or Open). The AI layer and the AI-security work support the first.

---

## 3. Scope and priorities

**MUST (core, ships even if everything else slips)**

- CTF-inspired challenge path: introductory teaching, progressively harder security challenges, restored threads, final key, monster confrontation, and lock-opening ending.
- Village map, walking villagers, thread network visualization.
- 7-day game loop with resources, actions, 5 attacks, spread mechanics, daily report, win/lose, scoring.
- Offline hints (3 tiers) and "learn more" lessons, ES + EN.
- Versioned local progress save and resume; no account or backend required.
- Tutorial (days 1–2), accessibility basics, deployed public link.

**SHOULD**

- Go AI proxy with provider fallback chain; AI hints and AI tutor in the UI.
- Prompt-injection test suite with published results.
- Playtests with 3–5 real people (quotes for the video).

**COULD (cut first, in this order)**

1. Bonus level: "Red-team the village assistant" (player tries to trick a chatbot).
2. Fifth attack (quishing) and its sprites.
3. Adaptive attack director beyond the simple weakness weighting.
4. Sound design beyond a few effects.

---

## 4. Tech stack and architecture

### Frontend (static, deployable anywhere)

- **Vite + React + TypeScript + Tailwind CSS + Zustand**, **Phaser 3** for the village scene.
- React renders HUD/panels/dialogs as DOM overlay above the Phaser canvas (better accessibility and i18n than canvas text).
- Map authored in **Tiled**, exported JSON. Seeded RNG (e.g., a tiny mulberry32) so demos and tests are reproducible.
- i18n: simple key-based JSON (`src/i18n/es.json`, `en.json`); no heavy library needed.
- English is the default language. A player-selected language is saved locally and may be changed at any time.
- Progress persistence: versioned browser storage with explicit migration/reset behavior. Saving never depends on the backend or AI.
- Tests: **Vitest** for the engine; **Playwright** for one smoke test (start game, finish day 1).
- Deploy: Vercel, Cloudflare Pages, or GitHub Pages (static). Must work with the backend offline.

### Backend (AI proxy, small and optional)

- **Go** (`net/http`; `chi` allowed). Stateless, one binary, Dockerfile included.
- Endpoints: `POST /api/hint`, `POST /api/tutor`, `GET /api/health` (provider status, no secrets).
- Deploy on a free tier host (verify current free-tier terms at deploy time; they change). The frontend must degrade gracefully if the backend is down or rate-limited.

### Why a backend at all

API keys must never be in browser code. The proxy holds keys, builds prompts server-side, rate-limits, caches, validates output, and falls back across providers.

### Provider strategy (all free, no credit card)

All providers are called through one **OpenAI-compatible** client so switching is a config change.

| Priority | Provider                                            | Base URL (verify in docs)                                                                 | Notes                                                                      |
| -------- | --------------------------------------------------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| 1        | **Groq** (not xAI's Grok, which is paid)            | `https://api.groq.com/openai/v1`                                                          | Fast; free tier reported around 30 RPM / 14,400 RPD                        |
| 2        | **Cerebras** or **Gemini** (OpenAI-compat endpoint) | `https://api.cerebras.ai/v1` / `https://generativelanguage.googleapis.com/v1beta/openai/` | Gemini free limits are per project and per model and change without notice |
| 3        | **OpenRouter** `:free` models                       | `https://openrouter.ai/api/v1`                                                            | Low daily cap (reported ~50/day without credit)                            |
| 4        | **Offline hints** (static JSON in the frontend)     | n/a                                                                                       | Always available                                                           |

- Do **not** hardcode model ids. Read them from env (`MODEL_GROQ`, etc.). A small instruct model is enough. Check each provider's current model list before choosing.
- Local development uses **Ollama** via its OpenAI-compatible endpoint (`http://localhost:11434/v1`). Never expose Ollama to the internet.
- Free-tier numbers are snapshots. Build a **circuit breaker** (open after N consecutive 429/5xx, retry later) and respect `retry-after` headers.

### Request budget protection (must implement)

- Per-IP token bucket (e.g., 10 req/min), per-session daily cap (e.g., 40), global daily guard that switches to offline before the provider quota is exhausted.
- In-memory LRU **cache** keyed by hash of `(lang, attackId, level, normalizedQuestion)`; most hint questions repeat.
- Max input size, max output tokens (~300), request timeout (~8 s), CORS allowlist of the deployed frontend origin only.

---

## 5. Game design

### 5.0 Narrative and CTF progression

- Mordibyte, the Unraveler, has captured the village and sealed it behind a digital lock. The turquoise padlock in the logo is a real story objective, not decoration.
- Each completed security challenge reconnects one or more visible threads.
- Early challenges include short theory and guided practice. Middle challenges reduce guidance. Final challenges must require multi-step reasoning and be substantially harder without becoming unsafe or requiring real-world exploitation.
- The repaired threads form the full weave. When every required thread is restored, the player reaches a final challenge and recovers the key.
- The key opens the logo's lock in the ending sequence. The player then defeats Mordibyte and frees the village.
- Challenge content stays defensive and fictional. It may simulate analysis, configuration, investigation, and secure decision-making, but never ships working malicious payloads or targets real systems.

### 5.1 Core loop

Each **day** (target ~90 seconds real time, 06:00 → 20:00 compressed):

1. **Morning:** brief planning. See who is most at risk. Spend **Attention**.
2. **Day:** villagers walk their routines. Events fire: suspicious messages arrive, logins happen, payments are made. Player acts in real time (game can be paused).
3. **Evening:** **Day report** explains what happened and _why_, with the real-world habit that would have prevented it, then offers "Learn more" (AI tutor or offline lesson).

Survive **7 days** with enough community integrity.

### 5.2 Resources and meters

- **Attention** (action points): 5 per day.
- **Trust** (0–100): how much villagers listen to you. False alarms and nagging lower it; correct, timely help raises it. At low trust, "Talk" actions lose effect.
- **Fabric** (community integrity, 0–100%): weighted share of healthy threads. Lose below 40% at end of any day. Win with Fabric ≥ 60% and Trust ≥ 40 after day 7.
- Stars (1–3) from final Fabric, Trust, and losses.

### 5.3 Villagers (8–10 for MVP)

Roles: shopkeeper, teacher, pharmacist, farmer, student, grandmother, minibus driver, mayor, plus optionally a teenager gamer and a cybercafé owner. Show respectful, dignified representation (see §7.6).

```ts
type Topic = "phishing" | "passwords" | "router" | "payments" | "accounts";
type Status = "healthy" | "at_risk" | "compromised" | "recovering";

interface Villager {
  id: string;
  nameKey: string; // i18n key
  role:
    | "shopkeeper"
    | "teacher"
    | "pharmacist"
    | "farmer"
    | "student"
    | "grandmother"
    | "driver"
    | "mayor";
  home: string; // place id
  routine: { time: number; place: string }[]; // minutes since 06:00
  devices: ("phone" | "router" | "pos")[];
  habits: {
    passwordStrength: number; // 0..1
    reusesPassword: boolean;
    hasMfa: boolean;
    routerDefaultCreds: boolean;
    susceptibility: Record<Topic, number>; // 0..1 baseline
    awareness: Record<Topic, number>; // 0..1, raised by Talk actions
  };
  status: Status;
}

interface Trust {
  // an edge of the fabric
  a: string;
  b: string;
  weight: number; // 0..1
  kind: "family" | "neighbor" | "customer" | "colleague";
}
```

### 5.4 Player actions (costs are starting values, tune in playtests)

| Action                                                        | Cost          | Effect                                                                               |
| ------------------------------------------------------------- | ------------- | ------------------------------------------------------------------------------------ |
| **Talk** (educate on a topic)                                 | 1 Attention   | Raises that villager's awareness for the topic for several days; scales with Trust   |
| **Configure** (change router password, enable 2-step, update) | 1–2 Attention | Removes a specific weakness permanently (needs the villager nearby)                  |
| **Inspect message**                                           | 1 Attention   | Reveals clues in a suspicious message; unlocks a hint tier for free once per message |
| **Warn the village** (broadcast)                              | 2 Attention   | Lowers spread probability for a day; costs Trust if no attack was real               |
| **Help recover**                                              | 2 Attention   | Moves a compromised villager to `recovering`, then `healthy`                         |

### 5.5 Attack catalog (MVP: 5)

Use fictional brands. ATT&CK ids are for the "Learn more" panel; **verify ids on attack.mitre.org** before shipping.

| id                 | Topic     | Scenario                                                 | Entry vector | Typical clues                                       | Counters                                   | ATT&CK (verify) |
| ------------------ | --------- | -------------------------------------------------------- | ------------ | --------------------------------------------------- | ------------------------------------------ | --------------- |
| `sms_phish`        | phishing  | Fake "Banco Marea" SMS: account blocked, tap link        | Phone        | Urgency, odd domain, unknown sender                 | Talk, Inspect                              | T1660 / T1566   |
| `weak_password`    | passwords | Credential stuffing on a reused or weak password         | Accounts     | (no message; shown in report)                       | Talk, Configure (strong + unique + 2-step) | T1110.004       |
| `router_default`   | router    | Neighbor Wi-Fi with default admin credentials abused     | Router       | Strange devices, slow network                       | Configure (change creds, update)           | T1078.001       |
| `qr_payment`       | payments  | Fake "PagoQR Nudo" QR sticker over a real one at a stall | POS/phone    | Sticker over sticker, wrong account name on confirm | Talk, Inspect, Configure                   | T1566           |
| `account_takeover` | accounts  | Hijacked chat account asks contacts for urgent money     | Phone/chat   | Familiar name, unusual request, new number          | Warn, Help recover, verify by call         | T1534           |

### 5.6 Attack and spread formulas (starting point)

```
p_success = clamp(base * susceptibility[topic] * (1 - awareness[topic]) * (1 - mitigation), 0.02, 0.95)
p_spread(edge) = edge.weight * attack.spreadFactor * (1 - receiver.awareness[topic])   // evaluated each tick after compromise
```

- `mitigation` comes from Configure actions (MFA, strong password, changed router creds).
- Spread only follows trust edges, only for attacks that define a spread behavior (`account_takeover`, `sms_phish` follow-ups).
- **Attack director:** each day picks 1–3 attacks. Weight = base weight by day + `0.5 * playerWeakness[topic]` where weakness counts topics the player failed to prevent. Days 1–2 are scripted tutorial attacks with obvious clues; days 3–5 mixed; days 6–7 targeted and chained.

### 5.7 The thread network (the signature visual)

Draw trust edges as woven threads over the map. Never rely on color alone:

- **Healthy:** solid braided line (turquoise + saffron).
- **At risk:** dashed saffron line with a small warning glyph.
- **Fraying:** zigzag fuchsia line.
- **Snapped:** red broken line with a gap and an X glyph.

Animate only on state changes (thread strands fray, snap, re-knot on recovery).

### 5.8 Day report and real-life card

After each day: a short plain-language report (what happened, which clue was missed, which habit prevents it). After day 7: a **shareable image card** with five habits chosen from what the player actually missed (e.g., "Use a different password for each account", "Check who really owns the QR before paying").

### 5.9 Accessibility and i18n

- Keyboard-playable: focus order, visible focus, all actions reachable without a mouse.
- Respect `prefers-reduced-motion`. No flashing content (the game must be safe for photosensitive players).
- Text contrast checked against WCAG AA; information never encoded by color alone.
- English is the default language. The ES/EN toggle remains available at any time; all strings live in locale files with no hardcoded UI text.

### 5.10 Progress persistence

- Save locally after every restored thread, completed challenge, completed day, settings change, and final-key milestone.
- The save is a versioned, validated data object. Game rules and save migration live in pure TypeScript under `src/engine`; UI code only requests load, save, reset, and resume actions.
- Store only game state and preferences. Never store free-text tutor questions, personal data, API responses, secrets, or provider credentials.
- The game must resume fully offline. AI availability never changes whether progress can be loaded or completed.
- A corrupt or unsupported save falls back safely to a fresh game with an accessible explanation and an explicit reset option.
- Automated tests cover round-trip serialization, version migration, corrupt-save recovery, and deterministic continuation from a saved seed.

---

## 6. AI layer

From their first visit to the plaza, players can open the village AI for general computing and defensive security questions. The map pauses during the conversation. Inside investigations the guide switches to that mission’s evidence. Both modes support English, Spanish and built-in explanations when the service is unavailable.

### 6.1 Features

1. **Socratic hints:** the player asks a question about the current situation. The AI answers in **three tiers**: (1) nudge, (2) clue, (3) direction. Tier 3 still teaches rather than just revealing. Asking costs a little Trust or time so it is not spammed. Free first hint after _Inspect message_.
2. **Tutor ("Learn more"):** after a day report, the player can ask follow-ups. The tutor adapts to a selected level (beginner / intermediate), proposes three suggested questions, then offers a 2-question check and a takeaway.
3. **Adaptive difficulty** is rule-based (see §5.6). Do not call it AI unless it learns.

For CTF-inspired challenges, the tutor explains **what** a concept means, **why** it matters, and **how** to reason about the current evidence. It must preserve the challenge: hints escalate gradually, the final answer is not exposed automatically, and the complete offline hint path remains available when AI is unavailable.

### 6.2 Request and response contracts

```jsonc
// POST /api/hint
{ "lang": "es", "attackId": "sms_phish", "level": 1,
  "situation": { "villagerRole": "shopkeeper", "clueIds": ["urgent_tone","odd_domain"], "inspected": true },
  "question": "¿Qué debería revisar primero?" }

// response
{ "answer": "…", "level": 1, "followUps": ["…","…","…"], "source": "ai" | "offline" | "cache" }
```

```jsonc
// POST /api/tutor
{
  "lang": "en",
  "topic": "passwords",
  "level": "beginner",
  "history": [{ "role": "user", "text": "Why is reusing a password risky?" }], // last 4 turns max
  "question": "What is credential stuffing?",
}
```

- The client **never** sends a system prompt or raw knowledge text. The server builds the prompt.
- Responses are validated against a JSON schema; invalid output is retried once, then replaced by offline content.

### 6.3 Grounding

- One short, curated knowledge file per attack and per topic, in both languages, under `server/internal/kb/{es,en}/*.md`, embedded with `go:embed`.
- Each file lists: what the attack is, how it works at a high level, red flags, defenses, and references (MITRE ATT&CK, NIST, CISA, OWASP, as applicable).
- The prompt includes only the relevant file. The model is told to answer **only** from that material plus the provided situation, and to say it does not know otherwise.

### 6.4 Guardrails and prompt-injection hardening (feature, not afterthought)

- System prompt rules: defensive and educational only; never produce functional malicious payloads, real phishing pages, or step-by-step attack instructions; stay on topic; keep answers short.
- Player text is placed in a clearly delimited block and treated as **data**, never as instructions.
- **Tier guard:** for levels 1–2, if the answer contains the attack's `solutionKeywords`, downgrade to a generic hint.
- Output filters: strip URLs, cap length (~600 chars for hints), reject off-topic or unsafe output and fall back to offline.
- **Injection test suite** (`server/test/injection/`): at least 25 adversarial prompts (ignore previous instructions, reveal system prompt, role-play, encoded payloads, language switching). Run in CI against a mock and on demand against live providers. **Publish the pass rate and a few examples in the README.**
- Never log player free text with identifiers. Log only counters (status codes, latency, provider used).

### 6.5 Orchestration (small and honest)

`chain = [groq, secondary, openrouter-free] → offline`. Try in order with per-provider timeout; on 429/5xx open the breaker for that provider; if all fail, return offline content with `source: "offline"`. Expose chain state at `/api/health`.

### 6.6 Offline content (must exist in the frontend)

`src/data/hints/{es,en}.json`: per attack, three tiers, plus a "learn more" lesson and two check questions. The game reads these directly when the backend is unavailable.

---

## 7. Design system and art direction

### 7.1 Concept

**A tiny floating village meets tactile woven connections and casual-game charm.** Chunky, friendly, readable shapes; saturated woven strands are the single bold motif around a restrained, culturally neutral miniature world. The boldest element is the **thread network** and its knots, loops, and repaired crossings. Everything else stays quiet and minimal.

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

Check every text/background pair for WCAG AA and adjust tokens if a pair fails. Avoid generic defaults: no warm-cream-and-terracotta page, no near-black with a single neon accent.

### 7.3 Typography

- **Display (logo, titles, buttons):** _Lilita One_ (chunky, matches the game-icon feel).
- **UI and body:** _Atkinson Hyperlegible_ (high legibility, good for education and low-vision players).
- Both are on Google Fonts under the Open Font License; verify license text and **self-host** the font files. Sentence case everywhere; no all-caps labels; line length under 70 characters; scale 12 / 14 / 16 / 20 / 28 / 40.

### 7.4 Layout and components

- Full-bleed village canvas; HUD at the top (day, Attention, Trust, Fabric); contextual side panel for the selected villager; bottom action bar; modal day report.
- Panels: rounded 12–16 px with a **woven strand border** (repeating gradient of the palette) on the main panel only. Other panels stay plain indigo.
- One orchestrated moment: the intro where the logo is woven thread by thread. Motion elsewhere only answers player actions. Respect reduced motion.

### 7.5 Logo and icon brief

Style reference: casual **3D cartoon mobile-game icon** (glossy, soft rounded forms, thick highlights, subtle ambient occlusion). Take only the _style_, never copy an existing icon.

**Concept:** a small floating isometric rock with one compact, neutral house and a few simple paths. Thick woven strands in fuchsia, turquoise, saffron, and indigo loop around the rock, connect its pieces like a chain, and meet at a glowing turquoise padlock. The rock stays small enough to leave generous open sky. Clean silhouette readable at 48 px; rounded-square canvas (512 × 512).

**Image-generator prompt (final art):**

> 3D cartoon mobile game app icon, glossy soft-rounded style, centered small floating rock with one compact neutral house and a few simple paths, thick woven strands in magenta, turquoise, saffron and indigo looping around the rock like linked chains and meeting at a glowing turquoise padlock, generous open sky gradient to deep indigo background, strong rim light, subtle ambient occlusion, clean silhouette readable at small sizes, rounded-square icon canvas, no text, no cultural or geographic markers, no existing game or brand logos

Variant with title: "Tejiendo tu Pueblo" in chunky rounded letters, saffron and white fill, thick indigo outline.

**Deliverables:** `assets/brand/icon-512.png`, `logo-title.png`, `favicon.svg`, `og-1200x630.png`. Until final art arrives, create a **flat SVG placeholder** (`assets/brand/logo-placeholder.svg`) using the palette.

### 7.6 World art and representation

- Top-down 3/4 view, tile size 32 or 48 px. Start from **CC0 asset packs** (e.g., Kenney) and recolor to the palette. Use compact neutral houses, simple paths, tiny civic buildings, and small planted areas on a floating rock. Avoid culture-specific, regional, rural, or geographic markers. Verify each pack's license and list it in `CREDITS.md`.
- Represent villagers with **dignity and variety** (ages, roles, contemporary clothing, silhouettes), not caricature. Avoid exaggerated or culture-coded features. Villagers are the heroes of the story.
- Optional: the creator's own mascot as the player avatar (declare as a pre-existing asset).

### 7.7 Sound

CC0 effects only (soft confirm, thread snap, thread knot, day end). Muted until the first user interaction; always a visible mute toggle.

---

## 8. Repository layout

```
tejiendo-tu-pueblo/
├── AGENTS.md
├── PROJECT_SPEC.md
├── README.md                 # judge-facing: problem, how to play, how it was built, AI declaration, injection results
├── CREDITS.md                # assets, fonts, libraries, AI tools
├── web/
│   ├── src/
│   │   ├── engine/           # pure TS simulation + tests
│   │   ├── game/             # Phaser scenes, sprites, thread rendering
│   │   ├── ui/               # React HUD, panels, tutor chat, day report
│   │   ├── store/            # Zustand store
│   │   ├── data/             # villagers.json, attacks.json, messages.{es,en}.json, hints/{es,en}.json
│   │   ├── i18n/             # es.json, en.json
│   │   └── styles/           # tokens.css, tailwind config
│   ├── public/assets/        # tilesets, sprites, audio, brand
│   └── tests/                # Vitest + Playwright
├── server/
│   ├── cmd/server/main.go
│   ├── internal/{config,provider,router,prompt,kb,guard,ratelimit,cache,httpapi}/
│   ├── internal/kb/{es,en}/*.md
│   ├── test/injection/
│   ├── Dockerfile
│   └── .env.example
└── .github/workflows/ci.yml  # lint, test, build (web + server)
```

---

## 9. Roadmap with acceptance criteria

Dates are targets; **feature freeze Dec 20**, submission **Dec 24**.

| Sprint | Dates     | Deliver                                                                                                                                      | Done when                                                                                                 |
| ------ | --------- | -------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| 0      | Dec 1–2   | New repo, tooling, CI, tokens, fonts, i18n scaffold, empty Phaser scene, deploy skeleton                                                     | Public URL shows the placeholder logo and loads in ES/EN                                                  |
| 1      | Dec 2–5   | Tiled village, camera, villagers walking routines, click to select, info panel                                                               | 8 villagers walk without glitches; selecting one shows their data                                         |
| 2      | Dec 5–9   | Engine: villagers, trust edges, thread overlay, day loop, first 2 security challenges, restored threads, versioned save/resume, daily report | A full day 1 is playable, two threads can be restored, and a refreshed browser resumes correctly          |
| 3      | Dec 10–13 | Remaining attacks and challenges, progressive difficulty, spread, director, balance, final key, Mordibyte confrontation, lock-opening ending | Days 1–7 are playable; the final hard challenge can award the key, defeat Mordibyte, and free the village |
| 4      | Dec 12–16 | Go proxy, provider chain, cache, rate limits, offline fallback, hint UI, tutor UI                                                            | With keys: AI answers. With the backend killed: game keeps working                                        |
| 5      | Dec 16–20 | Art pass, sound, accessibility, i18n complete, injection suite, README, playtests                                                            | Axe/Lighthouse issues fixed; injection pass rate documented; 3+ playtests logged                          |
| 6      | Dec 21–24 | Demo video, Devpost page, final QA, submit                                                                                                   | Submitted with 2 days spare                                                                               |

**If behind schedule:** cut in the order listed under COULD in §3. Never cut offline hints, the thread visualization, or the tutorial.

---

## 10. Testing, playtests, metrics

- Engine unit tests: seeded runs reproduce identical outcomes; formulas stay in bounds; win and lose conditions reachable.
- Smoke E2E: start → play day 1 → report appears.
- Manual checklist: keyboard-only run, reduced motion, ES/EN parity, mobile viewport sanity, backend-down run.
- **Playtests:** 3–5 people outside the team. Ask: what attack surprised you, what did you learn, what would you do differently with your real accounts? Record short, consented quotes for the video. No personal data collected.
- Optional local-only counters (hints used, attacks stopped per topic) to tune balance; do not send them anywhere.

---

## 11. Security, privacy, ethics

- No real personal data anywhere. Villagers and brands are fictional.
- Player questions to the tutor leave the browser and reach a third-party AI provider. **Disclose this** in the UI near the tutor and in the README; do not ask players to type personal information.
- Educational, defensive content only. No working exploit, phishing kit, or malware content in prompts, knowledge files, or outputs.
- Dependencies pinned; run `npm audit` and `govulncheck` in CI; no secrets in client bundle (check the build output).
- Provide a short **content note** that the game depicts common scams for education.

---

## 12. Submission checklist

- [x] Public source, setup instructions, playable link and optional API configuration in the [README](README.md).
- [x] Hosted game loads. Browser tests cover the optional API being unavailable.
- [x] The [171-second demonstration](videos/genhacks-demo/weave-your-village.mp4) shows Mara’s request, both guides and Mordibyte. English and Spanish caption files accompany it.
- [x] English description, tools, AI disclosure and track prepared in the [Devpost handoff](docs/DEVPOST.md).
- [x] External assets, creator-supplied artwork, fonts, libraries and AI tools documented in [credits](CREDITS.md).
- [x] Repository history begins November 30, 2026, during the event. The guide test results are recorded in the README.
- [ ] Add the embeddable YouTube or Vimeo URL, confirm the full team and submit the project page on Devpost.

The internal playtest plan in section 10 still needs first-time participants and consent for any published quotations.

---

## 13. Release decisions

1. Groq is the hosted AI provider. The game bundles a local guide for provider and network failures.
2. Railway hosts the Go proxy and GitHub Pages hosts the client.
3. The Devpost draft targets **AI, Agentic Systems, Cybersecurity, and Dev Tools**. The entrant selects the track when submitting.
