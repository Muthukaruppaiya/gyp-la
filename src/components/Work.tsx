import { useEffect, useRef } from 'react'
import { projects } from '../data/content'
import './Work.css'

export function Work() {
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const rows = listRef.current?.querySelectorAll<HTMLElement>('.row')
    if (!rows) return
    const cleanups = Array.from(rows).map((row) => {
      const onMove = (e: MouseEvent) => {
        const r = row.getBoundingClientRect()
        row.style.setProperty('--mx', `${e.clientX - r.left}px`)
        row.style.setProperty('--my', `${e.clientY - r.top}px`)
      }
      row.addEventListener('mousemove', onMove)
      return () => row.removeEventListener('mousemove', onMove)
    })
    return () => cleanups.forEach((fn) => fn())
  }, [])

  return (
    <section className="sec" id="work" style={{ paddingTop: 20 }}>
      <div className="wrap">
        <span className="eyebrow">Selected work</span>
        <h2>
          Real businesses. <em>Live right now.</em>
        </h2>
        <p className="lead rv">Open any of these sites today. Each one was built and launched by us.</p>
        <div className="rows" ref={listRef}>
          {projects.map((project) => {
            const body = (
              <>
                <span className="n">{project.id}</span>
                <h3>{project.title}</h3>
                <p>{project.description}</p>
                <span className="tg">{project.type}</span>
                <span className="ar">{project.href ? '↗' : '·'}</span>
              </>
            )

            return project.href ? (
              <a
                key={project.id}
                className="row rv"
                href={project.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {body}
              </a>
            ) : (
              <div key={project.id} className="row off rv">
                {body}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
