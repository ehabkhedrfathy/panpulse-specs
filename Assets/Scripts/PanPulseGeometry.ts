/**
 * PanPulseGeometry — Procedural MeshBuilder primitives and material clone helpers.
 *
 * Builds exact real-world centimeter meshes in XZ / XYZ space:
 * - Discs (for Pan A 26cm & Pan B 20cm thermal shaders with clean 0..1 UVs)
 * - Luminous rings & partial progress arcs (for burner rims, prep circles, gaze-dwell ring)
 * - Countertop wireframe/frame outlines (95x60cm stovetop, 28x20cm Zone C rest board)
 * - Curved 3D Bezier ribbons (Spatial Sync Ribbon & Cool Teal Transfer Arc)
 * - 3D Flip-Arc Arrow (14cm tall curved arc + arrowhead over Pan A)
 * - High-contrast Peripheral Directional Chevron
 */

function createStandardLayout(): any[] {
  return [
    {name: "position", components: 3},
    {name: "normal", components: 3},
    {name: "texture0", components: 2},
  ]
}

export function cloneMaterial(baseMat: Material, color: vec4, renderOrder: number = 10): Material {
  const mat = baseMat.clone()
  mat.mainPass.blendMode = BlendMode.Normal
  mat.mainPass.depthWrite = false
  mat.mainPass.twoSided = true
  mat.mainPass.baseColor = color
  return mat
}

/**
 * Builds a flat disc in the XZ plane (normal +Y) with UV mapped 0..1 across diameter.
 */
export function buildDiscMesh(radiusCm: number, segments: number = 48): RenderMesh {
  const builder = new MeshBuilder(createStandardLayout())
  builder.topology = MeshTopology.Triangles
  builder.indexType = MeshIndexType.UInt16

  const verts: number[] = []
  const indices: number[] = []

  // Center vertex
  verts.push(0, 0, 0, 0, 1, 0, 0.5, 0.5)

  for (let i = 0; i <= segments; i++) {
    const theta = (i / segments) * Math.PI * 2
    const cx = Math.cos(theta)
    const cz = Math.sin(theta)
    const u = 0.5 + 0.5 * cx
    const v = 0.5 + 0.5 * cz
    verts.push(cx * radiusCm, 0, cz * radiusCm, 0, 1, 0, u, v)
  }

  for (let i = 1; i <= segments; i++) {
    indices.push(0, i + 1, i)
  }

  builder.appendVerticesInterleaved(verts)
  builder.appendIndices(indices)
  builder.updateMesh()
  return builder.getMesh()
}

/**
 * Builds an annular ring (or partial arc when fillFraction < 1) in XZ plane.
 */
export function buildRingMesh(
  innerRadiusCm: number,
  outerRadiusCm: number,
  segments: number = 48,
  fillFraction: number = 1.0
): RenderMesh {
  const builder = new MeshBuilder(createStandardLayout())
  builder.topology = MeshTopology.Triangles
  builder.indexType = MeshIndexType.UInt16

  const clampedFill = Math.max(0.02, Math.min(1.0, fillFraction))
  const activeSegs = Math.max(2, Math.round(segments * clampedFill))
  const maxAngle = Math.PI * 2 * clampedFill

  const verts: number[] = []
  const indices: number[] = []

  for (let i = 0; i <= activeSegs; i++) {
    const t = i / activeSegs
    const theta = -Math.PI * 0.5 + t * maxAngle
    const cx = Math.cos(theta)
    const cz = Math.sin(theta)

    verts.push(cx * innerRadiusCm, 0, cz * innerRadiusCm, 0, 1, 0, t, 0)
    verts.push(cx * outerRadiusCm, 0, cz * outerRadiusCm, 0, 1, 0, t, 1)
  }

  for (let i = 0; i < activeSegs; i++) {
    const b = i * 2
    indices.push(b, b + 1, b + 2)
    indices.push(b + 1, b + 3, b + 2)
  }

  builder.appendVerticesInterleaved(verts)
  builder.appendIndices(indices)
  builder.updateMesh()
  return builder.getMesh()
}

/**
 * Builds a flat rectangle in XZ plane (normal +Y).
 */
export function buildQuadXZMesh(widthCm: number, depthCm: number): RenderMesh {
  const builder = new MeshBuilder(createStandardLayout())
  builder.topology = MeshTopology.Triangles
  builder.indexType = MeshIndexType.UInt16

  const hw = widthCm * 0.5
  const hd = depthCm * 0.5
  const verts = [
    -hw, 0, -hd, 0, 1, 0, 0, 0,
    hw, 0, -hd, 0, 1, 0, 1, 0,
    hw, 0, hd, 0, 1, 0, 1, 1,
    -hw, 0, hd, 0, 1, 0, 0, 1,
  ]
  const indices = [0, 2, 1, 0, 3, 2]

  builder.appendVerticesInterleaved(verts)
  builder.appendIndices(indices)
  builder.updateMesh()
  return builder.getMesh()
}

/**
 * Builds a hollow rectangular frame border + subtle grid lines in XZ plane
 * for the virtual stovetop/counter stand-in or Zone C rest board.
 */
export function buildRectBorderMesh(
  widthCm: number,
  depthCm: number,
  thicknessCm: number,
  gridDivisionsX: number = 0,
  gridDivisionsZ: number = 0
): RenderMesh {
  const builder = new MeshBuilder(createStandardLayout())
  builder.topology = MeshTopology.Triangles
  builder.indexType = MeshIndexType.UInt16

  const verts: number[] = []
  const indices: number[] = []

  const pushRect = (cx: number, cz: number, w: number, d: number) => {
    const base = verts.length / 8
    const hw = w * 0.5
    const hd = d * 0.5
    verts.push(
      cx - hw, 0, cz - hd, 0, 1, 0, 0, 0,
      cx + hw, 0, cz - hd, 0, 1, 0, 1, 0,
      cx + hw, 0, cz + hd, 0, 1, 0, 1, 1,
      cx - hw, 0, cz + hd, 0, 1, 0, 0, 1
    )
    indices.push(base, base + 2, base + 1, base, base + 3, base + 2)
  }

  const hw = widthCm * 0.5
  const hd = depthCm * 0.5
  // 4 outer edges
  pushRect(0, -hd + thicknessCm * 0.5, widthCm, thicknessCm)
  pushRect(0, hd - thicknessCm * 0.5, widthCm, thicknessCm)
  pushRect(-hw + thicknessCm * 0.5, 0, thicknessCm, depthCm)
  pushRect(hw - thicknessCm * 0.5, 0, thicknessCm, depthCm)

  // Optional subtle interior grid lines
  const gridThick = thicknessCm * 0.38
  for (let i = 1; i < gridDivisionsX; i++) {
    const x = -hw + (i / gridDivisionsX) * widthCm
    pushRect(x, 0, gridThick, depthCm - thicknessCm * 2)
  }
  for (let j = 1; j < gridDivisionsZ; j++) {
    const z = -hd + (j / gridDivisionsZ) * depthCm
    pushRect(0, z, widthCm - thicknessCm * 2, gridThick)
  }

  builder.appendVerticesInterleaved(verts)
  builder.appendIndices(indices)
  builder.updateMesh()
  return builder.getMesh()
}

/**
 * Builds a smooth quadratic Bezier 3D ribbon floating above the stovetop.
 */
export function buildBezierRibbonMesh(
  start: vec3,
  ctrl: vec3,
  end: vec3,
  halfWidthCm: number,
  segments: number = 28
): RenderMesh {
  const builder = new MeshBuilder(createStandardLayout())
  builder.topology = MeshTopology.Triangles
  builder.indexType = MeshIndexType.UInt16

  const verts: number[] = []
  const indices: number[] = []

  const evalBezier = (t: number): vec3 => {
    const u = 1 - t
    return start
      .uniformScale(u * u)
      .add(ctrl.uniformScale(2 * u * t))
      .add(end.uniformScale(t * t))
  }

  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const pos = evalBezier(t)
    const nextPos = evalBezier(Math.min(1, t + 0.02))
    const prevPos = evalBezier(Math.max(0, t - 0.02))
    const tangent = nextPos.sub(prevPos).normalize()
    let side = tangent.cross(vec3.up())
    if (side.length < 0.001) {
      side = vec3.right()
    } else {
      side = side.normalize()
    }

    const left = pos.sub(side.uniformScale(halfWidthCm))
    const right = pos.add(side.uniformScale(halfWidthCm))

    verts.push(left.x, left.y, left.z, 0, 1, 0, t, 0)
    verts.push(right.x, right.y, right.z, 0, 1, 0, t, 1)
  }

  for (let i = 0; i < segments; i++) {
    const b = i * 2
    indices.push(b, b + 1, b + 2)
    indices.push(b + 1, b + 3, b + 2)
  }

  builder.appendVerticesInterleaved(verts)
  builder.appendIndices(indices)
  builder.updateMesh()
  return builder.getMesh()
}

/**
 * Builds a ~14cm tall 3D curved Flip-Arc Arrow hovering above Pan A.
 */
export function buildFlipArrowMesh(): RenderMesh {
  const builder = new MeshBuilder(createStandardLayout())
  builder.topology = MeshTopology.Triangles
  builder.indexType = MeshIndexType.UInt16

  const verts: number[] = []
  const indices: number[] = []

  const segments = 24
  const radiusX = 7.5
  const heightY = 12.0
  const halfW = 1.1

  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    // Arc from -150 deg to +30 deg in XY plane (over Pan A)
    const angle = Math.PI * 0.92 - t * Math.PI * 0.92
    const px = Math.cos(angle) * radiusX
    const py = Math.sin(angle) * heightY
    const nz = 1

    const tx = Math.sin(angle) * radiusX
    const ty = -Math.cos(angle) * heightY
    const tang = new vec3(tx, ty, 0).normalize()
    const perp = new vec3(-tang.y, tang.x, 0).uniformScale(halfW)

    verts.push(px - perp.x, py - perp.y, -0.5, 0, 0, nz, t, 0)
    verts.push(px + perp.x, py + perp.y, 0.5, 0, 0, nz, t, 1)
  }

  for (let i = 0; i < segments; i++) {
    const b = i * 2
    indices.push(b, b + 1, b + 2)
    indices.push(b + 1, b + 3, b + 2)
  }

  // Arrowhead at the right end of the flip arc (pointing down-right onto Pan A)
  const headBase = verts.length / 8
  const tipX = radiusX + 0.5
  const tipY = -1.6
  verts.push(
    tipX - 3.2, tipY + 4.2, 0, 0, 0, 1, 0, 0,
    tipX + 2.4, tipY + 3.2, 0, 0, 0, 1, 1, 0,
    tipX, tipY, 0, 0, 0, 1, 0.5, 1
  )
  indices.push(headBase, headBase + 1, headBase + 2)

  builder.appendVerticesInterleaved(verts)
  builder.appendIndices(indices)
  builder.updateMesh()
  return builder.getMesh()
}

/**
 * Builds a crisp directional chevron pointing +X in local XY plane (for HUD edge).
 */
export function buildChevronMesh(sizeCm: number = 2.6): RenderMesh {
  const builder = new MeshBuilder(createStandardLayout())
  builder.topology = MeshTopology.Triangles
  builder.indexType = MeshIndexType.UInt16

  const s = sizeCm
  // Sleek double-wing chevron pointing +X
  const verts = [
    // Upper wing
    -s * 0.7, s * 0.9, 0, 0, 0, 1, 0, 0,
    s * 0.9, 0, 0, 0, 0, 1, 1, 0.5,
    -s * 0.2, 0, 0, 0, 0, 1, 0.3, 0.5,
    // Lower wing
    -s * 0.7, -s * 0.9, 0, 0, 0, 1, 0, 1,
    -s * 0.2, 0, 0, 0, 0, 1, 0.3, 0.5,
    s * 0.9, 0, 0, 0, 0, 1, 1, 0.5,
  ]
  const indices = [0, 1, 2, 3, 4, 5]

  builder.appendVerticesInterleaved(verts)
  builder.appendIndices(indices)
  builder.updateMesh()
  return builder.getMesh()
}
