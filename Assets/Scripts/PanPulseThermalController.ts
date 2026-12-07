/**
 * PanPulseThermalController — Applies live thermal shader parameters to Pan A & Pan B.
 *
 * Drives uThermalA / uThermalB on cloned ThermalPan.mat instances and modulates
 * the outer perimeter glow rings so heat zones and proximity compaction (< 0.55m)
 * update smoothly every frame.
 */

import {ThermalShaderState} from "./PanPulseTypes"

export class PanPulseThermalController {
  private panAMat: Material
  private panBMat: Material
  private panARimMat: Material
  private panBRimMat: Material

  constructor(
    panAVisual: RenderMeshVisual,
    panBVisual: RenderMeshVisual,
    panARimVisual: RenderMeshVisual,
    panBRimVisual: RenderMeshVisual,
    thermalBaseMat: Material,
    unlitBaseMat: Material
  ) {
    this.panAMat = thermalBaseMat.clone()
    this.panAMat.mainPass.blendMode = BlendMode.Normal
    this.panAMat.mainPass.depthWrite = false
    this.panAMat.mainPass.twoSided = true
    panAVisual.clearMaterials()
    panAVisual.addMaterial(this.panAMat)
    panAVisual.setRenderOrder(12)

    this.panBMat = thermalBaseMat.clone()
    this.panBMat.mainPass.blendMode = BlendMode.Normal
    this.panBMat.mainPass.depthWrite = false
    this.panBMat.mainPass.twoSided = true
    panBVisual.clearMaterials()
    panBVisual.addMaterial(this.panBMat)
    panBVisual.setRenderOrder(12)

    this.panARimMat = unlitBaseMat.clone()
    this.panARimMat.mainPass.blendMode = BlendMode.Normal
    this.panARimMat.mainPass.depthWrite = false
    this.panARimMat.mainPass.twoSided = true
    panARimVisual.clearMaterials()
    panARimVisual.addMaterial(this.panARimMat)
    panARimVisual.setRenderOrder(14)

    this.panBRimMat = unlitBaseMat.clone()
    this.panBRimMat.mainPass.blendMode = BlendMode.Normal
    this.panBRimMat.mainPass.depthWrite = false
    this.panBRimMat.mainPass.twoSided = true
    panBRimVisual.clearMaterials()
    panBRimVisual.addMaterial(this.panBRimMat)
    panBRimVisual.setRenderOrder(14)
  }

  public apply(
    panA: ThermalShaderState,
    panB: ThermalShaderState,
    panAProxCompact: number,
    panBProxCompact: number
  ): void {
    this.panAMat.mainPass.uThermalA = new vec4(
      panA.stage,
      panA.progress,
      panA.burnRisk,
      panA.centerHeat
    )
    this.panAMat.mainPass.uThermalB = new vec4(
      panA.rimHeat,
      panAProxCompact,
      0.0,
      panA.pulseBoost
    )

    this.panBMat.mainPass.uThermalA = new vec4(
      panB.stage,
      panB.progress,
      panB.burnRisk,
      panB.centerHeat
    )
    this.panBMat.mainPass.uThermalB = new vec4(
      panB.rimHeat,
      panBProxCompact,
      1.0,
      panB.pulseBoost
    )

    // Thin non-occluding perimeter glow brightens when rim chips compact (< 0.55m)
    const rimAAlpha = 0.55 + 0.4 * panAProxCompact + 0.25 * panA.burnRisk
    const rimACol = this.computeRimColor(panA, rimAAlpha)
    this.panARimMat.mainPass.baseColor = rimACol

    const rimBAlpha = 0.45 + 0.4 * panBProxCompact + 0.25 * panB.burnRisk
    const rimBCol = this.computeRimColor(panB, rimBAlpha)
    this.panBRimMat.mainPass.baseColor = rimBCol
  }

  private computeRimColor(t: ThermalShaderState, alpha: number): vec4 {
    const clampedAlpha = Math.max(0.15, Math.min(1.0, alpha))
    if (t.burnRisk > 0.15) {
      return new vec4(1.0, 0.22, 0.16, clampedAlpha)
    }
    if (t.stage < 0.5) {
      // Preheat: cool blue -> warm amber
      const r = 0.2 + 0.8 * t.progress
      const g = 0.7 - 0.05 * t.progress
      const b = 1.0 - 0.8 * t.progress
      return new vec4(r, g, b, clampedAlpha)
    }
    if (t.stage < 2.5) {
      return new vec4(1.0, 0.62, 0.18, clampedAlpha)
    }
    return new vec4(0.18, 0.88, 0.78, clampedAlpha)
  }

  public getPanAThermalA(): vec4 {
    return this.panAMat.mainPass.uThermalA as vec4
  }

  public getPanBThermalA(): vec4 {
    return this.panBMat.mainPass.uThermalA as vec4
  }
}
