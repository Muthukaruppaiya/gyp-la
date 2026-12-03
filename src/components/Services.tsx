import { ArrowUpRight } from 'lucide-react'
import { useRef, type CSSProperties } from 'react'
import { services, whatsappLink } from '../data/content'
import { SiteWindow } from './SiteWindow'
import { useGlide } from './useGlide'

export function Services() {
  const stack = useRef<HTMLDivElement>(null)
  useGlide(stack)

  return (
    <section className="sec services" id="services">
      <div className="wrap">
        <div className="sec-head glass">
          <h2>
            <span className="ink-in">Everything your business needs to go digital</span>
          </h2>
          <p className="for-mouse">
            Scroll inside a window to see that service. The screens are samples; we shape yours
            around how you already work.
          </p>
          <p className="for-touch">
            Keep scrolling to see each service. The screens are samples; we shape yours around how
            you already work.
          </p>
        </div>
        <div className="stack-cards" ref={stack}>
          {services.map((s, i) => {
            const href = whatsappLink(`Hi Gypsy Coder! I'd like to ask about: ${s.title}.`)
            return (
              <article key={s.title} className="project service" style={{ '--i': i } as CSSProperties}>
                <div className="project-text">
                  <h3>{s.title}</h3>
                  <p>{s.description}</p>
                  <a
                    className="btn btn-ink project-link"
                    aria-label={`Ask about this: ${s.title}, on WhatsApp`}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Ask<span className="btn-more">about this</span> <ArrowUpRight size={20} aria-hidden="true" />
                  </a>
                </div>
                <SiteWindow
                  bar="Sample screen"
                  label={`${s.title} sample screen. Scroll to see more.`}
                  href={href}
                  linkLabel={`Ask about this: ${s.title}, on WhatsApp`}
                  image={s.image}
                  alt={`Sample: ${s.alt}`}
                />
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
