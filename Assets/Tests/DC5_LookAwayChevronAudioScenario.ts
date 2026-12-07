import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {PanPulseLeafInteractor} from "./PanPulseLeafInteractor"

@component
export class DC5_LookAwayChevronAudioScenario extends Scenario {
  async run(): Promise<void> {
    const interactor = new PanPulseLeafInteractor()
    await sleep(1500)

    const main = interactor.getMain()
    const cam = findSceneObjectByName("Camera Object")!
    const camT = cam.getTransform()
    const origRot = camT.getWorldRotation()
    const deviceTracking = cam.getComponent("Component.DeviceTracking") as DeviceTracking | null
    const wasTrackingEnabled = deviceTracking ? deviceTracking.enabled : false

    try {
      if (deviceTracking) {
        deviceTracking.enabled = false
      }

      // Ensure 1x speed so <10s window stays active during look-away test
      if (main.getState().getSpeedMultiplier() !== 1) {
        await interactor.tapControl("SpeedToggleButton")
      }
      await interactor.tapControl("JumpToFlipButton")

      // Rotate camera 45 deg right away from Pan A
      camT.setWorldRotation(quat.fromEulerAngles(0, -0.8, 0))
      await sleep(400)

      expect(main.isChevronVisible()).toBe(true)
      const audioEmitter = findSceneObjectByName("UrgentBurnAudioEmitter")!
      const audioComp = audioEmitter.getComponent("Component.AudioComponent") as AudioComponent
      expect(audioComp).not.toBeNull()
      expect(audioComp.spatialAudio.enabled).toBe(true)
      expect(audioComp.spatialAudio.positionEffect.enabled).toBe(true)
      expect(audioComp.spatialAudio.distanceEffect.enabled).toBe(true)

      // 180 deg turn-around -> chevron pins horizontally left/right (never straight down)
      camT.setWorldRotation(quat.fromEulerAngles(0, Math.PI, 0))
      await sleep(400)
      expect(main.isChevronVisible()).toBe(true)
      const chevronPos = main.getChevronController().getChevronLocalPosition()
      expect(Math.abs(chevronPos.x)).toBeGreaterThan(Math.abs(chevronPos.y) * 2.0)

      // Look directly back at Pan A -> Peripheral Directional Chevron hides
      camT.setWorldRotation(quat.fromEulerAngles(-0.27, 0, 0))
      await sleep(400)
      expect(main.isChevronVisible()).toBe(false)
    } finally {
      camT.setWorldRotation(origRot)
      if (deviceTracking) {
        deviceTracking.enabled = wasTrackingEnabled
      }
    }
  }
}
