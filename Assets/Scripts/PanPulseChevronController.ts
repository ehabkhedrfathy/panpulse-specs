/**
 * PanPulseChevronController — Head-referenced off-axis Peripheral Directional Chevron.
 *
 * Appears inside the safe edge of the Spectacles view (~10-12 deg off center)
 * pointing toward an urgent pan (< 10s before flip/burn) whenever the user turns
 * their gaze away from that pan. Never blocks the center of vision.
 */

import {ElementContent, TextAlignment} from "UIKit.lspkg/Scripts/Components/Content/ElementContent"
import {addContentToElement} from "UIKit.lspkg/Scripts/Components/Content/ElementContentFactory"
import {CanvasController} from "UIKit.lspkg/Scripts/Utility/CanvasController"
import {createChildSceneObjectWithParentLayer} from "UIKit.lspkg/Scripts/Utility/SceneUtilities"
import {RoundedRectBlendMode, RoundedRectangle} from "UIKit.lspkg/Scripts/Visuals/RoundedRectangle/RoundedRectangle"
import {buildChevronMesh, cloneMaterial} from "./PanPulseGeometry"
import {UrgentBurner} from "./PanPulseTypes"

@component
export class PanPulseChevronController extends BaseScriptComponent {
  @ui.label('<span style="color: #60A5FA;">PanPulseChevronController – Off-axis urgent burner arrow</span>')
  @ui.separator

  @ui.label('<span style="color: #60A5FA;">Settings</span>')
  @ui.group_start("Settings")
  @input
  @hint("Look-away threshold angle in degrees before showing peripheral chevron")
  @widget(new SliderWidget(5, 45, 1))
  lookAwayThresholdDeg: number = 24

  @input
  @hint("Off-axis radius in cm at z=-80cm (~15cm corresponds to ~10.6 degrees)")
  @widget(new SliderWidget(8, 22, 0.5))
  hudEdgeRadiusCm: number = 15.0

  @input
  @hint("Distance in front of camera in cm for the head-referenced chevron")
  @widget(new SliderWidget(50, 120, 5))
  hudDepthCm: number = 80.0
  @ui.group_end

  private chevronObj: SceneObject | null = null
  private chevronMat: Material | null = null
  private badgeObj: SceneObject | null = null
  private badgeBacking: RoundedRectangle | null = null
  private badgeContent: ElementContent | null = null
  private visible: boolean = false
  private currentTarget: UrgentBurner = "none"
  private pulseTime: number = 0

  public initVisual(cameraObj: SceneObject, baseUnlitMat: Material): void {
    this.chevronObj = global.scene.createSceneObject("PeripheralDirectionalChevron")
    this.chevronObj.setParent(cameraObj)
    this.chevronObj.layer = cameraObj.layer
    this.chevronObj.getTransform().setLocalPosition(new vec3(this.hudEdgeRadiusCm, 0, -this.hudDepthCm))

    const rmv = this.chevronObj.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
    rmv.mesh = buildChevronMesh(2.8)
    this.chevronMat = cloneMaterial(baseUnlitMat, new vec4(1.0, 0.2, 0.16, 0.95))
    this.chevronMat.mainPass.depthTest = false
    rmv.clearMaterials()
    rmv.addMaterial(this.chevronMat)
    rmv.setRenderOrder(500)

    this.chevronObj.enabled = false

    // Upright compact HUD badge (`PAN A · 4s` / `PAN B · 6s`)
    this.badgeObj = global.scene.createSceneObject("PeripheralChevronBadge")
    this.badgeObj.setParent(cameraObj)
    this.badgeObj.layer = cameraObj.layer
    const badgeSize = new vec2(10.6, 2.5)
    new CanvasController(this.badgeObj).ensure(badgeSize)

    const bgObj = createChildSceneObjectWithParentLayer("ChevronBadgeBg", this.badgeObj)
    const rect = bgObj.createComponent(RoundedRectangle.getTypeName()) as RoundedRectangle
    rect.size = badgeSize
    rect.cornerRadius = 1.15
    rect.backgroundColor = new vec4(0.05, 0.07, 0.11, 0.9)
    rect.border = true
    rect.borderSize = 0.1
    rect.borderColor = new vec4(1.0, 0.2, 0.16, 0.95)
    rect.blendMode = RoundedRectBlendMode.Normal
    rect.cullWhenTransparent = true
    rect.cullIncludesOpacity = true
    rect.initialize()
    this.badgeBacking = rect

    const fgObj = createChildSceneObjectWithParentLayer("ChevronBadgeLabel", this.badgeObj)
    fgObj.getTransform().setLocalPosition(new vec3(0, 0, 0.2))
    this.badgeContent = addContentToElement(fgObj, {
      text: "PAN A · 5s",
      textSize: 32,
      textAlignment: TextAlignment.Center,
      sizeOverride: new vec2(9.8, 2.1),
    })
    this.badgeContent.useTextColorOverride = true
    this.badgeContent.textColorOverride = new vec4(0.98, 0.99, 1.0, 1.0)

    this.badgeObj.enabled = false
    this.visible = false
  }

  /**
   * Updates chevron visibility and screen-edge pointing angle.
   * Returns true if the user is looking away from the urgent pan.
   */
  public updateDirection(
    dt: number,
    cameraObj: SceneObject,
    urgentBurner: UrgentBurner,
    urgentWorldPos: vec3 | null,
    urgentSecondsRemaining: number
  ): boolean {
    if (!this.chevronObj || isNull(this.chevronObj) || !urgentWorldPos || urgentBurner === "none") {
      this.hide()
      return false
    }

    const camT = cameraObj.getTransform()
    const camPos = camT.getWorldPosition()
    const lookDir = camT.back.normalize()
    const toTarget = urgentWorldPos.sub(camPos)
    const dist = toTarget.length
    if (dist < 1.0) {
      this.hide()
      return false
    }
    const dirNorm = toTarget.uniformScale(1.0 / dist)
    const cosAngle = Math.max(-1, Math.min(1, lookDir.dot(dirNorm)))
    const angleDeg = (Math.acos(cosAngle) * 180.0) / Math.PI

    if (angleDeg <= this.lookAwayThresholdDeg) {
      this.hide()
      return false
    }

    // Project target into camera-local XY plane (camera looks down -Z, right=+X, up=+Y)
    const rightVec = camT.right.normalize()
    const upVec = camT.up.normalize()
    const projX = dirNorm.dot(rightVec)
    const projY = dirNorm.dot(upVec)

    let dir2D: vec2
    if (cosAngle < 0) {
      // Target is > 90 deg behind camera: pin horizontally left/right so 180 deg turn-around
      // never directs the user straight down at the floor.
      const signX = projX >= 0 ? 1.0 : -1.0
      const horizX = signX * Math.max(0.9, Math.abs(projX))
      const clampedY = Math.max(-0.2, Math.min(0.2, projY * 0.3))
      dir2D = new vec2(horizX, clampedY).normalize()
    } else {
      dir2D = new vec2(projX, projY)
      if (dir2D.length < 0.001) {
        dir2D = new vec2(1, 0)
      } else {
        dir2D = dir2D.normalize()
      }
    }

    this.pulseTime += dt
    const pulseScale = 1.0 + 0.16 * Math.sin(this.pulseTime * 10.0)
    const radius = this.hudEdgeRadiusCm
    const localPos = new vec3(dir2D.x * radius, dir2D.y * radius * 0.78, -this.hudDepthCm)
    const angleRad = Math.atan2(dir2D.y, dir2D.x)

    this.chevronObj.getTransform().setLocalPosition(localPos)
    this.chevronObj.getTransform().setLocalRotation(quat.fromEulerAngles(0, 0, angleRad))
    this.chevronObj.getTransform().setLocalScale(new vec3(pulseScale, pulseScale, 1))

    // Color-code Pan A (crimson) vs Pan B (amber)
    const flash = 0.65 + 0.35 * Math.sin(this.pulseTime * 12.0)
    const baseCol =
      urgentBurner === "panA"
        ? new vec4(1.0, 0.18, 0.16, 0.85 + 0.15 * flash)
        : new vec4(1.0, 0.72, 0.16, 0.85 + 0.15 * flash)

    if (this.chevronMat) {
      this.chevronMat.mainPass.baseColor = baseCol
    }

    if (this.badgeObj && !isNull(this.badgeObj)) {
      const secDisp = Math.max(1, Math.ceil(urgentSecondsRemaining))
      const panTag = urgentBurner === "panA" ? "PAN A" : "PAN B"
      if (this.badgeContent) {
        this.badgeContent.text = `${panTag} · ${secDisp}s`
      }
      if (this.badgeBacking) {
        this.badgeBacking.borderColor = baseCol
      }
      this.badgeObj.getTransform().setLocalPosition(
        new vec3(localPos.x * 0.68, localPos.y * 0.72 - 2.6, -this.hudDepthCm)
      )
      this.badgeObj.enabled = true
    }

    this.chevronObj.enabled = true
    this.visible = true
    this.currentTarget = urgentBurner
    return true
  }

  private hide(): void {
    if (this.chevronObj && !isNull(this.chevronObj)) {
      this.chevronObj.enabled = false
    }
    if (this.badgeObj && !isNull(this.badgeObj)) {
      this.badgeObj.enabled = false
    }
    this.visible = false
    this.currentTarget = "none"
  }

  public isChevronVisible(): boolean {
    return this.visible
  }

  public getTargetBurner(): UrgentBurner {
    return this.currentTarget
  }

  public getChevronLocalPosition(): vec3 {
    if (!this.chevronObj || isNull(this.chevronObj)) {
      return vec3.zero()
    }
    return this.chevronObj.getTransform().getLocalPosition()
  }

  public getBadgeText(): string {
    return this.badgeContent ? this.badgeContent.text : ""
  }
}
