---
name: Tejiendo tu Pueblo
description: A calm floating village held together by vivid woven connections.
colors:
  indigo-night: "#1B1F4B"
  thread-magenta: "#D6247A"
  knot-turquoise: "#1FB5A8"
  saffron: "#F4A81D"
  alert-vermilion: "#E8452C"
  wool-white: "#F6F3FF"
  rock-brown: "#C98B4E"
  leaf-green: "#8FAE4B"
  sky-blue: "#8AD3F5"
  focus-gold: "#FFF3A6"
typography:
  display:
    fontFamily: "Lilita One, Trebuchet MS, sans-serif"
    fontSize: "clamp(2.1rem, 4.2vw, 4.25rem)"
    fontWeight: 400
    lineHeight: 0.78
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Lilita One, Trebuchet MS, sans-serif"
    fontSize: "clamp(1.8rem, 5vw, 2.8rem)"
    fontWeight: 400
    lineHeight: 1
  action:
    fontFamily: "Lilita One, Trebuchet MS, sans-serif"
    fontSize: "clamp(1.45rem, 2.6vw, 2.15rem)"
    fontWeight: 700
    lineHeight: 1
  body:
    fontFamily: "Atkinson Hyperlegible, Segoe UI, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Atkinson Hyperlegible, Segoe UI, sans-serif"
    fontSize: "0.92rem"
    fontWeight: 700
    lineHeight: 1
rounded:
  action: "16px"
  panel: "14px"
  control: "12px"
  pill: "999px"
components:
  button-primary:
    backgroundColor: "{colors.saffron}"
    textColor: "{colors.indigo-night}"
    typography: "{typography.action}"
    rounded: "{rounded.action}"
    padding: "1rem 1.5rem 1.08rem"
  button-secondary:
    backgroundColor: "{colors.wool-white}"
    textColor: "{colors.indigo-night}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0.75rem 1rem"
  language-option-selected:
    backgroundColor: "{colors.wool-white}"
    textColor: "{colors.indigo-night}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0.65rem 0.78rem"
  sound-control:
    backgroundColor: "{colors.indigo-night}"
    textColor: "{colors.wool-white}"
    rounded: "{rounded.panel}"
    size: "3.25rem"
---

# Design System: Tejiendo tu Pueblo

## Overview

**Creative North Star: "The Woven Sky Village"**

The system places a compact, culturally neutral miniature world inside a wide, believable sky. Its calm realism gives the interface room to breathe; vivid woven strands supply the unmistakable game identity and make connection, risk, and repair tangible without turning the whole scene into decoration.

Friendly casual-game forms keep actions immediate and legible, while semantic HTML, bilingual copy, strong focus treatment, and reduced-motion behavior keep the experience grounded. The rock, house, logo, and controls remain visually compact: open sky is a functional responsive material that protects hierarchy and allows the intact floating-world silhouette to reposition across viewports.

**Key Characteristics:**

- Realistic-stylized open sky with soft volumetric depth.
- One compact neutral house on a small floating rock.
- Magenta, turquoise, and saffron woven links, anchored by a turquoise lock.
- Chunky display type paired with highly legible interface type.
- Responsive, keyboard-operable controls with motion that yields to user preferences.

## Colors

A restrained sky-and-indigo foundation lets the three woven thread colors carry the visual identity and state language.

### Primary

- **Thread Magenta:** The strongest identity accent and the visual language for woven loops and fraying connections.

### Secondary

- **Knot Turquoise:** Healthy connections, confirmations, knots, and the signature lock.
- **Saffron:** The primary action surface, highlights, and at-risk warnings.

### Tertiary

- **Alert Vermilion:** Reserved for danger, snapped connections, and attacks.
- **Rock Brown and Leaf Green:** Supporting world colors for the floating rock and sparse planted details; neither competes with the thread network.

### Neutral

- **Indigo Night:** Dark interface surfaces, deep text, outlines, and shadow color in place of pure black.
- **Wool White:** Light text and calm light surfaces.
- **Sky Blue:** The base atmospheric field behind the full-bleed sky asset.
- **Focus Gold:** A high-visibility keyboard focus ring that remains distinct from every action state.

### Named Rules

**The Thread Leads Rule.** Magenta, turquoise, and saffron belong first to the relationship network and its actions; keep the village architecture and scenery quieter.

**The Color-Plus-Signal Rule.** Never communicate connection health or control state through color alone; pair it with line pattern, glyph, geometry, or readable pressed-state semantics.

## Typography

**Display Font:** Lilita One (with Trebuchet MS and sans-serif fallbacks)  
**Body Font:** Atkinson Hyperlegible (with Segoe UI and sans-serif fallbacks)

**Character:** Lilita One gives the logo and decisive actions a rounded casual-game voice. Atkinson Hyperlegible keeps educational copy and compact controls clear in both Spanish and English.

### Hierarchy

- **Display** (regular, fluid viewport scale, compressed line-height): Localized logo lettering only; its compact mass sits inside the authored thread loops.
- **Headline** (regular, fluid viewport scale, unit line-height): Short scene and panel headings.
- **Title** (bold display face, fluid viewport scale): Decisive game moments and short scene headings.
- **Body** (regular, base size, generous line-height): Explanations and educational copy, kept below 70 characters per line.
- **Label** (bold, compact size, unit line-height): Language, sound, status, and small supporting controls; always sentence case.

### Named Rules

**The Two-Voice Rule.** Use Lilita One only for identity, headings, and decisive actions; all instructional, status, and control copy stays in Atkinson Hyperlegible.

## Layout

The canvas is full bleed and always fills the small viewport height. Desktop uses a two-column title composition inside a centered wide container: compact copy and action on the left, the intact floating-world cutout at center-right, and utility controls at the upper-right. The logo and rock deliberately occupy less area than the sky.

At the narrow breakpoint (780px), the composition becomes a centered single column. Controls remain above the content, copy and action lead, and the complete floating-world image moves below without cropping. A separate compact-height adjustment (680px) reduces vertical padding and secondary detail on short landscape viewports. Spacing is fluid through `clamp()` so the system scales continuously rather than jumping between fixed desktop sizes.

**The Intact Silhouette Rule.** The generated floating-home cutout uses containment, never cover cropping; reposition and scale the whole asset instead of cutting through the house, links, lock, or rock.

**The Open-Sky Rule.** Preserve broad negative space around the focal objects. Open sky is responsive structure, not a gap to fill with panels or ornament.

## Elevation & Depth

Depth is soft, downward, and atmospheric. Controls use blurred indigo shadows, the primary action adds a short saffron-brown physical edge, and the floating world receives a broad drop shadow plus a diffuse glow. The generated sky and cutout provide the dominant volumetric depth; UI shadows support hierarchy without creating a second visual world.

### Shadow Vocabulary

- **Control lift** (`0 0.55rem 1.5rem rgba(14, 18, 60, 0.24)`): Language and sound controls over the sky.
- **Action rest** (`0 0.35rem 0 #A75D00, 0 1rem 2rem rgba(14, 18, 60, 0.28)`): Reserved for future decisive in-game actions.
- **Action hover** (`0 0.45rem 0 #A75D00, 0 1.25rem 2.4rem rgba(14, 18, 60, 0.34)`): A small increase in lift, paired with upward movement.
- **Panel lift** (`0 1.5rem 3.5rem rgba(14, 18, 60, 0.32)`): The woven-border preview panel over the game canvas.
- **World shadow** (`drop-shadow(0 2.4rem 2.2rem rgba(25, 39, 105, 0.28))`): Atmospheric separation for the floating cutout.

### Named Rules

**The Soft-Depth Rule.** Use broad ambient shadow or physical button depth, never a hard outline plus a competing shadow on the same surface.

## Shapes

The form language is rounded but not pill-heavy. Primary actions use friendly 16px corners, compact controls and panels stay in the 12–14px range, and full pills are reserved for the two-option language selector. The floating-world silhouette remains organic and intact; woven paths use thick round caps and overlapping loops rather than sharp vectors.

**The Reserved-Pill Rule.** Use the full pill only where the control is intrinsically binary or segmented; ordinary buttons and panels retain gently rounded corners.

## Components

### Buttons

- **Shape:** Friendly rectangular actions with gently rounded corners; the primary action uses the action radius and the secondary action uses the control radius.
- **Primary:** A saffron vertical gradient with deep indigo text, display typography, and a compact physical lower edge; reserved for decisive in-game actions rather than the title screen.
- **Hover / Focus:** Hover lifts slightly and gains saturation; active presses into the lower edge. Keyboard focus is a three-pixel Focus Gold outline with a four-pixel offset.
- **Secondary:** Wool White with Indigo Night text and body typography; quieter than the primary action but still visibly interactive.

### Navigation

- **Language selector:** A compact Indigo Night pill containing two semantic pressed-state buttons. The selected language reverses to Wool White with Indigo Night text; `aria-pressed` makes the state readable without color.
- **Sound control:** A rounded-square Indigo Night button with an inline wool-white SVG. Its accessible name changes between mute and unmute, and its pressed state is exposed semantically.
- **Mobile treatment:** Language and sound remain at the upper-right, reduce their footprint, and remove only the decorative divider.

### Cards / Containers

- **Preview panel:** A deep indigo surface with the woven repeating-gradient border, panel-radius corners, generous fluid padding, and ambient lift. This is the one prominent panel allowed to carry the woven border; routine panels remain visually plain.
- **Background:** The title and preview scenes use the full-bleed sky asset over the Sky Blue base with a subtle indigo wash for text contrast.

### Thread Logo

Localized semantic text sits above three authored SVG loops with round caps in magenta, turquoise, and saffron. The loops weave on once with staggered timing; reduced-motion mode renders them immediately. The title-screen logo is prominent but must remain balanced with the floating world and open sky.

### Floating World

Use the generated transparent cutout as a single visual unit: one neutral house, three woven links, and a turquoise lock on a compact rock. Scale with containment and provide a diffuse glow and broad shadow; do not redraw its pieces as CSS decoration or add culture-specific scenery.

The generated door is the title screen's primary entry control. A semantic transparent button follows its visible bounds and gains a gold focus/hover glow. On activation, the aligned open-door frame appears while the camera is already advancing; the movement accelerates until the dark interior itself fills the viewport, avoiding a separate stop-and-cut beat. Reduced-motion mode preserves the open-door acknowledgement but replaces the spatial zoom with a short fade.

## Sound

`Runner Corp` supplies a quiet suspenseful electronic bed across the title and game scenes. Keep it at fourteen percent of media volume so it supports the sky rather than announcing itself. The door action layers a short wooden opening cue with a 1.25-second cinematic whoosh; the music ducks during the camera move and recovers after the scene change. The sound control physically pauses all three layers, resets the transient effects, and resumes only the ambient track when reactivated. Because browsers can block audible autoplay, retry the ambient track on the visitor's first click or key press without requiring the door interaction.

## Do's and Don'ts

### Do:

- **Do** preserve generous realistic sky around the prominent logo and compact floating world.
- **Do** keep the generated floating-home silhouette intact at desktop and mobile sizes.
- **Do** reserve magenta, turquoise, and saffron for woven connection language, key actions, and explicit state meaning.
- **Do** keep every label localized, keyboard reachable, visibly focused, and meaningful without color.
- **Do** disable decorative weaving and floating motion when reduced motion is requested.

### Don't:

- **Don't** introduce rural, national, or other culture-coded markers into the house, world, typography, or ornament.
- **Don't** enlarge the logo or rock until the sky loses its structural breathing room.
- **Don't** bake text, buttons, language controls, or sound controls into raster imagery.
- **Don't** crop through the floating house, woven links, turquoise lock, or rock.
- **Don't** use pills for ordinary actions, stack multiple outlined-and-shadowed surfaces, or let scenery compete with the thread network.
