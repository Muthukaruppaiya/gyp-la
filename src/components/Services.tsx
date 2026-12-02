import { useEffect, useRef } from 'react'
import { services } from '../data/content'
import { ServiceIconSvg } from './ServiceIcons'
import './Services.css'

export function Services() {
  const gridRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const cards = gridRef.current?.querySelectorAll<HTMLElement>('.card')
    if (!cards) return
    const cleanups = Array.from(cards).map((card) => {
      const onMove = (e: MouseEvent) => {
        const r = card.getBoundingClientRect()
        card.style.setProperty('--mx', `${e.clientX - r.left}px`)
        card.style.setProperty('--my', `${e.clientY - r.top}px`)
      }
      card.addEventListener('mousemove', onMove)
      return () => card.removeEventListener('mousemove', onMove)
    })
    return () => cleanups.forEach((fn) => fn())
  }, [])

  return (
    <section className="sec" id="services">
      <div className="wrap">
        <span className="eyebrow">Services</span>
        <h2>
          Everything your business needs to <em>go digital.</em>
        </h2>
        <p className="lead rv">
          Pick a service, or tell us what you need and we will shape it around how you already work.
        </p>
        <div className="grid" ref={gridRef}>
          {services.map((service) => (
            <article key={service.title} className={`card ${service.span} rv`}>
              <div className="ic">
                <ServiceIconSvg name={service.icon} />
              </div>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              {service.tags ? (
                <div className="tags">
                  {service.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              ) : null}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
