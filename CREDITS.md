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
- OpenAI ImageGen drew the claw and hand close-ups and the woven village key for the final encounter (`eclipse-close.webp`, `keeper-close.webp` and `village-key.webp`). The Archive projection reuses the game's floating-house emblem. The three films `duel-eclipse.mp4`, `duel-restore.mp4` and `duel-overwrite.mp4` combine these paintings with original camera animation, physical backup cartridges, eight animated threads, synthesized stereo music and Foley. They were rendered locally with HyperFrames, Playwright and FFmpeg.
- OpenAI ImageGen painted the keeper from the creator's character reference, with the fingers and woven gold key drawn together in each pose. It also supplied the yarn-wrapped turquoise lock, steel shackle and causeway for `duel-restore.mp4` and `duel-unlock.mp4`. The animated exterior cords, camera, mechanical Foley, stereo score and `plaza-reunion.m4a` fanfare were made locally with HyperFrames, Playwright and FFmpeg. The portrait edit follows the same paintings with a separate camera and shares the widescreen sound mix. Elio's two greeting poses and the neighbors' raised arms were drawn in the game's pixel renderer.

No third-party brand marks or external stock assets are included in these files.

## Inline social marks

- GitHub, Discord, and TikTok silhouettes are embedded as inline SVG navigation placeholders. Their names and marks remain the property of their respective owners; no personal profile URLs are included yet.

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

- **GroqCloud** — optional hosted inference for the bilingual Thread Guide through Groq's OpenAI-compatible API. The configured model ID is supplied through `GROQ_MODEL`; no provider credential is included in the repository or client bundle.
- Runtime AI is optional. Curated offline guidance remains available whenever the proxy or provider is unavailable, sleeping, or rate-limited.

## GenHacks submission film

Both editions use [frame-by-frame village captures](web/scripts/capture-demo-walks.mjs) from the game’s Phaser scene. The camera follows scripted routes at 30 frames per second using the original character poses and map. Playwright captured the door and the built-in Spanish guide in isolated browser sessions. FFmpeg combined these shots with the original narration, music, effects, chapters and captions.

The December 13 creator introduction presents Villa with the existing owner-supplied speaker poses, local synthetic narration (Kokoro Alex in Spanish and Michael in English) and original animated thread graphics. The sequence uses the game's village recordings and battle footage, the recorded Groq guide, and Playwright captures of the playable school trip preview. A HyperFrames composition with GSAP and Canvas drove the animation. Playwright sampled it at 30 fps. FFmpeg assembled the 1080p masters, bilingual subtitle tracks, chapters and 720p web copies. The new transitions use original tones, percussion and sweeps made with NumPy and SoundFile over the credited score. The voices are stock voices. No voice cloning was used.

The earlier English edit uses actual browser captures of the English and Spanish game recorded with Playwright. The English exchange came from the hosted Groq guide. The Spanish response was recorded in a separate session with the guide API disconnected. The Mordibyte entrance, attack, face-off artwork, fonts and *Runner Corp* score use the game assets credited above.

HyperFrames and its bundled GSAP timeline provided the edit. FFmpeg prepared the footage and sound mix. Local Kokoro-82M synthesis produced Mara's reading and the narrator's voice using the stock Heart and Michael voices. The notification tones were synthesized for this film. Python, NumPy, SoundFile and kokoro-onnx were used in production. [Kokoro model and license](https://huggingface.co/hexgrad/Kokoro-82M) · [Kokoro ONNX](https://github.com/thewh1teagle/kokoro-onnx)

The revised gameplay edit uses Playwright recordings of the working pharmacy, guide, inbox, hammer workbench, bridge and duel. The entrance, attack and counterattack use the same footage as the game. The English hosted reply and Spanish offline reply were captured in separate sessions. The 1080p submission master and the 720p web edition share the same edit and narration.

The cover uses WebP versions of the game's open and closed floating house and its original sky. The scroll sequence uses the recorded plaza and bridge crossing and a still from the in-game Mordibyte entrance. FFmpeg prepared the three frames. The cover plays the game demo with English and Spanish WebVTT captions.

The Spanish GenHacks edit uses Kokoro’s stock Spanish voices Alex (narration) and Dora (the message from Mara’s account). Playwright captured the Spanish game, including the walk to the green house, a rejected answer, the pharmacy, the connected AI response, the offline plaza guide, the inbox and the hammer workbench. The bridge and duel use the game’s existing footage and artwork. HyperFrames and GSAP animated the decision and the verification sequence. FFmpeg combined the footage with the score, the original door and arena effects, and new footsteps, phone tones and decision pulses synthesized with NumPy and SoundFile. A local transcription pass checked the narrated edit against the script. [faster-whisper](https://github.com/SYSTRAN/faster-whisper) · [Whisper model and license](https://github.com/openai/whisper)
