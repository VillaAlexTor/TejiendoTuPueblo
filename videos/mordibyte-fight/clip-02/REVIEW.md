# Playable decision animation

The [storyboard](STORYBOARD.md) maps the three opening films and decision loops to the seekable timeline. The gallery of action shots ends at 53.8 seconds. The next 18 seconds preview the three looping scenes. In play, each runs independently until the player answers.

- The jump used to blend two leg silhouettes in midair. A ballistic arc and a single exposure through the tuck keep the planted and airborne poses distinct.
- At 55.2 seconds the lower fingers kinked near the sphere. The revised guard turns at the wrist with anchors at each knuckle and fingertip. The eyelids follow the tilt of the face.
- At phone size the gold thread crossed the guardian’s waist. The braid rises clear of the fighter during the decision and drops back to hand height over the first 0.3 seconds of either outcome.
- The wide third shot is the subtlest performance on a phone. The wake around the palms helps show the pressure without concealing a case or favoring an answer.

The three silent 1280 × 720 H.264 loops contain 180 frames each at 30 fps. FFmpeg measured SSIM between the last incoming frame scaled to 720p and the first decision frame at 0.988, 0.986 and 0.988. This measures the cut into each loop. The player can choose at any phase, so the next action can start at a different position in the gesture. The branching films keep their original sound cues. The HyperFrames timeline is silent because the render script mixes the audio for the action clips. Audio was not reviewed by ear in this pass.

To reproduce the changed exports from this directory, run `node render.mjs attack shield eclipse shatter backlash attack-hold shield-hold eclipse-hold`. With the development server on port 5173, run `node scripts/check-duel-motion.mjs` and `node scripts/check-duel-defeat.mjs` from `web`. Use `?preview=beast-ready` for a practice run without changing the saved encounter.

# Clip 3 · The Archive shield

Mordibyte raises the rock with one claw. The guardian needs their whole body to oppose the pull. A low-angle close-up establishes that difference in scale before the camera travels back along the gold cable to the Archive. The player can study the last frame for as long as they need.

## Picture

- At 5.6 seconds, the terminal resembled an ordinary monitor. A tabbed folder on its display and a lit socket now identify the source of the cable. The game presents the village network decision in the selected language.
- Around 1.3 seconds into the successful strike, the shield originally split while the cable still appeared whole. The hero's hand now meets the cable in the foreground. Two frayed ends open a visible gap before the shell loses its lift.
- The hand-to-cable contact remains the fastest action to read on a phone. The wide frame that follows holds the severed ends, fallen stones and both fighters in view.

## Delivery checks

The three H.264 exports are 1920 × 1080 at 30 fps. The shield, successful strike and backlash contain 222, 156 and 126 frames. The encoded frame matches at the handoffs scored 0.994, 0.989 and 0.989 respectively by SSIM. The last frame of the shield is also the decision poster.

Each export has a stereo AAC track at 48 kHz. The synthesized mix is added during encoding, so HyperFrames reports an informational notice about the silent preview composition. The peak levels in the three files were −1.8, −0.5 and −2.0 dBFS. These measurements cover peak levels only. This review did not assess tonal balance by ear.

Browser playback was checked at 1366 × 820 and in a 390 × 780 mobile viewport, including both languages, global mute, keyboard operation, reduced motion, all three powers and recovery from a missing video. The direct practice link leaves the saved duel and village trust intact.
