/**
 * PanPulseAnchorController — Horizontal surface anchoring and Recenter Stove logic.
 *
 * Supports:
 * - Pinch/tap on the horizontal anchor surface (Physics raycast in Preview +
 *   optional WorldQueryModule hit-test on Spectacles device) to reposition StovetopRoot.
 * - recenterStove(cameraObj): anchors StovetopRoot comfortably in front of the
 *   user's standing gaze (~82cm forward, ~42cm below eye level, facing user yaw).
 */

import {Interactable} from "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable"
import {InteractionManager} from "InteractionKit.lspkg/Core/InteractionManager/InteractionManager"
import {InteractorInputType} from "InteractionKit.lspkg/Core/Interactor/Interactor"
import {InteractorEvent} from "InteractionKit.lspkg/Core/Interactor/InteractorEvent"
import {buildQuadXZMesh, buildRingMesh, cloneMaterial} from "./PanPulseGeometry"

@component
export class PanPulseAnchorController extends BaseScriptComponent {
  @ui.label('<span style="color: #60A5FA;">PanPulseAnchorController – Horizontal surface anchoring</span>')
  @ui.separator

  @ui.label('<span style="color: #60A5FA;">Settings</span>')
  @ui.group_start("Settings")
  @input
  @hint("Default forward distance in cm when recentering the stovetop")
  @widget(new SliderWidget(55, 130, 1))
  recenterDistanceCm: number = 95.0

  @input
  @hint("Default vertical drop below eye level in cm (~26cm gives comfortable SPECS 27 view)")
  @widget(new SliderWidget(-85, -15, 1))
  recenterDropCm: number = -26.0

  @input
  @hint("Enable WorldQueryModule real-surface hit testing when running on Spectacles device")
  useWorldQueryOnDevice: boolean = true
  @ui.group_end

  private stoveRoot: SceneObject | null = null
  private cameraObj: SceneObject | null = null
  private anchorPlaneObj: SceneObject | null = null
  private reticleObj: SceneObject | null = null
  private hitTestSession: HitTestSession | null = null
  private hitTestStarted: boolean = false
  private lastWorldHitPos: vec3 | null = null
  private anchorCount: number = 0
  private handListenersWired: boolean = false
  private onAnchorMovedCallback: (() => void) | null = null

  onAwake(): void {
    this.createEvent("OnStartEvent").bind(() => {
      if (this.useWorldQueryOnDevice) {
        this.tryInitWorldQuery()
      }
    })
    this.createEvent("UpdateEvent").bind(() => {
      this.updateDeviceReticle()
    })
    this.createEvent("OnDestroyEvent").bind(() => {
      this.stopWorldQuery()
    })
  }

  public initAnchor(
    stoveRoot: SceneObject,
    cameraObj: SceneObject,
    baseUnlitMat: Material,
    onMoved: () => void
  ): void {
    this.stoveRoot = stoveRoot
    this.cameraObj = cameraObj
    this.onAnchorMovedCallback = onMoved

    // Create a broad horizontal anchor hit-plane under/behind the burners (z_local [-64, +12])
    // so empty-counter pinches reposition StovetopRoot without obstructing front-edge DemoPillRoot.
    this.anchorPlaneObj = global.scene.createSceneObject("HorizontalSurfaceAnchorPlane")
    this.anchorPlaneObj.getTransform().setWorldPosition(new vec3(0, -26.5, -121))

    const rmv = this.anchorPlaneObj.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
    rmv.mesh = buildQuadXZMesh(220, 76)
    rmv.clearMaterials()
    // Nearly invisible subtle grid reference plane so it never clutters additive view
    rmv.addMaterial(cloneMaterial(baseUnlitMat, new vec4(0.15, 0.55, 0.85, 0.04)))
    rmv.setRenderOrder(1)

    const collider = this.anchorPlaneObj.createComponent("Physics.ColliderComponent") as ColliderComponent
    const box = Shape.createBoxShape()
    box.size = new vec3(220, 2, 76)
    collider.shape = box

    const interactable = this.anchorPlaneObj.createComponent(Interactable.getTypeName()) as Interactable
    interactable.onTriggerEnd.add((ev: InteractorEvent) => {
      this.handleSurfacePinch(ev)
    })

    // Surface Placement Reticle for live WorldQueryModule hit testing on SPECS device
    this.reticleObj = global.scene.createSceneObject("SurfacePlacementReticle")
    const retVis = this.reticleObj.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
    retVis.mesh = buildRingMesh(5.5, 6.8, 36, 1.0)
    retVis.clearMaterials()
    retVis.addMaterial(cloneMaterial(baseUnlitMat, new vec4(0.25, 0.96, 0.78, 0.85)))
    retVis.setRenderOrder(18)
    this.reticleObj.enabled = false

    if (this.useWorldQueryOnDevice) {
      this.tryInitWorldQuery()
    }
    this.wireWorldQueryHandFallback()
  }

  private wireWorldQueryHandFallback(): void {
    if (this.handListenersWired) {
      return
    }
    this.handListenersWired = true
    try {
      const handInteractors = InteractionManager.getInstance().getInteractorsByType(
        InteractorInputType.BothHands
      )
      for (const interactor of handInteractors) {
        if (interactor && interactor.onTriggerEnd) {
          interactor.onTriggerEnd.add((target) => {
            // If user pinches empty room/countertop outside HorizontalSurfaceAnchorPlane
            // while WorldQueryModule reticle has a horizontal lock, reposition stove there.
            if (!target && this.hitTestStarted && this.lastWorldHitPos) {
              this.anchorToPosition(this.lastWorldHitPos)
            }
          })
        }
      }
    } catch (_err) {
      // Safe fallback if InteractionManager isn't ready in isolated test harnesses
    }
  }

  private tryInitWorldQuery(): void {
    if (this.hitTestSession && this.hitTestStarted) {
      return
    }
    try {
      const WorldQueryModule = require("LensStudio:WorldQueryModule")
      if (WorldQueryModule) {
        if (!this.hitTestSession) {
          const options = HitTestSessionOptions.create()
          options.filter = true
          this.hitTestSession = WorldQueryModule.createHitTestSessionWithOptions(options)
        }
        if (this.hitTestSession && !this.hitTestStarted) {
          this.hitTestSession.start()
          this.hitTestStarted = true
        }
      }
    } catch (_err) {
      // Expected in Lens Studio Desktop Preview where WorldQueryModule is wearable-only
      this.hitTestSession = null
      this.hitTestStarted = false
    }
  }

  private stopWorldQuery(): void {
    if (this.hitTestSession && this.hitTestStarted) {
      try {
        this.hitTestSession.stop()
      } catch (_err) {
        // Ignore teardown errors
      }
      this.hitTestStarted = false
    }
  }

  private getActiveHandOrGazeRay(): {origin: vec3; dir: vec3} | null {
    try {
      const handInteractors = InteractionManager.getInstance().getInteractorsByType(
        InteractorInputType.BothHands
      )
      for (const interactor of handInteractors) {
        if (interactor && interactor.enabled && interactor.isActive() && interactor.startPoint && interactor.direction) {
          return {
            origin: interactor.startPoint,
            dir: interactor.direction.normalize(),
          }
        }
      }
    } catch (_err) {
      // Fall back to camera gaze ray if InteractionManager is unavailable
    }

    if (this.cameraObj && !isNull(this.cameraObj)) {
      const camT = this.cameraObj.getTransform()
      return {
        origin: camT.getWorldPosition(),
        dir: camT.back.normalize(),
      }
    }
    return null
  }

  private updateDeviceReticle(): void {
    if (!this.hitTestSession || !this.hitTestStarted) {
      if (this.reticleObj && !isNull(this.reticleObj)) {
        this.reticleObj.enabled = false
      }
      return
    }
    const ray = this.getActiveHandOrGazeRay()
    if (!ray) {
      return
    }
    const end = ray.origin.add(ray.dir.uniformScale(300))
    this.hitTestSession.hitTest(ray.origin, end, (result) => {
      if (result && result.position) {
        const isHoriz = 1 - Math.abs(result.normal.normalize().dot(vec3.up())) < 0.15
        if (isHoriz) {
          this.lastWorldHitPos = result.position
          if (this.reticleObj && !isNull(this.reticleObj)) {
            this.reticleObj.getTransform().setWorldPosition(result.position)
            this.reticleObj.enabled = true
          }
          return
        }
      }
      this.lastWorldHitPos = null
      if (this.reticleObj && !isNull(this.reticleObj)) {
        this.reticleObj.enabled = false
      }
    })
  }

  private handleSurfacePinch(ev: InteractorEvent): void {
    if (!this.stoveRoot || isNull(this.stoveRoot)) {
      return
    }

    // On real SPECS device, prefer live WorldQueryModule horizontal hit if available
    if (this.hitTestSession && this.hitTestStarted && this.lastWorldHitPos) {
      this.anchorToPosition(this.lastWorldHitPos)
      return
    }

    const hitPos = ev.interactor && ev.interactor.targetHitPosition
      ? ev.interactor.targetHitPosition
      : null

    if (hitPos) {
      this.anchorToPosition(hitPos)
      return
    }

    // Fallback: direct WorldQueryModule hitTest if available on device
    if (this.hitTestSession && this.hitTestStarted) {
      const ray = this.getActiveHandOrGazeRay()
      if (ray) {
        const end = ray.origin.add(ray.dir.uniformScale(300))
        this.hitTestSession.hitTest(ray.origin, end, (result) => {
          if (result && result.position) {
            const isHoriz = 1 - Math.abs(result.normal.normalize().dot(vec3.up())) < 0.15
            if (isHoriz) {
              this.anchorToPosition(result.position)
            }
          }
        })
      }
    }
  }

  public anchorToPosition(worldPos: vec3): void {
    if (!this.stoveRoot || isNull(this.stoveRoot)) {
      return
    }
    this.stoveRoot.getTransform().setWorldPosition(worldPos)
    let stoveRot = this.stoveRoot.getTransform().getWorldRotation()
    if (this.cameraObj && !isNull(this.cameraObj)) {
      const camPos = this.cameraObj.getTransform().getWorldPosition()
      const flatDir = new vec3(camPos.x - worldPos.x, 0, camPos.z - worldPos.z)
      if (flatDir.length > 5) {
        // Orient stove so its +Z (front edge) faces toward the user
        const yaw = Math.atan2(flatDir.x, flatDir.z)
        stoveRot = quat.fromEulerAngles(0, yaw, 0)
        this.stoveRoot.getTransform().setWorldRotation(stoveRot)
      }
    }
    if (this.anchorPlaneObj && !isNull(this.anchorPlaneObj)) {
      const backDir = stoveRot.multiplyVec3(new vec3(0, 0, -1))
      const planePos = worldPos.add(backDir.uniformScale(26)).add(new vec3(0, -0.5, 0))
      this.anchorPlaneObj.getTransform().setWorldPosition(planePos)
      this.anchorPlaneObj.getTransform().setWorldRotation(stoveRot)
    }
    this.anchorCount += 1
    if (this.onAnchorMovedCallback) {
      this.onAnchorMovedCallback()
    }
  }

  public recenterStove(): void {
    if (!this.cameraObj || isNull(this.cameraObj)) {
      return
    }
    const camT = this.cameraObj.getTransform()
    const camPos = camT.getWorldPosition()
    const forward = camT.back
    let horizFwd = new vec3(forward.x, 0, forward.z)
    if (horizFwd.length < 0.01) {
      horizFwd = new vec3(0, 0, -1)
    } else {
      horizFwd = horizFwd.normalize()
    }
    const targetPos = new vec3(
      camPos.x + horizFwd.x * this.recenterDistanceCm,
      camPos.y + this.recenterDropCm,
      camPos.z + horizFwd.z * this.recenterDistanceCm
    )
    this.anchorToPosition(targetPos)
  }

  public getAnchorCount(): number {
    return this.anchorCount
  }

  public getStoveWorldPosition(): vec3 {
    if (!this.stoveRoot || isNull(this.stoveRoot)) {
      return vec3.zero()
    }
    return this.stoveRoot.getTransform().getWorldPosition()
  }
}
