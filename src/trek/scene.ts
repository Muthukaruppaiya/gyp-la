import { drawHiker, type Paint } from './hiker'
import {
  clamp,
  hash,
  makeBoulder,
  makeCloud,
  makePine,
  makeRange,
  makeSoil,
  mix,
  smooth,
  tintRange,
  wash,
  type Range,
} from './textures'

/** Length of the trail, in world units */
const TRAIL = 5200
const STEP = 10
const START = -2000
const END = TRAIL + 2000

const slopeAt = (x: number) => {
  const t = x / TRAIL
  const climb =
    0.03 +
    0.07 * smooth(0.08, 0.25, t) +
    0.13 * smooth(0.35, 0.5, t) -
    0.08 * smooth(0.66, 0.76, t) -
    0.15 * smooth(0.88, 0.96, t) -
    0.2 * smooth(1.1, 1.2, t)
  const bumps = Math.sin(x * 0.017) * 0.05 + Math.sin(x * 0.043) * 0.035 + Math.sin(x * 0.11) * 0.02
  return climb + bumps * (1 - smooth(0.9, 0.96, t))
}
const heights: number[] = []
{
  let h = 0
  for (let x = START; x <= END; x += STEP) {
    heights.push(h)
    h += slopeAt(x) * STEP
  }
}
const rawHeight = (x: number) => {
  const i = clamp((x - START) / STEP, 0, heights.length - 2)
  const n = Math.floor(i)
  return mix(heights[n], heights[n + 1], i - n)
}
const zero = rawHeight(0)
const heightAt = (x: number) => rawHeight(x) - zero

type Rgb = [number, number, number]
const rgb = (hex: string): Rgb => {
  const n = parseInt(hex.slice(1), 16)
  return [n >> 16, (n >> 8) & 255, n & 255]
}
const css = (c: Rgb, a = 1) =>
  `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`
const blend = (a: Rgb, b: Rgb, t: number): Rgb => [
  mix(a[0], b[0], t),
  mix(a[1], b[1], t),
  mix(a[2], b[2], t),
]

/* Colours through the day: when, sky top, sky low, far, mid, near, soil, grass, light */
const DAY = [
  [0, '#7fb0dc', '#ffdcbb', '#c99fa6', '#a07f8e', '#6f667c', '#594638', '#8b9550', '#ffe6d0'],
  [0.24, '#5ba9e2', '#e6f4f8', '#a9c3d8', '#7f9fb0', '#567d7c', '#5e4a38', '#6a9a48', '#ffffff'],
  [0.5, '#4f9fe0', '#f8efd9', '#a9b5cc', '#8592ad', '#69718c', '#63554b', '#8f9160', '#fff6e2'],
  [0.64, '#2d2459', '#ff9560', '#a35c80', '#744470', '#4e345f', '#43323f', '#7d5a56', '#ffc09a'],
  [0.82, '#0a1233', '#49437f', '#4a4c8c', '#33376b', '#22264f', '#1c1c34', '#3b4468', '#9aa4e0'],
  [1, '#050a22', '#232c64', '#3a447e', '#28305f', '#1a2046', '#15172c', '#363f63', '#8d9ad8'],
].map(([at, ...colors]) => ({ at: at as number, colors: (colors as string[]).map(rgb) }))

function dayColors(p: number): Rgb[] {
  let i = 0
  while (i < DAY.length - 2 && p > DAY[i + 1].at) i++
  const a = DAY[i]
  const b = DAY[i + 1]
  const t = smooth(a.at, b.at, p)
  return a.colors.map((c, k) => blend(c, b.colors[k], t))
}

type Assets = {
  ranges: Range[]
  clouds: HTMLCanvasElement[]
  pines: HTMLCanvasElement[]
  boulders: HTMLCanvasElement[]
  soil: HTMLCanvasElement
  clouds2: HTMLCanvasElement[]
  pines2: HTMLCanvasElement[]
  hazy: HTMLCanvasElement[]
  boulders2: HTMLCanvasElement[]
  tintedAt: number
}
let assets: Assets | null = null

function load(): Assets {
  if (assets) return assets
  const clouds = [1, 2, 3].map(makeCloud)
  const pines = [1, 2, 3].map(makePine)
  const boulders = [1, 2, 3].map(makeBoulder)
  const copy = (list: HTMLCanvasElement[]) => list.map((c) => wash(c, 'rgba(0,0,0,0)'))
  assets = {
    ranges: [makeRange(1, 4, 0.5), makeRange(6, 5, 0.26), makeRange(11, 6, 0)],
    clouds,
    pines,
    boulders,
    soil: makeSoil(),
    clouds2: copy(clouds),
    pines2: copy(pines),
    hazy: copy(pines),
    boulders2: copy(boulders),
    tintedAt: -1,
  }
  return assets
}

/** Recolour the pictures for the time of day, one small job per frame so scrolling stays smooth */
function retint(a: Assets, p: number) {
  const first = a.tintedAt < 0
  if (!first && jobs.length === 0 && Math.abs(a.tintedAt - p) < 0.006) return
  if (jobs.length === 0) {
    a.tintedAt = p
    const [, low, far, mid, near, , , light] = dayColors(p)
    const night = smooth(0.66, 0.84, p)
    const dusk = smooth(0.53, 0.66, p)
    const shade = css(rgb('#0e1636'), night * 0.62)
    const warm = css(rgb('#8a3a2a'), dusk * 0.28 * (1 - night))
    const cloudTint = blend(rgb('#ff9f78'), rgb('#343a78'), night)
    const both = (src: HTMLCanvasElement, into: HTMLCanvasElement) => {
      wash(src, warm, into)
      const g = into.getContext('2d')!
      g.globalCompositeOperation = 'source-atop'
      g.fillStyle = shade
      g.fillRect(0, 0, into.width, into.height)
    }
    ;[far, mid, near].forEach((color, k) => {
      jobs.push(() =>
        tintRange(
          a.ranges[k],
          css(blend(color, rgb('#ffffff'), 0.2)),
          css(light),
          css(blend(color, low, 0.66 - k * 0.12), 0.94),
        ),
      )
    })
    a.clouds.forEach((c, i) =>
      jobs.push(() => wash(c, css(cloudTint, Math.max(dusk * 0.42, night * 0.78)), a.clouds2[i])),
    )
    a.pines.forEach((c, i) =>
      jobs.push(() => {
        both(c, a.pines2[i])
        wash(c, css(blend(near, low, 0.3), 0.72), a.hazy[i])
        both(a.boulders[i], a.boulders2[i])
      }),
    )
  }
  do jobs.shift()?.()
  while (first && jobs.length)
}
const jobs: (() => void)[] = []

export type View = { width: number; height: number }

function layout({ width: W, height: H }: View, p: number) {
  const wide = W > 900
  const s = clamp(Math.min(H / 780, W / 560), 0.62, 1.5) * (wide ? 0.95 : 0.95)
  const camX = clamp(p / 0.94) * TRAIL
  const camH = heightAt(camX)
  const fx = W * (wide ? 0.76 : 0.4)
  const fy = H - (wide ? 92 : 104) * Math.max(0.85, s * 0.8)
  return {
    W,
    H,
    wide,
    s,
    camX,
    camH,
    fx,
    fy,
    sx: (x: number) => (x - camX) * s + fx,
    sy: (h: number) => fy - (h - camH) * s,
    left: camX - fx / s - 80,
    right: camX + (W - fx) / s + 80,
    night: smooth(0.66, 0.84, p),
    dusk: smooth(0.53, 0.66, p),
  }
}

const wrap = (n: number, span: number) => ((n % span) + span) % span

/** Sky, sun, moon, mountains and distant trees. Sits behind the page. */
export function drawBack(ctx: CanvasRenderingContext2D, view: View, p: number, time: number) {
  const a = load()
  retint(a, p)
  const { W, H, wide, s, camX, camH, fx, night, dusk } = layout(view, p)
  const [top, low, far, mid, near] = dayColors(p)
  const climb = camH * s

  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.85)
  sky.addColorStop(0, css(top))
  sky.addColorStop(0.55, css(blend(top, low, 0.55)))
  sky.addColorStop(1, css(low))
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, W, H)

  if (night > 0) {
    for (let i = 0; i < 220; i++) {
      const x = wrap(hash(i) * 1.1 * W - camX * 0.008, W)
      const y = hash(i + 500) ** 1.3 * H * 0.8
      const twinkle = 0.6 + 0.4 * Math.sin(time * (0.6 + hash(i + 9)) + i)
      ctx.fillStyle = `rgba(255,248,232,${night * twinkle * (0.25 + hash(i + 70) * 0.75)})`
      const r = 0.4 + hash(i + 33) ** 4 * 1.7
      ctx.beginPath()
      ctx.arc(x, y, r, 0, 7)
      ctx.fill()
    }
  }

  // Sun with a wide soft glow
  const sunP = clamp(p / 0.72)
  const sunX = W * mix(wide ? 0.55 : 0.3, 0.86, sunP)
  const sunY = H * (0.6 - Math.sin(sunP * Math.PI) * 0.42 + smooth(0.8, 1, sunP) * 0.12)
  const sunR = 34 * s
  const golden = Math.max(dusk, 1 - smooth(0, 0.2, p))
  const sun = blend(rgb('#fffbe8'), rgb('#ffb26b'), golden)
  if (night < 1) {
    const reach = sunR * (9 + golden * 8)
    const halo = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, reach)
    halo.addColorStop(0, css(sun, 0.85 * (1 - night)))
    halo.addColorStop(0.12, css(sun, 0.45 * (1 - night)))
    halo.addColorStop(0.45, css(sun, 0.13 * (1 - night)))
    halo.addColorStop(1, css(sun, 0))
    ctx.fillStyle = halo
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = css(blend(sun, rgb('#ffffff'), 0.6), 1 - night)
    ctx.beginPath()
    ctx.arc(sunX, sunY, sunR, 0, 7)
    ctx.fill()
  }

  // Crescent moon from the logo
  const rise = smooth(0.72, 0.95, p)
  if (rise > 0) {
    const mx = W * (wide ? 0.86 : 0.8)
    const my = H * mix(0.75, wide ? 0.5 : 0.46, rise)
    const r = (wide ? 38 : 30) * s
    const glow = ctx.createRadialGradient(mx, my, r * 0.4, mx, my, r * 7)
    glow.addColorStop(0, `rgba(255,226,170,${0.34 * rise})`)
    glow.addColorStop(1, 'rgba(255,226,170,0)')
    ctx.fillStyle = glow
    ctx.fillRect(mx - r * 7, my - r * 7, r * 14, r * 14)
    ctx.fillStyle = `rgba(250,226,176,${rise})`
    ctx.beginPath()
    ctx.arc(mx, my, r, 0.25 * Math.PI, 1.55 * Math.PI)
    ctx.quadraticCurveTo(mx - r * 0.75, my + r * 0.25, mx + r * 0.71, my + r * 0.71)
    ctx.fill()
  }

  const clouds = (n: number, seed: number, y0: number, spread: number, size: number, speed: number, alpha: number) => {
    const span = W + size * 2
    for (let i = 0; i < n; i++) {
      const w = size * (0.6 + hash(i + seed) * 0.7)
      const x = wrap((i / n + hash(i + seed + 4) * 0.12) * span - camX * s * speed + time * 120 * speed, span) - size * 1.2
      ctx.globalAlpha = alpha * (0.6 + hash(i + seed + 8) * 0.4)
      ctx.drawImage(a.clouds2[i % 3], x, y0 + hash(i + seed + 12) * spread, w, w * 0.45)
    }
    ctx.globalAlpha = 1
  }
  clouds(6, 3, H * 0.04 + climb * 0.02, H * 0.3, 330 * s, 0.03, 0.75 - night * 0.45)

  // Mountain ranges with mist between them
  const ranges = [
    { speed: 0.04, base: 0.72, tall: 0.36, width: 1.1, sink: 0.05, color: far },
    { speed: 0.1, base: 0.84, tall: 0.32, width: 1.2, sink: 0.13, color: mid },
    { speed: 0.22, base: 0.97, tall: 0.28, width: 1.1, sink: 0.27, color: near },
  ]
  ranges.forEach(({ speed, base, tall, width, sink, color }, k) => {
    const tw = Math.max(1500, W) * width
    const th = H * tall
    const y = H * (base - tall) + climb * sink
    if (y < H) {
      const shift = wrap(camX * s * speed + k * 340, tw)
      for (let x = -shift; x < W; x += tw - 1) ctx.drawImage(a.ranges[k].tinted, x, y, tw, th)
    }
    const floor = y + th
    const haze = blend(color, low, 0.62 - k * 0.1)
    if (floor < H) {
      ctx.fillStyle = css(haze)
      ctx.fillRect(0, floor - 2, W, H - floor + 2)
    }
    const mist = ctx.createLinearGradient(0, floor - H * 0.22, 0, floor)
    mist.addColorStop(0, css(haze, 0))
    mist.addColorStop(1, css(haze, 0.75))
    ctx.fillStyle = mist
    ctx.fillRect(0, floor - H * 0.22, W, H * 0.22)
  })

  // Birds
  if (night < 0.6) {
    ctx.strokeStyle = css(blend(near, rgb('#10182c'), 0.5), 0.6 * (1 - night))
    ctx.lineWidth = 1.6
    for (let i = 0; i < 7; i++) {
      const x = wrap(time * 26 + i * 34 + hash(i) * 40 - camX * 0.1, W * 1.6) - W * 0.2
      const y = H * (wide ? 0.3 : 0.62) + hash(i + 5) * 60 + Math.sin(time * 0.5 + i) * 8
      const flap = Math.sin(time * 7 + i * 1.7) * 4
      ctx.beginPath()
      ctx.moveTo(x - 8, y - flap)
      ctx.quadraticCurveTo(x - 3, y - 3, x, y)
      ctx.quadraticCurveTo(x + 3, y - 3, x + 8, y - flap)
      ctx.stroke()
    }
  }

  // Sea of clouds once the friends are high up
  const above = smooth(0.46, 0.64, p)
  if (above > 0) {
    for (let row = 0; row < 3; row++) {
      clouds(8, row * 40, H * mix(1.1, 0.58 + row * 0.13, above), 40, 620 * s, 0.07 + row * 0.07, 0.95)
    }
  }

  // Distant pines
  const trees = 1 - smooth(0.36, 0.52, p)
  if (trees > 0) {
    const speed = 0.5
    const gap = 38
    const first = Math.floor((camX * speed - fx / s) / gap) - 3
    for (let i = first; i < first + W / s / gap + 7; i++) {
      const size = (70 + hash(i + 8) * 90) * s
      const x = (i * gap + hash(i) * 34 - camX * speed) * s + fx
      const y = H * 0.93 + climb * 0.28 + hash(i + 3) * 22 * s
      ctx.drawImage(a.hazy[((i % 3) + 3) % 3], x - size * 0.3, y - size, size * 0.6, size)
    }
  }
}

/** Trail, trees, camp and the two friends. Sits in front of the page. */
export function drawFront(
  ctx: CanvasRenderingContext2D,
  view: View,
  p: number,
  move: number,
  face: number,
  time: number,
) {
  const a = load()
  const { W, H, wide, s, camX, fx, fy, sx, sy, left, right, night, dusk } = layout(view, p)
  const [, low, , , , soil, grass] = dayColors(p)
  ctx.clearRect(0, 0, W, H)

  // Pines stand only near the edges of the trail, short enough not to hide the page
  const spot = 74
  for (let i = Math.floor(left / spot) - 2; i <= right / spot + 2; i++) {
    const x = i * spot + hash(i + 2) * 52
    const t = x / TRAIL
    const forest = smooth(-0.12, 0.06, t) * (1 - smooth(0.4, 0.54, t))
    if (hash(i + 77) < forest * 0.72) {
      const size = (54 + hash(i + 5) * 56) * s
      ctx.drawImage(a.pines2[((i % 3) + 3) % 3], sx(x) - size * 0.3, sy(heightAt(x)) - size + 8 * s, size * 0.6, size)
    }
    const rocks = 0.12 + smooth(0.34, 0.5, t) * 0.5 - smooth(0.9, 0.96, t) * 0.6
    if (hash(i + 141) < rocks) {
      const w = (18 + hash(i + 12) ** 2 * 50) * s
      ctx.drawImage(a.boulders2[((i % 3) + 3) % 3], sx(x) - w / 2, sy(heightAt(x)) - w * 0.66, w, w * 0.75)
    }
  }

  // Tent
  const tentX = TRAIL + (wide ? 214 : 205)
  if (right > TRAIL - 100) {
    const x = sx(tentX)
    const y = sy(heightAt(tentX)) + 4
    const dim = blend(rgb('#ffffff'), rgb('#5a5f94'), night * 0.5)
    const face = (pts: number[], from: string, to: string) => {
      const g = ctx.createLinearGradient(x - 90 * s, y - 100 * s, x + 90 * s, y)
      const m = (c: Rgb): Rgb => [(c[0] * dim[0]) / 255, (c[1] * dim[1]) / 255, (c[2] * dim[2]) / 255]
      g.addColorStop(0, css(m(rgb(from))))
      g.addColorStop(1, css(m(rgb(to))))
      ctx.fillStyle = g
      ctx.beginPath()
      for (let k = 0; k < pts.length; k += 2) ctx.lineTo(x + pts[k] * s, y - pts[k + 1] * s)
      ctx.closePath()
      ctx.fill()
    }
    ctx.strokeStyle = 'rgba(230,220,200,.5)'
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(x - 120 * s, y)
    ctx.lineTo(x - 10 * s, y - 98 * s)
    ctx.lineTo(x + 118 * s, y)
    ctx.stroke()
    face([14, 0, 10, 100, 60, 92, 98, 0], '#b5412a', '#7d2a1c')
    face([-84, 0, -10, 100, 10, 100, 16, 0], '#f08a55', '#d2552f')
    const inside = ctx.createRadialGradient(x - 22 * s, y - 16 * s, 2, x - 22 * s, y - 24 * s, 70 * s)
    inside.addColorStop(0, css(blend(rgb('#6a2a1a'), rgb('#ffe6a6'), night)))
    inside.addColorStop(1, css(blend(rgb('#3a1710'), rgb('#e08a3c'), night)))
    ctx.fillStyle = inside
    ctx.beginPath()
    ctx.moveTo(x - 46 * s, y)
    ctx.quadraticCurveTo(x - 20 * s, y - 46 * s, x - 7 * s, y - 88 * s)
    ctx.quadraticCurveTo(x - 4 * s, y - 40 * s, x + 2 * s, y)
    ctx.fill()
  }

  // Ground: colour, grain, then a darker lower part
  const trace = () => {
    ctx.beginPath()
    ctx.moveTo(-4, H + 4)
    for (let x = left; x <= right; x += 8) {
      ctx.lineTo(sx(x), sy(heightAt(x) + Math.sin(x * 0.31) * 0.8 + Math.sin(x * 0.73) * 0.6))
    }
    ctx.lineTo(W + 4, H + 4)
    ctx.closePath()
  }
  trace()
  const earth = ctx.createLinearGradient(0, fy - 70 * s, 0, H + 30)
  earth.addColorStop(0, css(blend(soil, rgb('#ffffff'), 0.1)))
  earth.addColorStop(0.5, css(soil))
  earth.addColorStop(1, css(blend(soil, rgb('#0a0912'), 0.6)))
  ctx.fillStyle = earth
  ctx.fill()
  ctx.save()
  ctx.clip()
  const grain = ctx.createPattern(a.soil, 'repeat')
  if (grain) {
    const size = 0.75 * s
    grain.setTransform(new DOMMatrix([size, 0, 0, size, sx(0), sy(0)]))
    ctx.globalCompositeOperation = 'soft-light'
    ctx.globalAlpha = 0.85
    ctx.fillStyle = grain
    ctx.fillRect(0, 0, W, H)
  }
  ctx.restore()

  // Turf, turning to snow higher up
  const turf = (x: number): Rgb => {
    const snow = smooth(0.6, 0.78, x / TRAIL)
    return blend(grass, blend(blend(rgb('#f7f4fa'), low, dusk * 0.25), rgb('#8d98d0'), night), snow)
  }
  ctx.lineCap = 'round'
  for (let k = 0; k < 2; k++) {
    for (let x = Math.floor(left / 24) * 24; x <= right; x += 24) {
      const c = turf(x)
      ctx.strokeStyle = css(k ? blend(c, rgb('#ffffff'), 0.15) : blend(c, rgb('#120d10'), 0.35))
      ctx.lineWidth = (k ? 5 : 9 + hash(x) * 6) * s
      const drop = k ? 0 : -3
      ctx.beginPath()
      ctx.moveTo(sx(x), sy(heightAt(x) + drop))
      ctx.lineTo(sx(x + 12), sy(heightAt(x + 12) + drop))
      ctx.lineTo(sx(x + 24), sy(heightAt(x + 24) + drop))
      ctx.stroke()
    }
  }
  for (let i = Math.floor(left / 11); i <= right / 11; i++) {
    const x = i * 11 + hash(i + 900) * 10
    const t = x / TRAIL
    if (hash(i + 400) > 0.95 * (1 - smooth(0.34, 0.66, t))) continue
    const wind = Math.sin(time * 1.4 + x * 0.02) * 3 + Math.sin(time * 3.1 + i) * 1
    const tall = (5 + hash(i + 31) * 11) * s
    ctx.strokeStyle = css(blend(turf(x), hash(i) > 0.5 ? rgb('#e9e2a0') : rgb('#0f1a10'), 0.28 * (1 - night * 0.6)))
    ctx.lineWidth = 1.3 * s
    ctx.beginPath()
    ctx.moveTo(sx(x), sy(heightAt(x)) + 2)
    ctx.quadraticCurveTo(sx(x), sy(heightAt(x)) - tall * 0.6, sx(x) + wind * s + (hash(i + 7) - 0.5) * 8 * s, sy(heightAt(x)) - tall)
    ctx.stroke()
  }

  // Campfire
  const fire = smooth(0.94, 0.99, p)
  if (fire > 0) {
    const x = sx(TRAIL + 130)
    const y = sy(heightAt(TRAIL + 130))
    const reach = 230 * s
    const glow = ctx.createRadialGradient(x, y - 14 * s, 2, x, y - 14 * s, reach)
    glow.addColorStop(0, `rgba(255,160,70,${(0.46 + Math.sin(time * 9) * 0.04) * fire})`)
    glow.addColorStop(1, 'rgba(255,150,60,0)')
    ctx.fillStyle = glow
    ctx.fillRect(x - reach, y - reach, reach * 2, reach * 2)
    ctx.lineWidth = 6 * s
    for (const d of [-1, 1]) {
      ctx.strokeStyle = d < 0 ? '#2c1a10' : '#4a2c1a'
      ctx.beginPath()
      ctx.moveTo(x - 15 * s * d, y)
      ctx.lineTo(x + 13 * s * d, y - 7 * s)
      ctx.stroke()
    }
    ctx.globalCompositeOperation = 'lighter'
    for (let k = 0; k < 16; k++) {
      const life = wrap(time * 1.3 + hash(k), 1)
      const fxx = x + (hash(k + 20) - 0.5) * 16 * s * (1 - life) + Math.sin(time * 6 + k) * 3 * s
      const fyy = y - 6 * s - life * 44 * s
      const r = (13 * (1 - life) + 2) * s * fire
      const g = ctx.createRadialGradient(fxx, fyy, 0, fxx, fyy, r)
      g.addColorStop(0, `rgba(255,${Math.round(210 - life * 130)},${Math.round(110 - life * 90)},${0.6 * (1 - life)})`)
      g.addColorStop(1, 'rgba(255,80,20,0)')
      ctx.fillStyle = g
      ctx.fillRect(fxx - r, fyy - r, r * 2, r * 2)
    }
    for (let k = 0; k < 8; k++) {
      const life = wrap(time * 0.45 + hash(k + 50), 1)
      ctx.fillStyle = `rgba(255,180,90,${(1 - life) * fire})`
      ctx.fillRect(x + Math.sin(time + k * 2) * 20 * s * life, y - (20 + life * 120) * s, 1.8, 1.8)
    }
    ctx.globalCompositeOperation = 'source-over'
  }

  // The two friends
  const sit = smooth(0.945, 0.99, p)
  const paint: Paint = (hex, light = 0) => {
    const base = blend(rgb(hex), light > 0 ? rgb('#fff0d8') : rgb('#0c1020'), Math.abs(light))
    return css(blend(blend(base, rgb('#8a3a2a'), dusk * 0.12 * (1 - night)), rgb('#141b42'), night * 0.34 * (1 - fire * 0.6)))
  }
  const hiker = (offset: number, kind: 'coder' | 'friend') => {
    const x = camX + offset
    ctx.save()
    ctx.translate(sx(x), sy(heightAt(x)))
    // Walking back down they turn round, so everything along the ground is mirrored
    const dir = face < 0 ? -1 : 1
    ctx.scale(s * dir * Math.max(0.2, Math.abs(face)), s)
    drawHiker(ctx, {
      x: x * dir,
      kind,
      move: move * (1 - sit),
      sit,
      time,
      paint,
      slope: slopeAt(x) * dir,
      ground: (dx) => heightAt(x) - heightAt(x + dx * dir),
    })
    ctx.restore()
  }
  hiker(-66, 'friend')
  hiker(44, 'coder')

  // Drifting specks: pollen in the forest, snow high up
  const snow = smooth(0.58, 0.72, p)
  for (let i = 0; i < 46; i++) {
    const x = wrap(hash(i) * W * 1.2 - camX * s * (0.5 + hash(i + 2) * 0.6) + Math.sin(time + i) * 14, W)
    const y = wrap(hash(i + 60) * H + time * mix(5, 34, snow) * (0.5 + hash(i + 9)), H)
    ctx.fillStyle = `rgba(255,255,255,${mix(0.18, 0.42, snow) * (0.3 + hash(i + 4) * 0.7)})`
    ctx.beginPath()
    ctx.arc(x, y, (0.6 + hash(i + 30) * mix(1, 1.9, snow)) * Math.max(0.8, s), 0, 7)
    ctx.fill()
  }

  // Blurred plants close to the camera
  const closeUp = 1 - smooth(0.4, 0.55, p)
  if (closeUp > 0) {
    const speed = 1.5
    const gap = 430
    const first = Math.floor((camX * speed - fx / s) / gap) - 1
    for (let i = first; i < first + W / s / gap + 3; i++) {
      const x = (i * gap + hash(i + 55) * 240 - camX * speed) * s + fx
      for (let b = -6; b <= 6; b++) {
        ctx.strokeStyle = css(blend(rgb('#12301c'), rgb('#2a5a30'), hash(i + b + 20)), closeUp * 0.85)
        ctx.lineWidth = (5 - Math.abs(b) * 0.35) * s
        ctx.beginPath()
        ctx.moveTo(x + b * 3 * s, H + 4)
        ctx.quadraticCurveTo(x + b * 6 * s, H - 26 * s, x + b * 13 * s + Math.sin(time + b) * 2, H - (46 - Math.abs(b) * 5) * s)
        ctx.stroke()
      }
    }
  }
}
