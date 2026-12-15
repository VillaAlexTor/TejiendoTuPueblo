# [![Tejiendo tu Pueblo · Weave Your Village · GenHacks 2026](docs/images/village-cover.jpg)](https://villaalextor.github.io/TejiendoTuPueblo/)

<p align="center">
  <strong>A cybersecurity game in English and Spanish, with an optional AI guide.</strong><br>
  GenHacks 2026 · <a href="https://devpost.com/software/tejiendo-tu-pueblo-weave-your-village">Submitted on Devpost</a>
</p>

<p align="center">
  <a href="https://villaalextor.github.io/TejiendoTuPueblo/?play"><strong>Play now</strong></a> &nbsp;·&nbsp;
  <a href="https://villaalextor.github.io/TejiendoTuPueblo/#mara"><strong>Meet Mara</strong></a> &nbsp;·&nbsp;
  <a href="https://villaalextor.github.io/TejiendoTuPueblo/#demo"><strong>Watch demo</strong></a>
</p>

## Is that really Mara?

> **Mara · Village pharmacist**
>
> Hey, are you still by the plaza? The card reader just went down. Can you cover 48 Bs for Elio’s medicine? I’ll pay you back when I close up.

It’s her usual account. The sender knows your neighbor’s name. **What would you check before sending 48 bolivianos?**

I’m Villa, a student. I built **Tejiendo tu Pueblo** for [GenHacks 2026](https://villaalextor.github.io/TejiendoTuPueblo/#genhacks) because a scam can sound exactly like a friend. Here you can make a mistake, see what happens and try again before real money is at stake.

[Try both outcomes](https://villaalextor.github.io/TejiendoTuPueblo/#mara), then see what you’d do if a teacher posted a replacement QR code for a class trip. Both scenarios are fictional and leave your saved game untouched.

## From the plaza to Mordibyte

<p align="center">
  <img src="web/public/assets/landing/village.webp" width="32%" alt="The player in the pixel-art plaza where the colored threads meet">
  <img src="web/public/assets/landing/journey-bridge.webp" width="32%" alt="Crossing the woven bridge over open water">
  <img src="web/public/assets/landing/journey-duel.webp" width="32%" alt="The hero facing Mordibyte in the final arena">
</p>

Mordibyte has locked the village away. Your neighbors hold the threads you’ll need to set it free.

1. **Find the first house.** Open the door, walk through the introduction and follow the green thread from the plaza to the house by the water. Move with WASD, the arrow keys or a tap on the map.
2. **Reconnect eight threads.** Across 13 investigations, spot phishing emails, check payments, protect accounts and recover files. Mistakes cost trust. Collect eight puzzle pieces, assemble the hammer and weave a bridge.
3. **Face Mordibyte.** You each start with three hearts. Protect an account, contain a virus and check the guide’s advice against the village records. Find the altered record to finish the weave and unlock the village.

[Preview the eight routes](https://villaalextor.github.io/TejiendoTuPueblo/#threads) · [Tour the village](https://villaalextor.github.io/TejiendoTuPueblo/#journey)

The game starts in English. Switch to Spanish or mute the sound at any time. Open the door again to resume a mission or duel in the same browser. If browser storage is unavailable, progress lasts for the current visit.

## Ask the guide

Open **AI chat** in the plaza to ask about computers or online safety. During an investigation, the guide follows the evidence you’ve uncovered. Try asking *“If someone can read Mara’s chat, what else could they know?”* You can ask follow-up questions and decide for yourself.

**The whole game works without an API key.** When Groq is unavailable, the built-in guide answers from bilingual lessons and examples. A label tells you which guide replied.

<details>
<summary><strong>What does the guide send or save?</strong></summary>

The browser checks for recognizable private details before sending a question. Keep passwords, recovery codes and personal information out of chat. Groq may receive your question, the current game context and up to two recent exchanges. A new mission, email or language starts a fresh context. The game does not save chat transcripts.

The browser and Go service share [topic rules](server/internal/tutor/guide/scope.json) and check answers and suggested questions. The service limits requests per IP and counts model calls against daily budgets. The [API status page](https://tejiendotupueblo-production.up.railway.app/api/health) reports aggregate service activity. It excludes replies handled entirely on the device.

</details>

## GenHacks 2026

The [GenHacks entry](https://devpost.com/software/tejiendo-tu-pueblo-weave-your-village) includes the [English demo](https://www.youtube.com/watch?v=tK-llTdEczA) and [Spanish edition](https://www.youtube.com/watch?v=s6x_qYqr97Y). In the [game’s video player](https://villaalextor.github.io/TejiendoTuPueblo/#demo), switch languages during playback to hear the same moment in the other language. Both films include English and Spanish captions.

| 1080p film | Captions | Script |
| --- | --- | --- |
| [English · 2:58](videos/genhacks-demo/weave-your-village.mp4) | [EN](videos/genhacks-demo/weave-your-village.en.srt) · [ES](videos/genhacks-demo/weave-your-village.es.srt) | [English script](videos/genhacks-demo/script.en.md) |
| [Spanish · 2:58](videos/genhacks-demo/tejiendo-tu-pueblo.mp4) | [EN](videos/genhacks-demo/tejiendo-tu-pueblo.en.srt) · [ES](videos/genhacks-demo/tejiendo-tu-pueblo.es.srt) | [ES original](videos/genhacks-demo/guion-narrado.es.md) |

**Guide evaluation.** The browser and server each passed [1,400 checks](docs/guide-evaluation.md) across two languages, the plaza and all 13 investigations. All [25 attempts to override the guide](server/test/injection/injection_test.go) were redirected before reaching the mock provider.

**Campaign verification.** All [30 browser tests](docs/playtests.md) passed across desktop and an emulated Pixel 7. They cover both languages, the built-in guide, saved progress, defeat, retry and the return to the freed village.

[GenHacks submission](docs/DEVPOST.md) · [Credits, artwork and AI tools](CREDITS.md)

## Run locally

From the repository root, use **Node.js 24+** and npm.

```bash
cd web
npm ci
npm run dev
```

Open the [local homepage](http://localhost:5173/) or [start the game](http://localhost:5173/?play).

<details>
<summary><strong>Connect the optional Go service</strong></summary>

Use **Go 1.22+**. Copy [`server/.env.example`](server/.env.example) to `server/.env` and set `GROQ_API_KEY` and `GROQ_MODEL`. Keep the key on the server. The service reads the process environment. In a second Bash terminal at the repository root, load the variables and start the service.

```bash
cd server
set -a
source .env
set +a
go run ./cmd/server
```

Vite proxies `/api` to `http://localhost:8080`. Check [local API status](http://localhost:8080/api/health). For a separate deployment, set `VITE_API_BASE_URL` when building the client and add the exact frontend origin to `ALLOWED_ORIGIN` on the server.

</details>

<details>
<summary><strong>Explore the code and run the checks</strong></summary>

- [TypeScript engine](web/src/engine) handles deterministic rules, progression and save validation.
- [Phaser](web/src/game) draws the village. [React](web/src/ui) renders investigations, the guide and cinematics.
- [Go service](server/internal/tutor) connects to Groq and supplies the bilingual lessons bundled with the client.
- [Playwright journeys](web/e2e) cover desktop and emulated mobile play, including interrupted missions, defeat, retry and victory.

Run each block from the repository root after installing the web dependencies. Playwright uses Edge on Windows. On other systems, run `npx playwright install chromium` in `web` before the campaign tests.

```bash
cd web
npm run lint
npm test
node scripts/check-i18n.mjs
npm run build -- --base=/TejiendoTuPueblo/
npm run test:campaign
```

```bash
cd server
go vet ./...
go test ./...
```

[GitHub Actions](.github/workflows/ci.yml) checks both projects and publishes the tested client from `main` to GitHub Pages. Railway hosts the optional API independently. The [build guide](BUILD.md) covers deployment and the [service guide](docs/hosting.md) explains how to check Railway and Groq during judging.

</details>
