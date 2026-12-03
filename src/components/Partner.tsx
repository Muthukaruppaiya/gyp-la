import { principles, stack } from '../data/content'

export function Partner() {
  return (
    <section className="sec" id="about">
      <div className="wrap panel glass partner">
        <img
          src="/images/brand-art.webp"
          alt="Gypsy Coder logo: a bearded developer in a feathered hat working on a laptop under a crescent moon. Code. Create. Freedom."
          loading="lazy"
        />
        <div>
          <h2>
            <span className="ink-in">One person to talk to, and the same person builds it</span>
          </h2>
          <dl>
            {principles.map((p) => (
              <div key={p.id}>
                <dt>{p.title}</dt>
                <dd>{p.description}</dd>
              </div>
            ))}
          </dl>
          <p className="stack">We work with {stack.join(', ')}.</p>
          <a className="btn btn-dark" href="/about/">
            More about us
          </a>
        </div>
      </div>
    </section>
  )
}
