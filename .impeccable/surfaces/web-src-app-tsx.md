---
version: 1
slug: "web-src-app-tsx"
primary_target: "web/src/App.tsx"
related_targets: ["web/src/App.css", "web/src/styles/tokens.css"]
---

## Scope and mode

- Surface: responsive browser title screen and the first empty Phaser scene.
- Visitor mode: Experience.
- Audience: Spanish- and English-speaking players aged 13+, plus hackathon judges seeing the game for the first time.
- Job: understand the game in seconds, choose a language, control sound, find the creator's social channels, and enter through the house door.

## Chosen direction

- Approved comp: `.impeccable/mocks/neutral-realistic-final.png` (`approved: true` in its sidecar).
- Direction: a small culturally neutral floating rock with one compact house, three woven chain-like links, and a turquoise lock in a large realistic-stylized sky.
- Memorable moment: pressing the real door opens both wooden leaves, then the camera travels through the dark interior and closes to black before the next scene.
- The rock stays compact while the semantic logo leads the left column. Open sky is a functional responsive material, not empty decoration.

## Composition and component grammar

- Desktop: prominent semantic logo, larger promise, entry instruction, and social marks at left; intact interactive floating-home cutout at center-right; language and sound controls at upper-right.
- Mobile: semantic controls remain above; logo, promise, instruction, and social marks center; the intact interactive cutout moves below without cropping.
- Corners: 12–16 px on panels and primary actions; full pills only for the two-option language control.
- Elevation: soft downward shadows with blur; no outlined card plus shadow combinations.
- Type: Lilita One for the logo and primary action; Atkinson Hyperlegible for interface copy.
- Palette: indigo `#1B1F4B`, magenta `#D6247A`, turquoise `#1FB5A8`, saffron `#F4A81D`, wool white `#F6F3FF`, sky blue `#8AD3F5`.

## Visible ingredient inventory

| Ingredient                                      | Medium                                                                                     | Commitment                                                                                                               |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| Cinematic sky and volumetric clouds             | Generated WebP                                                                             | Full-bleed `cover`, quiet center, crop-safe at mobile and desktop.                                                       |
| Floating rock, neutral house, woven links, lock | Generated transparent PNG                                                                  | Keep the whole silhouette visible with `contain`; never crop or replace with CSS shapes.                                 |
| Logo lettering and loops                        | Semantic HTML plus authored SVG geometry                                                   | Localized text remains selectable and accessible; three loops weave once.                                                |
| Door entry                                      | Transparent semantic button aligned to the generated door plus a generated open-door frame | Gold focus and hover glow; opens the double door, zooms through its dark interior, then closes to black.                 |
| Social marks                                    | Inline authored SVG geometry                                                               | Equal-size GitHub, Discord, and TikTok placeholders in black; connect real profile URLs only when supplied by the owner. |
| Ambient soundtrack                              | Optimized local MP3                                                                        | `Runner Corp` loops quietly across the title and game; autoplay retries after the visitor's first interaction.           |
| Door transition effects                         | Two optimized local MP3 files                                                              | A wooden opening cue and a time-matched whoosh play on activation while the ambient music ducks, then recovers in-game.  |
| ES/EN selector                                  | Semantic pressed-state buttons                                                             | Compact pill group; current language readable without relying on color alone.                                            |
| Sound control                                   | Semantic pressed-state button plus authored SVG                                            | Rounded-square control, visible focus, no emoji glyph.                                                                   |
| Empty-scene thread preview                      | Phaser canvas geometry                                                                     | Rendering only; no game rules; DOM carries all player-facing text.                                                       |

## Constraints and unresolved decisions

- All player-facing text comes from `web/src/i18n/{es,en}.json`.
- Respect reduced motion and keyboard operation.
- The final runtime character system remains for Sprint 1; this surface does not define character art.
