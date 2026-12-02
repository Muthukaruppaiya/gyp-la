import * as THREE from 'three'
import { LOGO_SHAPES } from '../data/logoShapes'

type LayerName = keyof typeof LOGO_SHAPES.layers

type LayerDef = [LayerName, number, number, number, number, number, number]

function makeMat(hex: number, metal: number, rough: number) {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(hex),
    metalness: metal,
    roughness: rough,
    envMapIntensity: metal > 0.5 ? 1.15 : 0.45,
  })
}

export function buildLogo() {
  const group = new THREE.Group()
  const BACK: LayerName[] = ['lighter', 'skin', 'goldIn']
  const LAYERS: LayerDef[] = [
    ['free', 0xd2a24a, 0.92, 0.26, -7.0, 4.0, 0.35],
    ['freeDark', 0x2a363b, 0.3, 0.5, -5.0, 3.0, 0.3],
    ['figure', 0x1e2a30, 0.25, 0.48, 0.0, 8.0, 0.55],
    ['lighter', 0x484a4e, 0.3, 0.42, 8.0, 2.0, 0.3],
    ['skin', 0xd6b58c, 0.05, 0.62, 8.0, 1.6, 0.25],
    ['goldIn', 0xd2a24a, 0.92, 0.26, 8.0, 3.0, 0.25],
    ['feather', 0xe9dbbb, 0.55, 0.32, 6.0, 3.2, 0.25],
  ]

  const materials: THREE.Material[] = []
  const geometries: THREE.BufferGeometry[] = []

  LAYERS.forEach((L) => {
    const polys = LOGO_SHAPES.layers[L[0]] || []
    const mat = makeMat(L[1], L[2], L[3])
    materials.push(mat)
    const onBack = BACK.includes(L[0])

    polys.forEach((p) => {
      const shape = new THREE.Shape(p.o.map((q) => new THREE.Vector2(q[0], q[1])))
      ;(p.h || []).forEach((h) => {
        shape.holes.push(new THREE.Path(h.map((q) => new THREE.Vector2(q[0], q[1]))))
      })

      const g = new THREE.ExtrudeGeometry(shape, {
        depth: L[5],
        bevelEnabled: true,
        bevelThickness: L[6],
        bevelSize: L[6],
        bevelOffset: -L[6],
        bevelSegments: 2,
        curveSegments: 1,
        steps: 1,
      })
      geometries.push(g)

      const m = new THREE.Mesh(g, mat)
      m.position.z = L[4]
      group.add(m)

      if (onBack) {
        const mb = new THREE.Mesh(g, mat)
        mb.position.z = -L[5] - 0.35
        group.add(mb)
      }
    })
  })

  const gold = makeMat(0xd2a24a, 0.92, 0.26)
  materials.push(gold)
  const cx = -17.9
  const cy = -71
  const w = 1.3

  const seg = (a: [number, number], b: [number, number]) => {
    const dx = b[0] - a[0]
    const dy = b[1] - a[1]
    const len = Math.sqrt(dx * dx + dy * dy)
    const boxGeo = new THREE.BoxGeometry(len, w, 1.6)
    geometries.push(boxGeo)
    const box = new THREE.Mesh(boxGeo, gold)
    box.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 10.9)
    box.rotation.z = Math.atan2(dy, dx)
    group.add(box)
    ;[a, b].forEach((pt) => {
      const cGeo = new THREE.CylinderGeometry(w / 2, w / 2, 1.6, 12)
      geometries.push(cGeo)
      const c = new THREE.Mesh(cGeo, gold)
      c.rotation.x = Math.PI / 2
      c.position.set(pt[0], pt[1], 10.9)
      group.add(c)
    })
  }

  seg([cx - 6.4, cy + 3.4], [cx - 10.2, cy])
  seg([cx - 10.2, cy], [cx - 6.4, cy - 3.4])
  seg([cx - 1.8, cy - 4.4], [cx + 1.8, cy + 4.4])
  seg([cx + 6.4, cy + 3.4], [cx + 10.2, cy])
  seg([cx + 10.2, cy], [cx + 6.4, cy - 3.4])

  group.position.set(1, 23, -5)
  const wrap = new THREE.Group()
  wrap.add(group)

  const dispose = () => {
    geometries.forEach((g) => g.dispose())
    materials.forEach((m) => m.dispose())
  }

  return { logo: wrap, dispose }
}

export function makeLogoEnvironment(renderer: THREE.WebGLRenderer) {
  const s = new THREE.Scene()
  const geo = new THREE.SphereGeometry(50, 32, 16)
  const pos = geo.attributes.position
  const cols: number[] = []
  const lo = new THREE.Color(0x14120f)
  const hi = new THREE.Color(0xcfd8e4)
  const c = new THREE.Color()
  for (let i = 0; i < pos.count; i++) {
    c.copy(lo).lerp(hi, (pos.getY(i) / 50 + 1) / 2)
    cols.push(c.r, c.g, c.b)
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3))
  s.add(
    new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide }),
    ),
  )

  const panel = (x: number, y: number, z: number, sx: number, sy: number, k: number) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(sx, sy),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(1, 0.96, 0.9).multiplyScalar(k),
        side: THREE.DoubleSide,
      }),
    )
    m.position.set(x, y, z)
    m.lookAt(0, 0, 0)
    s.add(m)
  }
  panel(-30, 22, 30, 26, 18, 5)
  panel(36, 8, 22, 16, 30, 3.5)
  panel(0, 38, -28, 30, 12, 4)

  const pm = new THREE.PMREMGenerator(renderer)
  const tex = pm.fromScene(s, 0.03).texture
  pm.dispose()
  s.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose()
      ;(obj.material as THREE.Material).dispose()
    }
  })
  return tex
}
