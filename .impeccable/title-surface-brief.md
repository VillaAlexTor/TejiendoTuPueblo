## Scope and mode

- Surface: responsive browser title screen and entry to the released campaign.
- Visitor mode: Experience.
- Audience: Spanish- and English-speaking players aged 13+, plus hackathon judges seeing the game for the first time.
- Job: understand the game in seconds, choose a language, control sound, and start.

## Chosen direction

- Approved comp: `.impeccable/mocks/neutral-realistic-final.png` (`approved: true` in its sidecar).
- Direction: a small culturally neutral floating rock with one compact house, three woven chain-like links, and a turquoise lock in a large realistic-stylized sky.
- Memorable moment: the logo threads weave themselves once while the floating home gently settles in the sky.
- The rock and logo stay intentionally small. Open sky is a functional responsive material, not empty decoration.

## Composition and component grammar

- Desktop: compact semantic logo at left; intact floating-home cutout at center-right; language and sound controls at upper-right.
- Mobile: semantic controls remain above; copy and action center; the intact cutout moves below without cropping.
- Corners: 12–16 px on panels and primary actions; full pills only for the two-option language control.
- Elevation: soft downward shadows with blur; no outlined card plus shadow combinations.
- Type: Lilita One for the logo and primary action; Atkinson Hyperlegible for interface copy.
- Palette: indigo `#1B1F4B`, magenta `#D6247A`, turquoise `#1FB5A8`, saffron `#F4A81D`, wool white `#F6F3FF`, sky blue `#8AD3F5`.

## Visible ingredient inventory

| Ingredient | Medium | Commitment |
| --- | --- | --- |
| Cinematic sky and volumetric clouds | Generated WebP | Full-bleed `cover`, quiet center, crop-safe at mobile and desktop. |
| Floating rock, neutral house, woven links, lock | Generated transparent PNG | Keep the whole silhouette visible with `contain`; never crop or replace with CSS shapes. |
| Logo lettering and loops | Semantic HTML plus authored SVG geometry | Localized text remains selectable and accessible; three loops weave once. |
| Door entry | Semantic button aligned to the door | Gold focus treatment, aligned open-door frame and reduced-motion transition. |
| ES/EN selector | Semantic pressed-state buttons | Compact pill group; current language readable without relying on color alone. |
| Sound control | Semantic pressed-state button plus authored SVG | Rounded-square control, visible focus, no emoji glyph. |
| Village routes | Phaser textures and geometry | The engine supplies progression. The DOM carries player-facing text. |

## Release constraints

- All player-facing text comes from `web/src/i18n/{es,en}.json`.
- Respect reduced motion and keyboard operation.
- The [village scene](surfaces/web-src-game-gamecanvas-tsx.md) uses original pixel characters.
