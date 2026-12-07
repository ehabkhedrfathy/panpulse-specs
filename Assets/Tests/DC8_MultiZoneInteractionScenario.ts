import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {PanPulseAnchorController} from "../Scripts/PanPulseAnchorController"
import {PanPulseDemoPillUI} from "../Scripts/PanPulseDemoPillUI"
import {PanPulseLeafInteractor} from "./PanPulseLeafInteractor"

@component
export class DC8_MultiZoneInteractionScenario extends Scenario {
  async run(): Promise<void> {
    const interactor = new PanPulseLeafInteractor()
    await sleep(1500)

    const main = interactor.getMain()
    const state = main.getState()
    state.reset()
    if (state.getSpeedMultiplier() !== 1) {
      await interactor.tapControl("SpeedToggleButton")
    }

    const anchorObj = findSceneObjectByName("AnchorController")!
    const anchorCtrl = anchorObj.getComponent(PanPulseAnchorController.getTypeName()) as PanPulseAnchorController
    const pillUI = findSceneObjectByName("DemoPillRoot")!.getComponent(PanPulseDemoPillUI.getTypeName()) as PanPulseDemoPillUI

    // 1. Pause / Resume holds timer cleanly
    await interactor.tapControl("PauseResumeButton")
    expect(state.getIsPaused()).toBe(true)
    expect(pillUI.getPauseLabelText()).toBe("Resume")
    const pausedTimeA = main.getSnapshot().stepTimeRemainingSec
    await sleep(600)
    const pausedTimeB = main.getSnapshot().stepTimeRemainingSec
    expect(Math.abs(pausedTimeA - pausedTimeB)).toBeLessThan(0.05)

    await interactor.tapControl("PauseResumeButton")
    expect(state.getIsPaused()).toBe(false)
    expect(pillUI.getPauseLabelText()).toBe("Pause")

    // 2. Multi-zone taps in SEAR_SYNC (Pan B + Prep Circles) without moving stove
    await interactor.tapControl("NextStepButton")
    expect(main.getSnapshot().stepId).toBe("SEAR_SYNC")

    // Regression: pausing in SEAR_SYNC then tapping JumpToFlip must unpause & restore "Pause" label
    await interactor.tapControl("PauseResumeButton")
    expect(state.getIsPaused()).toBe(true)
    expect(pillUI.getPauseLabelText()).toBe("Resume")
    await interactor.tapControl("JumpToFlipButton")
    expect(state.getIsPaused()).toBe(false)
    expect(pillUI.getPauseLabelText()).toBe("Pause")

    const anchorCountBefore = anchorCtrl.getAnchorCount()
    await interactor.tapControl("PanBConfirmTarget")
    expect(main.getSnapshot().panBConfirmed).toBe(true)
    expect(main.getSnapshot().panBChipText).toBe("SIZZLE ✓")
    expect(anchorCtrl.getAnchorCount()).toBe(anchorCountBefore)

    await interactor.tapControl("PrepCircleButter")
    await interactor.tapControl("PrepCircleGarlic")
    await interactor.tapControl("PrepCircleThyme")
    const snapPrep = main.getSnapshot()
    expect(snapPrep.prepStates.butter).toBe("done")
    expect(snapPrep.prepStates.garlic).toBe("done")
    expect(snapPrep.prepStates.thyme).toBe("done")
    expect(anchorCtrl.getAnchorCount()).toBe(anchorCountBefore)

    // 3. Unconfirmed-flip urgency hold in FLIP_BASTE at 1x speed
    await interactor.tapControl("NextStepButton")
    expect(main.getSnapshot().stepId).toBe("FLIP_BASTE")
    await sleep(1200)
    const snapOverdue = main.getSnapshot()
    expect(snapOverdue.stepId).toBe("FLIP_BASTE")
    expect(snapOverdue.flipConfirmed).toBe(false)
    expect(snapOverdue.overdueFlipSec).toBeGreaterThan(0.5)
    expect(snapOverdue.panAChipText.includes("FLIP NOW! +0:")).toBe(true)
    expect(snapOverdue.urgentBurner).toBe("panA")
    expect(snapOverdue.panAThermal.burnRisk).toBeCloseTo(0.9, 1)
    expect(snapOverdue.urgentSecondsRemaining).toBeCloseTo(1.0, 1)

    // Confirm flip via 1.5s gaze-dwell over PanAConfirmTarget -> advances radial fill & clears urgency
    const cam = findSceneObjectByName("Camera Object")!
    const camT = cam.getTransform()
    const origPos = camT.getWorldPosition()
    const origRot = camT.getWorldRotation()
    const deviceTracking = cam.getComponent("Component.DeviceTracking") as DeviceTracking | null
    const wasTrackingEnabled = deviceTracking ? deviceTracking.enabled : false
    try {
      if (deviceTracking) {
        deviceTracking.enabled = false
      }
      const panAConfirm = findSceneObjectByName("PanAConfirmTarget")!
      const targetPos = panAConfirm.getTransform().getWorldPosition()
      camT.setWorldPosition(targetPos.add(new vec3(0, 35, 75)))
      const dir = targetPos.sub(camT.getWorldPosition()).normalize()
      camT.setWorldRotation(quat.lookAt(dir.uniformScale(-1), vec3.up()))
      await sleep(750)
      expect(main.getGazeFillParams().y).toBeGreaterThan(0.25)
      await sleep(1050)
      expect(main.getSnapshot().flipConfirmed).toBe(true)
      expect(main.isFlipArrowVisible()).toBe(false)
    } finally {
      camT.setWorldPosition(origPos)
      camT.setWorldRotation(origRot)
      if (deviceTracking) {
        deviceTracking.enabled = wasTrackingEnabled
      }
    }

    // 4. Zone C tap in REST_ZONE_C without moving stove
    await interactor.tapControl("NextStepButton")
    expect(main.getSnapshot().stepId).toBe("REST_ZONE_C")
    await interactor.tapControl("ZoneCConfirmTarget")
    expect(main.getSnapshot().zoneCConfirmed).toBe(true)
    expect(anchorCtrl.getAnchorCount()).toBe(anchorCountBefore)

    // 5. Cook Again relabel in COMPLETE -> wraps to PREHEAT on tap
    await interactor.tapControl("NextStepButton")
    expect(main.getSnapshot().stepId).toBe("COMPLETE")
    await sleep(200)
    expect(pillUI.getNextStepLabelText()).toBe("Cook Again ↺")
    await interactor.tapControl("NextStepButton")
    expect(main.getSnapshot().stepId).toBe("PREHEAT")
  }
}
