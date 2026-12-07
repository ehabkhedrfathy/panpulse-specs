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

export function cloneMaterial(baseMat: Material, color: vec4): Material {
  const mat = baseMat.clone()
  mat.mainPass.blendMode = BlendMode.Normal
  mat.mainPass.depthWrite = false
  mat.mainPass.twoSided = true
  mat.mainPass.baseColor = color
  return mat
}

export function cloneFlowMaterial(
  flowBaseMat: Material,
  color: vec4,
  speed: number,
  fill: number,
  mode: number,
  highlight: number
): Material {
  const mat = flowBaseMat.clone()
  mat.mainPass.blendMode = BlendMode.Normal
  mat.mainPass.depthWrite = false
  mat.mainPass.twoSided = true
  mat.mainPass.uFlowColor = color
  mat.mainPass.uFlowParams = new vec4(speed, fill, mode, highlight)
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

/**
 * Builds a clean stovetop perimeter border with subtle corner L-ticks
 * (no interior grid lines cutting across cookware).
 */
export function buildStovetopPerimeterMesh(
  widthCm: number,
  depthCm: number,
  thicknessCm: number,
  cornerTickCm: number = 8.0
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

  // Subtle corner L-ticks inset 2.5cm inside the perimeter
  const inset = 2.5
  const tickThick = thicknessCm * 0.65
  const signs = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]
  for (const [sx, sz] of signs) {
    const cx = sx * (hw - inset - cornerTickCm * 0.5)
    const cz = sz * (hd - inset)
    pushRect(cx, cz, cornerTickCm, tickThick)

    const vx = sx * (hw - inset)
    const vz = sz * (hd - inset - cornerTickCm * 0.5)
    pushRect(vx, vz, tickThick, cornerTickCm)
  }

  builder.appendVerticesInterleaved(verts)
  builder.appendIndices(indices)
  builder.updateMesh()
  return builder.getMesh()
}

/**
 * Builds a procedural 3D sloped cookware wall (flared bevel/saucepan side wall)
 * rising from innerRadiusCm at y=0 to outerRadiusCm at y=heightCm.
 */
export function buildPanWallMesh(
  innerRadiusCm: number,
  outerRadiusCm: number,
  heightCm: number,
  segments: number = 56
): RenderMesh {
  const builder = new MeshBuilder(createStandardLayout())
  builder.topology = MeshTopology.Triangles
  builder.indexType = MeshIndexType.UInt16

  const verts: number[] = []
  const indices: number[] = []

  const dr = outerRadiusCm - innerRadiusCm
  const ny = dr
  const nr = heightCm
  const nLen = Math.max(0.001, Math.hypot(nr, ny))

  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const theta = t * Math.PI * 2
    const cx = Math.cos(theta)
    const cz = Math.sin(theta)
    const nx = (cx * nr) / nLen
    const nz = (cz * nr) / nLen
    const normY = ny / nLen

    verts.push(cx * innerRadiusCm, 0, cz * innerRadiusCm, nx, normY, nz, t, 0)
    verts.push(cx * outerRadiusCm, heightCm, cz * outerRadiusCm, nx, normY, nz, t, 1)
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
 * Builds a luminous ergonomic cookware handle extending along +X from x=0 to lengthCm
 * with slight upward tilt.
 */
export function buildPanHandleMesh(
  lengthCm: number,
  widthCm: number = 2.2,
  thicknessCm: number = 0.85,
  elevationDeg: number = 12
): RenderMesh {
  const builder = new MeshBuilder(createStandardLayout())
  builder.topology = MeshTopology.Triangles
  builder.indexType = MeshIndexType.UInt16

  const rad = (elevationDeg * Math.PI) / 180
  const rise = Math.sin(rad) * lengthCm
  const run = Math.cos(rad) * lengthCm
  const hw0 = widthCm * 0.42
  const hw1 = widthCm * 0.56
  const ht = thicknessCm * 0.5

  const p0 = new vec3(0, -ht, -hw0)
  const p1 = new vec3(0, -ht, hw0)
  const p2 = new vec3(0, ht, hw0)
  const p3 = new vec3(0, ht, -hw0)

  const p4 = new vec3(run, rise - ht, -hw1)
  const p5 = new vec3(run, rise - ht, hw1)
  const p6 = new vec3(run, rise + ht, hw1)
  const p7 = new vec3(run, rise + ht, -hw1)

  const verts: number[] = []
  const indices: number[] = []

  const addQuad = (a: vec3, b: vec3, c: vec3, d: vec3, n: vec3) => {
    const base = verts.length / 8
    verts.push(
      a.x, a.y, a.z, n.x, n.y, n.z, 0, 0,
      b.x, b.y, b.z, n.x, n.y, n.z, 1, 0,
      c.x, c.y, c.z, n.x, n.y, n.z, 1, 1,
      d.x, d.y, d.z, n.x, n.y, n.z, 0, 1
    )
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3)
  }

  addQuad(p3, p2, p6, p7, vec3.up())
  addQuad(p0, p4, p5, p1, vec3.down())
  addQuad(p1, p5, p6, p2, vec3.forward())
  addQuad(p0, p3, p7, p4, vec3.back())
  addQuad(p4, p7, p6, p5, vec3.right())
  addQuad(p0, p1, p2, p3, vec3.left())

  builder.appendVerticesInterleaved(verts)
  builder.appendIndices(indices)
  builder.updateMesh()
  return builder.getMesh()
}

/**
 * Builds a chamfered rectangular juice-groove border in XZ plane (for Zone C cutting board).
 */
export function buildChamferedJuiceGrooveMesh(
  widthCm: number,
  depthCm: number,
  chamferCm: number = 1.6,
  thicknessCm: number = 0.45
): RenderMesh {
  const builder = new MeshBuilder(createStandardLayout())
  builder.topology = MeshTopology.Triangles
  builder.indexType = MeshIndexType.UInt16

  const hw = widthCm * 0.5
  const hd = depthCm * 0.5
  const c = Math.min(chamferCm, hw * 0.4, hd * 0.4)

  const loop: Array<[number, number]> = [
    [-hw + c, -hd],
    [hw - c, -hd],
    [hw, -hd + c],
    [hw, hd - c],
    [hw - c, hd],
    [-hw + c, hd],
    [-hw, hd - c],
    [-hw, -hd + c],
  ]

  const verts: number[] = []
  const indices: number[] = []
  const halfT = thicknessCm * 0.5

  for (let i = 0; i < loop.length; i++) {
    const [x0, z0] = loop[i]
    const [x1, z1] = loop[(i + 1) % loop.length]
    const dx = x1 - x0
    const dz = z1 - z0
    const len = Math.max(0.001, Math.hypot(dx, dz))
    const nx = dz / len
    const nz = -dx / len

    const base = verts.length / 8
    verts.push(
      x0 - nx * halfT, 0, z0 - nz * halfT, 0, 1, 0, 0, 0,
      x1 - nx * halfT, 0, z1 - nz * halfT, 0, 1, 0, 1, 0,
      x1 + nx * halfT, 0, z1 + nz * halfT, 0, 1, 0, 1, 1,
      x0 + nx * halfT, 0, z0 + nz * halfT, 0, 1, 0, 0, 1
    )
    indices.push(base, base + 2, base + 1, base, base + 3, base + 2)
  }

  builder.appendVerticesInterleaved(verts)
  builder.appendIndices(indices)
  builder.updateMesh()
  return builder.getMesh()
}
