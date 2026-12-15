# Credits

## Playable cover

The [README banner](docs/images/village-cover.jpg) is a Playwright capture of a custom HTML layout using the game’s sky, floating house, Lilita One and Atkinson Hyperlegible. The three scenes in the README reuse the plaza, bridge and arena images from the playable cover.

The eight silent `thread-1` through `thread-8` films and their WebP posters in `web/public/assets/landing` show the game's own Phaser village. We captured them in isolated browser sessions with Playwright, Edge and MediaRecorder and encoded them with FFmpeg. See [the recording script](web/scripts/capture-thread-previews.mjs). The cover also reuses the original Mordibyte combat artwork and the Archive shield decision loop credited below.

## Generated visual assets

The playable media ships in `web/public`. Some paths under `videos/mordibyte-fight/clip-01/assets` and `clip-01/renders` refer to the local production archive. The public repository includes the [entrance film](web/public/assets/video/mordibyte-arrival.mp4) and [art direction and prompts](videos/mordibyte-fight/clip-01/ASSET_PROMPTS.md).

- `web/public/assets/brand/floating-home-lock.png` — generated with OpenAI's built-in image generation tool on 2026-11-30, using the project-approved composition at `.impeccable/mocks/neutral-realistic-final.png` as the visual reference. Exact generation prompt is embedded in the PNG and stored at `.impeccable/assets/floating-home-lock.prompt.txt`.
- `web/public/assets/brand/floating-home-lock-open.png` — generated with OpenAI's built-in image generation tool on 2026-11-30 as a door-open animation frame derived from `floating-home-lock.png`; resized to the matching 1400 × 1200 canvas. Exact prompt is stored at `.impeccable/assets/floating-home-lock-open.prompt.txt`.
- `web/public/assets/brand/sky-hero.webp` — generated with OpenAI's built-in image generation tool on 2026-11-30, using the project-approved composition at `.impeccable/mocks/neutral-realistic-final.png` as the visual reference. Exact generation prompt is stored in the Impeccable provenance sidecar and at `.impeccable/assets/sky-hero.prompt.txt`.
- `docs/concepts/mordibyte-reference.png` and `videos/mordibyte-fight/clip-01/assets/mordibyte-ready.png` — original Mordibyte concept and transparent combat pose generated with OpenAI's built-in image generation tool on 2026-12-04. The exact combat-pose prompt is stored in `videos/mordibyte-fight/clip-01/ASSET_PROMPTS.md`.
- `videos/mordibyte-fight/clip-01/assets/hero-ready.png` — combat-pose adaptation generated with OpenAI's built-in image generation tool on 2026-12-04 from the owner's approved creator avatar. The exact prompt is stored in `videos/mordibyte-fight/clip-01/ASSET_PROMPTS.md`.
- `videos/mordibyte-fight/clip-01/assets/mordibyte-rear.png` and `clip01-first-frame-v3.png` — rear-view Mordibyte cutout and rocky-arena opening frame generated with OpenAI's built-in image generation tool on 2026-12-04 for the revised aerial entrance. Their production prompts and role are documented in `videos/mordibyte-fight/clip-01/ASSET_PROMPTS.md`.
- `web/public/assets/video/mordibyte-arrival.mp4` uses the original HeyGen Video 1 picture and synchronized action audio from `videos/mordibyte-fight/clip-01/renders/clip-01-animated-v3.mp4`. The alternate music edit is retained in the clip project.
- OpenAI ImageGen drew the eight Mordibyte poses, eight hero attack poses and eight hero reaction poses in `videos/mordibyte-fight/clip-02/assets/{mordibyte-keys,hero-keys,hero-reactions}.webp`. The references were the approved character artwork and the final frame of the entrance generated with HeyGen Video 1. That frame is also the opening exposure of the attack. The final-heart animation reuses the fall and its original impact sound from this sequence in all three rounds.
- OpenAI ImageGen drew the two close-up poses of each fighter in `videos/mordibyte-fight/clip-02/assets/boss-close.webp` and `hero-close.webp`, using those combat poses as references. The moving camera, projected arena floor, lighting and shot transitions were rendered locally.
- OpenAI ImageGen drew four full-body poses per fighter and two low-angle claw poses for the Archive shield sequence. Its atlases are `shield-boss.webp`, `shield-hero.webp` and `ward-close.webp` in the same asset directory. The layered shield, floating slate, camera projection, joint animation and stereo Foley were created locally for the three films `duel-shield.mp4`, `duel-shatter.mp4` and `duel-backlash.mp4`, using the project's existing HyperFrames, Playwright and FFmpeg workflow.
- OpenAI ImageGen drew the claw and hand close-ups and the woven village key for the final encounter (`eclipse-close.webp`, `keeper-close.webp` and `village-key.webp`). The Archive projection reuses the game's floating-house emblem. The three films `duel-eclipse.mp4`, `duel-restore.mp4` and `duel-overwrite.mp4` combine these paintings with original camera animation, three labeled AI records, eight animated threads, synthesized stereo music and Foley. They were rendered locally with HyperFrames, Playwright and FFmpeg.
- OpenAI ImageGen painted the keeper from the creator's character reference, with the fingers and woven gold key drawn together in each pose. It also supplied the yarn-wrapped turquoise lock, steel shackle and causeway for `duel-restore.mp4` and `duel-unlock.mp4`. The animated exterior cords, camera, mechanical Foley, stereo score and `plaza-reunion.m4a` fanfare were made locally with HyperFrames, Playwright and FFmpeg. The portrait edit follows the same paintings with a separate camera and shares the widescreen sound mix. Elio's two greeting poses and the neighbors' raised arms were drawn in the game's pixel renderer.

No third-party brand marks or external stock assets are included in these files.

## Inline social marks

- The title uses inline SVG silhouettes for GitHub, Discord and TikTok. The marks have accessible names and carry no personal profile links. Their respective owners retain the names and marks.

## Creator avatar

- `web/public/assets/character/villa-base.png`, `villa-blink.png`, `villa-talk-1.png`, and `villa-talk-2.png` — pre-existing creator-avatar frames supplied by the project owner in `personaje-villa.zip` and `tiktok-demo-videos.zip`. The web build uses the approved base, blink, and speaking artwork without redrawing it.
- `web/public/assets/character/villa-walk.png` — full-body walking cutout generated with OpenAI's built-in image generation tool on 2026-11-30 from the owner's approved avatar reference. The prompt preserves the character's face, hairstyle, clothing, and soft 3D style while extending the supplied bust artwork into a walking pose. Exact prompt: `.impeccable/assets/villa-walk.prompt.txt`.
- `web/public/assets/character/villa-walk-alt.png` — alternate walk-cycle frame generated with OpenAI's built-in image generation tool on 2026-11-30 from `villa-walk.png`. It preserves the approved character and changes the arm and leg positions so the web animation shows an actual stride instead of moving a static cutout. Exact prompt: `.impeccable/assets/villa-walk-alt.prompt.txt`.

## Audio

The three first-exchange films (`web/public/assets/video/duel-*.mp4`) use the credited hero and Mordibyte combat artwork and a rock sample from the entrance. The motion-comic choreography, energy seal, particles and synthesized sound cues were authored for the game. The corresponding WebP decision and result frames come from these films. Source composition and renderer: `videos/mordibyte-fight/clip-02/`.

The attack, fall and counterattack were animated locally by matching joints across the painted poses and rendering intermediate frames. Both outcomes start on the decision frame. The energy effects and dust wakes were drawn on the original arena artwork in the HyperFrames composition. FFmpeg synthesized the synchronized sound cues and encoded the three films.

The three six-second decision animations (`duel-attack-hold.mp4`, `duel-shield-hold.mp4`, `duel-eclipse-hold.mp4`) reuse those credited paintings. The revised leap, joint constraints, eyelid animation, orbiting light, wind, gravity and camera motion were authored in the same local composition. Playwright and FFmpeg rendered the loops without audio. No new footage, generative video service or runtime library was used for these revisions.

The arena still at `web/public/assets/video/mordibyte-faceoff.webp` is a frame from the credited Mordibyte entrance clip.

- `web/public/audio/runner-corp.mp3` — **Runner Corp** by DSTechnician, downloaded from [Pixabay](https://pixabay.com/music/ambient-runner-corp-110851/) under the Pixabay Content License. Re-encoded from 256 kbps to 96 kbps MP3 for web delivery; the composition is otherwise unchanged.
- `web/public/audio/door-opening.mp3` — **Door Opening 2** by SoundReality, downloaded from [Pixabay](https://pixabay.com/sound-effects/door-opening-2-455061/) under the Pixabay Content License. Trimmed to 1.25 seconds with a short ending fade and re-encoded to 112 kbps MP3.
- `web/public/audio/door-zoom-whoosh.mp3` — **Whoosh Transition 5** by SoundReality, downloaded from [Pixabay](https://pixabay.com/sound-effects/film-special-effects-whoosh-transition-5-208026/) under the Pixabay Content License. Time-compressed to the 1.25-second door transition, given a short ending fade, and re-encoded to 112 kbps MP3.
- `videos/mordibyte-fight/clip-01/assets/music/evil-boss-appears-short.mp3` — **Evil Boss Appears Short - Instrumental** by UniqueCreativeAudio (P Richmond), downloaded from [Pixabay](https://pixabay.com/music/action-evil-boss-appears-short-instrumental-178343/) under the Pixabay Content License. `clip01-battle-intro.mp3` is an 8.083-second excerpt beginning at 6.2 seconds, with short edge fades and adjusted gain so its main impact aligns with Mordibyte's landing.
- Pixabay permits free use, adaptation, and inclusion inside a larger creative work without required attribution. The original audio must not be redistributed on a standalone basis. License summary: [Pixabay Content License](https://pixabay.com/service/license-summary/).

## Fonts

- **Lilita One**, designed by Juan Montoreano, SIL Open Font License 1.1. Self-hosted from Google Fonts in `web/public/fonts/`; used for the logo, headings, and primary actions.
- **Atkinson Hyperlegible**, designed by the Braille Institute of America, SIL Open Font License 1.1. Self-hosted from Google Fonts in `web/public/fonts/`; used for interface and body text.
- License texts are stored beside the font files.

## Libraries

- React, React DOM, Vite, TypeScript, Tailwind CSS, Zustand, Phaser 3, Vitest, Playwright, PostCSS, Autoprefixer, Prettier, and Oxlint. Versions and license metadata are pinned in `web/package-lock.json`.
- The client started with the Vite React and TypeScript template. The campaign engine, bilingual investigations, map and duel were developed for this game. [Vite starter templates](https://github.com/vitejs/vite/tree/main/packages/create-vite)

## Learning references

Mara’s lesson draws on the FTC’s advice to confirm a payment request by reaching the person at a number you already know. The village dialogue and examples are original. [FTC guide to mobile payment requests](https://consumidor.ftc.gov/haces-pagos-moviles-protegete-de-las-estafas)

L3m0nCTF's beginner episodes *Behind the Curtain* and *Cookie Monster's Jar* inspired the choice of browser inspection and cookies as introductory subjects. The game uses its own village story, clues and interface. [L3m0nCTF Beginner Channel](https://beginner.l3m0nctf.xyz/)

## AI tools used during development

- OpenAI Codex was used for design direction, implementation, testing, and documentation.
- OpenAI's built-in image generation tool produced the approved title composition and its separated build assets. Exact prompts and provenance are stored under `.impeccable/`.
- HyperFrames 0.10.15 was used to author, validate, preview, and render the original Mordibyte battle demonstration clips from locally stored project assets.
- Impeccable supported the visual design workflow for the game's interface. The project design is recorded in [DESIGN.md](DESIGN.md).
- HeyGen Video 1, accessed through HyperFrames Media Use with the project owner's explicit approval, generated the articulated character motion for `videos/mordibyte-fight/clip-01/assets/clip01-motion.mp4`, the revised diagonal confrontation `clip01-motion-v2.mp4`, and the back-turn, aerial approach, and impact take `clip01-motion-v3.mp4` on 2026-12-04. All source frames and exact motion prompts are stored with the clip project and its HyperFrames media ledger.

## Runtime AI providers

- **GroqCloud** — optional hosted inference for the bilingual Thread Guide through Groq's OpenAI-compatible API. The server reads `GROQ_MODEL` and keeps provider credentials out of the client bundle. A hosted request can include a question, the current game context and up to two recent exchanges.
- Runtime AI is optional. Curated offline guidance remains available whenever the proxy or provider is unavailable, sleeping, or rate-limited.

## GenHacks submission film

The [submitted entry](https://devpost.com/software/tejiendo-tu-pueblo-weave-your-village) links the [English demo](https://www.youtube.com/watch?v=tK-llTdEczA) and [Spanish edition](https://www.youtube.com/watch?v=s6x_qYqr97Y). The [film table](README.md#genhacks-2026) includes the masters, scripts and captions.

The two 2:58 editions follow the same script and scene timing. We generated the English and Spanish narration locally with [Supertonic 3](https://github.com/supertone-oss-archive/supertonic) with the M3 preset and [the archived model weights](https://huggingface.co/supertone-oss-archive/supertonic-3) (Open RAIL-M) using [ONNX Runtime](https://github.com/microsoft/onnxruntime). One stock narrator also reads the message from Mara’s account. We did not clone a person’s voice. The production tools run separately from the game.

We used Playwright to [capture the village frame by frame](web/scripts/capture-demo-walks.mjs) on scripted routes through the game's Phaser scene. The two editions use the original map, character poses, door, school trip, workstations, pharmacy, inbox, hammer, bridge and duel. The final chapter combines localized in-game decision panels with the animated lock, network and AI record sequences. The dialogue portraits reuse frames from the duel. The English edit translates the recorded Spanish Groq response about Mara and labels the translation. The plaza example uses the built-in guide in each language.

HyperFrames, GSAP and Canvas supplied the animated graphics. Villa’s presenter uses the existing owner-supplied poses. Python, NumPy, SoundFile and FFmpeg combined the narration with the credited music, arena and door effects, synthesized footsteps, phone tones and decision pulses. A local [faster-whisper](https://github.com/SYSTRAN/faster-whisper) pass helped check speech and align the two subtitle tracks with each recording. [Whisper model and license](https://github.com/openai/whisper)

FFmpeg prepared the 1080p masters, 720p web copies and stills used on the cover. The cover also uses WebP copies of the game’s sky and floating house.

Earlier cuts used [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) stock voices Alex, Dora, Heart and Michael with [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx). We evaluated both [Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS) and [Supertonic](https://github.com/supertone-oss-archive/supertonic) during the bilingual edit.
