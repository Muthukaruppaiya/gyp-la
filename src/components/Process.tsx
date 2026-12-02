import { useEffect, useRef, useState } from 'react'
import { steps } from '../data/content'
import './Process.css'

export function Process() {
  const ref = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const onScroll = () => {
      const rect = el.getBoundingClientRect()
      const view = window.innerHeight
      const start = view * 0.75
      const end = view * 0.25
      const raw = (start - rect.top) / Math.max(1, start - end + rect.height * 0.35)
      const p = Math.max(0, Math.min(1, raw))
      setProgress(p)
      setActive(Math.min(steps.length - 1, Math.floor(p * steps.length)))
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <section className="sec" id="process">
      <div className="wrap">
        <span className="eyebrow">How it works</span>
        <h2>
          Five steps. <em>No surprises.</em>
        </h2>
        <p className="lead rv">You always know what happens next, wherever you are.</p>
        <div className="steps" id="steps" ref={ref}>
          <div className="pl">
            <i style={{ transform: `scaleX(${progress})` }} />
          </div>
          {steps.map((step, index) => (
            <div key={step.id} className={`stp ${index <= active ? 'on' : ''}`}>
              <b>{step.id}</b>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
