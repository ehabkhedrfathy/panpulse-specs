import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {PanPulseLeafInteractor} from "./PanPulseLeafInteractor"

@component
export class DC6_ProximityCompactScenario extends Scenario {
  async run(): Promise<void> {
    const interactor = new PanPulseLeafInteractor()
    await sleep(1500)

    const main = interactor.getMain()
    const cam = findSceneObjectByName("Camera Object")!
    const panA = findSceneObjectByName("PanAThermalDisc")!
    const camT = cam.getTransform()
    const origPos = camT.getWorldPosition()
    const deviceTracking = cam.getComponent("Component.DeviceTracking") as DeviceTracking | null
    const wasTrackingEnabled = deviceTracking ? deviceTracking.enabled : false

    try {
      if (deviceTracking) {
        deviceTracking.enabled = false
      }

      // Step back (> 0.55m): rim chip should be fully readable
      const panAPos = panA.getTransform().getWorldPosition()
      camT.setWorldPosition(panAPos.add(new vec3(0, 40, 85)))
      await sleep(600)
      expect(main.getPanAChipOpacity()).toBeGreaterThan(0.8)

      // Lean closer than 0.55m (~28cm): rim chip smoothly compacts
      camT.setWorldPosition(panAPos.add(new vec3(0, 18, 22)))
      await sleep(800)
      expect(main.getPanAChipOpacity()).toBeLessThan(0.35)

      // Step back again -> chip restores
      camT.setWorldPosition(panAPos.add(new vec3(0, 40, 85)))
      await sleep(800)
      expect(main.getPanAChipOpacity()).toBeGreaterThan(0.8)
    } finally {
      camT.setWorldPosition(origPos)
      if (deviceTracking) {
        deviceTracking.enabled = wasTrackingEnabled
      }
    }
  }
}
