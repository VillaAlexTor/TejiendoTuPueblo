# Second Thread Mission Surface Brief

## Chosen direction

An accessible full-screen pixel workstation reached through the mint home at the far southeast edge of the established village. It teaches one client-trust principle through a fictional pantry session that the player can inspect, decode, edit, save, and verify without a backend or network connection.

## Direction contract

### FORM

- This is a local extension of the established top-down village and contained security-workstation system, not a new visual world.
- The world route starts at the central plaza and travels farther than the First Thread route to the mint home in the far southeast. The home remains a neutral contemporary building and exposes a separate door-contact zone outside its solid navigation footprint.
- Mission progression is lesson → workstation → separate decoder page → paste-back verification → restored-knot success. The player opens Inspect → Application → Storage/Cookies, selects the fictional cookie, copies its complete value, opens the Base64 Lab, pastes and decodes it, edits and re-encodes the JSON, returns to DevTools, pastes the new value into the cookie field, saves, and refreshes.
- Wide workspaces use three columns for the mission brief, fictional browser, and Thread Guide AI. The Developer Tools dock leaves the mission brief exposed, covers the browser and tutor temporarily, and uses a shorter internally scrolling panel so its cookie fields never fall below the viewport. Compact widths stack the same semantic order.
- The shared mission header remains sticky on compact layouts, but its z-index and isolated stacking context belong to the mission overlay. Mission content scrolls underneath it without visually colliding with the paused village.

### COLOR

- Pale mint (`#B8FFB1`) identifies Thread 2 across the world route, destination home, progress controls, and restored state. Indigo Night supplies structure and outlines; Wool White supplies the route highlight and readable foregrounds.
- The route is never a color-only signal: it combines a broad indigo outline, pale mint strand, narrow white highlight, alternating outlined stitch diamonds, and diamond endpoint nodes.
- Stronger and deeper mint tones may support roofs, physical button edges, and local contrast, but they do not replace the pale mint route identity.

### TYPE

- Lilita One carries short mission headings and decisive completion moments; Atkinson Hyperlegible carries instructions, labels, status, and controls in both languages.
- Monospace is reserved for the fictional cookie name, encoded value, decoded structured text, and other data the player must inspect or edit.
- All player-facing copy remains in the English and Spanish Thread 2 data files. Status and error messages stay visible and are announced with the appropriate polite or assertive live region.

### MATERIAL

- The workstation reuses the established pixel material: Indigo Night wells, Wool White browser surfaces, hard chrome, stepped shadows, four-pixel controls, and code-native geometry.
- Before inspection, the shared Developer Tools shell renders nothing and reserves no layout space. The pantry page opens a custom Inspect menu through right-click, long-press, or Shift + F10; choosing Inspect docks the realistic shell across the browser-and-tutor region, keeps the mission brief exposed, and moves focus into its localized Elements/Console/Sources/Network/Application tab strip. Application reveals a Storage/Cookies disclosure tree, origin selection, accessible cookie row, full metadata table, copy action, paste-back field, and save control. Its content scrolls inside the shortened dock.
- Entry, re-entry, and reload always begin with DevTools closed and its active tab reset; only a new explicit Inspect action opens the dock. Cookie edits, decoded state, investigation progress, and mission completion persist independently.
- The pantry browser, DevTools hierarchy, cookie metadata, Base64 Lab, JSON editor, refresh control, tutor, and success knot are fictional in-game instruments. They must not use real personal data, external sites, real company names, or live browser storage. The Base64 Lab is a full in-game page rather than an inline DevTools control, making the evidence-transfer step explicit while preserving complete offline play.
- Controls unlock in task order. The player manually moves the encoded value between DevTools and the Base64 Lab; the editable state validates structured text inline; saving visibly changes the cookie value; refreshing produces a readable denied or restored result. Color is always reinforced by text, shape, or control state.
- The Thread Guide AI reuses the established six-question, source-labeled conversation panel with cookie-specific context and independent per-mission storage. Hosted answers use the second-thread knowledge file; provider failure falls back to localized built-in guidance.

### MOTION

- Phase changes and status updates are deterministic and state-driven. The mission remains fully playable offline and persists only its local versioned game state.
- Keyboard users can focus the fictional page, open its Inspect menu with Shift + F10, enter the shared DevTools tab strip, expand Cookies, select the origin and cookie, copy or select its value, open the Base64 Lab, paste, decode, edit, encode, return, paste back, save, and refresh with a visible Focus Gold outline. The tablist uses one roving tab stop with Left/Right Arrow wrapping and Home/End navigation. Its localized X action removes the dock and restores focus to the pantry page. Every phase and page change focuses its new heading; pointer and touch users receive equivalent controls. The modal contains focus and restores focus to the paused game on mission close.
- Reduced-motion mode removes transition and animation timing without hiding state changes, validation, or completion feedback.

## Constraints

- Cookie, Base64, role, pantry, and first-playthrough wording are mission content, not universal design-system primitives.
- The mint route and mission UI extend the existing neutral village; they do not introduce a new cultural, regional, or rural identity.
- Game rules and persistence remain in pure deterministic TypeScript. React and Phaser render state but do not redefine the mission rules.
- The workstation does not imply that encoding is security. Its final verification and takeaway make the client trust failure explicit.
