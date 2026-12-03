import { Mouse, Pointer, X } from 'lucide-react'
import { useEffect, useRef, useState, type MouseEvent, type UIEvent } from 'react'

type Props = {
  bar: string
  label: string
  href: string
  linkLabel: string
  image: string
  alt: string
}

const HOLD = 420
const DOUBLE = 280
const isTouch = () => window.matchMedia('(hover: none) and (pointer: coarse)').matches

/**
 * A small browser window. With a mouse, scrolling inside it moves its own page.
 * On touch, swipes move our page until the window is unlocked by a double tap or long press.
 */
export function SiteWindow({ bar, label, href, linkLabel, image, alt }: Props) {
  const [moved, setMoved] = useState(false)
  const [live, setLive] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const view = useRef<HTMLDivElement>(null)
  const held = useRef(false)
  const tap = useRef(0)

  // Long press, then drag in the same movement
  useEffect(() => {
    const el = view.current
    if (!el) return
    let timer = 0
    let x = 0
    let y = 0
    const start = (e: TouchEvent) => {
      window.clearTimeout(timer)
      held.current = false
      if (e.touches.length > 1) return
      x = e.touches[0].clientX
      y = e.touches[0].clientY
      timer = window.setTimeout(() => {
        held.current = true
        setLive(true)
        navigator.vibrate?.(15)
      }, HOLD)
    }
    const move = (e: TouchEvent) => {
      const t = e.touches[0]
      if (held.current) {
        if (e.cancelable) e.preventDefault()
        el.scrollTop += y - t.clientY
        y = t.clientY
      } else if (Math.hypot(t.clientX - x, t.clientY - y) > 10) {
        window.clearTimeout(timer)
      }
    }
    const end = (e: TouchEvent) => {
      window.clearTimeout(timer)
      // A long press must not also count as a tap
      if (held.current && e.cancelable) e.preventDefault()
      held.current = false
    }
    const menu = (e: Event) => {
      if (isTouch()) e.preventDefault()
    }
    el.addEventListener('touchstart', start, { passive: true })
    el.addEventListener('touchmove', move, { passive: false })
    el.addEventListener('touchend', end)
    el.addEventListener('touchcancel', end)
    el.addEventListener('contextmenu', menu)
    return () => {
      window.clearTimeout(timer)
      window.clearTimeout(tap.current)
      el.removeEventListener('touchstart', start)
      el.removeEventListener('touchmove', move)
      el.removeEventListener('touchend', end)
      el.removeEventListener('touchcancel', end)
      el.removeEventListener('contextmenu', menu)
    }
  }, [])

  // Touching anywhere else locks the window again
  useEffect(() => {
    if (!live) return
    const away = (e: TouchEvent) => {
      if (!box.current?.contains(e.target as Node)) setLive(false)
    }
    document.addEventListener('touchstart', away, { passive: true })
    return () => document.removeEventListener('touchstart', away)
  }, [live])

  const onScroll = (e: UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget
    const max = el.scrollHeight - el.clientHeight
    box.current?.style.setProperty('--read', String(max > 0 ? el.scrollTop / max : 0))
    setMoved(el.scrollTop > 8)
  }

  // One tap opens the link, two taps unlock or lock the window
  const onClick = (e: MouseEvent) => {
    if (!isTouch() || e.detail === 0) return
    e.preventDefault()
    if (tap.current) {
      window.clearTimeout(tap.current)
      tap.current = 0
      setLive((on) => !on)
      return
    }
    tap.current = window.setTimeout(() => {
      tap.current = 0
      const opened = window.open(href, '_blank')
      if (opened) opened.opener = null
      else window.location.href = href
    }, DOUBLE)
  }

  return (
    <div className={live ? 'window is-live' : 'window'} ref={box}>
      <div className="window-bar">
        <i />
        <i />
        <i />
        <span>{bar}</span>
        {live && (
          <button type="button" className="window-done" onClick={() => setLive(false)}>
            <X size={16} aria-hidden="true" /> Done
          </button>
        )}
      </div>
      <div
        className="window-view"
        ref={view}
        onScroll={onScroll}
        tabIndex={0}
        role="region"
        aria-label={label}
      >
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={-1}
          draggable={false}
          aria-label={linkLabel}
          onClick={onClick}
        >
          <img src={image} alt={alt} loading="lazy" draggable={false} />
        </a>
      </div>
      <div className={moved || live ? 'window-hint is-off' : 'window-hint'} aria-hidden="true">
        <span className="for-mouse">
          <Mouse size={18} /> Scroll inside
        </span>
        <span className="for-touch">
          <Pointer size={18} /> Double tap or hold
        </span>
      </div>
      <div className="window-progress" aria-hidden="true" />
    </div>
  )
}
