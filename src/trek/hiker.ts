type Pt = [number, number]
/** Colour for the current light. `light` goes from -1 (shadow) to 1 (bright). */
export type Paint = (hex: string, light?: number) => string
export type HikerOptions = {
  /** World position. The walk cycle comes from this, so planted feet never slide. */
  x: number
  slope: number
  /** 0 standing still, 1 walking */
  move: number
  /** 0 walking, 1 sitting */
  sit: number
  time: number
  kind: 'coder' | 'friend'
  paint: Paint
  /** Ground offset at a horizontal distance from the hiker, downwards positive */
  ground: (dx: number) => number
}

const CYCLE = 104
const LEG = 38
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const frac = (n: number) => n - Math.floor(n)
const ease = (u: number) => u * u * (3 - 2 * u)

/** Middle joint of a two-part limb. `bend` picks the side it bends to. */
function joint([ax, ay]: Pt, [bx, by]: Pt, len: number, bend: number): Pt {
  const dx = bx - ax
  const dy = by - ay
  const d = Math.max(0.001, Math.hypot(dx, dy))
  const h = Math.sqrt(Math.max(0, len * len - (d * d) / 4))
  return [(ax + bx) / 2 + (dy / d) * h * bend, (ay + by) / 2 - (dx / d) * h * bend]
}

export function drawHiker(ctx: CanvasRenderingContext2D, o: HikerOptions) {
  const { x, slope, move, sit, time, paint, ground } = o
  const coder = o.kind === 'coder'
  const c = coder
    ? { coat: '#2b3848', trouser: '#51463f', boot: '#3a271d', skin: '#c48a62', hair: '#1f1713', pack: '#80593a' }
    : { coat: '#d9542e', trouser: '#34505f', boot: '#4a3527', skin: '#a36c48', hair: '#231812', pack: '#2b7467' }

  /** A limb that narrows along its length, darker on the far edge */
  const limb = (points: Pt[], widths: number[], color: string, shade = 0) => {
    for (let i = 0; i < points.length - 1; i++) {
      const [ax, ay] = points[i]
      const [bx, by] = points[i + 1]
      const d = Math.max(0.001, Math.hypot(bx - ax, by - ay))
      const nx = -(by - ay) / d
      const ny = (bx - ax) / d
      const wa = widths[i] / 2
      const wb = widths[i + 1] / 2
      const mx = (ax + bx) / 2
      const my = (ay + by) / 2
      const g = ctx.createLinearGradient(mx + nx * wa, my + ny * wa, mx - nx * wa, my - ny * wa)
      const lead = nx > 0 ? 0.14 : -0.3
      g.addColorStop(0, paint(color, lead + shade))
      g.addColorStop(0.5, paint(color, shade))
      g.addColorStop(1, paint(color, (nx > 0 ? -0.3 : 0.14) + shade))
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.moveTo(ax + nx * wa, ay + ny * wa)
      ctx.lineTo(bx + nx * wb, by + ny * wb)
      ctx.arc(bx, by, wb, Math.atan2(ny, nx), Math.atan2(-ny, -nx), true)
      ctx.lineTo(ax - nx * wa, ay - ny * wa)
      ctx.arc(ax, ay, wa, Math.atan2(-ny, -nx), Math.atan2(ny, nx), true)
      ctx.fill()
    }
  }
  const stroke = (points: Pt[], width: number, color: string, light = 0) => {
    ctx.beginPath()
    points.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)))
    ctx.lineWidth = width
    ctx.strokeStyle = paint(color, light)
    ctx.stroke()
  }
  const fade = (x0: number, y0: number, x1: number, y1: number, color: string, from = -0.4, to = 0.2) => {
    const g = ctx.createLinearGradient(x0, y0, x1, y1)
    g.addColorStop(0, paint(color, from))
    g.addColorStop(1, paint(color, to))
    return g
  }
  const oval = (px: number, py: number, rx: number, ry: number, turn: number, style: string | CanvasGradient) => {
    ctx.beginPath()
    ctx.ellipse(px, py, rx, ry, turn, 0, Math.PI * 2)
    ctx.fillStyle = style
    ctx.fill()
  }

  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  const cycle = x / CYCLE
  const turn = cycle * Math.PI * 2
  const breathe = Math.sin(time * 2 + (coder ? 0 : 1)) * 0.7
  const bob = Math.cos(turn * 2) * 2.2 * move
  const hip: Pt = [mix(Math.sin(turn * 2) * 1.2 * move, -6, sit), mix(-64 + Math.abs(slope) * 14 + bob, -13, sit)]
  const lean = mix(0.12 + slope * 0.6 + Math.sin(turn * 2) * 0.025 * move, 0.1, sit)
  const spine = 45
  const shoulder: Pt = [hip[0] + Math.sin(lean) * spine, hip[1] - Math.cos(lean) * spine + breathe]
  // Shoulders turn against the hips while walking
  const twist = Math.cos(turn) * 3 * move

  // Soft shadow on the ground
  const shadow = ctx.createRadialGradient(0, 0, 2, 0, 0, 46)
  shadow.addColorStop(0, 'rgba(8,8,18,.42)')
  shadow.addColorStop(1, 'rgba(8,8,18,0)')
  ctx.save()
  ctx.translate(mix(-4, 16, sit), 0)
  ctx.rotate(-Math.atan(slope))
  ctx.scale(1, 0.17)
  ctx.fillStyle = shadow
  ctx.fillRect(-50, -50, 100, 100)
  ctx.restore()

  const drawLeg = (leg: number, shade: number) => {
    const t = frac(cycle + leg * 0.5)
    let rel: number
    let lift = 0
    let roll: number
    if (t < 0.5) {
      const u = t * 2
      rel = CYCLE / 4 - (CYCLE / 2) * u
      // Heel lands first, then the foot rolls on to the toe
      roll = u < 0.18 ? mix(-0.38, 0, u / 0.18) : u > 0.68 ? mix(0, 0.75, (u - 0.68) / 0.32) : 0
      if (u > 0.68) lift = ((u - 0.68) / 0.32) * 5 * move
    } else {
      const u = (t - 0.5) * 2
      rel = -CYCLE / 4 + (CYCLE / 2) * ease(u)
      lift = (Math.sin(u * Math.PI) * 13 + (1 - u) * 5) * move
      roll = mix(0.75, -0.38, ease(Math.min(1, u * 1.15)))
    }
    roll *= move
    const fx = mix(rel, 42 + leg * 9, sit)
    const ankle: Pt = [fx, ground(fx) - 9 - lift]
    const reach = Math.hypot(ankle[0] - hip[0], ankle[1] - hip[1])
    if (reach > LEG * 2 - 0.5) {
      const k = (LEG * 2 - 0.5) / reach
      ankle[0] = hip[0] + (ankle[0] - hip[0]) * k
      ankle[1] = hip[1] + (ankle[1] - hip[1]) * k
    }
    const root: Pt = [hip[0] + (leg ? -1 : 1) * Math.cos(turn) * 1.5 * move, hip[1]]
    const knee = joint(root, ankle, LEG, 1)
    limb([root, knee, ankle], [19, 13.5, 9.5], c.trouser, shade)
    // Folds behind the knee
    stroke([[knee[0] - 5, knee[1] + 1], [knee[0] + 3, knee[1] + 3]], 1.2, c.trouser, shade - 0.35)
    stroke([[knee[0] - 5, knee[1] + 5], [knee[0] + 2, knee[1] + 6]], 1, c.trouser, shade - 0.28)

    ctx.save()
    ctx.translate(ankle[0], ankle[1])
    ctx.rotate(mix(roll - Math.atan(slope), -0.5, sit))
    ctx.beginPath()
    ctx.moveTo(-6.5, -9)
    ctx.lineTo(5.5, -9)
    ctx.quadraticCurveTo(6, -1, 12, 1)
    ctx.quadraticCurveTo(17, 2.5, 16.5, 7)
    ctx.lineTo(-7.5, 7)
    ctx.quadraticCurveTo(-9, 0, -6.5, -9)
    ctx.fillStyle = fade(-8, 6, 10, -8, c.boot, shade - 0.35, shade + 0.18)
    ctx.fill()
    ctx.beginPath()
    ctx.roundRect(-8.5, 6, 26, 3.6, 1.6)
    ctx.fillStyle = paint('#17120f', shade)
    ctx.fill()
    for (let k = 0; k < 3; k++) stroke([[3 + k * 2, -6 + k * 3], [7 + k * 2, -5 + k * 3]], 1.1, '#d9b98a', shade - 0.1)
    stroke([[-6, -9], [5, -9]], 3.4, '#b9ad9c', shade - 0.1)
    ctx.restore()
  }

  const drawArm = (arm: number, shade: number) => {
    const swing = Math.sin(turn + arm * Math.PI) * mix(0.2, 1, move)
    const base: Pt = [shoulder[0] + (arm ? -twist : twist), shoulder[1] + 5]
    const hand: Pt = [
      base[0] + mix(26 + swing * 13, 27 + arm * 3, sit),
      base[1] + mix(21 - swing * 6, 26, sit),
    ]
    if (sit < 0.5) {
      // Pole: the tip stays planted while the body passes it
      const t = frac(cycle + arm * 0.5 + 0.25)
      const u = t < 0.5 ? 0 : (t - 0.5) * 2
      const tip = t < 0.5 ? 46 - CYCLE * t * 0.8 : 4.4 + 41.6 * ease(u)
      const ty = ground(tip) - Math.sin(u * Math.PI) * 14 * move
      const top: Pt = [hand[0] + 2, hand[1] - 11]
      ctx.globalAlpha = 1 - sit * 2
      stroke([top, [tip, ty]], 2.6, '#59636f', shade)
      stroke([[top[0] + 0.7, top[1]], [tip + 0.7, ty]], 0.9, '#e4e9ee', shade)
      const bx = mix(top[0], tip, 0.9)
      const by = mix(top[1], ty, 0.9)
      oval(bx, by, 5, 1.7, 0, paint('#20262e', shade))
      stroke([top, [hand[0] + 1, hand[1] + 4]], 5, '#1a1f27', shade)
      ctx.globalAlpha = 1
    }
    const elbow = joint(base, hand, 20.5, -1)
    limb([base, elbow, [hand[0] - 2, hand[1]]], [14, 11, 8.5], c.coat, shade)
    stroke([[elbow[0] - 3, elbow[1] - 3], [elbow[0] + 4, elbow[1] - 1]], 1.1, c.coat, shade - 0.35)
    // Hand with fingers wrapped round the grip
    oval(hand[0], hand[1], 5.6, 4.8, 0.3, fade(hand[0] - 5, hand[1] + 5, hand[0] + 5, hand[1] - 5, c.skin, shade - 0.25, shade + 0.15))
    for (let k = 0; k < 3; k++) stroke([[hand[0] + 1, hand[1] - 2.6 + k * 2.6], [hand[0] + 4.6, hand[1] - 2.2 + k * 2.6]], 0.9, c.skin, shade - 0.4)
  }

  drawArm(1, -0.32)
  drawLeg(1, -0.3)

  // Backpack
  ctx.save()
  ctx.translate(shoulder[0], shoulder[1])
  ctx.rotate(lean + Math.sin(turn * 2) * 0.02 * move)
  const pw = coder ? 27 : 34
  const ph = coder ? 41 : 50
  if (!coder) {
    ctx.beginPath()
    ctx.roundRect(-9 - pw, -15, pw + 2, 14, 7)
    ctx.fillStyle = fade(0, -15, 0, 0, '#e3a83f', 0.2, -0.3)
    ctx.fill()
    stroke([[-32, -15], [-32, -1]], 2, '#7a531c')
    stroke([[-18, -15], [-18, -1]], 2, '#7a531c')
  }
  ctx.beginPath()
  ctx.moveTo(-8, -1)
  ctx.quadraticCurveTo(-8 - pw, -4, -10 - pw, 14)
  ctx.quadraticCurveTo(-13 - pw, ph - 4, -4 - pw, ph)
  ctx.lineTo(-7, ph - 2)
  ctx.closePath()
  ctx.fillStyle = fade(-10 - pw, ph, -8, 0, c.pack, -0.42, 0.16)
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(-7, -1)
  ctx.quadraticCurveTo(-8 - pw, -5, -10 - pw, 13)
  ctx.quadraticCurveTo(-18, 17, -7, 12)
  ctx.fillStyle = fade(-30, 14, -10, -3, c.pack, -0.15, 0.28)
  ctx.fill()
  ctx.beginPath()
  ctx.roundRect(-13 - pw, ph * 0.5, 17, ph * 0.36, 5)
  ctx.fillStyle = fade(-13 - pw, ph, 4 - pw, ph * 0.5, c.pack, -0.45, 0.02)
  ctx.fill()
  stroke([[-pw * 0.75, 9], [-pw * 0.75, ph * 0.46]], 2, '#1b1a1c', 0)
  stroke([[-11 - pw, ph * 0.56], [2 - pw, ph * 0.56]], 1.2, '#1b1a1c', 0)
  ctx.restore()

  // Torso: chest, waist and a jacket hem
  const px = Math.cos(lean)
  const py = Math.sin(lean)
  const at = (side: number, up: number): Pt => [
    hip[0] + Math.sin(lean) * up + px * side,
    hip[1] - Math.cos(lean) * up + py * side + (up / spine) * breathe,
  ]
  ctx.beginPath()
  ctx.moveTo(...at(-10, -7))
  ctx.quadraticCurveTo(...at(-12, 12), ...at(-13, 30))
  ctx.quadraticCurveTo(...at(-12, 46), ...at(0, 47))
  ctx.quadraticCurveTo(...at(13, 45), ...at(14, 32))
  ctx.quadraticCurveTo(...at(13, 14), ...at(12, -6))
  ctx.closePath()
  ctx.fillStyle = fade(...at(-13, 4), ...at(14, 34), c.coat, -0.45, 0.2)
  ctx.fill()
  stroke([at(-9, -4), at(11, -3)], 3, c.coat, -0.4)
  stroke([at(6, 2), at(2, 18)], 1.1, c.coat, -0.35)
  stroke([at(11, 10), at(5, 16)], 1.1, c.coat, -0.3)
  if (!coder) {
    ctx.beginPath()
    ctx.moveTo(...at(1, 45))
    ctx.quadraticCurveTo(...at(13, 32), ...at(2, 10))
    ctx.lineWidth = 4
    ctx.strokeStyle = paint('#1d5048')
    ctx.stroke()
    stroke([at(-9, 5), at(12, 6)], 3, '#1d5048')
  }

  drawLeg(0, 0)

  if (coder) {
    // Cloak, trailing behind like the logo
    const wave = Math.sin(time * 2.6 + turn) * mix(2, 5, move)
    const [X, Y] = shoulder
    ctx.beginPath()
    ctx.moveTo(X + 12, Y - 5)
    ctx.bezierCurveTo(X + 19, Y + 8, X + 17, Y + 20, X + 8, Y + 27)
    ctx.bezierCurveTo(X - 6, Y + 30, X - 20, Y + 36, X - 46, Y + 38 + wave)
    ctx.bezierCurveTo(X - 40, Y + 26 + wave * 0.5, X - 34, Y + 8, X - 10, Y - 6)
    ctx.closePath()
    ctx.fillStyle = fade(X - 44, Y + 38, X + 14, Y - 4, '#3a4a60', -0.5, 0.16)
    ctx.fill()
    for (const [a, b] of [[-30, 33], [-18, 31], [-5, 28]]) {
      ctx.beginPath()
      ctx.moveTo(X + a * 0.35, Y + 2)
      ctx.quadraticCurveTo(X + a * 0.8, Y + 14, X + a, Y + b + wave * (a < -20 ? 0.6 : 0.2))
      ctx.lineWidth = 1.6
      ctx.strokeStyle = paint('#1b2432', -0.1)
      ctx.globalAlpha = 0.6
      ctx.stroke()
      ctx.globalAlpha = 1
    }
    ctx.beginPath()
    ctx.moveTo(X - 12, Y + 1)
    ctx.quadraticCurveTo(X + 2, Y - 12, X + 14, Y - 3)
    ctx.quadraticCurveTo(X + 14, Y + 8, X + 1, Y + 9)
    ctx.quadraticCurveTo(X - 11, Y + 9, X - 12, Y + 1)
    ctx.fillStyle = fade(X - 12, Y + 8, X + 14, Y - 6, '#232e3d', -0.35, 0.12)
    ctx.fill()
  }

  // Head
  const nod = Math.sin(turn * 2 + 0.6) * 0.7 * move
  const hx = shoulder[0] + 6.5
  const hy = shoulder[1] - 18 + nod
  limb([[shoulder[0] + 2, shoulder[1] + 1], [hx - 1, hy + 8]], [11, 10], c.skin, -0.25)
  if (coder) {
    ctx.beginPath()
    ctx.moveTo(hx - 8, hy - 8)
    ctx.bezierCurveTo(hx - 21, hy + 1, hx - 17, hy + 17, hx - 13, hy + 20)
    ctx.bezierCurveTo(hx - 8, hy + 20, hx - 4, hy + 13, hx - 2, hy + 4)
    ctx.fillStyle = paint(c.hair)
    ctx.fill()
  } else oval(hx - 4, hy + 1, 11.5, 13, 0, paint(c.hair))
  // Face in profile: brow, nose, lips and chin
  ctx.beginPath()
  ctx.moveTo(hx - 7, hy - 9)
  ctx.lineTo(hx + 9, hy - 9)
  ctx.quadraticCurveTo(hx + 11, hy - 5, hx + 10, hy - 3)
  ctx.lineTo(hx + 15, hy + 3)
  ctx.quadraticCurveTo(hx + 14, hy + 5, hx + 11, hy + 5)
  ctx.lineTo(hx + 12, hy + 7.5)
  ctx.lineTo(hx + 10.8, hy + 9)
  ctx.quadraticCurveTo(hx + 11, hy + 14, hx + 6, hy + 14.5)
  ctx.quadraticCurveTo(hx - 2, hy + 14, hx - 7, hy + 7)
  ctx.closePath()
  ctx.fillStyle = fade(hx - 8, hy + 8, hx + 13, hy - 4, c.skin, -0.32, 0.18)
  ctx.fill()
  oval(hx - 4, hy + 2, 2.6, 4, 0.15, paint(c.skin, -0.18))
  oval(hx + 7.4, hy - 1.6, 1.1, 1.5, 0, paint('#120c0a'))
  stroke([[hx + 4.6, hy - 5], [hx + 9.4, hy - 4.6]], 1.6, c.hair)
  if (coder) {
    ctx.beginPath()
    ctx.moveTo(hx - 5, hy + 1)
    ctx.quadraticCurveTo(hx + 0, hy + 7, hx + 7, hy + 5.4)
    ctx.lineTo(hx + 12, hy + 5.6)
    ctx.quadraticCurveTo(hx + 12.6, hy + 12, hx + 10, hy + 18)
    ctx.quadraticCurveTo(hx + 3, hy + 21, hx - 3, hy + 13)
    ctx.closePath()
    ctx.fillStyle = fade(hx - 4, hy + 16, hx + 12, hy + 6, c.hair, -0.3, 0.1)
    ctx.fill()
    // Hat
    ctx.beginPath()
    ctx.moveTo(hx - 29, hy - 7)
    ctx.quadraticCurveTo(hx - 12, hy - 17, hx + 2, hy - 13)
    ctx.quadraticCurveTo(hx + 18, hy - 13, hx + 29, hy - 5)
    ctx.quadraticCurveTo(hx + 10, hy - 3, hx - 4, hy - 4)
    ctx.quadraticCurveTo(hx - 18, hy - 3, hx - 29, hy - 7)
    ctx.fillStyle = fade(hx - 26, hy - 3, hx + 20, hy - 14, '#1d242f', -0.35, 0.16)
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(hx - 13, hy - 10)
    ctx.bezierCurveTo(hx - 14, hy - 24, hx - 9, hy - 30, hx - 1, hy - 26)
    ctx.bezierCurveTo(hx + 8, hy - 31, hx + 14, hy - 22, hx + 13, hy - 9)
    ctx.quadraticCurveTo(hx, hy - 6, hx - 13, hy - 10)
    ctx.fillStyle = fade(hx - 13, hy - 8, hx + 12, hy - 28, '#252e3b', -0.3, 0.2)
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(hx - 13, hy - 12)
    ctx.quadraticCurveTo(hx, hy - 8.5, hx + 13, hy - 11.5)
    ctx.lineWidth = 3.6
    ctx.strokeStyle = paint('#c9954a')
    ctx.stroke()
    for (let k = -2; k <= 2; k++) oval(hx + k * 5, hy - 10.6 + Math.abs(k) * -0.5, 1.2, 1.5, 0.8, paint('#4d3214'))
    // Feather
    const f = Math.sin(time * 2.5) * 1.5
    ctx.beginPath()
    ctx.moveTo(hx - 9, hy - 12)
    ctx.bezierCurveTo(hx - 26, hy - 17, hx - 34, hy - 30, hx - 34, hy - 43 + f)
    ctx.bezierCurveTo(hx - 20, hy - 38, hx - 12, hy - 26, hx - 9, hy - 12)
    ctx.fillStyle = fade(hx - 30, hy - 20, hx - 16, hy - 36, '#e9cd97', -0.25, 0.4)
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(hx - 9, hy - 12)
    ctx.quadraticCurveTo(hx - 20, hy - 25, hx - 33, hy - 41 + f)
    ctx.lineWidth = 0.9
    ctx.strokeStyle = paint('#8a6a35')
    ctx.stroke()
  } else {
    // Knitted hat
    ctx.beginPath()
    ctx.moveTo(hx - 13, hy - 4)
    ctx.bezierCurveTo(hx - 15, hy - 20, hx - 2, hy - 24, hx + 4, hy - 19)
    ctx.bezierCurveTo(hx + 12, hy - 16, hx + 12, hy - 10, hx + 11.5, hy - 5)
    ctx.closePath()
    ctx.fillStyle = fade(hx - 13, hy - 6, hx + 9, hy - 20, '#e3a83f', -0.35, 0.2)
    ctx.fill()
    for (let k = -2; k <= 2; k++) stroke([[hx + k * 4.6, hy - 7], [hx - 1 + k * 3, hy - 18]], 0.8, '#a8721d')
    stroke([[hx - 12, hy - 5], [hx + 11, hy - 5.5]], 5, '#c4862a')
    oval(hx - 3, hy - 22.5, 4.8, 4.8, 0, fade(hx - 8, hy - 18, hx + 2, hy - 27, '#f4e6cc', -0.25, 0.2))
  }

  if (coder && sit > 0.3) {
    // Laptop on the lap, opening as the hiker settles
    const open = Math.min(1, (sit - 0.3) / 0.7)
    const lx = hip[0] + 36
    const ly = hip[1] - 19
    const ang = mix(-Math.PI, -1.1, open)
    ctx.globalAlpha = open
    const glow = ctx.createRadialGradient(lx + 4, ly - 12, 2, lx + 4, ly - 12, 46)
    glow.addColorStop(0, `rgba(160,208,255,${0.5 * open})`)
    glow.addColorStop(1, 'rgba(150,200,255,0)')
    ctx.fillStyle = glow
    ctx.fillRect(lx - 44, ly - 60, 96, 96)
    stroke([[lx - 15, ly], [lx + 9, ly]], 3.4, '#aeb7c4')
    const tx = lx + 9 + Math.cos(ang) * 26
    const ty = ly + Math.sin(ang) * 26
    stroke([[lx + 9, ly], [tx, ty]], 3.4, '#7f8998')
    ctx.strokeStyle = `rgba(190,225,255,${open})`
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.moveTo(lx + 7.4, ly - 1.5)
    ctx.lineTo(tx - 1.6, ty)
    ctx.stroke()
    ctx.globalAlpha = 1
  }
  drawArm(0, 0.04)

  // Breath in the cold air
  {
    const puff = frac(time * 0.4 + (coder ? 0 : 0.5))
    ctx.globalAlpha = (1 - puff) * 0.08
    oval(hx + 18 + puff * 20, hy + 5 - puff * 7, 3 + puff * 9, 2 + puff * 6, 0, '#ffffff')
    ctx.globalAlpha = 1
  }
}
