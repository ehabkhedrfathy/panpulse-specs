import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {sleep} from "Leaf.lspkg/Utils/common/Utils"
import {PanPulseLeafInteractor} from "./PanPulseLeafInteractor"

@component
export class DC4_ChoreographyStepsScenario extends Scenario {
  async run(): Promise<void> {
    const interactor = new PanPulseLeafInteractor()
    await sleep(1500)

    const main = interactor.getMain()
    main.getState().reset()
    await sleep(250)

    expect(main.getSnapshot().stepId).toBe("PREHEAT")
    expect(main.isFlipArrowVisible()).toBe(false)

    // Step 1 -> Step 2 (SEAR_SYNC)
    await interactor.tapControl("NextStepButton")
    expect(main.getSnapshot().stepId).toBe("SEAR_SYNC")

    // Step 2 -> Step 3 (FLIP_BASTE): 3D Flip-Arc Arrow shows & Butter circle pulses
    await interactor.tapControl("NextStepButton")
    const snapFlip = main.getSnapshot()
    expect(snapFlip.stepId).toBe("FLIP_BASTE")
    expect(main.isFlipArrowVisible()).toBe(true)
    expect(snapFlip.prepStates.butter).toBe("pulse")

    // Pinch PanAConfirmTarget to confirm flip -> hides 3D Flip-Arc Arrow
    await interactor.tapControl("PanAConfirmTarget")
    expect(main.getSnapshot().flipConfirmed).toBe(true)
    expect(main.isFlipArrowVisible()).toBe(false)

    // Confirm again advances to Step 4 (REST_ZONE_C) & shows Transfer Arc
    await interactor.tapControl("PanAConfirmTarget")
    expect(main.getSnapshot().stepId).toBe("REST_ZONE_C")
    expect(main.isTransferArcVisible()).toBe(true)
  }
}
