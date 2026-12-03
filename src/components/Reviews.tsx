import { reviews } from '../data/content'

export function Reviews() {
  // Empty cards are a reminder while developing and are left out of the live site
  const shown = reviews.filter((r) => r.quote || import.meta.env.DEV)
  if (shown.length === 0) return null

  return (
    <section className="sec reviews" id="reviews">
      <div className="wrap panel glass-dark">
        <h2>
          <span className="ink-in">What our clients say</span>
        </h2>
        <ul>
          {shown.map((r) => (
            <li key={r.business}>
              <figure>
                <blockquote>
                  {r.quote || 'Add this client\u2019s real review here. Visitors cannot see this card until you do.'}
                </blockquote>
                <figcaption>
                  {r.person && <strong>{r.person}</strong>}
                  <span>{r.business}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
