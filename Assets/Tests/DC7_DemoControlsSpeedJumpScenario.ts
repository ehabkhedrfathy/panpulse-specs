import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {PanPulseDemoPillUI} from "../Scripts/PanPulseDemoPillUI"
import {PanPulseLeafInteractor} from "./PanPulseLeafInteractor"

@component
export class DC7_DemoControlsSpeedJumpScenario extends Scenario {
  async run(): Promise<void> {
    const interactor = new PanPulseLeafInteractor()
    await sleep(1500)

    const main = interactor.getMain()
    main.getState().reset()
    if (main.getState().getSpeedMultiplier() !== 1) {
      await interactor.tapControl("SpeedToggleButton")
    }

    const pillUI = findSceneObjectByName("DemoPillRoot")!.getComponent(PanPulseDemoPillUI.getTypeName()) as PanPulseDemoPillUI
    expect(pillUI.getSpeedLabelText().includes("1x")).toBe(true)

    // Toggle 1x -> 8x Speed
    await interactor.tapControl("SpeedToggleButton")
    expect(main.getState().getSpeedMultiplier()).toBe(8)
    expect(pillUI.getSpeedLabelText().includes("8x")).toBe(true)

    // Jump to Flip (<10s before flip) at 8x speed -> transitions into FLIP_BASTE within ~1.2s
    await interactor.tapControl("JumpToFlipButton")
    expect(main.getSnapshot().stepId).toBe("SEAR_SYNC")

    await sleep(1400)
    expect(main.getSnapshot().stepId).toBe("FLIP_BASTE")

    // Restore 1x speed
    await interactor.tapControl("SpeedToggleButton")
    expect(main.getState().getSpeedMultiplier()).toBe(1)
  }
}
