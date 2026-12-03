import { useEffect, useRef } from 'react'
import { drawBack, drawFront } from '../trek/scene'

/* How far along the climb each part of the page starts */
const STOPS: [string, number][] = [
  ['#work', 0.12],
  ['#services', 0.38],
  ['#process', 0.69],
  ['#about', 0.76],
  ['#faq', 0.82],
  ['#contact', 0.87],
]

/** The climb behind the page. Scrolling walks the two friends from sunrise to night. */
export function Trek() {
  const back = useRef<HTMLCanvasElement>(null)
  const front = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const bc = back.current
    const fc = front.current
    const bx = bc?.getContext('2d', { alpha: false })
    const fx = fc?.getContext('2d')
    if (!bc || !fc || !bx || !fx) return

    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let shown = -1
    let move = 0
    let face = 1
    let facing = 1
    let last = performance.now()
    let view = { width: 1, height: 1 }
    let stops: [number, number][] = []

    const measure = () => {
      // They should be at camp just before the footer comes up
      const footer = document.querySelector('.site-footer')
      const end = footer ? footer.getBoundingClientRect().top + window.scrollY - window.innerHeight : 0
      stops = [[0, 0]]
      for (const [id, at] of STOPS) {
        const el = document.querySelector(id)
        if (el) stops.push([el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.4, at])
      }
      stops.push([Math.max(end, stops[stops.length - 1][0] + 1), 1])
    }
    const target = () => {
      const y = Math.max(0, window.scrollY)
      let i = 0
      while (i < stops.length - 2 && y > stops[i + 1][0]) i++
      const [y0, p0] = stops[i]
      const [y1, p1] = stops[i + 1]
      return Math.min(1, p0 + ((y - y0) / Math.max(1, y1 - y0)) * (p1 - p0))
    }
    const resize = () => {
      view = { width: fc.clientWidth, height: fc.clientHeight }
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
      // The background is soft, so it can be drawn smaller
      const soft = Math.min(ratio, 1.1) * 0.75
      bc.width = view.width * soft
      bc.height = view.height * soft
      bx.setTransform(soft, 0, 0, soft, 0, 0)
      fc.width = view.width * ratio
      fc.height = view.height * ratio
      fx.setTransform(ratio, 0, 0, ratio, 0, 0)
      measure()
    }
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const goal = target()
      const before = shown < 0 ? goal : shown
      shown = calm || shown < 0 ? goal : goal + (shown - goal) * Math.exp(-dt * 6)
      const walking = Math.min(1, (Math.abs(shown - before) / Math.max(dt, 0.001)) * 60)
      move += (walking - move) * Math.min(1, dt * 8)
      // Turn to face the way they walk. At camp they always face the fire.
      const speed = (shown - before) / Math.max(dt, 0.001)
      if (calm || shown > 0.93 || speed > 0.002) facing = 1
      else if (speed < -0.002) facing = -1
      else if (move < 0.05 && shown < 0.001) facing = 1
      face += Math.max(-dt * 8, Math.min(dt * 8, facing - face))
      const time = calm ? 0 : now / 1000
      drawBack(bx, view, shown, time)
      drawFront(fx, view, shown, calm ? 1 : move, face, time)
    }

    const sizes = new ResizeObserver(resize)
    sizes.observe(fc)
    const page = new ResizeObserver(measure)
    page.observe(document.body)
    measure()
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      sizes.disconnect()
      page.disconnect()
    }
  }, [])

  return (
    <>
      <canvas className="trek-back" ref={back} aria-hidden="true" />
      <canvas className="trek-front" ref={front} aria-hidden="true" />
    </>
  )
}
