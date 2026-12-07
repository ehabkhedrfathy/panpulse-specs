/**
 * PanPulseState — Pure TypeScript two-burner choreography state machine.
 *
 * Owns step progression, 1x/8x demo speed multiplier, Jump-to-Flip shortcut,
 * flip confirmation, Pan B garlic-butter sync countdown, prep circle schedule,
 * and burn-risk / urgency calculation (< 10s remaining).
 *
 * Must remain pure logic with no scene-graph or UIKit dependencies.
 */

import {
  COOKING_STEPS,
  CookingSnapshot,
  CookingStepId,
  PrepCueState,
  PrepItemId,
  ThermalShaderState,
  UrgentBurner,
  formatMmSs,
} from "./PanPulseTypes"

const URGENCY_WINDOW_SEC = 10
const GARLIC_DROP_END_REMAINING_SEC = 12
const GARLIC_DROP_START_REMAINING_SEC = 22

export class PanPulseState {
  private stepIndex: number = 0
  private timeRemainingSec: number = COOKING_STEPS[0].durationSec
  private speedMultiplier: number = 1
  private isPaused: boolean = false
  private flipConfirmed: boolean = false
  private overdueFlipSec: number = 0
  private panBConfirmed: boolean = false
  private zoneCConfirmed: boolean = false
  private prepDoneOverrides: Record<PrepItemId, boolean> = {
    butter: false,
    garlic: false,
    thyme: false,
  }
  private pulseClock: number = 0

  public reset(): void {
    this.stepIndex = 0
    this.timeRemainingSec = COOKING_STEPS[0].durationSec
    this.isPaused = false
    this.flipConfirmed = false
    this.overdueFlipSec = 0
    this.panBConfirmed = false
    this.zoneCConfirmed = false
    this.prepDoneOverrides = {butter: false, garlic: false, thyme: false}
    this.pulseClock = 0
  }

  public getIsPaused(): boolean {
    return this.isPaused
  }

  public togglePause(): boolean {
    this.isPaused = !this.isPaused
    return this.isPaused
  }

  public setPaused(paused: boolean): void {
    this.isPaused = paused
  }

  public getSpeedMultiplier(): number {
    return this.speedMultiplier
  }

  public toggleSpeed(): number {
    this.speedMultiplier = this.speedMultiplier === 1 ? 8 : 1
    return this.speedMultiplier
  }

  public setSpeedMultiplier(multiplier: number): void {
    this.speedMultiplier = multiplier >= 4 ? 8 : 1
  }

  public getStepIndex(): number {
    return this.stepIndex
  }

  public getStepId(): CookingStepId {
    return COOKING_STEPS[this.stepIndex].id
  }

  /**
   * Jumps directly into the critical < 10s pre-flip window of Step 2 (SEAR_SYNC)
   * so burn-risk, peripheral chevron, spatial ticks, and Flip transition can
   * be demonstrated and tested reliably in Preview.
   */
  public jumpToFlip(): void {
    this.stepIndex = 1 // SEAR_SYNC
    this.timeRemainingSec = 8.0
    this.isPaused = false
    this.flipConfirmed = false
    this.overdueFlipSec = 0
    this.panBConfirmed = false
    this.zoneCConfirmed = false
  }

  /**
   * Advances cleanly to the next choreography step (wrapping COMPLETE -> PREHEAT).
   */
  public nextStep(): void {
    if (this.stepIndex >= COOKING_STEPS.length - 1) {
      this.reset()
      return
    }
    this.stepIndex += 1
    this.timeRemainingSec = COOKING_STEPS[this.stepIndex].durationSec
    this.flipConfirmed = false
    this.overdueFlipSec = 0
    const nextId = COOKING_STEPS[this.stepIndex].id
    if (nextId === "PREHEAT" || nextId === "REST_ZONE_C") {
      this.zoneCConfirmed = false
    }
  }

  /**
   * Confirms Pan B garlic-butter drop early during Step 2 (SEAR_SYNC).
   */
  public confirmPanB(): boolean {
    if (this.getStepId() === "SEAR_SYNC" && !this.panBConfirmed) {
      this.panBConfirmed = true
      return true
    }
    return false
  }

  /**
   * Checks off a counter prep circle (`butter`, `garlic`, `thyme`).
   */
  public confirmPrepItem(item: PrepItemId): boolean {
    if (!this.prepDoneOverrides[item]) {
      this.prepDoneOverrides[item] = true
      return true
    }
    return false
  }

  /**
   * Confirms steak transfer onto Zone C rest board during Step 4 (REST_ZONE_C).
   */
  public confirmZoneC(): boolean {
    if (this.getStepId() === "REST_ZONE_C" && !this.zoneCConfirmed) {
      this.zoneCConfirmed = true
      return true
    }
    return false
  }

  /**
   * Called by gaze-dwell (1.5s) or air-pinch on Pan A's active confirm target.
   * In Step 3 (FLIP_BASTE) before flip confirmation, confirms the flip (hiding
   * the 3D Flip-Arc Arrow); otherwise advances to the next step.
   */
  public confirmActiveTarget(): {action: "flip_confirmed" | "step_advanced"} {
    const stepId = this.getStepId()
    if (stepId === "FLIP_BASTE" && !this.flipConfirmed) {
      this.flipConfirmed = true
      this.overdueFlipSec = 0
      return {action: "flip_confirmed"}
    }
    this.nextStep()
    return {action: "step_advanced"}
  }

  public tickWithReason(dtSec: number): {stepChanged: boolean; suppressCompleteChime: boolean} {
    if (dtSec <= 0 || this.isPaused) {
      return {stepChanged: false, suppressCompleteChime: false}
    }
    this.pulseClock += dtSec
    const def = COOKING_STEPS[this.stepIndex]
    if (def.durationSec <= 0) {
      return {stepChanged: false, suppressCompleteChime: false}
    }

    // Real-cooking safety gate: at 1x speed in FLIP_BASTE before flip confirmation,
    // hold the 60s baste & prep schedule countdown and increment overdueFlipSec
    // so burn-risk, chevron, and spatial audio ticks stay active until confirmed.
    // 8x speed auto-flows cleanly for accelerated demos & DC7.
    if (def.id === "FLIP_BASTE" && !this.flipConfirmed && this.speedMultiplier === 1) {
      this.overdueFlipSec += dtSec
      return {stepChanged: false, suppressCompleteChime: false}
    }

    const prevId = def.id
    this.timeRemainingSec -= dtSec * this.speedMultiplier
    if (this.timeRemainingSec <= 0) {
      this.nextStep()
      const nextId = COOKING_STEPS[this.stepIndex].id
      const suppressCompleteChime = prevId === "SEAR_SYNC" && nextId === "FLIP_BASTE"
      return {stepChanged: true, suppressCompleteChime}
    }
    return {stepChanged: false, suppressCompleteChime: false}
  }

  public tick(dtSec: number): boolean {
    return this.tickWithReason(dtSec).stepChanged
  }

  public getSnapshot(): CookingSnapshot {
    const def = COOKING_STEPS[this.stepIndex]
    const duration = def.durationSec
    const remaining = Math.max(0, this.timeRemainingSec)
    const progress = duration > 0 ? Math.min(1, Math.max(0, 1 - remaining / duration)) : 1

    const pulseWave = 0.5 + 0.5 * Math.sin(this.pulseClock * 4.0)

    let panAChipText = ""
    let panBChipText = "SAUCE IDLE"
    let syncCueText = ""
    let zoneCChipText = "REST BOARD · 28×20cm"

    let urgentBurner: UrgentBurner = "none"
    let urgentSecondsRemaining = 999

    let showSyncRibbon = false
    let syncRibbonHighlight = 0.2
    let showTransferArc = false
    let showFlipArrow = false

    const prepStates: Record<PrepItemId, PrepCueState> = {
      butter: "idle",
      garlic: "idle",
      thyme: "idle",
    }

    // Default thermal values
    const panAThermal: ThermalShaderState = {
      stage: def.shaderStage,
      progress,
      burnRisk: 0,
      centerHeat: 0.5,
      rimHeat: 0.35,
      pulseBoost: 0,
    }

    const panBThermal: ThermalShaderState = {
      stage: def.shaderStage,
      progress,
      burnRisk: 0,
      centerHeat: 0.35,
      rimHeat: 0.25,
      pulseBoost: 0,
    }

    if (def.id === "PREHEAT") {
      panAChipText = `HEAT ${formatMmSs(remaining)}`
      panBChipText = "WARM PAN"
      syncCueText = "Sync Ready"
      showSyncRibbon = true
      syncRibbonHighlight = 0.25
      panAThermal.centerHeat = 0.35 + 0.5 * progress
      panAThermal.rimHeat = 0.2 + 0.35 * progress
      panBThermal.centerHeat = 0.25 + 0.25 * progress
      panBThermal.rimHeat = 0.15 + 0.2 * progress
    } else if (def.id === "SEAR_SYNC") {
      showSyncRibbon = true
      syncRibbonHighlight = 0.85
      panAThermal.centerHeat = 0.92
      panAThermal.rimHeat = 0.62

      // Pan B aromatics garlic-drop sync window
      if (this.panBConfirmed || remaining <= GARLIC_DROP_END_REMAINING_SEC) {
        syncCueText = "Garlic sizzling · Ready to flip"
        panBChipText = "SIZZLE ✓"
        prepStates.butter = "pulse"
      } else {
        const dropSec = Math.ceil(remaining - GARLIC_DROP_END_REMAINING_SEC)
        syncCueText = `Drop garlic in ${dropSec}s`
        panBChipText = `GARLIC ${dropSec}s`
        if (dropSec < URGENCY_WINDOW_SEC) {
          urgentBurner = "panB"
          urgentSecondsRemaining = remaining - GARLIC_DROP_END_REMAINING_SEC
          panBThermal.burnRisk = ((URGENCY_WINDOW_SEC - dropSec) / URGENCY_WINDOW_SEC) * 0.45
          panBThermal.pulseBoost = pulseWave
        }
      }

      // Pan A sear-to-burn urgency (< 10s remaining)
      if (remaining < URGENCY_WINDOW_SEC) {
        const burnRisk = Math.min(1, Math.max(0, (URGENCY_WINDOW_SEC - remaining) / URGENCY_WINDOW_SEC))
        panAThermal.burnRisk = burnRisk
        panAThermal.pulseBoost = pulseWave
        panAChipText = `FLIP! ${formatMmSs(remaining)}`
        urgentBurner = "panA"
        urgentSecondsRemaining = remaining
      } else {
        panAChipText = `SEAR ${formatMmSs(remaining)}`
      }

      panBThermal.centerHeat = 0.55 + 0.3 * progress
      panBThermal.rimHeat = 0.42 + 0.25 * progress
    } else if (def.id === "FLIP_BASTE") {
      showSyncRibbon = true
      syncRibbonHighlight = 0.7
      showFlipArrow = !this.flipConfirmed
      const overdueActive = !this.flipConfirmed && (this.overdueFlipSec > 0 || this.speedMultiplier === 1)
      if (!this.flipConfirmed && this.speedMultiplier === 1) {
        const elapsedFloor = Math.floor(this.overdueFlipSec)
        const mins = Math.floor(elapsedFloor / 60)
        const secs = elapsedFloor % 60
        const secStr = secs < 10 ? `0${secs}` : `${secs}`
        panAChipText = `FLIP NOW! +${mins}:${secStr}`
      } else {
        panAChipText = this.flipConfirmed ? `BASTE ${formatMmSs(remaining)}` : "FLIP!"
      }
      panBChipText = "SIMMER SAUCE"
      syncCueText = this.flipConfirmed ? "Baste butter & herbs" : "Flip steak now"

      // Scheduled ingredient pulses across the 60s baste window
      if (progress < 0.34) {
        prepStates.butter = "pulse"
        prepStates.garlic = "idle"
        prepStates.thyme = "idle"
      } else if (progress < 0.67) {
        prepStates.butter = "done"
        prepStates.garlic = "pulse"
        prepStates.thyme = "idle"
      } else {
        prepStates.butter = "done"
        prepStates.garlic = "done"
        prepStates.thyme = "pulse"
      }

      if (overdueActive) {
        panAThermal.burnRisk = 0.9
        panAThermal.pulseBoost = pulseWave
        urgentBurner = "panA"
        urgentSecondsRemaining = 1.0
      } else if (remaining < URGENCY_WINDOW_SEC) {
        panAThermal.burnRisk = ((URGENCY_WINDOW_SEC - remaining) / URGENCY_WINDOW_SEC) * 0.75
        panAThermal.pulseBoost = pulseWave
        urgentBurner = "panA"
        urgentSecondsRemaining = remaining
      }

      panAThermal.centerHeat = 0.9
      panAThermal.rimHeat = 0.75
      panBThermal.centerHeat = 0.78
      panBThermal.rimHeat = 0.58
    } else if (def.id === "REST_ZONE_C") {
      panAChipText = this.zoneCConfirmed ? "TRANSFERRED ✓" : "REST →"
      panBChipText = `REDUCE ${formatMmSs(remaining)}`
      syncCueText = this.zoneCConfirmed ? "Resting on Zone C" : "Move steak → Zone C"
      zoneCChipText = this.zoneCConfirmed ? `RESTING ✓ ${formatMmSs(remaining)}` : `RESTING ${formatMmSs(remaining)}`
      showSyncRibbon = true
      syncRibbonHighlight = 0.55
      showTransferArc = true
      prepStates.butter = "done"
      prepStates.garlic = "done"
      prepStates.thyme = "done"

      panAThermal.centerHeat = 0.65 * (1 - progress * 0.75)
      panAThermal.rimHeat = 0.4 * (1 - progress * 0.65)
      panBThermal.centerHeat = 0.68
      panBThermal.rimHeat = 0.5
    } else {
      panAChipText = "DONE ✓"
      panBChipText = "GLOSSY ✓"
      syncCueText = "Ready to plate"
      zoneCChipText = "RESTED · SLICE ✓"
      showTransferArc = true
      prepStates.butter = "done"
      prepStates.garlic = "done"
      prepStates.thyme = "done"
      panAThermal.centerHeat = 0.2
      panAThermal.rimHeat = 0.15
      panBThermal.centerHeat = 0.35
      panBThermal.rimHeat = 0.25
    }

    if (this.prepDoneOverrides.butter) prepStates.butter = "done"
    if (this.prepDoneOverrides.garlic) prepStates.garlic = "done"
    if (this.prepDoneOverrides.thyme) prepStates.thyme = "done"

    return {
      stepIndex: this.stepIndex,
      stepId: def.id,
      stepTitle: def.title,
      stepTimeRemainingSec: remaining,
      stepDurationSec: duration,
      stepProgress: progress,
      speedMultiplier: this.speedMultiplier,
      isPaused: this.isPaused,
      overdueFlipSec: this.overdueFlipSec,
      flipConfirmed: this.flipConfirmed,
      panBConfirmed: this.panBConfirmed,
      zoneCConfirmed: this.zoneCConfirmed,
      panAChipText,
      panBChipText,
      syncCueText,
      zoneCChipText,
      panAThermal,
      panBThermal,
      showSyncRibbon,
      syncRibbonHighlight,
      showTransferArc,
      showFlipArrow,
      prepStates,
      urgentBurner,
      urgentSecondsRemaining,
    }
  }
}
