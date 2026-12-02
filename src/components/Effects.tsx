import { useEffect, useRef } from 'react'

export function Effects() {
  const barRef = useRef<HTMLDivElement>(null)
  const glowRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const bar = barRef.current
    const glow = glowRef.current
    if (!bar || !glow) return

    let ticking = false
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
        bar.style.transform = `scaleX(${window.scrollY / max})`
        ticking = false
      })
    }

    const canHover = window.matchMedia('(hover:hover)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const onPointer = (e: PointerEvent) => {
      if (!canHover || reduced) return
      glow.style.opacity = '1'
      glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointermove', onPointer)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointermove', onPointer)
    }
  }, [])

  return (
    <>
      <div id="pg" ref={barRef} aria-hidden="true" />
      <div className="cg" ref={glowRef} aria-hidden="true" />
    </>
  )
}
