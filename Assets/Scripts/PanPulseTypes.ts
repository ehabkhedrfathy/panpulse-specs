/**
 * PanPulseTypes — Shared domain types and schedule constants for PanPulse 2.0.
 *
 * Pure TypeScript definitions with zero Lens Studio scene dependencies.
 */

export type CookingStepId =
  | "PREHEAT"
  | "SEAR_SYNC"
  | "FLIP_BASTE"
  | "REST_ZONE_C"
  | "COMPLETE"

export type PrepItemId = "butter" | "garlic" | "thyme"

export type PrepCueState = "idle" | "pulse" | "done"

export type UrgentBurner = "none" | "panA" | "panB"

export interface ThermalShaderState {
  stage: number // 0=Preheat, 1=Sear, 2=Flip/Baste, 3=Rest
  progress: number // 0..1
  burnRisk: number // 0..1
  centerHeat: number // 0..1
  rimHeat: number // 0..1
  pulseBoost: number // 0..1
}

export interface CookingSnapshot {
  stepIndex: number
  stepId: CookingStepId
  stepTitle: string
  stepTimeRemainingSec: number
  stepDurationSec: number
  stepProgress: number
  speedMultiplier: number
  isPaused: boolean
  overdueFlipSec: number
  flipConfirmed: boolean
  panBConfirmed: boolean
  zoneCConfirmed: boolean
  panAChipText: string
  panBChipText: string
  syncCueText: string
  zoneCChipText: string
  panAThermal: ThermalShaderState
  panBThermal: ThermalShaderState
  showSyncRibbon: boolean
  syncRibbonHighlight: number
  showTransferArc: boolean
  showFlipArrow: boolean
  prepStates: Record<PrepItemId, PrepCueState>
  urgentBurner: UrgentBurner
  urgentSecondsRemaining: number
}

export interface StepDefinition {
  id: CookingStepId
  title: string
  durationSec: number
  shaderStage: number
}

export const COOKING_STEPS: StepDefinition[] = [
  {id: "PREHEAT", title: "1. Preheat & Oil Shimmer", durationSec: 45, shaderStage: 0},
  {id: "SEAR_SYNC", title: "2. Sear Side A + Sync Pan B", durationSec: 90, shaderStage: 1},
  {id: "FLIP_BASTE", title: "3. Flip & Baste", durationSec: 60, shaderStage: 2},
  {id: "REST_ZONE_C", title: "4. Rest Off Heat", durationSec: 30, shaderStage: 3},
  {id: "COMPLETE", title: "Plating Ready", durationSec: 0, shaderStage: 4},
]

export function formatMmSs(totalSeconds: number): string {
  const clamped = Math.max(0, Math.ceil(totalSeconds))
  const mins = Math.floor(clamped / 60)
  const secs = clamped % 60
  const secStr = secs < 10 ? `0${secs}` : `${secs}`
  return `${mins}:${secStr}`
}
