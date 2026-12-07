import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {sleep} from "Leaf.lspkg/Utils/common/Utils"
import {PanPulseLeafInteractor} from "./PanPulseLeafInteractor"

@component
export class DC3_ThermalShaderScenario extends Scenario {
  async run(): Promise<void> {
    const interactor = new PanPulseLeafInteractor()
    await sleep(1500)

    const main = interactor.getMain()
    const state = main.getState()
    state.reset()
    await sleep(250)

    const thermal = main.getThermalController()!
    expect(thermal).not.toBeNull()

    // Stage 0: Preheat
    const uPreheat = thermal.getPanAThermalA()
    expect(uPreheat.x).toBeCloseTo(0, 1)
    expect(uPreheat.z).toBeCloseTo(0, 1)

    // Jump to Flip -> Stage 1 (Sear) with Burn-Risk > 0
    await interactor.tapControl("JumpToFlipButton")
    const uBurn = thermal.getPanAThermalA()
    expect(uBurn.x).toBeCloseTo(1, 1)
    expect(uBurn.z).toBeGreaterThan(0.05)

    // Advance to Flip & Baste (stage 2) then Rest (stage 3)
    await interactor.tapControl("NextStepButton")
    expect(thermal.getPanAThermalA().x).toBeCloseTo(2, 1)

    await interactor.tapControl("NextStepButton")
    expect(thermal.getPanAThermalA().x).toBeCloseTo(3, 1)
  }
}
