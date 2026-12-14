# Tejiendo tu Pueblo / Weave Your Village

**Elevator pitch**

Would you trust a friend’s message asking for money? Practice cybersecurity with an AI guide and turn each decision into a defense against Mordibyte.

**Track**

AI, Agentic Systems, Cybersecurity, and Dev Tools

## Inspiration

I’m Villa, a student. I made this game because a scam can sound exactly like a friend. What happens when a familiar account asks for money and nothing looks wrong? I wanted anyone to be able to make that decision, see the consequence and try again before real money is at stake.

## What it does

Tejiendo tu Pueblo is a bilingual cybersecurity game for the browser. It’s an adventure for students and anyone beginning to learn digital safety. From their first visit to the plaza, players can open the AI chat to ask how a computer works or how to protect an account. During missions, the guide helps them reason through the evidence. In one mission, a message from Mara’s pharmacy account asks for 48 bolivianos. Players can inspect the request, ask the guide a question and call a number saved before the message arrived. The real Mara answers and explains what happened to her account. The player can stop the simulated payment and warn her.

[Try a decision in the browser](https://villaalextor.github.io/TejiendoTuPueblo/#mara). After Mara’s message, a teacher’s account sends a replacement QR code for a class trip. Can you apply the same habit in a new situation? Neither decision touches a real payment or a saved game.

Eight colored threads lead to 13 investigations about phishing, accounts, privacy, payments and recovery. Players earn puzzle pieces, assemble a hammer, weave a bridge and face Mordibyte. Both fighters start with three hearts. Choosing how to respond to an incident determines who loses a heart. Progress, language and sound preferences are saved in the current browser.

## How we built it

Phaser 3 draws the village. React displays investigations, the chat and the duel. TypeScript reducers decide what each choice does, so a saved game can be reloaded and its rules can be tested independently of the graphics. GitHub Pages serves the game. An optional Go service on Railway sends a player’s question to Groq and includes the current lesson during a mission. When the provider is unavailable, a bilingual guide bundled with the game still works. Players keep control of every decision.

## A challenge we solved

A hosted AI can answer a question the lesson author never anticipated. It can also time out halfway through a mission. We gave the two guides distinct source labels and tested the handoff with the API disconnected. The English edit shows an actual hosted answer about Mara, followed by a separate Spanish session using the built-in guide. The Spanish edit shows the in-game guide in the pharmacy and the plaza.

## What we verified

Browser tests cover the landing, campaign and bilingual guide on desktop and an emulated Pixel 7. We also entered the published plaza with zero threads, asked the live AI a question in each language, and disconnected the browser to check that the built-in guide could still explain RAM and give an example. In Mara’s chat, the player can ask for an example even when the service drops between turns. A separate Go test confirms that all 25 adversarial test questions are redirected before reaching the mock provider. We added a school trip scenario to try the same decision in a different setting. Testing what first-time players remember is the next step. [Automated test results](https://github.com/VillaAlexTor/TejiendoTuPueblo/actions/workflows/ci.yml)

The guide passed 1,400 controlled cases per implementation across the plaza and all 13 investigations. We evaluated 50 scenarios in English and Spanish with a simulated provider. It acknowledges unknown personal facts, corrects common security misconceptions and keeps legitimate questions open. [Evaluation and results](https://github.com/VillaAlexTor/TejiendoTuPueblo/blob/main/docs/guide-evaluation.md)

## Tools, AI and prior work

- The web client began with a Vite React and TypeScript starter. It uses Phaser, React DOM, Zustand, Tailwind CSS, PostCSS and Autoprefixer. Development tools include Vitest, Playwright, Oxlint, Prettier and GitHub Actions. The optional API uses Go and GroqCloud.
- OpenAI Codex supported implementation, test development, documentation and editing. OpenAI image generation produced the floating house and character artwork. HeyGen Video 1 animated Mordibyte’s entrance. HyperFrames and FFmpeg were used for the cinematics and the submission film. We generated both narrations locally with Supertonic 3. Impeccable guided interface design.
- The creator supplied a pre-existing personal avatar. The opening browser and cookie lessons draw inspiration from L3m0nCTF’s beginner series. The village, characters’ scenarios, progression and duel were created for this project. Music, sound and typeface attributions are in the credits. [Full credits](https://github.com/VillaAlexTor/TejiendoTuPueblo/blob/main/CREDITS.md)

## Links for the project page

- [Visit the project and watch the demo](https://villaalextor.github.io/TejiendoTuPueblo/) · [Play the game directly](https://villaalextor.github.io/TejiendoTuPueblo/?play)
- [Watch the recorded gameplay](https://villaalextor.github.io/TejiendoTuPueblo/#demo). Villa introduces the game and AI guide in both languages. Follow Mara’s request, see how calling a saved number changes the outcome and face Mordibyte. The Spanish edit also visits the first challenge and introduces the GenHacks track.
- [Public source code](https://github.com/VillaAlexTor/TejiendoTuPueblo)

---

## Submission handoff

The text above is ready for the project page. The deadline is December 26, 2026 at 6:00 p.m. in Bolivia (5:00 p.m. Eastern). [GenHacks submission requirements](https://genhacks-open.devpost.com/) · [Official rules](https://genhacks-open.devpost.com/rules)

- Choose the [Spanish narrated film, 2:58](../videos/genhacks-demo/tejiendo-tu-pueblo.mp4) or the [English narrated film, 2:58](../videos/genhacks-demo/weave-your-village.mp4). Upload the chosen film to YouTube or Vimeo, allow embedding and paste that URL into Devpost. Import the subtitle files with the same film name. The [English script](../videos/genhacks-demo/script.en.md) follows the same scenes as the Spanish [timed script](../videos/genhacks-demo/guion-narrado.es.md). The [film table](../README.md#genhacks-2026) lists both subtitle languages for each upload. Check playback in the embedded preview.
- Select the track above, add every participant from their own Devpost account and submit the entry. A published Devpost entry and its final video URL have yet to be confirmed.
- First-time player observations and a physical Android check remain open in the [internal playtest record](playtests.md). The mobile evidence above comes from browser emulation.

## Keep the optional AI available for judging

[GenHacks judging](https://genhacks-open.devpost.com/details/dates) runs from December 26, 2026 at 7 p.m. through January 7, 2027 at 1 a.m. in Bolivia. Check again before submitting, when a trial ends, at the billing reset and during judging.

1. Open the project workspace in [Railway Plans](https://railway.com/workspace/plans). Check the actual plan, remaining credit, trial expiry and billing date. In Usage compare projected usage with the included allowance. The [Free plan](https://docs.railway.com/pricing/free-plan) can sleep when idle. Spending the allowance stops services for the rest of that cycle. When a trial ends, select Free and redeploy if the service has stopped. A paid plan is optional.
2. Check the latest production deployment and [public health response](https://tejiendotupueblo-production.up.railway.app/api/health). Look for `status=ok` and `ai=configured`. A sleeping service can take longer to respond. Configuration alone cannot confirm the provider is working.
3. In a fresh browser session open the [published game](https://villaalextor.github.io/TejiendoTuPueblo/?play), enter the plaza and ask a new computing question. Confirm a hosted Groq reply and check that `runtime.lastSuccess` advances. A built-in or cached reply demonstrates continuity but does not prove a new provider call succeeded. Check Railway logs and provider usage if several new questions fall back. Keep credentials private.
4. Confirm the game still works without a provider. The GitHub Pages client and its built-in guide remain playable independently of Railway.
