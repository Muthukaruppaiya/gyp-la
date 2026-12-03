/* Pictures made once when the page loads, then reused every frame. */

export const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const smooth = (a: number, b: number, n: number) => {
  const t = clamp((n - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453
  return s - Math.floor(s)
}

const TABLE = new Float32Array(65536)
for (let i = 0; i < TABLE.length; i++) TABLE[i] = hash(i + 0.37)

/** Smooth 2D noise that repeats every `period` in x, so tiles join without a seam */
function noise2(x: number, y: number, period: number, seed: number) {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const fx = x - xi
  const fy = y - yi
  const u = fx * fx * (3 - 2 * fx)
  const v = fy * fy * (3 - 2 * fy)
  const x0 = ((xi % period) + period) % period
  const x1 = (x0 + 1) % period
  const at = (px: number, py: number) => TABLE[(px * 157 + py * 2711 + seed * 7919) & 65535]
  return mix(mix(at(x0, yi), at(x1, yi), u), mix(at(x0, yi + 1), at(x1, yi + 1), u), v)
}

const ridged = (x: number, y: number, period: number, seed: number) =>
  1 - Math.abs(2 * noise2(x, y, period, seed) - 1)

export function makeCanvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}

export type Range = { rock: HTMLCanvasElement; snow: HTMLCanvasElement; tinted: HTMLCanvasElement }

/** A mountain range with carved, lit rock faces and snow on the high parts */
export function makeRange(seed: number, peaks: number, snowLine: number): Range {
  const w = 1200
  const h = 340
  const rock = makeCanvas(w, h)
  const snow = makeCanvas(w, h)
  const rc = rock.getContext('2d')!
  const sc = snow.getContext('2d')!
  const rd = rc.createImageData(w, h)
  const sd = sc.createImageData(w, h)
  const field = new Float32Array((w + 3) * (h + 3))
  for (let y = 0; y < h + 3; y++) {
    for (let x = 0; x < w + 3; x++) {
      let sum = 0
      let amp = 0.5
      let per = peaks * 2
      for (let o = 0; o < 5; o++) {
        // Slanting the pattern gives gullies that run down the face
        const ny = (y / w) * per * 0.42
        sum += ridged((x / w) * per + Math.sin(y * 0.016 + o) * 0.35, ny, per, seed + o) * amp
        amp *= 0.46
        per *= 2
      }
      field[y * (w + 3) + x] = sum
    }
  }
  // Skyline: a few big peaks with smaller ones on their shoulders
  const line = new Float32Array(w)
  let least = 9
  let most = -9
  for (let x = 0; x < w; x++) {
    let amp = 0.6
    let per = peaks
    let r = 0
    for (let o = 0; o < 6; o++) {
      r += ridged((x / w) * per, 3 + o, per, seed + 20 + o) * amp
      amp *= 0.4
      per *= 2
    }
    line[x] = r
    least = Math.min(least, r)
    most = Math.max(most, r)
  }
  for (let x = 0; x < w; x++) {
    const top = h * (0.03 + 0.85 * (1 - ((line[x] - least) / (most - least)) ** 1.35))
    for (let y = Math.floor(top); y < h; y++) {
      const i = (y * w + x) * 4
      const f = y * (w + 3) + x
      const slope = (field[f] - field[f + 2]) * 6 + (field[f] - field[f + (w + 3) * 2]) * 2.4
      const lit = clamp(0.72 + slope * 0.75, 0.42, 1)
      const edge = clamp(y - top)
      const d = rd.data
      d[i] = d[i + 1] = d[i + 2] = lit * 255
      d[i + 3] = edge * 255
      const depth = h * snowLine - y + (field[f] - 0.45) * h * 0.42
      const cover = clamp(depth / 10) * clamp(0.65 + slope * 1.1)
      if (cover > 0) {
        const sh = clamp(0.8 + slope * 0.5, 0.6, 1)
        sd.data[i] = sh * 250
        sd.data[i + 1] = sh * 252
        sd.data[i + 2] = Math.min(255, sh * 262)
        sd.data[i + 3] = cover * edge * 245
      }
    }
  }
  rc.putImageData(rd, 0, 0)
  sc.putImageData(sd, 0, 0)
  return { rock, snow, tinted: makeCanvas(w, h) }
}

/** Colours a range for the time of day */
export function tintRange(r: Range, rock: string, light: string, haze: string) {
  const { width: w, height: h } = r.tinted
  const c = r.tinted.getContext('2d')!
  c.globalCompositeOperation = 'source-over'
  c.globalAlpha = 1
  c.clearRect(0, 0, w, h)
  c.drawImage(r.rock, 0, 0)
  c.globalCompositeOperation = 'multiply'
  c.fillStyle = rock
  c.fillRect(0, 0, w, h)
  c.globalCompositeOperation = 'source-over'
  c.drawImage(r.snow, 0, 0)
  c.globalCompositeOperation = 'multiply'
  c.fillStyle = light
  c.fillRect(0, 0, w, h)
  c.globalCompositeOperation = 'source-over'
  const g = c.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, 'rgba(255,255,255,0)')
  g.addColorStop(0.25, haze.replace(/[\d.]+\)$/, '0.12)'))
  g.addColorStop(1, haze)
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
  c.globalCompositeOperation = 'destination-in'
  c.drawImage(r.rock, 0, 0)
  c.globalCompositeOperation = 'source-over'
}

/** Soft cloud built from many faint puffs, brighter on top */
export function makeCloud(seed: number) {
  const c = makeCanvas(420, 190)
  const g = c.getContext('2d')!
  for (let i = 0; i < 90; i++) {
    const t = hash(seed * 100 + i)
    const x = 60 + t * 300
    const tall = Math.sin(t * Math.PI) * 78
    const y = 132 - hash(seed * 200 + i) * tall
    const r = 20 + hash(seed * 300 + i) * 30 * (0.5 + Math.sin(t * Math.PI))
    const shade = Math.round(mix(255, 214, clamp((y - 60) / 90)))
    const p = g.createRadialGradient(x, y, 0, x, y, r)
    p.addColorStop(0, `rgba(${shade},${shade},${Math.min(255, shade + 8)},0.2)`)
    p.addColorStop(1, `rgba(${shade},${shade},${shade},0)`)
    g.fillStyle = p
    g.fillRect(x - r, y - r, r * 2, r * 2)
  }
  return c
}

/** Pine with drooping, layered branches, lit from the right */
export function makePine(seed: number) {
  const c = makeCanvas(180, 300)
  const g = c.getContext('2d')!
  const trunk = g.createLinearGradient(82, 0, 98, 0)
  trunk.addColorStop(0, '#2b1d15')
  trunk.addColorStop(1, '#6b4a34')
  g.fillStyle = trunk
  g.beginPath()
  g.moveTo(88, 20)
  g.lineTo(92, 20)
  g.lineTo(97, 300)
  g.lineTo(83, 300)
  g.fill()
  const rows = 30
  g.lineCap = 'round'
  for (let pass = 0; pass < 2; pass++) {
    for (let r = 0; r < rows; r++) {
      const t = r / rows
      const y = 14 + t * 248
      const reach = (6 + t * 74) * (0.82 + hash(seed * 50 + r) * 0.36)
      for (const side of [-1, 1]) {
        const n = 4 + Math.floor(t * 7)
        for (let k = 0; k < n; k++) {
          const u = (k + 0.4) / n
          const bx = 90 + side * reach * u
          const by = y + reach * u * u * 0.36 + hash(seed + r * 7 + k) * 5
          const light = (side > 0 ? 0.55 : 0.2) + hash(seed + r + k * 3) * 0.25 + (pass ? 0.12 : -0.15)
          g.strokeStyle = `rgb(${Math.round(mix(14, 84, light))},${Math.round(mix(44, 130, light))},${Math.round(mix(38, 78, light))})`
          g.lineWidth = pass ? 2 : 4.4
          g.beginPath()
          g.moveTo(bx - side * 7, by - 4)
          g.lineTo(bx + side * (4 + u * 4), by + 5 + t * 5)
          g.stroke()
        }
      }
    }
  }
  return c
}

export function makeBoulder(seed: number) {
  const c = makeCanvas(160, 120)
  const g = c.getContext('2d')!
  g.beginPath()
  const pts: [number, number][] = []
  for (let i = 0; i <= 14; i++) {
    const a = Math.PI + (i / 14) * Math.PI
    const r = 0.8 + hash(seed * 9 + i) * 0.24
    pts.push([80 + Math.cos(a) * 72 * r, 116 + Math.sin(a) * 92 * r])
  }
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
  g.closePath()
  g.clip()
  const base = g.createLinearGradient(20, 100, 120, 10)
  base.addColorStop(0, '#3f3c42')
  base.addColorStop(0.55, '#77737a')
  base.addColorStop(1, '#b7b1b0')
  g.fillStyle = base
  g.fillRect(0, 0, 160, 120)
  for (let i = 0; i < 260; i++) {
    const v = hash(seed + i) > 0.5 ? 255 : 0
    g.fillStyle = `rgba(${v},${v},${v},${0.03 + hash(i) * 0.07})`
    g.fillRect(hash(seed + i * 2) * 160, hash(seed + i * 3) * 120, 2 + hash(i + 4) * 9, 1 + hash(i + 9) * 4)
  }
  g.strokeStyle = 'rgba(20,18,24,.35)'
  g.lineWidth = 1.6
  for (let i = 0; i < 4; i++) {
    const x = 30 + hash(seed + i * 31) * 100
    g.beginPath()
    g.moveTo(x, 20 + hash(i + seed) * 40)
    g.lineTo(x + (hash(i + 5) - 0.5) * 30, 70)
    g.lineTo(x + (hash(i + 8) - 0.5) * 50, 118)
    g.stroke()
  }
  return c
}

/** Grain for the soil, drawn over the ground colour */
export function makeSoil() {
  const s = 320
  const c = makeCanvas(s, s)
  const g = c.getContext('2d')!
  const d = g.createImageData(s, s)
  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      let n = 0
      let amp = 0.5
      let per = 8
      for (let o = 0; o < 4; o++) {
        // Wrap in y as well, by blending the two ends
        const v = y / s
        const a = noise2((x / s) * per, v * per, per, 60 + o)
        const b = noise2((x / s) * per, (v - 1) * per + 900, per, 60 + o)
        n += mix(a, b, smooth(0.75, 1, v) * 0.999) * amp
        amp *= 0.55
        per *= 2
      }
      const i = (y * s + x) * 4
      const v = n > 0.5 ? 255 : 0
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v
      d.data[i + 3] = Math.min(1, Math.abs(n - 0.5) * 2.2) * 110
    }
  }
  g.putImageData(d, 0, 0)
  for (let i = 0; i < 70; i++) {
    const x = 12 + hash(i + 3) * 296
    const y = 12 + hash(i + 41) * 296
    const r = 2 + hash(i + 8) ** 3 * 10
    g.fillStyle = 'rgba(0,0,0,.35)'
    g.beginPath()
    g.ellipse(x + 1, y + 2, r, r * 0.7, 0, 0, 7)
    g.fill()
    g.fillStyle = 'rgba(190,180,172,.5)'
    g.beginPath()
    g.ellipse(x, y, r, r * 0.65, 0, 0, 7)
    g.fill()
  }
  return c
}

/** A copy of a picture with a colour washed over it, keeping its outline */
export function wash(src: HTMLCanvasElement, color: string, into = makeCanvas(src.width, src.height)) {
  const g = into.getContext('2d')!
  g.globalCompositeOperation = 'source-over'
  g.clearRect(0, 0, into.width, into.height)
  g.drawImage(src, 0, 0)
  g.globalCompositeOperation = 'source-atop'
  g.fillStyle = color
  g.fillRect(0, 0, into.width, into.height)
  return into
}
