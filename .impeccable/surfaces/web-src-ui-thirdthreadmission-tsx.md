# Third Thread Mission Surface Brief

## Chosen direction

An accessible full-screen pixel lesson reached by following the longest saffron route to Elder Elio's cave. Elio is the only witness who has looked Mordibyte in the eyes; his story leads into a safe two-stage password audit that awards the third thread and puzzle piece 1 of 8.

## Direction contract

### FORM

- Extend the established village and workstation language instead of introducing a separate fantasy interface.
- The village extends to 5200 pixels wide so the third destination sits more than 1400 pixels farther from the plaza than the mint-house mission. A solid cave blocks movement and exposes one contact zone beside the visible elder at its entrance.
- Mission progression is witness story and theory → manually reconstructed candidate → defensive remediation decision → two-part reward.
- Wide layouts pair the cave story with a structured lesson, then use evidence, manual input, and an attempt log as three distinct workbench regions. The remediation step asks for exactly two complementary defenses. Narrow layouts preserve the same semantic order in one column.

### COLOR

- Saffron (`#F4A81D`) and light yellow (`#FFD15C`) identify Thread 3. Indigo Night supplies outlines and work surfaces; Wool White carries text and evidence highlights.
- Route and reward state never depend on yellow alone: use an indigo outline, light highlight, diamond stitches, endpoint geometry, readable labels, and the explicit 1/8 count.

### TYPE

- Lilita One carries short story and completion headings. Atkinson Hyperlegible carries all explanation, scope, controls, and errors.
- Monospace is limited to the synthetic account, salt, SHA-256 values, candidates, and recovered rule.
- Player-facing English and Spanish copy lives in `web/src/data/thirdThread`.

### MATERIAL

- The world destination uses repo-authored pixel textures: blocked rock masses, a dark cave mouth, a saffron threshold, and an elderly witness with white hair, beard, staff, and contemporary neutral clothing.
- The mission uses hard stepped shadows, small corner radii, indigo wells, and code-native pixel geometry consistent with Threads 1 and 2.
- The laboratory is fictional and offline. It explains the exact synthetic composition `salt:candidate`, computes SHA-256 through the browser's Web Crypto API, shows hashes only after a typed attempt, and closes with a second decision about unique passphrases, salts, rate limits, and slow password hashing.

### MOTION

- The player reaches the cave using the same keyboard and click/tap movement model as the rest of the village. The cave and elder remain readable without ambient animation.
- Mission phase changes move focus to the new heading, focus remains inside the modal workstation, errors are announced, and close returns to the paused game.
- Reduced-motion mode removes timing without changing lesson, comparison, or reward state.

## Constraints

- Never imply that hashes are normally decrypted. The player reconstructs and types one synthetic candidate from evidence, then compares its generated hash.
- Never use real credentials, brands, accounts, or targets.
- Completion awards exactly one restored thread and one puzzle piece only after the matching hash and the correct two-part defense plan. The engine validates and persists both together and migrates valid version 1 completion saves.
- React and Phaser render state; all rules and save validation stay in pure deterministic TypeScript.
