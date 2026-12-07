/**
 * PanPulseDemoPillUI — Compact Peripheral Demo Pill (UIKit 4.0, ~24 x 8.5 cm).
 *
 * Anchored at the front-left corner of the counter so it never occludes Pan A or Pan B.
 * Passive view: renders step/speed state via setters and emits Event<void> user intents:
 * - onToggleSpeed (1x / 8x Speed)
 * - onJumpToFlip (Jump to Flip)
 * - onNextStep (Next Step)
 * - onRecenterStove (Recenter Stove)
 */

import Event, {PublicApi} from "InteractionKit.lspkg/Utils/Event"
import {Button} from "UIKit.lspkg/Scripts/Components/Button/Button"
import {ElementContent, TextAlignment} from "UIKit.lspkg/Scripts/Components/Content/ElementContent"
import {addContentToElement} from "UIKit.lspkg/Scripts/Components/Content/ElementContentFactory"
import {FlexItem} from "UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexItem"
import {FlexLayout} from "UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexLayout"
import {FlexAlign, FlexDirection, FlexJustify} from "UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexTypes"
import {CanvasController} from "UIKit.lspkg/Scripts/Utility/CanvasController"
import {createChildSceneObjectWithParentLayer} from "UIKit.lspkg/Scripts/Utility/SceneUtilities"
import {RoundedRectBlendMode, RoundedRectangle} from "UIKit.lspkg/Scripts/Visuals/RoundedRectangle/RoundedRectangle"

@component
export class PanPulseDemoPillUI extends BaseScriptComponent {
  @ui.label('<span style="color: #60A5FA;">PanPulseDemoPillUI – Compact peripheral control bar</span>')
  @ui.separator

  @ui.label('<span style="color: #60A5FA;">Settings</span>')
  @ui.group_start("Settings")
  @input("vec4", "{0.06, 0.08, 0.12, 0.88}")
  @widget(new ColorWidget())
  @hint("Dark translucent backing color for additive display readability")
  backingColor: vec4

  @input("vec4", "{0.22, 0.72, 0.96, 0.75}")
  @widget(new ColorWidget())
  @hint("Accent border color around the compact demo pill")
  borderColor: vec4
  @ui.group_end

  private toggleSpeedEvent = new Event<void>()
  private jumpToFlipEvent = new Event<void>()
  private nextStepEvent = new Event<void>()
  private recenterStoveEvent = new Event<void>()
  private togglePauseEvent = new Event<void>()

  public readonly onToggleSpeed: PublicApi<void> = this.toggleSpeedEvent.publicApi()
  public readonly onJumpToFlip: PublicApi<void> = this.jumpToFlipEvent.publicApi()
  public readonly onNextStep: PublicApi<void> = this.nextStepEvent.publicApi()
  public readonly onRecenterStove: PublicApi<void> = this.recenterStoveEvent.publicApi()
  public readonly onTogglePause: PublicApi<void> = this.togglePauseEvent.publicApi()

  private speedContent: ElementContent | null = null
  private stepHeaderContent: ElementContent | null = null
  private pauseContent: ElementContent | null = null
  private nextStepContent: ElementContent | null = null
  private nextStepIcon: Texture | null = null
  private replayIcon: Texture | null = null
  private playIcon: Texture | null = null
  private pauseIcon: Texture | null = null
  private initialized: boolean = false

  onAwake(): void {
    this.buildUI()
  }

  private buildUI(): void {
    if (this.initialized) {
      return
    }
    this.initialized = true

    const root = this.getSceneObject()
    const panelSize = new vec2(21.5, 8.7)
    new CanvasController(root).ensure(panelSize)

    const speedIcon = requireAsset("../Icons/speed.png") as Texture
    const flipIcon = requireAsset("../Icons/skip_next.png") as Texture
    const nextIcon = requireAsset("../Icons/arrow_forward.png") as Texture
    const recenterIcon = requireAsset("../Icons/my_location.png") as Texture
    this.playIcon = requireAsset("../Icons/play_arrow.png") as Texture
    this.pauseIcon = requireAsset("../Icons/pause.png") as Texture
    this.replayIcon = requireAsset("../Icons/replay.png") as Texture
    this.nextStepIcon = nextIcon

    // Layer 0: Dark translucent rounded pill backing
    const bgObj = createChildSceneObjectWithParentLayer("DemoPillBacking", root)
    const bgRect = bgObj.createComponent(RoundedRectangle.getTypeName()) as RoundedRectangle
    bgRect.size = panelSize
    bgRect.cornerRadius = 1.3
    bgRect.backgroundColor = this.backingColor
    bgRect.border = true
    bgRect.borderSize = 0.12
    bgRect.borderColor = this.borderColor
    bgRect.blendMode = RoundedRectBlendMode.Normal
    bgRect.cullWhenTransparent = true
    bgRect.cullIncludesOpacity = true
    bgRect.initialize()

    // Layer 1 (+Z = +0.35): Flex column separated from backing so buttons (depth 0.25) never z-fight
    const fgObj = createChildSceneObjectWithParentLayer("DemoPillForeground", root)
    fgObj.getTransform().setLocalPosition(new vec3(0, 0, 0.35))

    const col = fgObj.createComponent(FlexLayout.getTypeName()) as FlexLayout
    col.direction = FlexDirection.Column
    col.width = 20.1
    col.height = 7.9
    col.justifyContent = FlexJustify.SpaceBetween
    col.alignItems = FlexAlign.Stretch
    col.rowGap = 0.35

    // Header row: current step title + compact Pause/Resume button
    const headerRowObj = createChildSceneObjectWithParentLayer("DemoPillHeaderRow", fgObj)
    const headerRowItem = headerRowObj.createComponent(FlexItem.getTypeName()) as FlexItem
    headerRowItem.overrideHeight = 1.9
    headerRowItem.flexShrink = 0
    const headerRow = headerRowObj.createComponent(FlexLayout.getTypeName()) as FlexLayout
    headerRow.direction = FlexDirection.Row
    headerRow.width = 20.1
    headerRow.height = 1.9
    headerRow.justifyContent = FlexJustify.SpaceBetween
    headerRow.alignItems = FlexAlign.Center
    headerRow.columnGap = 0.4

    const headerObj = createChildSceneObjectWithParentLayer("DemoPillHeader", headerRowObj)
    const headerItem = headerObj.createComponent(FlexItem.getTypeName()) as FlexItem
    headerItem.overrideWidth = 14.3
    headerItem.overrideHeight = 1.8
    headerItem.flexShrink = 0
    this.stepHeaderContent = addContentToElement(headerObj, {
      text: "1. Preheat & Oil Shimmer",
      textSize: 34,
      textAlignment: TextAlignment.Left,
      sizeOverride: new vec2(14.3, 1.8),
    })
    this.stepHeaderContent.useTextColorOverride = true
    this.stepHeaderContent.textColorOverride = new vec4(0.75, 0.92, 1.0, 1.0)

    const pauseBtnObj = createChildSceneObjectWithParentLayer("PauseResumeButton", headerRowObj)
    const pauseItem = pauseBtnObj.createComponent(FlexItem.getTypeName()) as FlexItem
    pauseItem.overrideWidth = 5.4
    pauseItem.overrideHeight = 1.9
    pauseItem.flexShrink = 0
    const pauseBtn = pauseBtnObj.createComponent(Button.getTypeName()) as Button
    pauseBtn.setVariant({theme: "System3", shape: "Capsule", style: "Secondary"})
    pauseBtn.size = new vec3(5.4, 1.9, 0.25)
    pauseBtn.initialize()
    this.pauseContent = addContentToElement(pauseBtnObj, {
      text: "Pause",
      leadingIcon: this.pauseIcon,
      textSize: 33,
      textAlignment: TextAlignment.Center,
      sizeOverride: new vec2(5.0, 1.7),
    })
    this.pauseContent.leadingIconSize = 1.25
    this.pauseContent.useTextColorOverride = true
    this.pauseContent.textColorOverride = new vec4(0.96, 0.98, 1.0, 1.0)
    pauseBtn.onTriggerUp.add(() => {
      this.togglePauseEvent.invoke()
    })
    headerRow.refreshChildren()

    // Row 1: 1x / 8x Speed + Jump to Flip
    const row1 = this.createButtonRow("DemoRowTop", fgObj)
    const speedBtn = this.createPillButton("SpeedToggleButton", row1, "1x Speed", speedIcon, () => {
      this.toggleSpeedEvent.invoke()
    })
    this.speedContent = speedBtn.content
    this.createPillButton("JumpToFlipButton", row1, "Jump to Flip", flipIcon, () => {
      this.jumpToFlipEvent.invoke()
    })

    // Row 2: Next Step (or Cook Again) + Recenter Stove
    const row2 = this.createButtonRow("DemoRowBottom", fgObj)
    const nextBtn = this.createPillButton("NextStepButton", row2, "Next Step", nextIcon, () => {
      this.nextStepEvent.invoke()
    })
    this.nextStepContent = nextBtn.content
    this.createPillButton("RecenterStoveButton", row2, "Recenter Stove", recenterIcon, () => {
      this.recenterStoveEvent.invoke()
    })

    row1.getComponent(FlexLayout.getTypeName()).refreshChildren()
    row2.getComponent(FlexLayout.getTypeName()).refreshChildren()
    col.refreshChildren()
  }

  private createButtonRow(name: string, parent: SceneObject): SceneObject {
    const rowObj = createChildSceneObjectWithParentLayer(name, parent)
    const rowItem = rowObj.createComponent(FlexItem.getTypeName()) as FlexItem
    rowItem.overrideHeight = 2.7
    rowItem.flexShrink = 0

    const row = rowObj.createComponent(FlexLayout.getTypeName()) as FlexLayout
    row.direction = FlexDirection.Row
    row.width = 20.1
    row.height = 2.7
    row.justifyContent = FlexJustify.SpaceBetween
    row.alignItems = FlexAlign.Center
    row.columnGap = 0.5
    return rowObj
  }

  private createPillButton(
    name: string,
    parent: SceneObject,
    label: string,
    icon: Texture,
    onTap: () => void
  ): {button: Button; content: ElementContent} {
    const btnWidth = 9.8
    const btnHeight = 2.7
    const btnObj = createChildSceneObjectWithParentLayer(name, parent)
    const item = btnObj.createComponent(FlexItem.getTypeName()) as FlexItem
    item.overrideWidth = btnWidth
    item.overrideHeight = btnHeight
    item.flexShrink = 0

    const button = btnObj.createComponent(Button.getTypeName()) as Button
    button.setVariant({theme: "System3", shape: "Capsule", style: "Secondary"})
    button.size = new vec3(btnWidth, btnHeight, 0.25)
    button.initialize()

    const content = addContentToElement(btnObj, {
      text: label,
      leadingIcon: icon,
      textSize: 36,
      textAlignment: TextAlignment.Center,
      sizeOverride: new vec2(btnWidth - 0.5, btnHeight - 0.2),
    })
    content.leadingIconSize = 1.6
    content.useTextColorOverride = true
    content.textColorOverride = new vec4(0.96, 0.98, 1.0, 1.0)

    button.onTriggerUp.add(onTap)
    return {button, content}
  }

  public setSpeedMultiplier(multiplier: number): void {
    if (this.speedContent && !isNull(this.speedContent)) {
      this.speedContent.text = multiplier >= 4 ? "8x Speed (ON)" : "1x Speed"
    }
  }

  public setStepLabel(title: string): void {
    if (this.stepHeaderContent && !isNull(this.stepHeaderContent)) {
      this.stepHeaderContent.text = title
    }
  }

  public setPaused(paused: boolean): void {
    if (this.pauseContent && !isNull(this.pauseContent)) {
      this.pauseContent.text = paused ? "Resume" : "Pause"
      const icon = paused ? this.playIcon : this.pauseIcon
      if (icon) {
        this.pauseContent.leadingIcon = icon
        this.pauseContent.leadingIconSize = 1.25
      } else {
        this.pauseContent.leadingIcon = null
      }
    }
  }

  public setIsComplete(isComplete: boolean): void {
    if (this.nextStepContent && !isNull(this.nextStepContent)) {
      this.nextStepContent.text = isComplete ? "Cook Again ↺" : "Next Step"
      const icon = isComplete ? this.replayIcon : this.nextStepIcon
      if (icon) {
        this.nextStepContent.leadingIcon = icon
        this.nextStepContent.leadingIconSize = 1.6
      }
    }
  }

  public getSpeedLabelText(): string {
    return this.speedContent ? this.speedContent.text : ""
  }

  public getStepHeaderText(): string {
    return this.stepHeaderContent ? this.stepHeaderContent.text : ""
  }

  public getPauseLabelText(): string {
    return this.pauseContent ? this.pauseContent.text : ""
  }

  public getNextStepLabelText(): string {
    return this.nextStepContent ? this.nextStepContent.text : ""
  }
}
