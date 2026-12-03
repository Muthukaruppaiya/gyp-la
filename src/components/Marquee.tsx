import { services } from '../data/content'

export function Marquee() {
  return (
    <div className="marquee glass" aria-hidden="true">
      <div>
        {[0, 1].map((n) => (
          <p key={n}>
            {services.map((s) => (
              <span key={s.title}>{s.title}</span>
            ))}
          </p>
        ))}
      </div>
    </div>
  )
}
