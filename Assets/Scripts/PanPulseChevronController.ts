/**
 * PanPulseChevronController — Head-referenced off-axis Peripheral Directional Chevron.
 *
 * Appears inside the safe edge of the Spectacles view (~10-12 deg off center)
 * pointing toward an urgent pan (< 10s before flip/burn) whenever the user turns
 * their gaze away from that pan. Never blocks the center of vision.
 */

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
  private visible: boolean = false
  private currentTarget: UrgentBurner = "none"
  private pulseTime: number = 0

  public initVisual(cameraObj: SceneObject, baseUnlitMat: Material): void {
    this.chevronObj = global.scene.createSceneObject("PeripheralDirectionalChevron")
    this.chevronObj.setParent(cameraObj)
    this.chevronObj.getTransform().setLocalPosition(new vec3(this.hudEdgeRadiusCm, 0, -this.hudDepthCm))

    const rmv = this.chevronObj.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
    rmv.mesh = buildChevronMesh(2.8)
    this.chevronMat = cloneMaterial(baseUnlitMat, new vec4(1.0, 0.3, 0.14, 0.95), 500)
    this.chevronMat.mainPass.depthTest = false
    rmv.clearMaterials()
    rmv.addMaterial(this.chevronMat)
    rmv.setRenderOrder(500)

    this.chevronObj.enabled = false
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
    // In Lens Studio Camera faces -Z (camT.forward points +Z or -Z depending on convention;
    // camT.back is -Z in LS world space when identity, wait: let's compute via worldTransform!).
    // In Lens Studio StudioLib: Transform.forward is +Z, Transform.back is -Z!
    // Camera looks down -Z (camT.back)! Let's double-check with dot against -Z local:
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

    let dir2D = new vec2(projX, projY)
    if (dir2D.length < 0.001) {
      dir2D = new vec2(1, 0)
    } else {
      dir2D = dir2D.normalize()
    }

    this.pulseTime += dt
    const pulseScale = 1.0 + 0.16 * Math.sin(this.pulseTime * 10.0)
    const radius = this.hudEdgeRadiusCm
    const localPos = new vec3(dir2D.x * radius, dir2D.y * radius * 0.78, -this.hudDepthCm)
    const angleRad = Math.atan2(dir2D.y, dir2D.x)

    this.chevronObj.getTransform().setLocalPosition(localPos)
    this.chevronObj.getTransform().setLocalRotation(quat.fromEulerAngles(0, 0, angleRad))
    this.chevronObj.getTransform().setLocalScale(new vec3(pulseScale, pulseScale, 1))

    if (this.chevronMat) {
      const urgRatio = Math.max(0, Math.min(1, (10 - urgentSecondsRemaining) / 10))
      const flash = 0.65 + 0.35 * Math.sin(this.pulseTime * 12.0)
      const col = new vec4(1.0, 0.45 - 0.3 * urgRatio, 0.12, 0.85 + 0.15 * flash)
      this.chevronMat.mainPass.baseColor = col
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
    this.visible = false
    this.currentTarget = "none"
  }

  public isChevronVisible(): boolean {
    return this.visible
  }

  public getTargetBurner(): UrgentBurner {
    return this.currentTarget
  }
}
