# Tejiendo tu Pueblo / Weave Your Village

Would you send money to a friend if their account looked familiar? Villa, a student, built this bilingual cybersecurity game to let anyone practice that decision without risking money. The AI guide helps players work through the evidence.

Mordibyte has locked the village away. Follow eight colored threads across a top-down village, help its residents make security decisions and recover eight puzzle pieces. Assemble the hammer in the plaza, weave a bridge and face Mordibyte in a three-round duel. Each side starts with three hearts. Winning returns the player to the village for the celebration.

[Visit the village cover](https://villaalextor.github.io/TejiendoTuPueblo/) · [Enter the game directly](https://villaalextor.github.io/TejiendoTuPueblo/?play)

On the cover, try Mara's payment request (`#mara`) without changing a saved game. Apply the same idea to a new QR code for a school trip. Compare both outcomes, explore the eight filmed routes (`#threads`), or see how the AI guide fits the GenHacks entry (`#genhacks`). The scene previews are silent and wait for manual playback when reduced motion is enabled.

## How to play

Open the house door. On your first visit, walk through the introduction and enter the plaza. Move with the arrow keys or WASD, or tap the map to walk. Follow the green thread and touch the door of the house by the water. Later challenges cover phishing, payments, account recovery, privacy and backups.

Use **AI chat** next to the language and sound controls as soon as you reach the village. Ask about computing or digital safety, then close the chat to keep walking. The conversation stays available when you reopen it while exploring. Inside an investigation, the guide follows that mission’s evidence.

The same door resumes a saved journey, including an unfinished mission or duel. You can also replay the introduction. The game saves progress, language and sound preferences in the current browser. If storage is unavailable, the game can continue in memory for that visit. English is the default. The ES/EN and sound controls are available throughout the adventure.

## Run locally

The web client uses Node.js 24+ and npm.

```bash
cd web
npm ci
npm run dev
```

Open [the local cover](http://localhost:5173/) or [go straight to the game](http://localhost:5173/?play). The campaign works with the optional API unavailable. Local saves belong to the browser and site where the game was played.

## Optional AI guide

The Go server keeps the provider key private. Configure it using `server/.env.example`, then run the server.

```bash
cd server
go run ./cmd/server
```

Vite proxies `/api` to the local server. A static deployment can set `VITE_API_BASE_URL` to a hosted API. The server accepts the public game origin and any additional exact origins configured in `ALLOWED_ORIGIN`. Production runs the Go API on Railway. Its root redirects to the playable site on GitHub Pages. [API status](https://tejiendotupueblo-production.up.railway.app/api/health)

Players may keep asking questions in all 13 investigations, including when the service is unavailable. The guide uses the current stage and up to two recent exchanges in the selected language. A different email, mission or language starts a fresh context. Requests for a hint increase its detail. The browser has its own bilingual lessons and examples.

The village chat accepts general computing and defensive security questions independently of mission progress. The browser and server share [scope rules](server/internal/tutor/guide/scope.json) to redirect unrelated questions locally and check model replies, suggestions and recent context. The hosted service can explain new topics, and the built-in guide covers common subjects such as RAM, Wi-Fi, phishing and backups in English and Spanish.

The browser keeps messages with recognizable private details, such as declared passwords, card numbers and recovery codes, on the device and omits them from later requests. Other questions, recent context and game observations may reach Groq. The proxy checks incoming text again. The game does not persist chat transcripts.

The proxy limits traffic per IP. Only outgoing model calls, including format retries, consume the daily session and project budgets. The browser honors service cooldowns across reloads. The health endpoint reports the most recent provider outcome, timestamps, and aggregate counts of replies, fallback reasons and response times since the proxy started. Browser-only replies are outside those counts. [API status](https://tejiendotupueblo-production.up.railway.app/api/health)

## Code and verification

- `web/src/engine` contains deterministic game rules, campaign progression and save validation.
- `web/src/game` renders the village with Phaser. React provides the controls, missions, guide and cinematics.
- `server/internal/tutor` builds the optional AI responses and contains the bilingual answer data bundled into the client.
- `web/e2e` exercises real browser controls on desktop and a touch phone profile. The journey covers a new game, the green-to-mint handoff, reloading inside a mission, unavailable storage, a bridge crossing, defeat, retry and returning after victory. The bridge test starts with a versioned save from the engine fixtures.

```bash
cd web
npm run lint
npm test
node scripts/check-i18n.mjs
npm run build -- --base=/TejiendoTuPueblo/
npx playwright install chromium
npm run test:campaign
```

```bash
cd server
go vet ./...
go test ./...
```

All 25 adversarial guide cases passed against a mock provider. Requests to reveal hidden instructions, adopt a different role or override the guide's rules were redirected before a provider call. GitHub Actions checks both parts and deploys the tested client from `main`. The published client loads its game assets independently of Railway. [Guide tests](server/test/injection/injection_test.go) · [Credits and asset provenance](CREDITS.md)

We also checked personal guessing requests, false security premises, private details and legitimate questions in the plaza and all 13 investigations. The evaluation records results in English and Spanish and how to reproduce them. [Guide behavior and metrics](docs/guide-evaluation.md)

## GenHacks 2026

The cover keeps **Enter game** in the upper-right corner. Scroll down to follow a thread from the plaza, over the woven bridge and into Mordibyte’s arena. Each stop can also be selected by touch or keyboard. With reduced motion enabled, the scenes switch instantly. [Tour the village](https://villaalextor.github.io/TejiendoTuPueblo/#journey)

The cover plays the edit narrated in the selected language. Both editions have English and Spanish captions. [Watch the demo](https://villaalextor.github.io/TejiendoTuPueblo/#demo)

- **Spanish · 2:51.** Meet Villa and see why the game exists. Walk to the first house and investigate a clue. Choose whether to pay the 48 bolivianos requested by Mara’s account, then see what the AI suggests and what a call to Mara reveals. The film ends with a one-time-code decision in the duel against Mordibyte. [1080p film](videos/genhacks-demo/tejiendo-tu-pueblo.mp4) · [Spanish script](videos/genhacks-demo/guion-narrado.es.md) · [Spanish captions](videos/genhacks-demo/tejiendo-tu-pueblo.es.srt) · [English captions](videos/genhacks-demo/tejiendo-tu-pueblo.en.srt)
- **English · 2:18.** Villa introduces the game and AI guide. The film follows a request for 48 bolivianos from Mara’s account through to an independent check, then closes at Mordibyte’s arena. [1080p film](videos/genhacks-demo/weave-your-village.mp4) · [Spanish translation of the script](videos/genhacks-demo/guion.es.md) · [English captions](videos/genhacks-demo/weave-your-village.en.srt) · [Spanish captions](videos/genhacks-demo/weave-your-village.es.srt)

The submission text, chosen track, verified test results and remaining publishing steps are collected in the [Devpost handoff](docs/DEVPOST.md). First-time player observations and a physical Android check remain pending.
