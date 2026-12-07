/**
 * PanPulseMain — Main orchestrator for PanPulse 2.0 (SPECS).
 *
 * Owns:
 * - Lifecycle wiring (onAwake -> OnStartEvent) and input validation
 * - Driving PanPulseState, thermal shaders, gaze-dwell (1.5s) confirmation,
 *   proximity compaction (< 0.55m), peripheral directional chevron, and
 *   spatialized 5-second countdown audio.
 *
 * Delegates scene construction to PanPulseSceneBuilder and UI rendering to
 * PanPulseDemoPillUI and PanPulseChipsUI.
 */

import {PanPulseAnchorController} from "./PanPulseAnchorController"
import {PanPulseAudioController} from "./PanPulseAudioController"
import {PanPulseChevronController} from "./PanPulseChevronController"
import {PanPulseChipsUI} from "./PanPulseChipsUI"
import {PanPulseDemoPillUI} from "./PanPulseDemoPillUI"
import {BuiltStovetopHandles, buildStovetopScene} from "./PanPulseSceneBuilder"
import {PanPulseState} from "./PanPulseState"
import {PanPulseThermalController} from "./PanPulseThermalController"
import {CookingSnapshot, PrepCueState} from "./PanPulseTypes"

@component
export class PanPulseMain extends BaseScriptComponent {
  @ui.label('<span style="color: #60A5FA;">PanPulseMain – Spatial Thermal & Multi-Burner Conductor</span>')
  @ui.separator

  @ui.label('<span style="color: #60A5FA;">References</span>')
  @ui.group_start("References")
  @input
  @hint("Scene main Camera Object for gaze-dwell, proximity <0.55m, and HUD chevron")
  cameraObject!: SceneObject

  @input
  @hint("Root SceneObject holding the real-scale stovetop & counter stand-in")
  stovetopRoot!: SceneObject

  @input
  @hint("UIKit 4.0 Compact Peripheral Demo Pill controller")
  demoPillUI!: PanPulseDemoPillUI

  @input
  @hint("UIKit 4.0 spatial rim status chips & prep labels controller")
  chipsUI!: PanPulseChipsUI

  @input
  @hint("Audio controller for UI cues and spatial 5-second burn ticks")
  audioController!: PanPulseAudioController

  @input
  @hint("Head-referenced Peripheral Directional Chevron controller")
  chevronController!: PanPulseChevronController

  @input
  @hint("Horizontal surface anchoring & Recenter Stove controller")
  anchorController!: PanPulseAnchorController

  @input
  @hint("Custom GLSL thermal shader material (Assets/Materials/ThermalPan.mat)")
  thermalBaseMaterial!: Material

  @input
  @hint("Base unlit translucent material for luminous lines, arcs, and rings")
  unlitBaseMaterial!: Material
  @ui.group_end

  @ui.separator
  @ui.label('<span style="color: #60A5FA;">Settings</span>')
  @ui.group_start("Settings")
  @input
  @hint("Gaze-dwell hold time in seconds over Pan A confirm target (default 1.5s)")
  @widget(new SliderWidget(0.5, 3.0, 0.1))
  gazeDwellSeconds: number = 1.5

  @input
  @hint("Proximity distance in meters below which rim status chips compact (default 0.55m)")
  @widget(new SliderWidget(0.3, 0.9, 0.05))
  proximityCompactMeters: number = 0.55

  @input
  @hint("Show physics collider wireframes for hit-zone inspection")
  debugColliders: boolean = false
  @ui.group_end

  private state = new PanPulseState()
  private handles: BuiltStovetopHandles | null = null
  private probe: ReturnType<typeof Physics.createGlobalProbe> | null = null

  private gazeTimerSec: number = 0
  private gazeWasLocked: boolean = false
  private gazeHitLastCast: boolean = false
  private panACompactSmooth: number = 0
  private panBCompactSmooth: number = 0
  private lastStepIndex: number = -1
  private lastIsPaused: boolean = false
  private animTime: number = 0
  private started: boolean = false

  onAwake(): void {
    if (
      !this.cameraObject ||
      !this.stovetopRoot ||
      !this.demoPillUI ||
      !this.chipsUI ||
      !this.audioController ||
      !this.chevronController ||
      !this.anchorController ||
      !this.thermalBaseMaterial ||
      !this.unlitBaseMaterial
    ) {
      print("PanPulseMain: required @input not wired. Check Scene Inspector wiring.")
      return
    }

    this.probe = Physics.createGlobalProbe()
    this.createEvent("OnStartEvent").bind(() => this.onStart())
    this.createEvent("UpdateEvent").bind((ev) => this.onUpdate(ev.getDeltaTime()))
  }

  private onStart(): void {
    if (this.started) {
      return
    }
    this.started = true

    this.handles = buildStovetopScene(
      this.stovetopRoot,
      this.demoPillUI,
      this.chipsUI,
      this.thermalBaseMaterial,
      this.unlitBaseMaterial
    )

    this.handles.panAConfirmInteractable.onTriggerEnd.add(() => {
      const res = this.state.confirmActiveTarget()
      this.gazeTimerSec = 0
      this.audioController.playStepComplete()
      this.pushSnapshot(0)
      print(`PanPulse2: Pan A confirm target pinched (${res.action})`)
    })

    this.handles.panBConfirmInteractable.onTriggerEnd.add(() => {
      if (this.state.confirmPanB()) {
        this.audioController.playClick()
        this.pushSnapshot(0)
        print("PanPulse2: Pan B garlic drop confirmed")
      }
    })

    this.handles.prepButterInteractable.onTriggerEnd.add(() => {
      if (this.state.confirmPrepItem("butter")) {
        this.audioController.playClick()
        this.pushSnapshot(0)
        print("PanPulse2: Prep Butter checked off")
      }
    })

    this.handles.prepGarlicInteractable.onTriggerEnd.add(() => {
      if (this.state.confirmPrepItem("garlic")) {
        this.audioController.playClick()
        this.pushSnapshot(0)
        print("PanPulse2: Prep Garlic checked off")
      }
    })

    this.handles.prepThymeInteractable.onTriggerEnd.add(() => {
      if (this.state.confirmPrepItem("thyme")) {
        this.audioController.playClick()
        this.pushSnapshot(0)
        print("PanPulse2: Prep Thyme checked off")
      }
    })

    this.handles.zoneCConfirmInteractable.onTriggerEnd.add(() => {
      if (this.state.confirmZoneC()) {
        this.audioController.playStepComplete()
        this.pushSnapshot(0)
        print("PanPulse2: Zone C transfer confirmed")
      }
    })

    this.chevronController.initVisual(this.cameraObject, this.unlitBaseMaterial)
    this.anchorController.initAnchor(
      this.stovetopRoot,
      this.cameraObject,
      this.unlitBaseMaterial,
      () => {
        this.audioController.playClick()
      }
    )

    this.demoPillUI.onToggleSpeed.add(() => {
      const mult = this.state.toggleSpeed()
      this.demoPillUI.setSpeedMultiplier(mult)
      this.audioController.playClick()
      print(`PanPulse2: Speed toggled to ${mult}x`)
    })

    this.demoPillUI.onJumpToFlip.add(() => {
      this.state.jumpToFlip()
      this.demoPillUI.setPaused(false)
      this.audioController.playClick()
      this.pushSnapshot(0)
      print("PanPulse2: Jump to Flip triggered (<10s pre-flip window)")
    })

    this.demoPillUI.onNextStep.add(() => {
      this.state.nextStep()
      this.audioController.playStepComplete()
      this.pushSnapshot(0)
      print(`PanPulse2: Advanced to step ${this.state.getStepId()}`)
    })

    this.demoPillUI.onRecenterStove.add(() => {
      this.anchorController.recenterStove()
      this.audioController.playClick()
      print("PanPulse2: Stovetop recentered")
    })

    this.demoPillUI.onTogglePause.add(() => {
      const paused = this.state.togglePause()
      this.demoPillUI.setPaused(paused)
      this.audioController.playClick()
      this.pushSnapshot(0)
      print(`PanPulse2: Cooking ${paused ? "paused" : "resumed"}`)
    })

    if (this.debugColliders) {
      this.setColliderDebugAll(this.getSceneObject(), true)
    }

    this.pushSnapshot(0)
    print("PanPulseMain: Initialized cleanly for SPECS Preview.")
  }

  private onUpdate(dt: number): void {
    if (!this.started) {
      return
    }
    this.animTime += dt
    const tickRes = this.state.tickWithReason(dt)
    if (tickRes.stepChanged && !tickRes.suppressCompleteChime) {
      this.audioController.playStepComplete()
    }
    this.updateGazeDwell(dt)
    this.pushSnapshot(dt)
  }

  private updateGazeDwell(dt: number): void {
    if (!this.probe || !this.handles || isNull(this.handles.panAConfirmObj)) {
      return
    }
    const camT = this.cameraObject.getTransform()
    const origin = camT.getWorldPosition()
    const end = origin.add(camT.back.uniformScale(220))

    // Probe.rayCast resolves asynchronously after Update (before LateUpdate),
    // so we consume the previous cast result here and schedule the next cast.
    const hitPanA = this.gazeHitLastCast
    const targetObj = this.handles.panAConfirmObj
    this.probe.rayCast(origin, end, (hit) => {
      this.gazeHitLastCast = !!(hit && hit.collider && hit.collider.getSceneObject() === targetObj)
    })

    if (hitPanA) {
      this.gazeTimerSec += dt
      const frac = Math.min(1, this.gazeTimerSec / Math.max(0.2, this.gazeDwellSeconds))
      this.handles.gazeFillMat.mainPass.uFlowColor = new vec4(0.25, 0.96, 0.72, 0.28 + 0.68 * frac)
      this.handles.gazeFillMat.mainPass.uFlowParams = new vec4(0.0, frac, 1.0, 1.0)

      if (!this.gazeWasLocked && frac > 0.2) {
        this.gazeWasLocked = true
        this.audioController.playGazeLock()
      }
      if (this.gazeTimerSec >= this.gazeDwellSeconds) {
        this.gazeTimerSec = 0
        this.gazeWasLocked = false
        this.gazeHitLastCast = false
        this.state.confirmActiveTarget()
        this.audioController.playStepComplete()
        print("PanPulse2: Gaze-dwell 1.5s confirmed active target")
      }
    } else {
      this.gazeTimerSec = Math.max(0, this.gazeTimerSec - dt * 2.5)
      if (this.gazeTimerSec <= 0.01) {
        this.gazeWasLocked = false
      }
      const frac = Math.min(1, this.gazeTimerSec / Math.max(0.2, this.gazeDwellSeconds))
      this.handles.gazeFillMat.mainPass.uFlowColor = new vec4(0.25, 0.96, 0.72, frac > 0.01 ? 0.5 : 0.0)
      this.handles.gazeFillMat.mainPass.uFlowParams = new vec4(0.0, frac, 1.0, 1.0)
    }
  }

  private pushSnapshot(dt: number): void {
    if (!this.handles) {
      return
    }
    const snap = this.state.getSnapshot()
    const camPos = this.cameraObject.getTransform().getWorldPosition()

    const panAPos = this.handles.panAVisualObj.getTransform().getWorldPosition()
    const panBPos = this.handles.panBVisualObj.getTransform().getWorldPosition()

    const distAM = camPos.distance(panAPos) / 100.0
    const distBM = camPos.distance(panBPos) / 100.0
    const targetACompact = distAM < this.proximityCompactMeters ? 1.0 : 0.0
    const targetBCompact = distBM < this.proximityCompactMeters ? 1.0 : 0.0
    const lerpRate = dt > 0 ? Math.min(1, dt * 8.0) : 1.0
    this.panACompactSmooth += (targetACompact - this.panACompactSmooth) * lerpRate
    this.panBCompactSmooth += (targetBCompact - this.panBCompactSmooth) * lerpRate

    this.handles.thermalCtrl.apply(
      snap.panAThermal,
      snap.panBThermal,
      this.panACompactSmooth,
      this.panBCompactSmooth
    )

    this.chipsUI.updateFromSnapshot(snap, camPos)
    this.chipsUI.setProximityCompaction(this.panACompactSmooth, this.panBCompactSmooth)

    if (snap.stepIndex !== this.lastStepIndex || snap.isPaused !== this.lastIsPaused) {
      this.lastStepIndex = snap.stepIndex
      this.lastIsPaused = snap.isPaused
      this.demoPillUI.setStepLabel(snap.stepTitle)
      this.demoPillUI.setSpeedMultiplier(snap.speedMultiplier)
      this.demoPillUI.setPaused(snap.isPaused)
      this.demoPillUI.setIsComplete(snap.stepId === "COMPLETE")
    }

    const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 4.0)
    const syncAlpha = snap.showSyncRibbon ? 0.35 + snap.syncRibbonHighlight * (0.45 + 0.2 * pulse) : 0.1
    this.handles.syncRibbonMat.mainPass.uFlowColor = new vec4(0.32, 0.85, 1.0, syncAlpha)
    this.handles.syncRibbonMat.mainPass.uFlowParams = new vec4(
      1.2 + snap.syncRibbonHighlight * 0.8,
      1.0,
      0.0,
      snap.syncRibbonHighlight
    )

    this.handles.transferArcObj.enabled = snap.showTransferArc
    if (snap.showTransferArc) {
      this.handles.transferArcMat.mainPass.uFlowColor = new vec4(0.18, 0.95, 0.84, 0.85 + 0.15 * pulse)
      this.handles.transferArcMat.mainPass.uFlowParams = new vec4(2.1, 1.0, 0.0, 0.9)
    }
    this.handles.zoneCBoardMat.mainPass.baseColor = new vec4(
      0.18,
      0.88,
      0.78,
      snap.showTransferArc ? 0.92 : 0.35
    )

    this.handles.flipArrowObj.enabled = snap.showFlipArrow
    if (snap.showFlipArrow) {
      const bobY = 8.0 + 1.8 * Math.sin(this.animTime * 4.5)
      this.handles.flipArrowObj.getTransform().setLocalPosition(new vec3(0, bobY, 0))
    }

    this.applyPrepCircleVisual(this.handles.prepButterMat, snap.prepStates.butter, new vec4(1.0, 0.84, 0.24, 1))
    this.applyPrepCircleVisual(this.handles.prepGarlicMat, snap.prepStates.garlic, new vec4(1.0, 0.92, 0.65, 1))
    this.applyPrepCircleVisual(this.handles.prepThymeMat, snap.prepStates.thyme, new vec4(0.32, 0.95, 0.58, 1))

    const urgentPos =
      snap.urgentBurner === "panA"
        ? panAPos
        : snap.urgentBurner === "panB"
          ? panBPos
          : null

    const lookingAway = this.chevronController.updateDirection(
      dt,
      this.cameraObject,
      snap.urgentBurner,
      urgentPos,
      snap.urgentSecondsRemaining
    )
    const isOverdueFlip = snap.stepId === "FLIP_BASTE" && !snap.flipConfirmed && snap.urgentBurner === "panA"
    this.audioController.updateBurnTick(
      snap.isPaused ? null : urgentPos,
      snap.urgentSecondsRemaining,
      lookingAway && !snap.isPaused,
      dt,
      isOverdueFlip
    )
  }

  private applyPrepCircleVisual(mat: Material, state: PrepCueState, baseColor: vec4): void {
    const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 6.0)
    const alpha = state === "pulse" ? 0.55 + 0.45 * pulse : state === "done" ? 0.18 : 0.32
    mat.mainPass.baseColor = new vec4(baseColor.x, baseColor.y, baseColor.z, alpha)
  }

  public getSnapshot(): CookingSnapshot {
    return this.state.getSnapshot()
  }

  public getState(): PanPulseState {
    return this.state
  }

  public getThermalController(): PanPulseThermalController | null {
    return this.handles ? this.handles.thermalCtrl : null
  }

  public isFlipArrowVisible(): boolean {
    return this.handles ? this.handles.flipArrowObj.enabled : false
  }

  public isTransferArcVisible(): boolean {
    return this.handles ? this.handles.transferArcObj.enabled : false
  }

  public isChevronVisible(): boolean {
    return this.chevronController.isChevronVisible()
  }

  public getChevronController(): PanPulseChevronController {
    return this.chevronController
  }

  public getPanAChipOpacity(): number {
    return this.chipsUI.getPanAChipOpacity()
  }

  public getGazeFillParams(): vec4 {
    return this.handles ? (this.handles.gazeFillMat.mainPass.uFlowParams as vec4) : vec4.zero()
  }

  private setColliderDebugAll(obj: SceneObject, enable: boolean): void {
    const c = obj.getComponent("Physics.ColliderComponent") as ColliderComponent | null
    if (c) c.debugDrawEnabled = enable
    const b = obj.getComponent("Physics.BodyComponent") as ColliderComponent | null
    if (b) b.debugDrawEnabled = enable
    for (let i = 0; i < obj.getChildrenCount(); i++) {
      this.setColliderDebugAll(obj.getChild(i), enable)
    }
  }
}
