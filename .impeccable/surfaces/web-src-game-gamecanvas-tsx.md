---
version: 1
slug: "web-src-game-gamecanvas-tsx"
primary_target: "web/src/game/GameCanvas.tsx"
related_targets:
  - "web/src/App.tsx"
  - "web/src/App.css"
  - "web/src/i18n/en.json"
  - "web/src/i18n/es.json"
---

# Surface brief: playable village preview

## Purpose

- Surface: the first interactive top-down village view after the presentation.
- Visitor mode: Experience.
- Audience: first-time players aged 13+ on desktop and mobile, with English loaded by default and Spanish available.
- Job: immediately communicate that this is a living security village, show the woven relationship network, and let the player move through the world before the full engine is connected.

## Chosen direction

- Direction: an original, culturally neutral, top-down pixel village inspired by the readability and density of classic 16-bit life-simulation games.
- Reference use: inherit the supplied screenshot's overhead camera, compact paths, visible inhabitants, clustered landmarks, water edge, and concise HUD; do not copy its characters, buildings, map, icons, or sprites.
- World identity: saturated green ground and sandy paths remain quiet enough for magenta, turquoise, and saffron threads to be the signature system.
- Memorable viewport: the player arrives in the central plaza where three woven strands cross beneath a turquoise node while villagers occupy the surrounding paths.

## Direction contract

### FORM

- Corroborated surface seed: `5856ef42` (Experience mode). The user-pinned top-down pixel-game reference overrides the dealt structures.
- One continuous 3200 × 2800 village world, composed on a strict 16/32 px grid around a central plaza, with connected neighborhoods, thirteen solid buildings, a water edge, inhabitants, and scenery forming a navigable place rather than a decorative backdrop.
- The full-screen game view leads. HUD information hugs the edges and never turns the world into a card layout.

### COLOR

- Grass and sand create the broad ground field. Indigo provides outlines and interface structure.
- Magenta, turquoise, and saffron are reserved for the woven network, knots, objectives, and explicit game state.
- The first playable objective is the exception that establishes progression: a leaf-bright green stitched thread runs from the plaza to the waterfront home, with matching geometric knots at both ends.
- Water, roofs, characters, and props use multiple stepped tones from the established palette so forms retain depth without smooth illustration gradients.

### TYPE

- Lilita One remains the decisive display voice for numbers and objectives; Atkinson Hyperlegible carries labels and instructions.
- The compact HUD behaves like a pixel-game status strip while every readable label remains at least 12 px.
- Numerals use tabular alignment; labels stay sentence case and fully localized.

### MATERIAL

- Repo-authored low-resolution Phaser textures define tiles, buildings, props, knots, status glyphs, and character frames. Every texture uses the same pixel grid, indigo outline weight, stepped highlight, and cast-shadow logic.
- Organic subjects use authored pixel silhouettes with clustered foliage, irregular shoreline steps, and multi-tone sprite modeling rather than large primitive rectangles.
- Threads visibly pass over and under one another and resolve into authored knot textures. Healthy, at-risk, and compromised states change geometry or glyph as well as color.

### MOTION

- The player and villagers use discrete alternating stride frames while traversing the map. Camera following eases gently without smoothing the pixel rendering.
- Character frames use individual hair silhouettes, face details, clothing accents, and contemporary accessories so inhabitants remain recognizable at gameplay scale.
- Pointer/touch targets produce direct travel. Keyboard movement stays immediate.
- Completing the fourth thread reveals a floating Banco Marea training card at the exact plaza crossing. Its card silhouette and four directional light marks make the reward readable without color alone; proximity collects it, a focused bilingual reveal confirms the fictional unusable details, and the compact HUD persists `Cards 1/1` alongside threads and pieces.
- Pure engine navigation resolves player movement against building volumes and world bounds; vegetation and villagers remain non-blocking. Touching the separate green-house door zone unlocks the first mission panel.
- The player reads as a friendly security specialist through a dark technical jacket, cyan terminal badge, glasses, and headset while retaining the approved face and hair silhouette.
- The southwest water field is a real engine-owned hazard: touching it triggers a brief ripple-and-sink state, announces the event, and returns the player to the plaza. The waterfront dock remains safe.
- Reduced motion removes idle cycles and secondary pulse effects while preserving position changes and complete controls.

## Composition and interaction

- The Phaser canvas fills the viewport. A large world extends beyond the camera so movement feels spatial on desktop and portrait mobile.
- A single compact status rail anchors the top. The current objective anchors the lower-left and movement guidance the lower-right.
- Keyboard movement uses WASD and arrow keys. Pointer and touch movement use direct map taps.
- The current player receives a gold geometric selection ring; villagers use square status markers so meaning never depends on color alone.
- Reduced-motion mode keeps movement direct and removes idle bobbing.

## Constraints

- This is original placeholder art authored with Phaser geometry and must remain swappable through the game rendering layer.
- No game rules live in the scene. HUD values are illustrative until the deterministic engine supplies state.
- No copied or externally sourced sprites ship in this slice, so no new art dependency or license is introduced.
- Financial-looking rewards use fictional Banco Marea branding and deliberately unusable values; they never imitate real payment brands or personal financial data.
- All visible interface copy stays in the two locale files.
- Buildings and characters remain contemporary and culturally neutral, with no Andean, rural-national, or geographic markers.
