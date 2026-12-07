# PanPulse 2.0 — Engineering Workbook (Jira-Style Plan)

> **Project:** PanPulse 2.0 — Spatial Thermal & Multi-Burner Conductor (SPECS)
> **Brief:** [design-brief.md](../devpost/design-brief.md)
> **Active Branch:** `main`
> **Target Platform:** Spectacles (Lens Studio 5.25.1, UIKit 4.0.0, InteractionKit 4.0.0, LEAF 4.0.1)

---

## Epic: `PP-200` — Hackathon Judging & SPECS 27 Polish (Design, Readability, Interactivity & Device Readiness)

**Goal:** Elevate PanPulse 2.0 from a functional prototype to a top-tier SPECS hackathon submission while keeping `devpost/design-brief.md` scope-pure and preserving all `DC1`–`DC7` LEAF compatibility plus adding `DC8`.

| Key | Type | Title | Scope / Verification | Status | Branch |
| --- | --- | --- | --- | --- | --- |
| `PP-201` | Story | Waveguide FOV Framing, UIKit 4.0 BlendMode, Z-Separation & Typography | `RoundedRectBlendMode.Normal`, Z+0.35, `(0,-26,-95)`, Pill `21.5×8.2` + Icons, Prep `12/24/36` | `DONE` | `feat/PP-201-fov-uikit-typography` |
| `PP-202` | Story | 3D Cookware Silhouettes, Perceptual Thermal Shader, Flow Ribbons & Radial Gaze Ring | Explicit `setRenderOrder`, 3D pan walls/handles, 5-stop thermal ramp, flow shader, 0→360° gaze ring | `DONE` | `feat/PP-202-cookware-thermal-flow` |
| `PP-203` | Story | Real-Cooking Safety Gates, Multi-Zone Interactivity & Pause / Cook Again | Unconfirmed-flip urgency hold, Pause/Resume, Cook Again, Pan B / Prep / Zone C SIK + Motion + `DC8` | `DONE` | `feat/PP-203-safety-interactivity` |
| `PP-204` | Story | Real-SPECS Device Readiness (`WorldQueryModule`, `SpatialAudio`, `180°` Chevron) | `hitTestSession.start/stop`, IK raycast reticle, `positionEffect` + `distanceEffect`, `180°` chevron + HUD | `DONE` | `feat/PP-204-device-readiness` |
| `PP-205` | Story | Scene Hygiene, Metadata, Root `README.md`, Workbook & Merge to `main` | Clean orphan mats, `panpulse-specs.esproj`, Lens Icon, strip `AiPreviewAgent`, `README.md`, 8/8 LEAF | `DONE` | `feat/PP-205-polish-metadata-readme` |
| `PP-206` | Bugfix | Skeptical Review Fixes: Gaze-Dwell Async Raycast, Unobstructed `DemoPillRoot` Framing, Chip/Handle Separation, Pause Audio/State & `pause.png` | Fix deferred `Probe.rayCast` (`gazeHitLastCast`), clear `HorizontalSurfaceAnchorPlane` ray obstruction, move `DemoPillRoot` `(-13.2,-7.2,14.5)`, front-left `PanAHandle3D`, separate `PanB`/`Sync`/`PanA` chips, cohesive pan springs, `pause.png`, mute burn tick when paused, `DC8` gaze-dwell + unpause regression | `DONE` | `fix/PP-206-judging-polish-fixes` |
| `PP-207` | Bugfix | Final `SPECS 27` Shader & Chip Polish (`ThermalPan.graphShader` + `SyncCueChip` Spacing) | Replace `sin(x)*cos(y)` shimmer with 3-wave swirled thermal convection, widen/smooth `0.85..1.00` sear core stop, reduce Step 3 shimmer amplitude, separate `SyncChipAnchor` `(-13.5,3.5,-13.5)` & `PanAChipAnchor` `(3.5,5.4,-13.5)`, `8/8` LEAF + clean merge to `main` | `DONE` | `fix/PP-207-thermal-shimmer-chip-spacing` |

---

## Epic: `PP-100` — PanPulse 2.0 Multi-Burner Spatial Cooking Conductor (Merged to `main`)

**Goal:** Deliver the complete SPECS AR experience defined in `devpost/design-brief.md` with clean basic flow first, followed by full thermal shader, proximity decluttering, peripheral chevron, spatial audio, and automated LEAF test verification for every done criterion.

> **GitHub Sync Note:** Local `gh` CLI keyring token and `github-mcp-server` credentials are expired/invalid, while SSH push (`git@github.com`) is authenticated. Local Jira-style tracking is maintained here in `docs/WORKBOOK.md` and the feature branch is pushed via SSH.

---

## Issue / Ticket Board

| Key | Type | Title | Mapped Done Criterion | Status | Branch |
| --- | --- | --- | --- | --- | --- |
| `PP-101` | Story | Research, Workbook, Scene Scaffolding & SFX Assets | DC-1 (Clean init) | `DONE` | `feat/PP-101-panpulse-core` |
| `PP-102` | Story | Custom GLSL `.graphShader` Surface Thermal Map & Burner Visuals | DC-3 (Thermal shader) | `DONE` | `feat/PP-101-panpulse-core` |
| `PP-103` | Story | Cooking Choreography State Machine, Gaze-Dwell & UIKit Demo Pill | DC-4, DC-7 (4-step flow & demo controls) | `DONE` | `feat/PP-101-panpulse-core` |
| `PP-104` | Story | Horizontal Surface Anchoring, Sync Ribbon, Transfer Arc, Flip Arrow & Prep Circles | DC-2, DC-4 (Spatial zones & choreography cues) | `DONE` | `feat/PP-101-panpulse-core` |
| `PP-105` | Story | Proximity-Aware Readability (`< 0.55m`), Peripheral Chevron & Spatial Audio | DC-5, DC-6 (Urgency & proximity declutter) | `DONE` | `feat/PP-101-panpulse-core` |
| `PP-106` | Story | Scene Wiring, Material Binding & LEAF Integration Test Suite (DC-1..DC-7) | DC-1..DC-7 verification | `DONE (7/7 PASS)` | `feat/PP-101-panpulse-core` |
| `PP-107` | Story | Code Review, Preview Audit, Documentation & Branch Push | All DCs + Docs + Git | `DONE` | `feat/PP-101-panpulse-core` |

---

## LEAF Verification Matrix

| Criterion | Scenario ID | Scenario Script | Status |
| --- | --- | --- | --- |
| **DC-1** Clean init in SPECS Interactive Preview | `dc1-init-cleanly` | `Assets/Tests/DC1_InitCleanlyScenario.ts` | ✅ `succeeded` |
| **DC-2** Anchor/reposition Pan A/B, Zone C, Prep Circles + Sync Ribbon (+ IK reachability) | `dc2-anchor-layout` | `Assets/Tests/DC2_AnchorLayoutScenario.ts` | ✅ `succeeded` |
| **DC-3** Live Surface Thermal Map shader updates across Preheat, Sear, Burn-Risk, Rest | `dc3-thermal-shader` | `Assets/Tests/DC3_ThermalShaderScenario.ts` | ✅ `succeeded` |
| **DC-4** 4 choreography steps, Flip-Arc Arrow, Transfer Arc & Prep Circles | `dc4-choreography-steps` | `Assets/Tests/DC4_ChoreographyStepsScenario.ts` | ✅ `succeeded` |
| **DC-5** Look away from urgent pan (< 10s) triggers Peripheral Chevron & Spatial Audio | `dc5-look-away-chevron-audio` | `Assets/Tests/DC5_LookAwayChevronAudioScenario.ts` | ✅ `succeeded` |
| **DC-6** Proximity < 0.55m compacts rim chips and restores on step back | `dc6-proximity-compact` | `Assets/Tests/DC6_ProximityCompactScenario.ts` | ✅ `succeeded` |
| **DC-7** Demo controls (`1x / 8x Speed`, `Jump to Flip`) complete sequence reliably | `dc7-demo-controls-speed-jump` | `Assets/Tests/DC7_DemoControlsSpeedJumpScenario.ts` | ✅ `succeeded` |
| **DC-8** Multi-zone taps (Pan B, Prep Circles, Zone C), Pause/Resume, overdue flip hold & Cook Again | `dc8-multi-zone-interaction` | `Assets/Tests/DC8_MultiZoneInteractionScenario.ts` | ✅ `succeeded` |

---

## Progress Log

- **2026-12-07 04:10:** Completed Phase 1 Research, created branch `feat/PP-101-panpulse-core`, initialized workbook.
- **2026-12-07 04:18:** Authored `Assets/Materials/ThermalPan.graphShader` and generated 44.1 kHz WAV SFX (`UiClick.wav`, `GazeLock.wav`, `StepComplete.wav`, `BurnTick.wav`).
- **2026-12-07 04:25:** Implemented modular TypeScript architecture under `Assets/Scripts/`; `verify-scripts.js` passed (`0 errors, 0 warnings, lifecycle_gate: passed`).
- **2026-12-07 05:48:** Bound `ThermalPan.mat` + `GlowUnlit.mat`, wired `PanPulseRoot` + `StovetopRoot` + `LeafIndex`, added `AudioListenerComponent` to `Camera Object`, and confirmed clean Preview startup.
- **2026-12-07 05:52:** Visually inspected Interactive Preview and refined `DemoPillRoot` / chip spacing for SPECS FOV.
- **2026-12-07 06:07:** Ran all 7 LEAF scenarios serially in Preview after final edit — **7/7 succeeded** (`dc1-init-cleanly` through `dc7-demo-controls-speed-jump`).
- **2026-12-07 06:10:** Added [PANPULSE_2_GUIDE.md](PANPULSE_2_GUIDE.md) and finalized branch push.
- **2026-12-07 08:46:** Completed `PP-201` on `feat/PP-201-fov-uikit-typography`: added `RoundedRectBlendMode.Normal` + transparent culling, reframed for `SPECS 27` (`(0,-26,-95)`, `DemoPillRoot` `21.5×8.2 cm` at `(-13.5, 2.2, 13)`), shifted Prep circles to `x=12, 24, 36`, `z=13`, upgraded typography and icons. Verified `DC1` + `DC2` `succeeded`.
- **2026-12-07 09:06:** Completed `PP-202` on `feat/PP-202-cookware-thermal-flow`: fixed `rmv.setRenderOrder(...)` across all meshes (`2..30`), replaced interior grid bars with clean perimeter + corner ticks, added 3D sloped pan walls (`3.2 cm` / `3.8 cm`), ergonomic handles, and Zone C chamfered juice groove; upgraded `ThermalPan.graphShader` to a 5-stop perceptual thermal ramp + `30°` ticks + sear contour + `COMPLETE` cooling-ember state; added `FlowRibbon.graphShader`/`.mat` driving directional pulse ribbons and clockwise `0° → 360°` radial gaze-dwell ring. Verified `DC3` + `DC4` `succeeded`.
- **2026-12-07 09:29:** Completed `PP-203` on `feat/PP-203-safety-interactivity`: added `1x` unconfirmed-flip safety hold (`FLIP NOW! +0:XX`, `burnRisk=0.9`, `urgentSecondsRemaining=1.0`, suppressed auto-chime on `SEAR_SYNC → FLIP_BASTE`), added `PauseResumeButton` + `Cook Again ↺` (`replay.png`), wired SIK `Interactable` + `Motion.lspkg` scale springs on `PanBConfirmTarget`, `PrepCircleButter/Garlic/Thyme`, and `ZoneCConfirmTarget` layered above `HorizontalSurfaceAnchorPlane`, and verified `DC4`, `DC7`, and `DC8` `succeeded`. (Note: `IconSelector` failed to emit `pause.png` on disk, so `Pause` uses the `⏸ Pause` text glyph and `Resume` uses `play_arrow.png`.)
- **2026-12-07 09:39:** Completed `PP-204` on `feat/PP-204-device-readiness`: added `hitTestSession.start()/stop()` lifecycle + live IK hand raycast `SurfacePlacementReticle` in `PanPulseAnchorController.ts` (preserving `HorizontalSurfaceAnchorPlane` for Desktop Preview/`DC2`), moved audio setup to `OnStartEvent` with `spatialAudio.positionEffect` + `distanceEffect` (`minDistance=35, maxDistance=350`) and continuous `UrgentBurnAudioEmitter` position tracking in `PanPulseAudioController.ts`, fixed `> 90°` behind-camera horizontal chevron pinning + Pan A crimson / Pan B amber color coding + upright `PeripheralChevronBadge` (`PAN A · 4s`) in `PanPulseChevronController.ts`, and extended `DC5` (`succeeded`). Verified `DC5` + `DC2` `succeeded`.
- **2026-12-07 10:21:** Completed `PP-205` on `feat/PP-205-polish-metadata-readme`: deleted orphan root `Assets/ThermalPan.mat*`, `Assets/GlowUnlit.mat*`, `Assets/Empty.graphShader*`; updated `panpulse-specs.esproj` (`lensName: PanPulse 2.0`, `packageId: com.panpulse.specs`, `activationCamera: Rear`, custom skillet thermal icon `docs/panpulse-icon.png`); authored judge-ready root [README.md](../README.md) and updated [PANPULSE_2_GUIDE.md](PANPULSE_2_GUIDE.md); restored `.agents/skills/plan-lens`; ran full `RecompileTypeScriptTool`, `RunAndCollectLogsTool`, and serial **8/8 LEAF** (`dc1-init-cleanly` through `dc8-multi-zone-interaction`, all `succeeded`); stripped `AiPreviewAgent Handler` (`AgentInspectScript`) from `Assets/Scene.scene` before final save & merge to `main`.
- **2026-12-07 10:55:** Completed `PP-206` review & fixes on `fix/PP-206-judging-polish-fixes`: fixed fatal deferred `Probe.rayCast` bug in `PanPulseMain.ts` (`gazeHitLastCast`) so 1.5s clockwise gaze-dwell actually triggers; moved `DemoPillRoot` to `(-13.2, -7.2, 14.5)` and narrowed `HorizontalSurfaceAnchorPlane` (`220×76 cm` behind `z_local=+12`) to eliminate Pan A/B overlap AND raycast obstruction on `DemoPillRoot` (verified with `PreviewInteractTool` `Pinch`); rotated `PanAHandle3D` to front-left (`-10.5, 2.7, 10.5`); separated `PanBChipAnchor`/`SyncChipAnchor`/`PanAChipAnchor`; grouped pan/Zone C meshes for cohesive `Motion.lspkg` scale springs; generated crisp `512×512` `Assets/Icons/pause.png`; suppressed burn-tick alarm while paused and synced `PauseResumeButton` on `JumpToFlip`; added `WorldQueryModule` hand pinch fallback outside anchor plane; extended `DC8` to verify gaze-dwell & unpause regression (`8/8` LEAF `succeeded`), stripped `AiPreviewAgent`, and saved cleanly.

- **2026-12-07 11:12:** Completed `PP-207` polish on `fix/PP-207-thermal-shimmer-chip-spacing`: eliminated Pan A center Cartesian checkerboard in `Assets/Materials/ThermalPan.graphShader` (replaced `sin(x)*cos(y)` with 3-direction swirled thermal convection, widened/smoothed `0.85..1.00` sear core stop via `smoothstep`, reduced Step 3 shimmer amplitude), separated `SyncChipAnchor` (`-13.5, 3.5, -13.5`) & `PanAChipAnchor` (`3.5, 5.4, -13.5`) in `Assets/Scripts/PanPulseSceneBuilder.ts` for clean `SPECS 27` spacing, verified live `SEAR_SYNC` / `FLIP_BASTE` pixels, ran `RecompileTypeScriptTool` + serial `8/8` LEAF, stripped `AiPreviewAgent`, and merged cleanly to `main`.