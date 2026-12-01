---
version: 1
slug: "web-src-app-tsx"
primary_target: "web/src/App.tsx"
related_targets:
  ["web/src/App.css", "web/src/styles/tokens.css", "web/src/game/assets.ts"]
---

## Scope and mode

- Surface: responsive browser title screen, interactive presentation corridor, top-down village, and first security-thread workspace.
- Visitor mode: Experience.
- Audience: English- and Spanish-speaking players aged 13+, plus hackathon judges seeing the game for the first time. English loads by default.
- Job: understand the CTF-inspired rescue premise, meet the creator guide, learn how challenges, restored threads, the final key, Mordibyte, and the logo lock fit together, then enter the playable village.

## Chosen direction

- Title-screen approved comp: `.impeccable/mocks/neutral-realistic-final.png` (`approved: true` in its sidecar).
- Title direction: a compact neutral floating home held by woven chain-like links in a large realistic-stylized sky.
- Presentation direction: the door's black frame resolves into a deep-indigo interior corridor where the owner's soft 3D avatar walks between five story stops.
- Memorable sequence: the door opens, the camera crosses the threshold, Villa appears inside, and each short walk reveals who he is, the progressively harder challenge path, the optional tutor, and the story of reconnecting every thread to find the key, defeat Mordibyte, and free the locked village.

## Composition and component grammar

- Title desktop: semantic logo and promise at left; intact interactive floating home at center-right; language and sound controls at upper-right.
- Presentation desktop: full-body avatar and one woven story panel occupy opposite sides of a perspective corridor; five semantic knots show progress; walk controls remain at floor level.
- Mobile: the story panel occupies the upper band, the full avatar stays visible on the woven floor path below, and touch arrows remain reachable without hiding language or sound.
- First-thread tutor: keep the challenge evidence dominant, show a compact bilingual six-question budget, hide suggestions once exhausted, and keep the built-in fallback visually honest rather than presenting it as hosted AI.
- Corners stay within 12–16 px except the intrinsic language and story-knot pills. Lilita One carries headings and actions; Atkinson Hyperlegible carries explanation and controls.

## Visible ingredient inventory

| Ingredient                      | Medium                                                                   | Commitment                                                                                                         |
| ------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| Cinematic sky and floating home | Generated WebP and transparent PNG                                       | Preserve the full silhouette and open-sky negative space.                                                          |
| Door entry                      | Semantic hotspot plus generated open-door frame                          | Open while the camera advances continuously into black.                                                            |
| Creator guide                   | Owner-supplied portrait frames plus generated transparent walking cutout | Preserve the approved face, hairstyle, black suit, proportions, and soft 3D character; no text baked into the art. |
| Interior corridor               | CSS perspective geometry and tonal indigo light                          | Create readable depth without claiming a full 3D engine.                                                           |
| Story panel                     | Semantic DOM with one woven perimeter                                    | Show one short bilingual explanation, stop count, heading, and decisive action.                                    |
| Guided movement                 | Two transparent stride frames, CSS position and motion, plus React state | Support visible arm-and-leg movement through A/D, arrow keys, touch arrows, direct knot navigation, and Next.      |
| Audio                           | Local ambient music and door effects                                     | Continue across the presentation; the one mute control pauses every layer.                                         |

## Constraints and unresolved decisions

- All player-facing text comes from `web/src/i18n/{es,en}.json`; English is the initial locale and Spanish remains selectable.
- Tutor questions are never persisted; only the six-question session count survives language changes. Off-topic questions still consume one question and receive a short playful redirection to the current evidence.
- Respect reduced motion, keyboard navigation, visible focus, touch target size, and color-plus-shape state signals.
- The creator cutout belongs to the presentation guide; Sprint 1 may still require separate top-down runtime character art.
- Social marks remain placeholders until the owner supplies profile URLs.
