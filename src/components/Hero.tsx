import { contact } from '../data/content'
import { Marquee } from './Marquee'

export function Hero() {
  return (
    <section className="hero" id="top">
      <div className="wrap hero-copy">
        <h1>Software that ships on the date we agree.</h1>
        <p>
          Billing systems, online shops, apps and dashboards for businesses in India and worldwide.
          You get the price and the delivery date before we write any code.
        </p>
        <div className="actions">
          <a className="btn btn-sun" href="#contact">
            Get a free quote
          </a>
          <a
            className="btn btn-line glass"
            href={contact.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
          >
            Book a 15-min call
          </a>
        </div>
      </div>
      <Marquee />
    </section>
  )
}
