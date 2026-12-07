# PanPulse 2.0 — Engineering Workbook (Jira-Style Plan)

> **Project:** PanPulse 2.0 — Spatial Thermal & Multi-Burner Conductor (SPECS)
> **Brief:** [design-brief.md](../devpost/design-brief.md)
> **Active Branch:** `feat/PP-101-panpulse-core`
> **Target Platform:** Spectacles (Lens Studio 5.25.1, UIKit 4.0.0, InteractionKit 4.0.0, LEAF 4.0.1)

---

## Epic: `PP-100` — PanPulse 2.0 Multi-Burner Spatial Cooking Conductor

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

---

## Progress Log

- **2026-12-07 04:10:** Completed Phase 1 Research, created branch `feat/PP-101-panpulse-core`, initialized workbook.
- **2026-12-07 04:18:** Authored `Assets/Materials/ThermalPan.graphShader` and generated 44.1 kHz WAV SFX (`UiClick.wav`, `GazeLock.wav`, `StepComplete.wav`, `BurnTick.wav`).
- **2026-12-07 04:25:** Implemented modular TypeScript architecture under `Assets/Scripts/`; `verify-scripts.js` passed (`0 errors, 0 warnings, lifecycle_gate: passed`).
- **2026-12-07 05:48:** Bound `ThermalPan.mat` + `GlowUnlit.mat`, wired `PanPulseRoot` + `StovetopRoot` + `LeafIndex`, added `AudioListenerComponent` to `Camera Object`, and confirmed clean Preview startup.
- **2026-12-07 05:52:** Visually inspected Interactive Preview and refined `DemoPillRoot` / chip spacing for SPECS FOV.
- **2026-12-07 06:07:** Ran all 7 LEAF scenarios serially in Preview after final edit — **7/7 succeeded** (`dc1-init-cleanly` through `dc7-demo-controls-speed-jump`).
- **2026-12-07 06:10:** Added [PANPULSE_2_GUIDE.md](PANPULSE_2_GUIDE.md) and finalized branch push.
