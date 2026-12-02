import { useEffect } from 'react'

export function useMagneticButtons(selector = '.btn') {
  useEffect(() => {
    const canHover = window.matchMedia('(hover:hover)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!canHover || reduced) return

    const buttons = Array.from(document.querySelectorAll<HTMLElement>(selector))
    const cleanups = buttons.map((btn) => {
      const onMove = (e: MouseEvent) => {
        const r = btn.getBoundingClientRect()
        const x = (e.clientX - r.left - r.width / 2) * 0.14
        const y = (e.clientY - r.top - r.height / 2) * 0.22
        btn.style.translate = `${x}px ${y}px`
      }
      const onLeave = () => {
        btn.style.translate = ''
      }
      btn.addEventListener('mousemove', onMove)
      btn.addEventListener('mouseleave', onLeave)
      return () => {
        btn.removeEventListener('mousemove', onMove)
        btn.removeEventListener('mouseleave', onLeave)
      }
    })

    return () => cleanups.forEach((fn) => fn())
  }, [selector])
}
