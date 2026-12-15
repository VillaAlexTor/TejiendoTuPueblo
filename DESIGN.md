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
  first-thread-green: "#35BD63"
  second-thread-mint: "#B8FFB1"
  third-thread-yellow: "#F4A81D"
  third-thread-yellow-light: "#FFD15C"
  fourth-thread-blue: "#66C9F2"
  fourth-thread-blue-light: "#D9F7FF"
  sky-blue: "#8AD3F5"
  focus-gold: "#FFF3A6"
  grass-base: "#66BD5A"
  grass-shadow: "#4B9B48"
  grass-highlight: "#8BD56F"
  water-base: "#337FC3"
  water-highlight: "#83D5EE"
  path-sand: "#E7BD72"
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
  pixel-panel: "8px"
  pixel-control: "4px"
  pill: "999px"
components:
  button-primary:
    backgroundColor: "{colors.saffron}"
    textColor: "{colors.indigo-night}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0.78rem 1rem 0.84rem"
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
  game-hud:
    backgroundColor: "{colors.indigo-night}"
    textColor: "{colors.wool-white}"
    typography: "{typography.label}"
    rounded: "{rounded.pixel-panel}"
    height: "3rem"
  game-objective:
    backgroundColor: "{colors.indigo-night}"
    textColor: "{colors.wool-white}"
    typography: "{typography.body}"
    rounded: "{rounded.pixel-panel}"
    padding: "0.85rem 1rem 0.95rem"
  thread-guide:
    backgroundColor: "#202657"
    textColor: "{colors.wool-white}"
    typography: "{typography.body}"
    rounded: "7px"
    padding: "0.85rem"
---

# Design System: Tejiendo tu Pueblo

## Overview

The GenHacks release spans the [interactive cover](https://villaalextor.github.io/TejiendoTuPueblo/), the door and introduction, eight village routes, 13 investigations, the hammer and bridge, a three-round duel and the reunion. The [campaign specification](PROJECT_SPEC.md#5-game-design) maps the evidence and rewards.

**Creative North Star: "The Woven Sky Village"**

The system places a compact, culturally neutral miniature world inside a wide, believable sky. Its calm realism gives the interface room to breathe; vivid woven strands supply the unmistakable game identity and make connection, risk, and repair tangible without turning the whole scene into decoration.

Friendly casual-game forms keep actions immediate and legible, while semantic HTML, bilingual copy, strong focus treatment, and reduced-motion behavior keep the experience grounded. The rock, house, logo, and controls remain visually compact: open sky is a functional responsive material that protects hierarchy and allows the intact floating-world silhouette to reposition across viewports.

The playable village translates that same identity into an original top-down pixel world. A strict low-resolution grid, indigo outlines, stepped highlights, and hard pixel shadows replace atmospheric softness without changing the brand: the woven network remains the loudest visual system, now crossing paths and landmarks as navigable game state. Security challenges temporarily become contained full-screen workstations that reuse this pixel material while moving through a clear lesson, hands-on workspace, and restored-thread success rhythm.

**Key Characteristics:**

- Realistic-stylized open sky with soft volumetric depth.
- One compact neutral house on a small floating rock.
- Magenta, turquoise, and saffron woven links, anchored by a turquoise lock.
- Deep-indigo interiors that turn woven paths into walkable wayfinding.
- A soft 3D creator avatar used as an accessible guide, never as decorative chrome.
- A full-screen 5200 × 4700 pixel village built from 16px and 32px units.
- Authored braided routes with explicit crossings, knots, locks, and shape-coded status markers.
- Contained security workstations that move from lesson to source inspection to restored-thread success.
- A conversational Thread Guide with a persistent composer, localized source labels, and a stitched knot identity.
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
- **First Thread Green:** Reserved for recoverable progress in the opening route and its early security challenges. Pair it with stitches, clue diamonds, knots, labels, or another explicit signal so the meaning never depends on green alone.
- **Second Thread Mint:** Reserved for the second route, its southeast destination, staged investigation progress, and restored-thread confirmation. Pair the pale strand with Indigo Night structure, Wool White highlights, alternating stitch diamonds, labels, or another explicit signal.
- **Third Thread Yellow:** Reserved for the long eastern route, Elio's cave, the hash-comparison lab, and its thread-plus-puzzle reward. Pair saffron with a light stepped highlight, diamond stitches, explicit labels, and the 1/8 puzzle count.
- **Fourth Thread Blue:** Reserved for the Digital Archive route, CIA incident triage, the defensive query-repair workstation, and its thread-plus-puzzle reward. Pair the blue strand with a pale stepped highlight, square stitches, explicit CIA labels, pass/fail geometry, and the 2/8 puzzle count.
- **Grass Base, Shadow, and Highlight:** The low-resolution ground field and its stepped texture variation.
- **Water Base and Highlight:** The playable map's water tiles and readable shoreline glints.
- **Path Sand:** The quiet path field beneath buildings, characters, and woven routes.

### Neutral

- **Indigo Night:** Dark interface surfaces, deep text, outlines, and shadow color in place of pure black.
- **Wool White:** Light text and calm light surfaces.
- **Sky Blue:** The base atmospheric field behind the full-bleed sky asset.
- **Focus Gold:** A high-visibility keyboard focus ring that remains distinct from every action state.

### Named Rules

**The Thread Leads Rule.** Magenta, turquoise, and saffron belong first to the relationship network and its actions; keep the village architecture and scenery quieter.

**The Color-Plus-Signal Rule.** Never communicate connection health or control state through color alone; pair it with line pattern, glyph, geometry, or readable pressed-state semantics.

**The Stepped-Tone Rule.** Pixel materials use discrete base, highlight, and shadow blocks with Indigo Night outlines; do not introduce smooth illustration gradients inside world textures.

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

**The Microtype Floor Rule.** Conversational metadata, source labels, disclosures, and suggestion controls never render below 12px; small text remains bold or comfortably spaced against the dark workstation.

## Layout

The canvas is full bleed and always fills the small viewport height. Desktop uses a two-column title composition inside a centered wide container: compact copy and action on the left, the intact floating-world cutout at center-right, and utility controls at the upper-right. The logo and rock deliberately occupy less area than the sky.

At the narrow breakpoint (780px), the composition becomes a centered single column. Controls remain above the content, copy and action lead, and the complete floating-world image moves below without cropping. A separate compact-height adjustment (680px) reduces vertical padding and secondary detail on short landscape viewports. Spacing is fluid through `clamp()` so the system scales continuously rather than jumping between fixed desktop sizes.

The presentation scene keeps the canvas full bleed but moves indoors. Desktop places the walking avatar and the single woven story panel on opposite sides of a perspective corridor; the panel swaps sides after the midpoint so the avatar never disappears behind it. Mobile stacks the story panel in the upper half and keeps the avatar, woven floor path, and touch controls visible below. The five-knot progress path stays separate from the panel so progress remains legible while the character moves.

The playable scene is a continuous 5200 × 4700 top-down world that extends far beyond the camera. Eight routes connect the plaza to landmarks including the waterfront house, Elio’s cave, the Digital Archive, the pharmacy and the market. The woven bridge crosses the southwest water to Mordibyte. The canvas fills the viewport and leads; a compact status rail stays at the top, the objective stays at the lower-left, and movement guidance stays at the lower-right. At 780px and below, the HUD becomes a compact grid, the objective and guidance span the lower width, and decorative keycaps disappear while the localized instruction remains. Camera zoom adapts separately for portrait and landscape while keeping pixel rendering crisp.

Security challenges open above the paused game as full-screen contained workstations. Wide viewports keep the evidence workspace dominant with mission context and optional help nearby; narrow viewports stack the same hierarchy and retain a persistent exit and utility header. Evidence discovery and mission input remain separate: source files reveal clues, while the mission context owns the labeled answer fields and validation. The covered world is inert, focus remains inside the challenge, completion is announced, and focus returns to the game when the overlay closes.

Inside the workstation, the right column is a conversational Thread Guide rather than a static hint card. Its header and composer stay fixed within the panel while only the message history scrolls. Suggestions may scroll horizontally, but the question field, send action, and disclosure remain reachable. At narrow widths the guide becomes a bounded stacked panel with enough minimum height for a usable transcript and composer.

**The Intact Silhouette Rule.** The generated floating-home cutout uses containment, never cover cropping; reposition and scale the whole asset instead of cutting through the house, links, lock, or rock.

**The Open-Sky Rule.** Preserve broad negative space around the focal objects. Open sky is responsive structure, not a gap to fill with panels or ornament.

**The Opposite-Sides Rule.** When a guided character and explanatory panel share a scene, keep them on opposite sides at desktop and on separate vertical bands at mobile sizes.

**The World-Leads Rule.** In playable scenes, the map remains the full-screen primary surface. HUD elements hug the edges and never reorganize the world into cards.

**The Contained Mission Rule.** A challenge may cover the world only as an accessible workstation: pause and inert the game, contain focus, preserve a visible exit, announce completion, and restore game focus on close. When its header becomes sticky, isolate that header inside the mission overlay's stacking context so it cannot merge with or expose the covered world.

**The Reachable Composer Rule.** Conversation history may grow and scroll independently, but it never pushes the suggestions, question field, send action, or disclosure outside the guide panel.

## Elevation & Depth

Depth is soft, downward, and atmospheric. Controls use blurred indigo shadows, the primary action adds a short saffron-brown physical edge, and the floating world receives a broad drop shadow plus a diffuse glow. The generated sky and cutout provide the dominant volumetric depth; UI shadows support hierarchy without creating a second visual world.

Indoor scenes use tonal architecture instead of extra decoration: angled walls, ceiling, and floor converge on a real light source while the avatar remains a transparent raster cutout with a broad ground shadow. The corridor's perspective must support movement and hierarchy, not imitate a detailed 3D engine.

The pixel village uses explicit draw order, Indigo Night outlines, blocked highlights, and small cast-shadow rectangles instead of blur. Buildings, foliage, props, characters, and route nodes share this stepped depth language. Pixel HUD surfaces use a three-pixel indigo border and a five-pixel hard lower shadow so interface depth matches the rendered world.

Challenge workstations extend that pixel depth into a source-and-browser material vocabulary: dark indigo editor wells, Wool White rendered-page surfaces, hard browser chrome, stepped panel shadows, and discrete green evidence highlights. Source code and recovered material use a monospace face; explanatory and action copy remains in the body face.

### Shadow Vocabulary

- **Control lift** (`0 0.55rem 1.5rem rgba(14, 18, 60, 0.24)`): Language and sound controls over the sky.
- **Action rest** (`0 0.28rem 0 #A75D00, 0 0.8rem 1.6rem rgba(2, 3, 12, 0.36)`): The saffron presentation action at rest; hover adds only a small upward movement.
- **Story-panel lift** (`0 1.4rem 3.5rem rgba(2, 3, 12, 0.52)`): The woven narration panel inside the deep-indigo presentation corridor.
- **World shadow** (`drop-shadow(0 2.4rem 2.2rem rgba(25, 39, 105, 0.28))`): Atmospheric separation for the floating cutout.
- **Pixel HUD depth** (`0 5px 0 rgba(10, 13, 43, 0.72)`): Hard stepped separation for compact in-game controls and status surfaces.

### Named Rules

**The Depth-Follows-Medium Rule.** Use broad ambient shadow for sky and presentation surfaces; use outlined stepped shadows for the pixel world and its HUD. Never mix both depth languages inside one component.

## Shapes

The form language is rounded but not pill-heavy. Primary actions use friendly 16px corners, compact controls and panels stay in the 12–14px range, and full pills are reserved for the two-option language selector. The floating-world silhouette remains organic and intact; woven paths use thick round caps and overlapping loops rather than sharp vectors.

Inside the playable world, geometry snaps to a 16px/32px low-resolution grid. World textures, characters, buildings, props, nodes, and status glyphs use square pixel clusters and stepped silhouettes with consistent indigo outlines. HUD panels use an 8px radius and compact controls may use 4px corners, retaining a small bridge to the presentation system without softening the pixel material.

Browser chrome, file icons, clue diamonds, labeled fragment fields, and restored-knot success marks are code-native pixel geometry. Keep them crisp and structural: each shape explains a state or source relationship and remains legible without decorative raster art.

**The Reserved-Pill Rule.** Use the full pill only where the control is intrinsically binary or segmented; ordinary buttons and panels retain gently rounded corners.

**The Grid-Integrity Rule.** Author world textures and animation frames on the shared low-resolution grid, render with antialiasing disabled and rounded pixels, and scale whole sprites without smoothing.

## Components

### Buttons

- **Shape:** Friendly rectangular actions with gently rounded corners; decisive saffron and secondary actions use the compact control radius.
- **Primary:** A saffron surface with deep indigo text, bold body typography, and a compact physical lower edge; used for the presentation's decisive Next and Enter actions.
- **Hover / Focus:** Hover lifts slightly and gains saturation; active presses into the lower edge. Keyboard focus is a three-pixel Focus Gold outline with a four-pixel offset.
- **Secondary:** Wool White with Indigo Night text and body typography; quieter than the primary action but still visibly interactive.

### Navigation

- **Language selector:** A compact Indigo Night pill containing two semantic pressed-state buttons. The selected language reverses to Wool White with Indigo Night text; `aria-pressed` makes the state readable without color.
- **Sound control:** A rounded-square Indigo Night button with an inline wool-white SVG. Its accessible name changes between mute and unmute, and its pressed state is exposed semantically.
- **Mobile treatment:** Language and sound remain at the upper-right, reduce their footprint, and remove only the decorative divider.

### Cards / Containers

- **Story panel:** The presentation reuses the one woven-border panel as a narration surface. It pairs one transparent speaking portrait with a large display heading, short body copy, visible stop count, and one saffron next action.
- **Background:** The title scene uses the full-bleed sky asset over the Sky Blue base with a subtle indigo wash for text contrast; the playable scene uses its own texture-driven pixel terrain.

### Pixel Game HUD

The status rail pairs a fixed day and time with trust, threads, hammer pieces and the training card. The key appears after the rescue. Lilita One carries the large values. Atkinson Hyperlegible carries localized labels at 12px or larger. Numerals use tabular alignment. The back, language, sound, objective, and movement surfaces share the same three-pixel outline, 8px radius, and hard lower shadow so the chrome reads as one compact pixel interface.

### Pixel Village

The game world uses texture-driven grass, path, water, and shoreline tiles rather than flat geometry. Detailed neutral shop, civic, home, and network-hub textures combine contemporary forms with shared indigo outlines and stepped light. Trees, rocks, flowers, fences, and docks form navigable neighborhoods without regional markers. The player and eight villagers each use an idle frame plus two alternating walk frames, producing 27 authored character textures in total. Faces, hair silhouettes, clothes, and contemporary accessories distinguish the inhabitants without caricature. Villa's player sprite uses a compact headset, cyan display badge, and dark technical jacket to communicate a friendly security specialist at gameplay scale.

Keyboard movement supports WASD and arrow keys; click or tap sets a direct world target. The camera follows with gentle positional easing while keeping `pixelArt`, disabled antialiasing, and rounded pixels. Reduced motion stops ambient villager travel and idle cycles while preserving player movement and complete controls.

Every building stands on a visible stepped foundation and owns a solid rectangle in the pure navigation engine. Player movement resolves separately on each axis so the character stops at walls and can slide around corners; trees, props, and villagers remain intentionally non-blocking. The green waterfront home exposes a separate door-contact zone outside its solid footprint, allowing touch interaction without letting the player cross the structure.

The southwest water tile field is a deterministic hazard owned by the navigation engine. Entering the water plays a short ripple-and-sink response before returning the player to the plaza, while the authored dock remains a safe traversable surface. Reduced-motion mode shortens the response without removing the state change or accessible announcement.

### Woven Routes and Status

Magenta, turquoise, and saffron routes are drawn as three highlighted strands over an indigo route shadow. Authored crossing textures and draw order make the over/under relationship explicit; knot, crossing, and lock nodes resolve important intersections rather than leaving ambiguous line collisions. A gold diamond marks the player. Villager state uses a turquoise safe diamond with check, a saffron risk triangle with exclamation, or a vermilion compromised X, so status remains readable without color.

The opening objective uses one bright green stitched thread from the central plaza to the waterfront home. Its pale square stitches and green endpoint knots distinguish the route in addition to color and establish a clear destination before the broader multicolor network becomes playable.

The second objective extends farther from the plaza to the far southeast mint home. Its route uses a broad Indigo Night outline, a pale mint main strand, a narrow Wool White highlight, alternating outlined stitch diamonds, and diamond endpoint nodes. Preserve all of those layers together: mint identifies the thread, while geometry, contrast, and distance make it readable and distinct from the first objective.

The third objective travels substantially farther than both homes to Elio's cave at the remote eastern edge. Its saffron route uses the same Indigo Night outline discipline but adds a light-yellow stepped highlight, denser alternating diamonds, and a larger terminal marker. The repo-authored cave texture, blocked rock silhouette, yellow threshold, and white-bearded elder form one readable destination without cultural or regional markers. Elio's mission moves from witness story to defensive hash lesson, a manually reconstructed SHA-256 comparison, and a second remediation decision requiring two complementary defenses. Completion awards two separately labeled objects: the third restored thread and puzzle piece 1 of 8.

The fourth objective branches north and then travels to the far eastern Digital Archive. Its light-blue route uses an Indigo Night outline, pale highlight, square stitches, and explicit endpoint markers so it never depends on hue alone. Nora's archive mission moves from CIA evidence classification to a defensive SQL trust-boundary repair and a three-case local verification suite. The fixed query and bound values are selected independently; completion awards the fourth restored thread and puzzle piece 2 of 8.

The last four routes lead through inbox review, Mara’s request, the market QR and file recovery. Each investigation pairs its color with an objective, evidence and an explicit outcome. The [route palette](web/src/game/threadColors.ts) defines the eight strand and highlight pairs.

### Hammer, bridge and duel

The workbench keeps the selected piece, matching slot and count visible. A short viewport can scroll to the final slot. The bridge shows four anchor points, eight woven strands and six planks in sequence. Construction progress survives a reload.

The arena pairs each film with localized evidence and three choices. Players can take their time. Hearts, dialogue and the result of each decision remain legible with sound muted. The last round asks the player to check the guide’s advice against the records. The key and opening lock lead back to the plaza, where Elio greets the player. Reduced motion preserves the outcome and the reunion.

### Guided Walk

The presentation corridor provides four equivalent movement inputs: A/D keys, arrow keys, touch arrow buttons, and direct knot navigation. The full-body avatar moves on the floor-level woven path, flips only when changing direction, and alternates two transparent stride frames so the feet and arms move while traveling. The current knot changes both scale and color, and every navigation target keeps a visible focus ring. Reduced-motion mode removes the entrance reveal and stride cycle while preserving immediate positional updates.

### Security Challenge Workstation

Full-screen security challenges use a three-stage learning rhythm: a short lesson establishes the principle, the workstation asks the player to inspect and manipulate evidence, and success resolves with a restored-knot signal plus a concise takeaway. Threads 1 and 2 share one simulated Developer Tools shell with localized Elements, Console, Sources, Network, and Application tabs. When closed, the shell renders nothing and consumes no layout space. Shell visibility and active tab are transient: every entry, re-entry, and reload starts from the closed entry state and only an explicit Inspect action opens it, while discovered evidence and mission progress persist independently. After Inspect, the shell docks over the evidence area with a realistic title bar, tab strip, and active panel. Its semantic tablist uses a roving tab stop: Left and Right Arrow move and select with wrapping, while Home and End jump to the first and last tabs. Browser-inspection missions open the shell through equivalent right-click, long-press, and Shift + F10 paths, then preserve a recognizable menu → tab strip → disclosure tree → selected origin or file → labeled evidence hierarchy. A localized X action closes the dock and restores focus to the inspected page. Threads 1 and 2 leave the mission brief exposed while the shortened dock covers the rendered page and Thread Guide on wide layouts; its content scrolls internally so evidence and inputs never fall below the viewport. Stacked layouts contain the dock inside the evidence stage and keep the guide inert. Sources exposes Page → fictional origin → files and an anchored source editor; opening a file with an unresolved fragment scrolls its understated comment into the visible center. The source never offers a one-click collection action. The player reads the exact fragment and enters it in the corresponding labeled mission field while Developer Tools remains open or after closing it; validation requires that its source was discovered and never reveals the answer. Thread 2 uses Application → Storage/Cookies → fictional origin → cookie metadata, then moves the encoded value through a separate offline Base64 Lab before accepting the pasted result back in DevTools. Its Thread Guide uses cookie-specific AI knowledge and a localized offline fallback. Thread-specific accents mark recoverable evidence and progress only when a label, shape, or readable state reinforces them.

At narrow widths, panels stack without changing their semantic order. Source lines may scroll, but their collect or open action stays adjacent to the relevant line rather than moving into a detached action bar. Sticky mission headers remain isolated above the mission's own scrolling content. Every phase transition moves focus to the new phase heading, and choosing Inspect moves focus into the shared tablist before the mission-specific navigator. Treat the overlay as a modal workstation: contain keyboard focus, keep an explicit exit, inert the covered world, announce completion, and restore focus to the paused game surface when closed.

### Thread Guide

The workstation's right column is a compact conversation panel identified by a green outlined knot containing a wool-white inner diamond. Assistant messages align to the start on deep indigo; player messages align to the end on a darker green surface. The transcript is an announced polite log that scrolls to new messages, while the composer remains in a fixed lower row.

Suggested questions use compact horizontal chips above a two-row textarea and square send action. Enter sends, Shift + Enter preserves a line break, and movement keys stop at the textarea so typing never moves the paused game. The send action exposes a clear disabled state until a usable question exists.

Players can keep asking questions when the hosted service reaches a limit. The built-in guide continues the conversation with localized explanations. A narrow layout keeps the disclosure visible and uses a 16px composer to prevent browser zoom.

Every assistant response carries a readable source label for hosted, cached, or offline content. A small diamond stitch reinforces the label; offline uses saffron, but the text remains the authoritative distinction. Changing language remounts the guide so welcome text, suggestions, transcript, and accessible names cannot mix languages.

The thinking state uses three green stitches with a short staggered cadence plus screen-reader status text. Reduced-motion mode keeps the stitches static while retaining the status announcement.

### Thread Logo

Localized semantic text sits above three authored SVG loops with round caps in magenta, turquoise, and saffron. The loops weave on once with staggered timing; reduced-motion mode renders them immediately. The title-screen logo is prominent but must remain balanced with the floating world and open sky.

### Floating World

Use the generated transparent cutout as a single visual unit: one neutral house, three woven links, and a turquoise lock on a compact rock. Scale with containment and provide a diffuse glow and broad shadow; do not redraw its pieces as CSS decoration or add culture-specific scenery.

The generated door is the title screen's primary entry control. A semantic transparent button follows its visible bounds and gains a gold focus/hover glow. On activation, the aligned open-door frame appears while the camera is already advancing; the movement accelerates until the dark interior itself fills the viewport, avoiding a separate stop-and-cut beat. Reduced-motion mode preserves the open-door acknowledgement but replaces the spatial zoom with a short fade.

### Sound

`Runner Corp` supplies a quiet suspenseful electronic bed across the title and game scenes. Keep it at fourteen percent of media volume so it supports the sky rather than announcing itself. The door action layers a short wooden opening cue with a 1.25-second cinematic whoosh; the music ducks during the camera move and recovers after the scene change. The sound control physically pauses all three layers, resets the transient effects, and resumes only the ambient track when reactivated. Because browsers can block audible autoplay, retry the ambient track on the visitor's first click or key press without requiring the door interaction.

## Do's and Don'ts

### Do:

- **Do** preserve generous realistic sky around the prominent logo and compact floating world.
- **Do** keep the generated floating-home silhouette intact at desktop and mobile sizes.
- **Do** reserve magenta, turquoise, and saffron for woven connection language, key actions, and explicit state meaning.
- **Do** keep every label localized, keyboard reachable, visibly focused, and meaningful without color.
- **Do** disable decorative weaving and floating motion when reduced motion is requested.
- **Do** keep the creator avatar's approved face, hairstyle, clothing, proportions, and transparent silhouette intact.
- **Do** keep guided explanations short enough to fit beside the character without scrolling.
- **Do** keep the playable world on the 16px/32px grid with indigo outlines and stepped highlights and shadows.
- **Do** use authored knot, crossing, and lock nodes wherever woven routes meet or change stacking order.
- **Do** pair safe, risk, and compromised colors with the diamond, triangle, and X geometries.
- **Do** preserve keyboard and click/tap movement and keep the responsive HUD clear of the playable center.
- **Do** progress guided security challenges from lesson to hands-on workspace to an announced restored-thread success state.
- **Do** stage recovered world objects as authored pixel silhouettes at meaningful map landmarks, announce collection accessibly, and persist their own compact HUD count.
- **Do** separate evidence discovery from answer submission: reveal exact fragments only in source comments, then accept recalled values through labeled mission fields with inline validation.
- **Do** center the relevant evidence in the shared source viewer when its file opens, and keep the full clue visible on desktop, compact, and mobile layouts in both languages.
- **Do** preserve the second route's indigo outline, pale mint strand, Wool White highlight, alternating stitch diamonds, and farther southeast destination as one complete wayfinding system.
- **Do** place the third saffron route farther than both homes, end it at Elio's cave, and show its restored-thread and 1/8 puzzle rewards as distinct labeled outcomes.
- **Do** explain that password hashes are compared against candidate hashes rather than magically decrypted, and keep the training record fictional, offline, and explicitly authorized.
- **Do** teach the CIA triad through observable evidence, then repair the fictional archive with a fixed parameterized query, separately bound values, and three behavior-focused verification cases.
- **Do** keep client-state investigation steps in an inspect, transform, save, and verify sequence with inline validation and reachable keyboard controls.
- **Do** render the shared Developer Tools shell as nothing while closed; after Inspect, dock it over the relevant evidence region and use the localized X to close and restore focus. In Thread 1, keep its mission brief and fragment fields exposed and operable while the dock covers the page and guide. Persist mission evidence separately, but reset shell visibility and active tab on every entry, re-entry, and reload. Preserve its roving Arrow/Home/End tabs and equivalent pointer, touch, and keyboard Inspect gestures.
- **Do** isolate sticky mission headers inside the overlay so compact layouts never visually collide with the paused game.
- **Do** keep the Thread Guide transcript independently scrollable and its composer, disclosure, and suggested questions reachable.
- **Do** identify hosted, cached, and offline answers with localized source text plus the stitch marker; use saffron as support, never as the only offline signal.
- **Do** reset conversational UI state when the interface language changes so one transcript never mixes languages.
- **Do** keep tutor metadata and disclosures at or above the 12px microtype floor and preserve static thinking feedback under reduced motion.
- **Do** keep the composer usable during a provider cooldown and label answers supplied by the built-in guide.

### Don't:

- **Don't** introduce rural, national, or other culture-coded markers into the house, world, typography, or ornament.
- **Don't** enlarge the logo or rock until the sky loses its structural breathing room.
- **Don't** bake text, buttons, language controls, or sound controls into raster imagery.
- **Don't** crop through the floating house, woven links, turquoise lock, or rock.
- **Don't** turn guided story steps into a conventional centered onboarding carousel; movement through the world carries the sequence.
- **Don't** bake presentation copy or controls into character raster assets.
- **Don't** copy external pixel sprites, buildings, maps, icons, or character silhouettes; keep world art repo-authored and culturally neutral.
- **Don't** smooth pixel textures, mix arbitrary resolutions, or replace textured terrain with large flat primitive fields.
- **Don't** draw intersecting threads as an undifferentiated overlap; crossings must show over/under order or resolve into a node.
- **Don't** use pills for ordinary actions, stack multiple outlined-and-shadowed surfaces, or let scenery compete with the thread network.
- **Don't** let a challenge overlay leave the covered game interactive, leak keyboard focus, or communicate evidence through color alone.
- **Don't** turn a discovered source clue into a one-click collection action; the player must interpret and enter the evidence.
- **Don't** present encoded or editable client state as proof of authority; the workstation must end with an explicit verification result and concise trust-boundary takeaway.
- **Don't** use the hash lesson against live accounts, imply permission to test real credentials, or hide the defensive scope notice.
- **Don't** provide a functional SQL injection payload, connect the archive lab to a live database, or let browser-controlled values become database instructions or proof of authorization.
- **Don't** let transcript growth push the question composer out of reach or make the entire workstation scroll just to send a message.
- **Don't** let movement shortcuts escape from the tutor textarea or use animated thinking stitches when reduced motion is requested.
- **Don't** disable a conversation because the hosted model has reached a quota.
- **Don't** imitate real payment-card brands or plausible financial data; use fictional village institutions and unmistakably unusable training values.
