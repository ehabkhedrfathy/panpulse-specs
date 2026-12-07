import {createIKInteractor} from "Leaf.lspkg/Interactors/interactor/ik/visualizer/BitmojiAvatar"
import {findInteractablesByName} from "Leaf.lspkg/Interactors/InteractableUtils"
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {PanPulseAnchorController} from "../Scripts/PanPulseAnchorController"
import {PanPulseLeafInteractor} from "./PanPulseLeafInteractor"

@component
export class DC2_AnchorLayoutScenario extends Scenario {
  async run(): Promise<void> {
    const interactor = new PanPulseLeafInteractor()
    await sleep(1500)

    // Verify exact real-world cm offsets relative to StovetopRoot
    const panB = findSceneObjectByName("PanBRoot")!
    const panBPos = panB.getTransform().getLocalPosition()
    expect(panBPos.x).toBeCloseTo(-18, 1)
    expect(panBPos.z).toBeCloseTo(-28, 1)

    const zoneC = findSceneObjectByName("ZoneCRoot")!
    const zoneCPos = zoneC.getTransform().getLocalPosition()
    expect(zoneCPos.x).toBeCloseTo(34, 1)

    const butter = findSceneObjectByName("PrepCircleButter")!
    const garlic = findSceneObjectByName("PrepCircleGarlic")!
    const thyme = findSceneObjectByName("PrepCircleThyme")!
    expect(garlic.getTransform().getLocalPosition().x - butter.getTransform().getLocalPosition().x).toBeCloseTo(12, 1)
    expect(thyme.getTransform().getLocalPosition().x - garlic.getTransform().getLocalPosition().x).toBeCloseTo(12, 1)

    const anchorObj = findSceneObjectByName("AnchorController")!
    const anchorCtrl = anchorObj.getComponent(PanPulseAnchorController.getTypeName()) as PanPulseAnchorController
    const beforeCount = anchorCtrl.getAnchorCount()

    // Tap horizontal anchor plane and Recenter Stove via IK reachability check
    await interactor.tapControl("HorizontalSurfaceAnchorPlane")
    expect(anchorCtrl.getAnchorCount()).toBeGreaterThan(beforeCount)

    const ik = createIKInteractor()
    const recenterBtn = findInteractablesByName("RecenterStoveButton", undefined, true)[0]
    expect(recenterBtn).not.toBeNull()
    await ik.trigger(recenterBtn)
    await sleep(400)
    expect(anchorCtrl.getAnchorCount()).toBeGreaterThan(beforeCount + 1)
  }
}
