---
status: approved
---

# Design brief: PanPulse 2.0 — Spatial Thermal & Multi-Burner Conductor

<!-- Filled in by plan-lens from the learner's interview. Use the learner's words. Mark any value they didn't choose as (default). -->

## The one spatial moment
While cooking Pan-Seared Steak + Garlic-Butter Pan Sauce across two active burners, PanPulse 2.0 projects a real-scale thermal heat-zone map directly onto your 26 cm sear pan, links it via a Spatial Sync Ribbon to your 20 cm aromatics pan and side rest board with 1:1 counter prep circles, and pulls your gaze back with a peripheral directional chevron and spatialized 5-second audio beat before anything burns—while fading rim labels out of the way when you lean in to cook.

## Why it belongs on glasses
- Uses: shares your view, draws in the world, leaves your body free
- Why it's better than the phone or laptop version: A phone shows abstract numbers on a flat screen away from the stove and can only sit in one place. Home cooks juggling two active pans cannot touch a phone with oily hands or afford to miss a 10-second sear-to-burn window; when your attention is on Pan B, a phone never tells your peripheral vision which pan is 5 seconds from burning or where on the counter to drop aromatics and rest the meat.

## Product or overlay
- Type: overlay (responds to a stovetop, two pans, heat state, and prep ingredients in the real version)
- What the real version would sense: The stovetop and counter surface, physical positions of Pan A and Pan B, live pan surface temperature and center-vs-rim heat distribution, and cooking progress (flipping protein, adding aromatics, moving to rest).
- Stand-in for the preview: Because Lens Studio's preview cannot recognize real pans, food, or temperature, the Lens spawns a real-scale luminous virtual stovetop and counter surface stand-in (default) at waist/counter height in front of the user (repositionable by pinching/tapping a horizontal surface or pressing Recenter Stove), with real-scale pan rings and simulated timer-driven thermal states across the 4 steps (accelerated via 1x / 8x Speed and Jump to Flip demo controls) instead of live thermal sensing.

## Where things live
- Where the user is looking during the main task: Standing in front of the stove looking slightly down (~25–35° below eye level) at Pan A, Pan B, and the adjacent prep counter roughly 70–95 cm away (default).
- Virtual stovetop & counter stand-in (default): Lightweight luminous wireframe/translucent horizontal surface (~95 cm wide × 60 cm deep) anchored ~80 cm in front of the user at ~90 cm counter height (~70 cm below standing eye level), repositionable on any horizontal surface via pinch/tap or Recenter Stove.
- Pan A (Front Burner): 26 cm diameter circular zone centered in front of the user (~75 cm away, default) on the stovetop surface, rendering the live Surface Thermal Map shader across the pan interior (hot center sear zone vs. cooler outer basting rim) with a compact rim status chip (`HEAT 0:45`, `SEAR 0:12`, `FLIP!`, `REST →`) floating ~3 cm above the rim (default).
- Pan B (Back Burner): 20 cm diameter circular zone positioned ~28 cm back and ~18 cm to the left of Pan A on the stovetop surface (default), with its own rim status chip for the garlic-butter pan sauce.
- Spatial Sync Ribbon: Luminous curved ribbon hovering ~2–4 cm above the stovetop (default), physically linking Pan A, Pan B, and Zone C with a short sync cue (`Drop garlic in 8s`).
- Zone C (Side Rest Board): Cool teal target ring/board (~28 × 20 cm, default) anchored on the counter ~34 cm to the right of Pan A (default), with a cool teal transfer arc curving from Pan A to Zone C during Step 4.
- 1:1 Prep-Board Placement Circles: Three counter-anchored luminous circles (~9 cm diameter each, spaced ~12 cm apart, default) labeled `Butter`, `Garlic`, and `Thyme`, placed along the front-right counter edge beside Pan A and Zone C.
- 3D Flip-Arc Arrow: Animated 3D curved flip arrow (~14 cm tall, hovering ~8–18 cm directly above Pan A, default) shown during Step 3 (`Flip & Baste`).
- Peripheral Directional Chevron: Small, high-contrast head-referenced directional arrow seated just inside the safe edge of the glasses view (~10–12° off center, default — never blocking the center of vision) pointing toward an urgent pan whenever the user turns away.
- Compact Peripheral Demo Pill: Tucked-away control bar (~24 × 7 cm, default) anchored at the front-left corner of the counter (~32 cm left of Pan A, ~5 cm above the surface, default — never blocking the pans) holding `1x / 8x Speed`, `Jump to Flip`, `Next Step`, and `Recenter Stove`.

## Hands and input
- Anchor / reposition stove: Pinch/tap a horizontal surface in Preview to place the multi-zone stove layout, or pinch the `Recenter Stove` button on the peripheral demo pill.
- Confirm flip / advance step: Gaze-dwell (`1.5s`) on the active step/flip target over Pan A (with a clear fill ring, default), quick air-pinch on the active pan confirm target, or pinch `Next Step` on the peripheral demo pill.
- Demo speed & jump controls: Pinch `1x / 8x Speed` toggle and `Jump to Flip` button on the compact peripheral demo pill.
- Targets are big and highlight when aimed at.
- Voice (if any) and the button that does the same job: None (hands-free control uses gaze-dwell and air-pinch, paired with large SIK/UI Kit buttons so every action works with mouse click in Interactive Preview and LEAF).

## When things show
- Pan A Surface Thermal Map shader: Always visible on Pan A during cooking, smoothly shifting color and center-vs-rim heat gradient across Step 1 Preheat & Oil Shimmer (45s: cool blue → shimmering amber), Step 2 Sear Side A + Sync Pan B (90s: Maillard crimson, escalating to burn-warning flicker under 10s remaining), Step 3 Flip & Baste (60s: active sear/baste glow), and Step 4 Rest Off Heat (30s: cooling down as focus shifts to Zone C).
- Rim status chips (`HEAT 0:45`, `SEAR 0:12`, `FLIP!`, `REST →`): Show at normal standing distance; when the camera leans closer than `0.55m` to either pan, chips smoothly fade/compact into a thin non-occluding perimeter glow so food stays 100% unobstructed, and restore when stepping back.
- Spatial Sync Ribbon: Shows during Step 2 (`Sear Side A + Sync Pan B`) to count down to Pan B's garlic-butter drop (`Drop garlic in 8s`) and links Pan A → Zone C during Step 4; stays subtle/receded during Step 1.
- 3D Flip-Arc Arrow: Shows over Pan A only when entering Step 3 (`Flip & Baste`); hides once the flip is confirmed or Step 4 begins.
- 1:1 Prep-Board Placement Circles (`Butter`, `Garlic`, `Thyme`): Rest as subtle counter outlines until needed, then pulse softly right before and during Step 3 (`Flip & Baste`) as each ingredient is called for, and dim once completed.
- Cool teal transfer arc & Zone C highlight: Show during Step 4 (`Rest Off Heat`, 30s) directing Pan A to Zone C while Pan B finishes reduction; dim during earlier steps.
- Compact Peripheral Demo Pill: Stays quietly tucked at the front-left corner of the counter throughout the session so it never occludes the pans.
- If something needs attention out of view: When a pan has `< 10s` remaining before flip/burn and the user turns their view away from it, a Peripheral Directional Chevron appears pointing back toward that burner, accompanied by spatialized 5-second rhythmic audio countdown ticks anchored to the urgent pan.

## Done criteria
Each one can be checked in Lens Studio's preview.
1. PanPulse 2.0 initializes cleanly in SPECS Interactive Preview with zero console errors.
2. User can anchor/reposition Pan A (26 cm), Pan B (20 cm), Zone C (Rest Board), and 1:1 Prep Circles (Butter, Garlic, Thyme) on a horizontal surface with the connecting Spatial Sync Ribbon.
3. Live Surface Thermal Map shader updates color and center-vs-rim heat gradient smoothly across Preheat, Sear, Burn-Risk, and Rest states.
4. All 4 choreography steps transition cleanly via gaze-dwell (1.5s), air-pinch, or peripheral UI button, activating the 3D Flip-Arc Arrow and pulsing prep circles on schedule.
5. Looking away from an urgent pan (< 10s before flip/burn) triggers the off-axis Peripheral Directional Chevron and spatial audio cue pointing back toward that burner.
6. Proximity-aware readability (< 0.55m) compacts rim chips when the camera leans close and restores them when stepping back.
7. Demo controls (`1x / 8x Speed` and `Jump to Flip`) accelerate countdowns and jump cleanly so the full thermal + sync + rest sequence completes reliably in Preview.

## Out of scope
- Real thermal/infrared sensing or live computer-vision recognition of physical pans, burners, or ingredients.
- Floating 2D recipe cards, multi-recipe catalogs, or voice commands.
- Persistent spatial anchors saved across sessions or multi-user Connected Lenses.
- Recording, identifying, or following people.

## Risks and open questions
- Feel unproven (real glasses only): Long-session comfort over a real stove, real hand-tracking reliability with oily hands or steam, outdoor/kitchen lighting contrast on the additive display, and real thermal/object sensing.
- Scope density in one build: Combines a custom thermal shader, multi-zone counter layout, `< 0.55m` proximity decluttering, off-axis directional chevron, spatial audio ticks, gaze-dwell, and demo controls. Build and verify the core two-burner state machine, thermal shader, and SIK controls first before adding animation polish.
- Narrow SPECS field of view: Pan A, Pan B, Zone C, and the three prep circles span roughly 75–95 cm total width, so not all zones fit in the ~32° horizontal view simultaneously; keeping the stove footprint compact centers the active burner while making the off-axis Peripheral Directional Chevron genuinely useful when glancing between zones.
- Gaze-dwell parity in Preview and LEAF: Gaze-dwell (`1.5s`) works via camera look in Interactive Preview, while air-pinch and large SIK buttons carry automated LEAF verification reliably.

## Build notes for CLAD
- Build for SPECS so it runs and can be demonstrated in Lens Studio's preview. No SPECS device is available.
- Use Spectacles Interaction Kit (SIK) and UI Kit for all interactions, so they work with the mouse in Interactive Preview and with LEAF.
- Build any stand-in exactly as described above, and keep it obvious in the scene.
- Use real-world scale in centimeters. Keep content inside the user's view during the main task.
- The display is additive: black renders as transparent. Don't rely on black or very dark content to be seen; keep text light and readable from where the user stands.
- Get the basic flow working first, then add detail.
- Write LEAF scenarios for each done criterion, run them in preview, and report which pass. Say which criteria have no test.
- Don't record, identify, or follow people.

## After the build: judge it
This part is for you, after CLAD finishes.

1. **Does it work?** Ask your agent which LEAF tests passed and which done criteria have no test.
2. **Walk around it.** Open the preview in Interactive Preview. Use WASD to move, Q and E to go down and up, and right-drag (or hold Shift) to look around. Clicking acts as a pinch. Stand where a user would and look at the task.
3. **Ask the three questions.**
   - Does it use what I'm looking at?
   - Does it put something in my space, where it belongs?
   - Does it free my hands or let me keep my eyes up?
   - Would it be just as good on a phone? If so, what would make it need the glasses?
4. **Check comfort.**
   - Everything I need is in view while I do the task. Nothing sits at the edges, behind me, or stuck to my face.
   - Every control is within reach of someone standing there.
   - Text reads easily from where I stand. No dark UI disappearing.
   - Things show when needed and get out of the way.
5. **Label what you know.** Write "logic proven" next to anything the tests and preview show working, and "feel unproven" next to anything only real glasses could tell you (comfort over time, real hand tracking, real recognition).
6. **Fix with design notes, not code.** Tell your agent what to change in design terms, for example: "Move the step card 15 cm lower and next to the pan. Make the Next button twice as big. Re-run the tests." If a fix takes under a minute, like nudging a panel, do it yourself in the scene.
7. **Submit.** Record a video under 3 minutes of your Lens in the preview, public on YouTube. Make your repo public with your Lens Studio project and this `devpost/` folder. Details are on the hackathon site: https://learn-specs.devpost.com/resources
