<p align="center">
  <img src="docs/panpulse-icon.png" alt="PanPulse 2.0 Icon" width="128" />
</p>

# PanPulse 2.0 — Spatial Thermal & Multi-Burner Conductor (SPECS)

**PanPulse 2.0** is a hands-free Spectacles (SPECS, Lens Studio 5.25.1) AR cooking conductor built for multi-burner stovetop choreography: **Pan-Seared Steak (Pan A, 26 cm)** + **Garlic-Butter Pan Sauce (Pan B, 20 cm)** + **Side Rest Board (Zone C, 28×20 cm)** + **1:1 Counter Prep Circles** (`Butter`, `Garlic`, `Thyme`).

> **Scope Discipline:** Strictly adheres to [devpost/design-brief.md](devpost/design-brief.md) — pure spatial thermal & multi-burner AR overlay (no voice commands, floating 2D recipe cards, or multi-recipe catalogs).

---

## Why It Belongs on Glasses

A phone displays abstract numbers off to the side of the stove, forces oily hands to tap a flat screen, and cannot sit simultaneously on Pan A, Pan B, and your prep counter. PanPulse 2.0:
- **Draws in the world at 1:1 scale:** Projects a 5-stop perceptual thermal heat-zone shader directly onto Pan A (`26 cm` flared skillet) and Pan B (`20 cm` saucepan) with `30°` radial burner ticks and an inner sear target contour.
- **Coordinates two burners + rest zone:** Connects Pan A ↔ Pan B via an animated **Spatial Sync Ribbon** (`Drop garlic in Xs`) and Pan A → Zone C via a directional **Cool Teal Transfer Arc**.
- **Protects your sear window hands-free:** At `1x` speed, holds `FLIP_BASTE` urgency (`FLIP NOW! +0:XX`, `burnRisk = 0.9`) until you confirm the flip via **1.5s clockwise radial gaze-dwell** or **air-pinch**, and fires an off-axis **Peripheral Directional Chevron** (`PAN A · Xs` / `PAN B · Xs`, horizontal left/right even at `180°` turn-around) plus **SpatialAudio** `positionEffect` + `distanceEffect` ticks (`35–350 cm`) when you look away.
- **Gets out of the way when you lean in:** Smoothly compacts rim status chips at `< 0.55m` camera proximity so the food stays 100% unobstructed.

---

## Spatial Architecture

```text
PanPulseRoot (Assets/Scene.scene)
├── PanPulseMain.ts               ── Orchestrator: lifecycle, 1.5s gaze-dwell raycast, <0.55m proximity
├── PanPulseState.ts              ── Pure TS state machine: 4 steps + COMPLETE, 1x/8x, Pause, safety hold
├── PanPulseSceneBuilder.ts       ── Real-scale cm stovetop (95×60cm) + SIK Interactables + Motion springs
├── PanPulseGeometry.ts           ── Procedural meshes: 3D pan walls, handles, chamfered Zone C, Bezier ribbons
├── PanPulseThermalController.ts  ── Drives ThermalPan.graphShader uniforms (5-stop ramp + burn flicker)
├── PanPulseChipsUI.ts            ── UIKit 4.0 rim chips (BlendMode.Normal, Z-separated, proximity fade)
├── PanPulseDemoPillUI.ts         ── Compact 21.5×8.7cm peripheral pill (Pause/Resume, 1x/8x, Jump, Next/Cook Again, Recenter)
├── PanPulseChevronController.ts  ── Head-referenced off-axis chevron + 180° horizontal clamp + HUD badge
├── PanPulseAudioController.ts    ── LowLatency SFX + SpatialAudio 1 Hz burn countdown ticks (OnStartEvent)
└── PanPulseAnchorController.ts   ── HorizontalSurfaceAnchorPlane (Preview) + WorldQueryModule reticle (Device)
```

---

## SPECS Preview Controls & 3-Minute Demo Flow

Open `panpulse-specs.esproj` in **Lens Studio 5.25.1+** with **Preview** set to **SPECS 27 (`Interactive`)**.
- **Move / Look:** `WASD` + `Q`/`E` to move/lean in, right-drag (or `Shift` + drag) to look around, click to air-pinch.
- **Recommended 3-Minute Demo Flow:**
  1. **Step 1 — Preheat & Oil Shimmer (`45s`):** Observe the `95×60 cm` stovetop framed cleanly inside the `~32° × 37°` SPECS waveguide (`StovetopRoot` at `(0, -26, -95)`), with the compact lower-left Demo Pill (`-13.2, -7.2, 14.5`) clear of Pan A and Pan B.
  2. **Accelerate & Sync (`1x / 8x Speed` + `Jump to Flip`):** Toggle `8x Speed`, tap `Jump to Flip` to enter the `< 10s` pre-flip sear window, or tap `Pan B` early to confirm garlic drop (`SIZZLE ✓`).
  3. **Look-Away Urgency (`< 10s` & `180°`):** Turn view away (`> 14°` or `180°`) from Pan A to trigger the color-coded **Peripheral Directional Chevron** (`PAN A · Xs`) and spatialized 1 Hz burn ticks.
  4. **Gaze-Dwell (`1.5s`) / Flip Confirmation:** Look back at Pan A for `1.5s` (clockwise `0° → 360°` radial fill) or air-pinch `PanAConfirmTarget` to clear the **3D Flip-Arc Arrow** and baste (`Butter` → `Garlic` → `Thyme` counter prep circles tap-to-check `✓`).
  5. **Proximity Declutter (`< 0.55m`):** Press `W` to lean inside `0.55m` of Pan A — rim chips compact smoothly into a thin non-occluding perimeter glow, then restore on `S`.
  6. **Rest & Cook Again (`Zone C`):** Advance to Step 4 (`REST_ZONE_C`), tap `ZoneCConfirmTarget` along the **Cool Teal Transfer Arc**, then use **`Cook Again ↺`** in `COMPLETE` to reset cleanly.

---

## Logic Proven vs. Feel Unproven

| Category | Verified / Unproven | Evidence |
| --- | --- | --- |
| **Scene Init & SPECS 27 Framing** | **Logic Proven** | `DC1` + `CapturePanelScreenshotTool` (`SPECS 27`), zero console errors |
| **Real-Scale Layout & Anchoring** | **Logic Proven** | `DC2` (`26 cm` Pan A, `20 cm` Pan B, `28×20 cm` Zone C, `12 cm` prep spacing, IK `RecenterStove`) |
| **5-Stop Thermal Shader & Flow Ribbons** | **Logic Proven** | `DC3` + `ThermalPan.graphShader` + `FlowRibbon.graphShader` |
| **4-Step Choreography, Flip Gate & Multi-Zone SIK** | **Logic Proven** | `DC4`, `DC7`, `DC8` (Pause/Resume, `1x` unconfirmed-flip hold, `1.5s` gaze-dwell confirm, Pan B/Prep/Zone C taps, `Cook Again ↺`) |
| **Peripheral Chevron (`180°`) & `SpatialAudio`** | **Logic Proven** | `DC5` (`positionEffect`, `distanceEffect`, `180°` horizontal pinning) |
| **Proximity Decluttering (`< 0.55m`)** | **Logic Proven** | `DC6` (lean-in opacity `< 0.35`, step-back `> 0.8`) |
| **Physical Kitchen Comfort & Steam/Oil Tracking** | **Feel Unproven** | Requires physical SPECS hardware over a live stove |
| **`WorldQueryModule` Depth Countertop Lock** | **Feel Unproven** | `hitTestSession.start()/stop()` + IK reticle implemented (`WorldQueryModule` is `@wearableOnly`) |
| **Real Thermal/IR Pan Sensing** | **Out of Scope** | Simulated timer-driven thermal states per [design-brief.md](devpost/design-brief.md) |

---

## Automated LEAF Verification (`8 / 8` Passing)

Run serially in Lens Studio **LEAF** panel (`Assets/Tests/LeafIndex.ts`):

| Scenario ID | Coverage | Status |
| --- | --- | --- |
| `dc1-init-cleanly` | Clean init & required scene hierarchy | ✅ `succeeded` |
| `dc2-anchor-layout` | Real-scale cm layout, anchor plane tap & IK reachability | ✅ `succeeded` |
| `dc3-thermal-shader` | `uThermalA` stage & burn-risk transitions | ✅ `succeeded` |
| `dc4-choreography-steps` | 4-step choreography, Flip-Arc Arrow & Transfer Arc | ✅ `succeeded` |
| `dc5-look-away-chevron-audio` | `45°` & `180°` horizontal chevron + `SpatialAudio` effects | ✅ `succeeded` |
| `dc6-proximity-compact` | `< 0.55m` rim chip compaction & restoration | ✅ `succeeded` |
| `dc7-demo-controls-speed-jump` | `1x / 8x Speed` toggle & `Jump to Flip` sequence | ✅ `succeeded` |
| `dc8-multi-zone-interaction` | Pause/Resume, overdue flip hold, Pan B / Prep / Zone C taps, `Cook Again ↺` | ✅ `succeeded` |

See [docs/WORKBOOK.md](docs/WORKBOOK.md) and [docs/PANPULSE_2_GUIDE.md](docs/PANPULSE_2_GUIDE.md) for engineering logs and detailed module docs.
