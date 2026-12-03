import { brands, projects } from '../data/content'

export function Brands() {
  return (
    <section className="brands" aria-labelledby="brands-title">
      <div className="wrap panel glass">
        <h2 id="brands-title">Brands we have worked with</h2>
        <ul>
          {brands.map((b) => (
            <li key={b.name}>
              <a
                href={projects.find((p) => p.title === b.name)?.href}
                target="_blank"
                rel="noopener noreferrer"
                style={{ background: b.background }}
              >
                <img src={b.logo} alt={b.name} width={b.width} height={b.height} loading="lazy" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
