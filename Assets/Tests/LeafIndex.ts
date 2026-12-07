require("LensStudio:InternetModule")
import {scenariosIndex} from "Leaf.lspkg/Scenarios/decorator/ScenarioIndexDecorator"
import {ScenarioMetadata} from "Leaf.lspkg/Scenarios/scenario/ScenarioMetadata"
import {DC1_InitCleanlyScenario} from "./DC1_InitCleanlyScenario"
import {DC2_AnchorLayoutScenario} from "./DC2_AnchorLayoutScenario"
import {DC3_ThermalShaderScenario} from "./DC3_ThermalShaderScenario"
import {DC4_ChoreographyStepsScenario} from "./DC4_ChoreographyStepsScenario"
import {DC5_LookAwayChevronAudioScenario} from "./DC5_LookAwayChevronAudioScenario"
import {DC6_ProximityCompactScenario} from "./DC6_ProximityCompactScenario"
import {DC7_DemoControlsSpeedJumpScenario} from "./DC7_DemoControlsSpeedJumpScenario"
import {DC8_MultiZoneInteractionScenario} from "./DC8_MultiZoneInteractionScenario"

@component
export class LeafIndex extends BaseScriptComponent {
  @scenariosIndex
  static scenariosIndex: ScenarioMetadata[] = [
    {
      id: "dc1-init-cleanly",
      typename: DC1_InitCleanlyScenario.getTypeName(),
    },
    {
      id: "dc2-anchor-layout",
      typename: DC2_AnchorLayoutScenario.getTypeName(),
    },
    {
      id: "dc3-thermal-shader",
      typename: DC3_ThermalShaderScenario.getTypeName(),
    },
    {
      id: "dc4-choreography-steps",
      typename: DC4_ChoreographyStepsScenario.getTypeName(),
    },
    {
      id: "dc5-look-away-chevron-audio",
      typename: DC5_LookAwayChevronAudioScenario.getTypeName(),
    },
    {
      id: "dc6-proximity-compact",
      typename: DC6_ProximityCompactScenario.getTypeName(),
    },
    {
      id: "dc7-demo-controls-speed-jump",
      typename: DC7_DemoControlsSpeedJumpScenario.getTypeName(),
    },
    {
      id: "dc8-multi-zone-interaction",
      typename: DC8_MultiZoneInteractionScenario.getTypeName(),
    },
  ]
}
