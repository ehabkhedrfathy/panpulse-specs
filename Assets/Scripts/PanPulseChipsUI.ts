/**
 * PanPulseChipsUI — Spatial status chips & counter labels built with UIKit 4.0.
 *
 * Owns:
 * - PanARimChip (`HEAT 0:45`, `SEAR 0:12`, `FLIP!`, `REST ->`)
 * - PanBRimChip (`SAUCE IDLE`, `GARLIC 8s`, `REDUCE 0:30`)
 * - SyncCueChip (`Drop garlic in 8s`)
 * - ZoneCChip (`REST BOARD · 28x20cm`)
 * - PrepLabels (`Butter`, `Garlic`, `Thyme`)
 *
 * Supports proximity-aware compaction (< 0.55m): smoothly fades/compacts
 * Pan A / Pan B rim chips when the user leans close so food stays unobstructed,
 * and restores them cleanly when stepping back.
 */

import {ElementContent, TextAlignment} from "UIKit.lspkg/Scripts/Components/Content/ElementContent"
import {addContentToElement} from "UIKit.lspkg/Scripts/Components/Content/ElementContentFactory"
import {CanvasController} from "UIKit.lspkg/Scripts/Utility/CanvasController"
import {createChildSceneObjectWithParentLayer} from "UIKit.lspkg/Scripts/Utility/SceneUtilities"
import {RoundedRectBlendMode, RoundedRectangle} from "UIKit.lspkg/Scripts/Visuals/RoundedRectangle/RoundedRectangle"
import {CookingSnapshot} from "./PanPulseTypes"

interface ChipHandle {
  root: SceneObject
  backing: RoundedRectangle
  content: ElementContent
  baseScale: vec3
  opacity: number
}

@component
export class PanPulseChipsUI extends BaseScriptComponent {
  @ui.label('<span style="color: #60A5FA;">PanPulseChipsUI – Rim status chips & spatial labels</span>')
  @ui.separator

  @ui.label('<span style="color: #60A5FA;">Settings</span>')
  @ui.group_start("Settings")
  @input("vec4", "{0.05, 0.07, 0.11, 0.86}")
  @widget(new ColorWidget())
  @hint("Dark translucent pill backing for readable additive text")
  chipBackingColor: vec4

  @input("vec4", "{0.95, 0.98, 1.0, 1.0}")
  @widget(new ColorWidget())
  @hint("Primary light text color for status chips")
  chipTextColor: vec4
  @ui.group_end

  private panAChip: ChipHandle | null = null
  private panBChip: ChipHandle | null = null
  private syncChip: ChipHandle | null = null
  private zoneCChip: ChipHandle | null = null
  private prepButterChip: ChipHandle | null = null
  private prepGarlicChip: ChipHandle | null = null
  private prepThymeChip: ChipHandle | null = null

  private built: boolean = false

  public buildChips(anchors: {
    panAChipRoot: SceneObject
    panBChipRoot: SceneObject
    syncChipRoot: SceneObject
    zoneCChipRoot: SceneObject
    prepButterLabelRoot: SceneObject
    prepGarlicLabelRoot: SceneObject
    prepThymeLabelRoot: SceneObject
  }): void {
    if (this.built) {
      return
    }
    this.built = true

    this.panAChip = this.createChip(
      "PanARimChip",
      anchors.panAChipRoot,
      new vec2(13.6, 3.2),
      "HEAT 0:45",
      42,
      new vec4(1.0, 0.58, 0.18, 0.85)
    )
    this.panBChip = this.createChip(
      "PanBRimChip",
      anchors.panBChipRoot,
      new vec2(12.6, 3.0),
      "WARM PAN",
      38,
      new vec4(0.95, 0.76, 0.24, 0.8)
    )
    this.syncChip = this.createChip(
      "SyncCueChip",
      anchors.syncChipRoot,
      new vec2(15.8, 2.9),
      "Sync Ready",
      36,
      new vec4(0.32, 0.82, 1.0, 0.85)
    )
    this.zoneCChip = this.createChip(
      "ZoneCChip",
      anchors.zoneCChipRoot,
      new vec2(18.0, 3.2),
      "REST BOARD · 28×20cm",
      30,
      new vec4(0.18, 0.88, 0.78, 0.85)
    )
    this.prepButterChip = this.createChip(
      "PrepButterLabel",
      anchors.prepButterLabelRoot,
      new vec2(9.2, 2.4),
      "Butter",
      26,
      new vec4(0.96, 0.82, 0.34, 0.7)
    )
    this.prepGarlicChip = this.createChip(
      "PrepGarlicLabel",
      anchors.prepGarlicLabelRoot,
      new vec2(9.2, 2.4),
      "Garlic",
      26,
      new vec4(0.96, 0.82, 0.34, 0.7)
    )
    this.prepThymeChip = this.createChip(
      "PrepThymeLabel",
      anchors.prepThymeLabelRoot,
      new vec2(9.2, 2.4),
      "Thyme",
      26,
      new vec4(0.35, 0.92, 0.65, 0.7)
    )
  }

  private createChip(
    name: string,
    host: SceneObject,
    size: vec2,
    initialText: string,
    textSize: number,
    borderCol: vec4
  ): ChipHandle {
    new CanvasController(host).ensure(size)

    const bgObj = createChildSceneObjectWithParentLayer(`${name}Bg`, host)
    const rect = bgObj.createComponent(RoundedRectangle.getTypeName()) as RoundedRectangle
    rect.size = size
    rect.cornerRadius = size.y * 0.45
    rect.backgroundColor = this.chipBackingColor
    rect.border = true
    rect.borderSize = 0.1
    rect.borderColor = borderCol
    rect.blendMode = RoundedRectBlendMode.Normal
    rect.cullWhenTransparent = true
    rect.cullIncludesOpacity = true
    rect.initialize()

    const fgObj = createChildSceneObjectWithParentLayer(`${name}Label`, host)
    fgObj.getTransform().setLocalPosition(new vec3(0, 0, 0.2))
    const content = addContentToElement(fgObj, {
      text: initialText,
      textSize,
      textAlignment: TextAlignment.Center,
      sizeOverride: new vec2(size.x - 0.6, size.y - 0.3),
    })
    content.useTextColorOverride = true
    content.textColorOverride = this.chipTextColor

    return {
      root: host,
      backing: rect,
      content,
      baseScale: vec3.one(),
      opacity: 1.0,
    }
  }

  public updateFromSnapshot(snap: CookingSnapshot, cameraPos: vec3): void {
    if (!this.built) {
      return
    }
    if (this.panAChip) {
      this.panAChip.content.text = snap.panAChipText
      if (snap.urgentBurner === "panA") {
        this.panAChip.backing.borderColor = new vec4(1.0, 0.2, 0.16, 0.95)
      } else if (snap.stepId === "REST_ZONE_C" || snap.stepId === "COMPLETE") {
        this.panAChip.backing.borderColor = new vec4(0.18, 0.88, 0.78, 0.9)
      } else {
        this.panAChip.backing.borderColor = new vec4(1.0, 0.58, 0.18, 0.85)
      }
      this.faceCamera(this.panAChip.root, cameraPos)
    }

    if (this.panBChip) {
      this.panBChip.content.text = snap.panBChipText
      this.panBChip.backing.borderColor =
        snap.urgentBurner === "panB"
          ? new vec4(1.0, 0.28, 0.16, 0.95)
          : new vec4(0.95, 0.76, 0.24, 0.8)
      this.faceCamera(this.panBChip.root, cameraPos)
    }

    if (this.syncChip) {
      this.syncChip.content.text = snap.syncCueText
      const show = snap.showSyncRibbon && snap.stepId !== "PREHEAT" && snap.syncCueText.length > 0
      this.syncChip.root.enabled = show
      if (show) {
        this.faceCamera(this.syncChip.root, cameraPos)
      }
    }

    if (this.zoneCChip) {
      this.zoneCChip.content.text = snap.zoneCChipText
      const zoneCOpacity = snap.stepId === "REST_ZONE_C" || snap.stepId === "COMPLETE" ? 1.0 : 0.25
      this.zoneCChip.opacity = zoneCOpacity
      this.zoneCChip.backing.opacity = zoneCOpacity
      this.zoneCChip.content.opacity = zoneCOpacity
      this.faceCamera(this.zoneCChip.root, cameraPos)
    }

    this.updatePrepChip(this.prepButterChip, "Butter", snap.prepStates.butter, cameraPos)
    this.updatePrepChip(this.prepGarlicChip, "Garlic", snap.prepStates.garlic, cameraPos)
    this.updatePrepChip(this.prepThymeChip, "Thyme", snap.prepStates.thyme, cameraPos)
  }

  private updatePrepChip(
    chip: ChipHandle | null,
    baseLabel: string,
    state: string,
    cameraPos: vec3
  ): void {
    if (!chip) {
      return
    }
    chip.content.text = state === "done" ? `${baseLabel} ✓` : baseLabel
    const alpha = state === "pulse" ? 1.0 : state === "done" ? 0.38 : 0.65
    chip.backing.opacity = alpha
    chip.content.opacity = alpha
    this.faceCamera(chip.root, cameraPos)
  }

  /**
   * Smoothly compacts & fades rim chips when camera leans closer than 0.55m,
   * and restores them to full scale & opacity when stepping back.
   */
  public setProximityCompaction(panACompact01: number, panBCompact01: number): void {
    this.applyCompaction(this.panAChip, panACompact01)
    this.applyCompaction(this.panBChip, panBCompact01)
  }

  private applyCompaction(chip: ChipHandle | null, compact01: number): void {
    if (!chip) {
      return
    }
    const t = Math.max(0, Math.min(1, compact01))
    const opacity = 1.0 - t * 0.92
    const scale = 1.0 - t * 0.55
    chip.opacity = opacity
    chip.backing.opacity = opacity
    chip.content.opacity = opacity
    chip.root.getTransform().setLocalScale(new vec3(scale, scale, scale))
  }

  private faceCamera(obj: SceneObject, cameraPos: vec3): void {
    const pos = obj.getTransform().getWorldPosition()
    const toCam = cameraPos.sub(pos)
    if (toCam.length > 5) {
      // UIKit faces +Z toward viewer in local space
      obj.getTransform().setWorldRotation(quat.lookAt(toCam.normalize(), vec3.up()))
    }
  }

  public getPanAChipText(): string {
    return this.panAChip ? this.panAChip.content.text : ""
  }

  public getPanAChipOpacity(): number {
    return this.panAChip ? this.panAChip.opacity : 0
  }

  public getPanBChipOpacity(): number {
    return this.panBChip ? this.panBChip.opacity : 0
  }

  public getSyncCueText(): string {
    return this.syncChip ? this.syncChip.content.text : ""
  }
}
