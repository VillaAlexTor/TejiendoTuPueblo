# Tejiendo tu Pueblo / Weave Your Village

**Elevator pitch**

Would you send money to a friend who asks in a familiar chat? Protect a village, ask the AI for a second opinion and face Mordibyte with the security habits you learn.

**Track**

AI, Agentic Systems, Cybersecurity, and Dev Tools

## Inspiration

Most people know to look for a suspicious link. A harder question is what to do when a message looks completely ordinary. We built a village where the person asking for money is someone the player already knows. That makes it possible to practice the decision before facing it with real money or a real friendship at stake.

## What it does

Tejiendo tu Pueblo is a bilingual browser adventure for students and anyone beginning to learn digital safety. From their first visit to the plaza, players can open the AI chat to ask how a computer works or how to protect an account. During missions, the guide helps them reason through the evidence. In one mission, a message from Mara’s pharmacy account asks for 48 bolivianos. Players can inspect the request, ask the guide a question and call a number saved before the message arrived. The real Mara answers and explains what happened to her account. The player can stop the simulated payment and warn her.

Eight colored threads lead to missions about phishing, accounts, privacy, payments and recovery. Players earn puzzle pieces, assemble a hammer, weave a bridge and face Mordibyte. Both fighters start with three hearts. Choosing how to respond to an incident determines who loses a heart. Progress, language and sound preferences are saved in the current browser.

## How we built it

Phaser 3 draws the village. React displays investigations, the chat and the duel. TypeScript reducers decide what each choice does, so a saved game can be reloaded and its rules can be tested independently of the graphics. GitHub Pages serves the game. An optional Go service on Railway sends a player’s question to Groq and includes the current lesson during a mission. When the provider is unavailable, a bilingual guide bundled with the game still works. Players keep control of every decision.

## A challenge we solved

A hosted AI can answer a question the lesson author never anticipated. It can also time out halfway through a mission. We gave the two guides distinct source labels and tested the handoff with the API disconnected. The film shows an actual hosted answer about Mara in English, followed by a separate Spanish session using the built-in guide.

## What we verified

Browser tests cover the landing, campaign and bilingual guide on desktop and an emulated Pixel 7. We also entered the published plaza with zero threads, asked the live AI a question in each language, and disconnected the browser to check that the built-in guide could still explain RAM and give an example. In Mara’s chat, the player can ask for an example even when the service drops between turns. A separate Go test confirms that all 25 adversarial test questions are redirected before reaching the mock provider. The next learning question is whether a first-time player remembers to verify a payment request independently in a different scenario. [Automated test results](https://github.com/VillaAlexTor/TejiendoTuPueblo/actions/workflows/ci.yml)

The guide also passed a bilingual behavior check across the plaza and all 13 investigations. It acknowledges unknown personal facts, corrects common security misconceptions and keeps legitimate questions open. [Evaluation and results](https://github.com/VillaAlexTor/TejiendoTuPueblo/blob/main/docs/guide-evaluation.md)

## Tools, AI and prior work

- The web client began with a Vite React and TypeScript starter. It uses Phaser, React DOM, Zustand, Tailwind CSS, PostCSS and Autoprefixer. Development tools include Vitest, Playwright, Oxlint, Prettier and GitHub Actions. The optional API uses Go and GroqCloud.
- OpenAI Codex supported implementation, test development, documentation and editing. OpenAI image generation produced the floating house and character artwork. HeyGen Video 1 animated Mordibyte’s entrance. HyperFrames and FFmpeg were used for the cinematics and the submission film. Local Kokoro voices narrate the film. Impeccable guided interface design.
- The creator supplied a pre-existing personal avatar. The opening browser and cookie lessons draw inspiration from L3m0nCTF’s beginner series. The village, characters’ scenarios, progression and duel were created for this project. Music, sound and typeface attributions are in the credits. [Full credits](https://github.com/VillaAlexTor/TejiendoTuPueblo/blob/main/CREDITS.md)

## Links for the project page

- [Visit the project and watch the demo](https://villaalextor.github.io/TejiendoTuPueblo/) · [Play the game directly](https://villaalextor.github.io/TejiendoTuPueblo/?play)
- [Watch the recorded gameplay](https://villaalextor.github.io/TejiendoTuPueblo/#demo). English opens with Mara’s request. Spanish opens with the information we keep on a phone, shows why independent verification matters and introduces the GenHacks track. Both end at Mordibyte’s arena.
- [Public source code](https://github.com/VillaAlexTor/TejiendoTuPueblo)

---

## Submission handoff

The text above is ready for the project page. The deadline is December 26, 2026 at 6:00 p.m. in Bolivia (5:00 p.m. Eastern). [GenHacks submission requirements](https://genhacks-open.devpost.com/) · [Official rules](https://genhacks-open.devpost.com/rules)

- Choose the [Spanish narrated film, 2:36](../videos/genhacks-demo/tejiendo-tu-pueblo.mp4) or the [original English film, 1:39](../videos/genhacks-demo/weave-your-village.mp4). Upload the chosen film to YouTube or Vimeo, allow embedding and paste that URL into Devpost. Import the subtitle files with the same film name. The Spanish edit includes a [timed script](../videos/genhacks-demo/guion-narrado.es.md), [Spanish captions](../videos/genhacks-demo/tejiendo-tu-pueblo.es.srt) and [English captions](../videos/genhacks-demo/tejiendo-tu-pueblo.en.srt). Check playback in the embedded preview.
- Select the track above, add every participant from their own Devpost account and submit the entry. A published Devpost entry and its final video URL have yet to be confirmed.
- First-time player observations and a physical Android check remain open in the [internal playtest record](playtests.md). The mobile evidence above comes from browser emulation.
