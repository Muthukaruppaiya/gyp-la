import { useEffect, type RefObject } from 'react'

/**
 * On touch screens the page is the only thing that scrolls. While a card is pinned,
 * the page scroll moves the picture inside it, then the next card slides over.
 */
export function useGlide(stack: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = stack.current
    const touch = window.matchMedia('(hover: none) and (pointer: coarse)')
    if (!el) return
    let raf = 0

    const update = () => {
      raf = 0
      if (!touch.matches) return
      const box = el.getBoundingClientRect()
      const gap = parseFloat(getComputedStyle(el).rowGap) || 1
      const screen = window.innerHeight
      if (box.bottom < -screen || box.top > screen * 2) return
      let natural = box.top
      for (const card of el.querySelectorAll<HTMLElement>('.project')) {
        const style = getComputedStyle(card)
        const high = card.offsetHeight
        // How far the page has gone since this card reached its resting place
        const part =
          style.position === 'sticky'
            ? (parseFloat(style.top) - natural) / (gap * 0.9)
            : (screen * 0.6 - natural) / screen
        natural += high + gap
        const view = card.querySelector<HTMLElement>('.window-view')
        if (view) view.scrollTop = Math.min(1, Math.max(0, part)) * (view.scrollHeight - view.clientHeight)
      }
    }
    const ask = () => {
      raf ||= requestAnimationFrame(update)
    }

    ask()
    window.addEventListener('scroll', ask, { passive: true })
    window.addEventListener('resize', ask)
    el.addEventListener('load', ask, true)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', ask)
      window.removeEventListener('resize', ask)
      el.removeEventListener('load', ask, true)
    }
  }, [stack])
}
