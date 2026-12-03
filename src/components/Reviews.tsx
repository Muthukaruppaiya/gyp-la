import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { brands, reviews } from '../data/content'

/** Client reviews as a pile of postcards. Next sends the front card to the back. */
export function Reviews() {
  const [front, setFront] = useState(0)
  const [sent, setSent] = useState(-1)
  const from = useRef<number | null>(null)

  // Empty cards are a reminder while developing and are left out of the live site
  const shown = reviews.filter((r) => r.quote || import.meta.env.DEV)
  const n = shown.length
  if (n === 0) return null

  const next = () => {
    setSent(front)
    setFront((front + 1) % n)
  }
  const back = () => {
    setSent(-1)
    setFront((front + n - 1) % n)
  }
  const down = (e: PointerEvent) => {
    from.current = e.clientX
  }
  const up = (e: PointerEvent) => {
    const dx = from.current === null ? 0 : e.clientX - from.current
    from.current = null
    if (n > 1 && dx < -40) next()
    else if (n > 1 && dx > 40) back()
  }

  return (
    <section className="sec reviews" id="reviews">
      <div className="wrap panel glass-dark reviews-grid">
        <div>
          <h2>
            <span className="ink-in">Postcards from our clients</span>
          </h2>
          <p>Short notes from the people we have built for.</p>
          {n > 1 && (
            <div className="reviews-nav">
              <button type="button" onClick={back} aria-label="Previous review">
                <ArrowLeft size={22} aria-hidden="true" />
              </button>
              <button type="button" onClick={next} aria-label="Next review">
                <ArrowRight size={22} aria-hidden="true" />
              </button>
              <span role="status">
                {front + 1} of {n}
              </span>
            </div>
          )}
        </div>
        <ul className="postcards" onPointerDown={down} onPointerUp={up} onPointerCancel={() => (from.current = null)}>
          {shown.map((r, i) => {
            const place = (i - front + n) % n
            const brand = brands.find((b) => b.name === r.business)
            return (
              <li
                key={r.business}
                className={i === sent && place === n - 1 ? 'is-sent' : undefined}
                style={{ '--o': Math.min(place, 3), zIndex: n - place } as CSSProperties}
                aria-hidden={place > 0}
              >
                <figure>
                  <blockquote>
                    {r.quote || 'This client\u2019s real words go here. Visitors cannot see this postcard until you add them.'}
                  </blockquote>
                  <figcaption>
                    {brand && (
                      <span className="stamp" style={{ background: brand.background }}>
                        <img src={brand.logo} alt="" width={brand.width} height={brand.height} />
                      </span>
                    )}
                    <span className="postmark" aria-hidden="true" />
                    <strong>{r.person || 'Client name'}</strong>
                    <span>{r.business}</span>
                  </figcaption>
                </figure>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
