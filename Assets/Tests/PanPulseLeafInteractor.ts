import {DefaultLeafInteractor} from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor"
import {findInteractablesByName} from "Leaf.lspkg/Interactors/InteractableUtils"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {PanPulseMain} from "../Scripts/PanPulseMain"

export class PanPulseLeafInteractor extends DefaultLeafInteractor {
  async tapControl(name: string): Promise<void> {
    const matches = findInteractablesByName(name, undefined, true)
    if (!matches || matches.length === 0) {
      throw new Error(`Interactable "${name}" not found or not enabled`)
    }
    await this.trigger(matches[0])
    await sleep(300)
  }

  getMain(): PanPulseMain {
    const root = findSceneObjectByName("PanPulseRoot")
    if (!root) {
      throw new Error("PanPulseRoot not found in scene")
    }
    const main = root.getComponent(PanPulseMain.getTypeName()) as PanPulseMain
    if (!main) {
      throw new Error("PanPulseMain component not found on PanPulseRoot")
    }
    return main
  }
}
