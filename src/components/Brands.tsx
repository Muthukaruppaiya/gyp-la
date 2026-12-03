import { brands, projects } from '../data/content'

/** Client logos as flags on a rope, like the ones strung along a mountain trail */
export function Brands() {
  return (
    <section className="brands" aria-labelledby="brands-title">
      <div className="wrap">
        <h2 id="brands-title" className="glass">
          Brands we have worked with
        </h2>
      </div>
      <div className="flags">
        <div className="flags-rope">
          {[0, 1, 2, 3].map((n) => (
            <ul key={n} aria-hidden={n > 0}>
              {brands.map((b) => (
                <li key={b.name}>
                  <a
                    href={projects.find((p) => p.title === b.name)?.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={n > 0 ? -1 : undefined}
                    style={{ background: b.background }}
                  >
                    <img src={b.logo} alt={b.name} width={b.width} height={b.height} />
                  </a>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  )
}
