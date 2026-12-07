import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {PanPulseLeafInteractor} from "./PanPulseLeafInteractor"

@component
export class DC1_InitCleanlyScenario extends Scenario {
  async run(): Promise<void> {
    const interactor = new PanPulseLeafInteractor()
    await sleep(1500)

    const main = interactor.getMain()
    const snap = main.getSnapshot()
    expect(snap.stepTitle.length).toBeGreaterThan(0)

    const requiredNames = [
      "StovetopRoot",
      "PanARoot",
      "PanBRoot",
      "ZoneCRoot",
      "PrepCircleButter",
      "PrepCircleGarlic",
      "PrepCircleThyme",
      "SpatialSyncRibbon",
      "DemoPillRoot",
    ]
    for (const name of requiredNames) {
      const obj = findSceneObjectByName(name)
      expect(obj).not.toBeNull()
      expect(obj!.enabled).toBe(true)
    }
  }
}
