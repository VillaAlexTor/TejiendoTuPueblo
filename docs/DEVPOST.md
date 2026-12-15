# Tejiendo tu Pueblo | Weave Your Village

**Submitted to GenHacks 2026.** Devpost showed **Submitted** on December 15, 2026. The entry uses the English film as its main demo and links to the Spanish edition.

[Devpost entry](https://devpost.com/software/tejiendo-tu-pueblo-weave-your-village) · [Play](https://villaalextor.github.io/TejiendoTuPueblo/?play) · [Source](https://github.com/VillaAlexTor/TejiendoTuPueblo) · [Event and tracks](https://genhacks-open.devpost.com/)

**Track** — AI, Agentic Systems, Cybersecurity, and Dev Tools

## Would you send Mara 48 bolivianos?

A message comes from your pharmacist’s usual account. She knows your neighbor’s name and asks you to cover his medicine until closing time. The order looks right. How would you check who is writing?

I’m Villa, a student. I built this game so people could make that decision, see what happens and try again without risking real money. [Try Mara’s case](https://villaalextor.github.io/TejiendoTuPueblo/#mara), then apply the same idea when a teacher sends a replacement QR code for a class trip. Both decisions leave your saved campaign untouched.

## The campaign

Mordibyte has locked the village. Follow eight threads through 13 investigations, recover eight pieces, assemble the hammer and weave a bridge. The final duel gives each fighter three hearts. Protect your account, contain a virus and find the altered record before trusting the guide’s advice.

Phaser draws the village and React displays the evidence, dialogue and films. TypeScript rules determine the consequences and restore progress from browser storage. GitHub Pages serves the game. A Go service on Railway connects the optional guide to Groq. Players can finish every investigation and the duel using the built-in bilingual guide.

## Two problems we solved

**A conversation can outlast a connection.** If the service drops just as a player asks for an example, the local guide uses the current lesson and recent context. A change of mission, email or language starts a new context. The [guide tests](../web/e2e/guide.pw.ts) exercise that handoff during Mara’s case.

**The last piece has to be reachable.** A player reached seven of eight hammer pieces on a short screen and could not scroll to the last slot. The corrected layout has a [regression test](../web/e2e/campaign.pw.ts) that resumes at 7/8 and places the final piece.

## Demo films

| Language | Watch | 1080p master | Timed script |
| --- | --- | --- | --- |
| English · 2:58 | [Devpost demo on YouTube](https://www.youtube.com/watch?v=tK-llTdEczA) | [MP4](../videos/genhacks-demo/weave-your-village.mp4) | [English](../videos/genhacks-demo/script.en.md) |
| Spanish · 2:58 | [Spanish demo on YouTube](https://www.youtube.com/watch?v=s6x_qYqr97Y) | [MP4](../videos/genhacks-demo/tejiendo-tu-pueblo.mp4) | [Spanish](../videos/genhacks-demo/guion-narrado.es.md) |

At 1:01 Mara asks for help. At 1:25 the guide gives the player a reason to check a saved contact. At 2:24 the player builds the bridge and faces Mordibyte. The English film labels its translation of the recorded Spanish Groq response. The plaza example uses the built-in guide. [Bilingual player](https://villaalextor.github.io/TejiendoTuPueblo/#demo) · [Subtitle files](../README.md#genhacks-2026)

## Evidence and credits

All [30 browser tests](playtests.md) passed across desktop and an emulated Pixel 7. Each guide implementation passed [1,400 controlled checks](guide-evaluation.md). All 25 scripted override attempts were redirected before reaching the mock provider.

Codex supported implementation, testing and editing. OpenAI image generation supplied artwork, HeyGen animated Mordibyte’s entrance, HyperFrames and FFmpeg produced the films, and Supertonic 3 supplied the narration. I supplied my existing avatar. The opening subjects drew inspiration from L3m0nCTF’s beginner series. [Full credits and licenses](../CREDITS.md)
