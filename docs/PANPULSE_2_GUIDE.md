# PanPulse 2.0 — Implementation & Testing Guide

## Architecture Overview

PanPulse 2.0 is built for **SPECS** (Lens Studio 5.25.1) using **UIKit 4.0**, **InteractionKit 4.0**, a custom GLSL ES 3.00 `.graphShader` thermal map, procedural real-scale centimeter geometry via `MeshBuilder`, spatialized `LowLatency` audio, and **LEAF 4.0.1** integration tests.

### Script Modules (`Assets/Scripts/`)

| Module | Responsibility |
| --- | --- |
| `PanPulseTypes.ts` | Domain types, 4-step choreography constants (`COMPLETE` stage 4), `MM:SS` formatter |
| `PanPulseState.ts` | Pure state machine: 45s Preheat → 90s Sear+Sync → 60s Flip&Baste → 30s Rest, `1x/8x` speed, Pause/Resume, `1x` unconfirmed-flip safety hold (`FLIP NOW! +0:XX`), Pan B / Prep / Zone C confirmations |
| `PanPulseGeometry.ts` | Procedural real-scale meshes in cm (`buildStovetopPerimeterMesh`, `buildPanWallMesh`, `buildPanHandleMesh`, `buildChamferedJuiceGrooveMesh`, `buildDiscMesh`, `buildRingMesh`, `buildBezierRibbonMesh`, `buildFlipArrowMesh`, `buildChevronMesh`) |
| `PanPulseSceneBuilder.ts` | Constructs the virtual `95×60 cm` stovetop stand-in, 3D Pan A (`26 cm` + `3.2 cm` flared wall + handle), 3D Pan B (`20 cm` + `3.8 cm` wall + handle), Zone C (`28×20 cm` + chamfered juice groove), 3 Prep Circles (`9 cm` at `x=12, 24, 36`, `z=13`), Flow Ribbons, 3D Flip-Arc Arrow, and SIK + `Motion.lspkg` zone targets |
| `PanPulseThermalController.ts` | Drives `uThermalA` / `uThermalB` shader uniforms on cloned `ThermalPan.mat` instances (5-stop perceptual thermal ramp + `30°` ticks + sear contour + cooling-ember `COMPLETE`) |
| `PanPulseDemoPillUI.ts` | UIKit 4.0 compact `21.5×8.7 cm` peripheral control bar (`Pause/Resume`, `1x / 8x Speed`, `Jump to Flip`, `Next Step` / `Cook Again ↺`, `Recenter Stove`) with Material icons |
| `PanPulseChipsUI.ts` | UIKit 4.0 spatial rim chips & prep labels (`RoundedRectBlendMode.Normal`, `< 0.55m` proximity compaction, Step 1 `SyncCueChip` hide, Steps 1–3 `ZoneCChip` dim) |
| `PanPulseChevronController.ts` | Head-referenced off-axis Peripheral Directional Chevron (`> 14°`, `180°` horizontal pinning, Pan A crimson / Pan B amber) + upright HUD badge (`PAN A · Xs`) |
| `PanPulseAudioController.ts` | `OnStartEvent` `LowLatency` UI/step SFX + `SpatialAudio` (`positionEffect` + `distanceEffect` `35–350 cm`) 1 Hz burn countdown ticks |
| `PanPulseAnchorController.ts` | Horizontal surface anchoring (`HorizontalSurfaceAnchorPlane` in Preview + `WorldQueryModule` `hitTestSession.start()/stop()` + IK raycast `SurfacePlacementReticle` on device) & `Recenter Stove` (`95 cm, -26 cm`) |
| `PanPulseMain.ts` | Orchestrator `@component` wiring lifecycle, clockwise `0° → 360°` radial `1.5s` gaze-dwell confirm target, multi-zone interactables, and frame updates |

---

## Interactive Preview Walkthrough

1. **Open Interactive Preview** (`SPECS 27` / `Interactive`).
2. **Walk / Look Around:** Use `WASD` + `Q`/`E` + right-drag (or `Shift` + drag). Click acts as air-pinch.
3. **Test Demo Flow Quickly:**
   - Pinch **`1x Speed`** on the front-left pill to toggle **`8x Speed (ON)`**.
   - Pinch **`Jump to Flip`** to enter the `< 10s` pre-flip sear burn-risk state on Pan A.
   - Look away (`> 24°`) from Pan A to see the off-axis **Peripheral Directional Chevron** and hear the spatialized **5-second countdown ticks**.
   - Look back at Pan A for `1.5s` (gaze-dwell ring fills) or pinch **`PanAConfirmTarget`** / **`Next Step`** to enter **3. Flip & Baste** (revealing the **3D Flip-Arc Arrow** and pulsing **Butter → Garlic → Thyme** prep circles).
   - Pinch Pan A again (or **`Next Step`**) to confirm the flip and enter **4. Rest Off Heat** (illuminating the **Cool Teal Transfer Arc** to **Zone C**).
   - Move closer than **`0.55m`** (`< 55 cm`) to Pan A with `W` to verify the rim chip fades/compacts into a non-occluding perimeter glow, then step back with `S` to restore it.
   - Pinch anywhere on the horizontal surface plane or pinch **`Recenter Stove`** to reposition the stovetop.

---

## Running LEAF Integration Tests

1. Open the **LEAF** panel in Lens Studio (`Window → Panels → LEAF` or via MCP `open_leaf_panel`).
2. Run scenarios serially (`dc1-init-cleanly` through `dc8-multi-zone-interaction`):
   - `dc1-init-cleanly` — Clean initialization & required scene objects
   - `dc2-anchor-layout` — Real-scale cm positions, surface anchor tap, and IK reachability on `RecenterStoveButton`
   - `dc3-thermal-shader` — `uThermalA` shader uniform transitions across Preheat, Sear, Burn-Risk, Flip, and Rest
   - `dc4-choreography-steps` — 4-step transitions, 3D Flip-Arc Arrow show/hide, Transfer Arc, and Prep Circle schedule
   - `dc5-look-away-chevron-audio` — Off-axis & `180°` horizontal Peripheral Directional Chevron + `SpatialAudio` (`positionEffect` & `distanceEffect`) verification
   - `dc6-proximity-compact` — `< 0.55m` rim chip compaction and step-back restoration
   - `dc7-demo-controls-speed-jump` — `1x / 8x Speed` toggle + `Jump to Flip` end-to-end completion
   - `dc8-multi-zone-interaction` — Pause/Resume, `1x` unconfirmed-flip safety hold, Pan B / Prep Circles / Zone C taps without stove teleport, and `Cook Again ↺`

---

## Verification Status (Logic Proven vs. Feel Unproven)

- **Logic Proven (Verified in SPECS Interactive Preview & LEAF 7/7):**
  - Clean initialization with zero script runtime errors
  - Real-scale cm layout (`26 cm` Pan A, `20 cm` Pan B, `28×20 cm` Zone C, `9 cm` prep circles at `12 cm` spacing, `95×60 cm` stovetop stand-in)
  - Custom GLSL `.graphShader` thermal heat-zone gradient & burn-risk flicker
  - 4-step state machine, `1x/8x` demo speed, `Jump to Flip`, `Next Step`, `Recenter Stove`, and IK button reachability
  - Off-axis Peripheral Directional Chevron and `SpatialAudio` emitter placement
  - `< 0.55m` proximity chip compaction and step-back restoration
- **Feel Unproven (Requires Physical SPECS Hardware):**
  - Long-session thermal comfort over a real stove with steam/lighting contrast on additive optics
  - Real hand-tracking reliability with cooking utensils / oily hands
  - Real-world depth-mesh horizontal countertop placement via `WorldQueryModule` (`SurfaceClassification`) and live IR/CV pan/food temperature sensing

---

## Manual Follow-Up (GitHub Issues & PR)

- Remote GitHub CLI (`gh`) and `github-mcp-server` tokens in this environment were expired/invalid during this session. Push via SSH succeeded, and you can open/merge the PR from branch `feat/PP-101-panpulse-core` → `main` on GitHub (or run `gh auth refresh` and create the PR/issues).
