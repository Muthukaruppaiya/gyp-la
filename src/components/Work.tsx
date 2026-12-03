import { ArrowUpRight } from 'lucide-react'
import type { CSSProperties } from 'react'
import { projects } from '../data/content'
import { SiteWindow } from './SiteWindow'

export function Work() {
  return (
    <section className="sec work-sec" id="work">
      <div className="wrap">
        <div className="sec-head glass">
          <h2>
            <span className="ink-in">Real businesses, built by us</span>
          </h2>
          <p className="for-mouse">Scroll inside a window to explore that site. Scroll outside it to move on.</p>
          <p className="for-touch">Double tap or hold a picture to scroll inside it. Tap once to open the site.</p>
        </div>
        <div className="stack-cards">
          {projects.map((p, i) => (
            <article
              key={p.title}
              className="project"
              style={{ '--i': i } as CSSProperties}
            >
              <div className="project-text">
                <span className="project-type">{p.type}</span>
                <h3>{p.title}</h3>
                <p>{p.description}</p>
                <a
                  className="btn btn-ink project-link"
                  aria-label={`Open live site: ${p.title}`}
                  href={p.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open<span className="btn-more">live site</span> <ArrowUpRight size={20} aria-hidden="true" />
                </a>
              </div>
              <SiteWindow
                bar={p.href.replace('https://', '').replace('/', '')}
                label={`${p.title} website preview. Scroll to see the page.`}
                href={p.href}
                linkLabel={`Open live site: ${p.title}`}
                image={p.image}
                alt={`The full ${p.title} home page`}
              />
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
