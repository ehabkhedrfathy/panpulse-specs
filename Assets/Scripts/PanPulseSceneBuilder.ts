/**
 * PanPulseSceneBuilder — Assembles the real-scale virtual stovetop & counter stand-in.
 *
 * Constructs Pan A (26cm), Pan B (20cm), Zone C (28x20cm), 1:1 Prep Circles
 * (Butter, Garlic, Thyme, 9cm dia spaced 12cm apart), Spatial Sync Ribbon,
 * Cool Teal Transfer Arc, 3D Flip-Arc Arrow, Gaze-Dwell ring, and chip anchors
 * under StovetopRoot.
 */

import {Interactable} from "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable"
import {ch} from "Motion.lspkg/Channels"
import {back, power2} from "Motion.lspkg/Eases"
import {Motion} from "Motion.lspkg/Motion"
import {PanPulseChipsUI} from "./PanPulseChipsUI"
import {PanPulseDemoPillUI} from "./PanPulseDemoPillUI"
import {
  buildBezierRibbonMesh,
  buildChamferedJuiceGrooveMesh,
  buildDiscMesh,
  buildFlipArrowMesh,
  buildPanHandleMesh,
  buildPanWallMesh,
  buildQuadXZMesh,
  buildRectBorderMesh,
  buildRingMesh,
  buildStovetopPerimeterMesh,
  cloneFlowMaterial,
  cloneMaterial,
} from "./PanPulseGeometry"
import {PanPulseThermalController} from "./PanPulseThermalController"

export interface BuiltStovetopHandles {
  thermalCtrl: PanPulseThermalController
  panAVisualObj: SceneObject
  panBVisualObj: SceneObject
  panAConfirmObj: SceneObject
  panAConfirmInteractable: Interactable
  panBConfirmInteractable: Interactable
  zoneCConfirmInteractable: Interactable
  prepButterInteractable: Interactable
  prepGarlicInteractable: Interactable
  prepThymeInteractable: Interactable
  gazeFillObj: SceneObject
  gazeFillMat: Material
  syncRibbonMat: Material
  transferArcObj: SceneObject
  transferArcMat: Material
  zoneCBoardMat: Material
  flipArrowObj: SceneObject
  flipArrowMat: Material
  prepButterMat: Material
  prepGarlicMat: Material
  prepThymeMat: Material
}

function attachMotionSpring(interactable: Interactable, visualObj: SceneObject): void {
  interactable.onHoverEnter.add(() => {
    Motion.to(visualObj, {
      channel: ch.scale,
      value: new vec3(1.06, 1.06, 1.06),
      duration: 0.14,
      ease: back().out,
    })
  })
  interactable.onHoverExit.add(() => {
    Motion.to(visualObj, {
      channel: ch.scale,
      value: vec3.one(),
      duration: 0.14,
      ease: power2.out,
    })
  })
  interactable.onTriggerEnd.add(() => {
    Motion.fromTo(visualObj, {
      channel: ch.scale,
      from: new vec3(0.94, 0.94, 0.94),
      value: vec3.one(),
      duration: 0.18,
      ease: back().out,
    })
  })
}

function createChild(name: string, parent: SceneObject, localPos: vec3): SceneObject {
  const obj = global.scene.createSceneObject(name)
  obj.setParent(parent)
  obj.layer = parent.layer
  obj.getTransform().setLocalPosition(localPos)
  return obj
}

function createPrepCircle(
  name: string,
  parent: SceneObject,
  pos: vec3,
  unlitBaseMat: Material
): {mat: Material; interactable: Interactable} {
  const obj = createChild(name, parent, pos)
  const rmv = obj.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
  rmv.mesh = buildRingMesh(3.8, 4.5, 40, 1.0)
  const mat = cloneMaterial(unlitBaseMat, new vec4(0.96, 0.82, 0.34, 0.35))
  rmv.clearMaterials()
  rmv.addMaterial(mat)
  rmv.setRenderOrder(14)

  // Collider layered above HorizontalSurfaceAnchorPlane (top = +0.5) so tapping prep circles never teleports stove
  const col = obj.createComponent("Physics.ColliderComponent") as ColliderComponent
  const box = Shape.createBoxShape()
  box.size = new vec3(10, 5, 10)
  col.shape = box
  const interactable = obj.createComponent(Interactable.getTypeName()) as Interactable
  attachMotionSpring(interactable, obj)

  return {mat, interactable}
}

export function buildStovetopScene(
  root: SceneObject,
  demoPillUI: PanPulseDemoPillUI,
  chipsUI: PanPulseChipsUI,
  thermalBaseMat: Material,
  unlitBaseMat: Material
): BuiltStovetopHandles {
  const flowBaseMat = requireAsset("../Materials/FlowRibbon.mat") as Material

  // 1. Virtual Stovetop & Counter Stand-In (~95 cm wide x 60 cm deep, clean perimeter + corner ticks)
  const surfaceObj = createChild("StovetopCounterSurface", root, new vec3(2, -0.3, -9))
  const surfaceFill = surfaceObj.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
  surfaceFill.mesh = buildQuadXZMesh(95, 60)
  surfaceFill.clearMaterials()
  surfaceFill.addMaterial(cloneMaterial(unlitBaseMat, new vec4(0.05, 0.14, 0.24, 0.14)))
  surfaceFill.setRenderOrder(2)

  const wireObj = createChild("StovetopWireframe", root, new vec3(2, -0.15, -9))
  const wireVis = wireObj.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
  wireVis.mesh = buildStovetopPerimeterMesh(95, 60, 0.55, 8.0)
  wireVis.clearMaterials()
  wireVis.addMaterial(cloneMaterial(unlitBaseMat, new vec4(0.24, 0.72, 0.98, 0.5)))
  wireVis.setRenderOrder(4)

  // 2. Pan A (Front Burner, 26 cm diameter at local (0, 0, 0) + 3.2cm flared bevel wall + front-left handle)
  const panARoot = createChild("PanARoot", root, new vec3(0, 0, 0))
  const panAVisualGroup = createChild("PanAVisualGroup", panARoot, vec3.zero())
  const panAVisualObj = createChild("PanAThermalDisc", panAVisualGroup, new vec3(0, 0.15, 0))
  const panADisc = panAVisualObj.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
  panADisc.mesh = buildDiscMesh(13.0, 56)

  const panAWallObj = createChild("PanAWall3D", panAVisualGroup, new vec3(0, 0.15, 0))
  const panAWallVis = panAWallObj.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
  panAWallVis.mesh = buildPanWallMesh(13.0, 15.2, 3.2, 56)
  panAWallVis.clearMaterials()
  panAWallVis.addMaterial(cloneMaterial(unlitBaseMat, new vec4(0.55, 0.72, 0.88, 0.34)))
  panAWallVis.setRenderOrder(13)

  const panAHandleObj = createChild("PanAHandle3D", panAVisualGroup, new vec3(-10.5, 2.7, 10.5))
  panAHandleObj.getTransform().setLocalRotation(quat.fromEulerAngles(0, -Math.PI * 0.72, 0))
  const panAHandleVis = panAHandleObj.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
  panAHandleVis.mesh = buildPanHandleMesh(10.5, 2.2, 0.85, 11)
  panAHandleVis.clearMaterials()
  panAHandleVis.addMaterial(cloneMaterial(unlitBaseMat, new vec4(0.45, 0.82, 1.0, 0.55)))
  panAHandleVis.setRenderOrder(13)

  const panARimObj = createChild("PanARimGlow", panAVisualGroup, new vec3(0, 3.35, 0))
  const panARimVis = panARimObj.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
  panARimVis.mesh = buildRingMesh(14.7, 15.5, 56, 1.0)

  const panAConfirmObj = createChild("PanAConfirmTarget", panARoot, new vec3(0, 2.5, 0))
  const confirmCol = panAConfirmObj.createComponent("Physics.ColliderComponent") as ColliderComponent
  const box = Shape.createBoxShape()
  box.size = new vec3(24, 6, 24)
  confirmCol.shape = box
  const panAConfirmInteractable = panAConfirmObj.createComponent(Interactable.getTypeName()) as Interactable
  attachMotionSpring(panAConfirmInteractable, panAVisualGroup)

  const gazeFillObj = createChild("PanAGazeDwellRing", panARoot, new vec3(0, 3.45, 0))
  const gazeVis = gazeFillObj.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
  gazeVis.mesh = buildRingMesh(15.6, 16.8, 64, 1.0)
  const gazeFillMat = cloneFlowMaterial(flowBaseMat, new vec4(0.25, 0.96, 0.72, 0.0), 0.0, 0.0, 1.0, 1.0)
  gazeVis.clearMaterials()
  gazeVis.addMaterial(gazeFillMat)
  gazeVis.setRenderOrder(24)

  // 3. Pan B (Back Burner, 20 cm diameter at (-18, 0, -28) cm + 3.8cm saucepan wall + side handle)
  const panBRoot = createChild("PanBRoot", root, new vec3(-18, 0, -28))
  const panBVisualGroup = createChild("PanBVisualGroup", panBRoot, vec3.zero())
  const panBVisualObj = createChild("PanBThermalDisc", panBVisualGroup, new vec3(0, 0.15, 0))
  const panBDisc = panBVisualObj.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
  panBDisc.mesh = buildDiscMesh(10.0, 48)

  const panBWallObj = createChild("PanBWall3D", panBVisualGroup, new vec3(0, 0.15, 0))
  const panBWallVis = panBWallObj.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
  panBWallVis.mesh = buildPanWallMesh(10.0, 11.2, 3.8, 48)
  panBWallVis.clearMaterials()
  panBWallVis.addMaterial(cloneMaterial(unlitBaseMat, new vec4(0.62, 0.78, 0.92, 0.34)))
  panBWallVis.setRenderOrder(13)

  const panBHandleObj = createChild("PanBHandle3D", panBVisualGroup, new vec3(-10.1, 3.2, 3.6))
  panBHandleObj.getTransform().setLocalRotation(quat.fromEulerAngles(0, -Math.PI * 0.89, 0))
  const panBHandleVis = panBHandleObj.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
  panBHandleVis.mesh = buildPanHandleMesh(9.8, 1.9, 0.8, 9)
  panBHandleVis.clearMaterials()
  panBHandleVis.addMaterial(cloneMaterial(unlitBaseMat, new vec4(0.95, 0.78, 0.35, 0.55)))
  panBHandleVis.setRenderOrder(13)

  const panBRimObj = createChild("PanBRimGlow", panBVisualGroup, new vec3(0, 3.95, 0))
  const panBRimVis = panBRimObj.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
  panBRimVis.mesh = buildRingMesh(10.7, 11.4, 48, 1.0)

  const panBConfirmObj = createChild("PanBConfirmTarget", panBRoot, new vec3(0, 2.5, 0))
  const panBCol = panBConfirmObj.createComponent("Physics.ColliderComponent") as ColliderComponent
  const panBBox = Shape.createBoxShape()
  panBBox.size = new vec3(20, 6, 20)
  panBCol.shape = panBBox
  const panBConfirmInteractable = panBConfirmObj.createComponent(Interactable.getTypeName()) as Interactable
  attachMotionSpring(panBConfirmInteractable, panBVisualGroup)

  const thermalCtrl = new PanPulseThermalController(
    panADisc,
    panBDisc,
    panARimVis,
    panBRimVis,
    thermalBaseMat,
    unlitBaseMat
  )

  // 4. Zone C (Side Rest Board, 28 x 20 cm at (+34, 0, -2) cm + chamfered juice-groove border)
  const zoneCRoot = createChild("ZoneCRoot", root, new vec3(34, 0, -2))
  const zoneCVisualGroup = createChild("ZoneCVisualGroup", zoneCRoot, vec3.zero())
  const zoneCVisObj = createChild("ZoneCRestBoard", zoneCVisualGroup, new vec3(0, 0.15, 0))
  const zoneCVis = zoneCVisObj.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
  zoneCVis.mesh = buildRectBorderMesh(28, 20, 0.9, 0, 0)
  const zoneCBoardMat = cloneMaterial(unlitBaseMat, new vec4(0.18, 0.88, 0.78, 0.45))
  zoneCVis.clearMaterials()
  zoneCVis.addMaterial(zoneCBoardMat)
  zoneCVis.setRenderOrder(10)

  const zoneCGrooveObj = createChild("ZoneCJuiceGroove", zoneCVisualGroup, new vec3(0, 0.12, 0))
  const zoneCGrooveVis = zoneCGrooveObj.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
  zoneCGrooveVis.mesh = buildChamferedJuiceGrooveMesh(24.0, 16.0, 1.8, 0.45)
  zoneCGrooveVis.clearMaterials()
  zoneCGrooveVis.addMaterial(cloneMaterial(unlitBaseMat, new vec4(0.24, 0.94, 0.85, 0.38)))
  zoneCGrooveVis.setRenderOrder(8)

  const zoneCInnerObj = createChild("ZoneCRestFill", zoneCVisualGroup, new vec3(0, 0.08, 0))
  const zoneCInner = zoneCInnerObj.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
  zoneCInner.mesh = buildQuadXZMesh(26.5, 18.5)
  zoneCInner.clearMaterials()
  zoneCInner.addMaterial(cloneMaterial(unlitBaseMat, new vec4(0.12, 0.52, 0.48, 0.18)))
  zoneCInner.setRenderOrder(6)

  const zoneCConfirmObj = createChild("ZoneCConfirmTarget", zoneCRoot, new vec3(0, 2.5, 0))
  const zoneCCol = zoneCConfirmObj.createComponent("Physics.ColliderComponent") as ColliderComponent
  const zoneCBox = Shape.createBoxShape()
  zoneCBox.size = new vec3(28, 6, 20)
  zoneCCol.shape = zoneCBox
  const zoneCConfirmInteractable = zoneCConfirmObj.createComponent(Interactable.getTypeName()) as Interactable
  attachMotionSpring(zoneCConfirmInteractable, zoneCVisualGroup)

  // 5. 1:1 Prep-Board Placement Circles (9cm dia, 12cm spaced along front-right edge)
  const prepButter = createPrepCircle("PrepCircleButter", root, new vec3(12, 0.2, 13), unlitBaseMat)
  const prepGarlic = createPrepCircle("PrepCircleGarlic", root, new vec3(24, 0.2, 13), unlitBaseMat)
  const prepThyme = createPrepCircle("PrepCircleThyme", root, new vec3(36, 0.2, 13), unlitBaseMat)
  const prepButterMat = prepButter.mat
  const prepGarlicMat = prepGarlic.mat
  const prepThymeMat = prepThyme.mat

  // 6. Spatial Sync Ribbon (hovering 2-4cm above stovetop linking Pan A <-> Pan B)
  const syncRibbonObj = createChild("SpatialSyncRibbon", root, vec3.zero())
  const syncVis = syncRibbonObj.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
  syncVis.mesh = buildBezierRibbonMesh(
    new vec3(-4, 2.5, -10),
    new vec3(-12, 4.2, -16),
    new vec3(-15, 2.5, -21),
    0.95,
    28
  )
  const syncRibbonMat = cloneFlowMaterial(flowBaseMat, new vec4(0.32, 0.85, 1.0, 0.75), 1.6, 1.0, 0.0, 0.5)
  syncVis.clearMaterials()
  syncVis.addMaterial(syncRibbonMat)
  syncVis.setRenderOrder(20)

  // 7. Cool Teal Transfer Arc (Pan A -> Zone C during Step 4 Rest)
  const transferArcObj = createChild("ZoneCTransferArc", root, vec3.zero())
  const transferVis = transferArcObj.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
  transferVis.mesh = buildBezierRibbonMesh(
    new vec3(11, 2.5, -1),
    new vec3(19, 8.0, -2),
    new vec3(25, 2.5, -2),
    1.1,
    28
  )
  const transferArcMat = cloneFlowMaterial(flowBaseMat, new vec4(0.18, 0.95, 0.84, 0.9), 2.0, 1.0, 0.0, 0.85)
  transferVis.clearMaterials()
  transferVis.addMaterial(transferArcMat)
  transferVis.setRenderOrder(20)
  transferArcObj.enabled = false

  // 8. 3D Flip-Arc Arrow (14cm tall hovering 8-18cm above Pan A during Step 3)
  const flipArrowObj = createChild("FlipArcArrow3D", panARoot, new vec3(0, 8.0, 0))
  const flipVis = flipArrowObj.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
  flipVis.mesh = buildFlipArrowMesh()
  const flipArrowMat = cloneMaterial(unlitBaseMat, new vec4(1.0, 0.72, 0.18, 0.95))
  flipVis.clearMaterials()
  flipVis.addMaterial(flipArrowMat)
  flipVis.setRenderOrder(30)
  flipArrowObj.enabled = false

  // 9. Position UIKit Demo Pill at lower-left foreground (-13.2, -7.2, 14.5) angled toward viewer
  // so 100% of header + buttons + leading icons stay inside SPECS 27 left waveguide with zero overlap on Pan A or Pan B
  const pillObj = demoPillUI.getSceneObject()
  pillObj.setParent(root)
  pillObj.getTransform().setLocalPosition(new vec3(-13.2, -7.2, 14.5))
  pillObj.getTransform().setLocalRotation(quat.fromEulerAngles(-0.20, 0.24, 0))

  // 10. Create chip host SceneObjects & initialize UIKit chips (separated in SPECS 27 projection)
  const panAChipRoot = createChild("PanAChipAnchor", panARoot, new vec3(3.5, 5.4, -13.5))
  const panBChipRoot = createChild("PanBChipAnchor", panBRoot, new vec3(0, 8.8, -10.5))
  const syncChipRoot = createChild("SyncChipAnchor", root, new vec3(-13.5, 3.5, -13.5))
  const zoneCChipRoot = createChild("ZoneCChipAnchor", zoneCRoot, new vec3(0, 3.8, -10.5))
  const prepButterLabelRoot = createChild("PrepButterChipAnchor", root, new vec3(12, 2.2, 18.5))
  const prepGarlicLabelRoot = createChild("PrepGarlicChipAnchor", root, new vec3(24, 2.2, 18.5))
  const prepThymeLabelRoot = createChild("PrepThymeChipAnchor", root, new vec3(36, 2.2, 18.5))

  chipsUI.buildChips({
    panAChipRoot,
    panBChipRoot,
    syncChipRoot,
    zoneCChipRoot,
    prepButterLabelRoot,
    prepGarlicLabelRoot,
    prepThymeLabelRoot,
  })

  return {
    thermalCtrl,
    panAVisualObj,
    panBVisualObj,
    panAConfirmObj,
    panAConfirmInteractable,
    panBConfirmInteractable,
    zoneCConfirmInteractable,
    prepButterInteractable: prepButter.interactable,
    prepGarlicInteractable: prepGarlic.interactable,
    prepThymeInteractable: prepThyme.interactable,
    gazeFillObj,
    gazeFillMat,
    syncRibbonMat,
    transferArcObj,
    transferArcMat,
    zoneCBoardMat,
    flipArrowObj,
    flipArrowMat,
    prepButterMat,
    prepGarlicMat,
    prepThymeMat,
  }
}
