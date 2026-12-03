import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import { FAQ } from '../components/FAQ'
import { QuoteForm } from '../components/QuoteForm'
import { contact } from '../data/content'

/** Monday to Saturday, 9:00 to 20:00 in India */
function isOpenNow() {
  const india = new Date(Date.now() + 5.5 * 3600 * 1000)
  const hour = india.getUTCHours()
  return india.getUTCDay() !== 0 && hour >= 9 && hour < 20
}

export function ContactPage() {
  const open = isOpenNow()
  const ways = [
    { icon: Mail, label: 'Email', value: contact.email, href: `mailto:${contact.email}` },
    { icon: Phone, label: 'Phone and WhatsApp', value: contact.phone, href: contact.phoneHref },
    { icon: MapPin, label: 'Studio', value: `${contact.location}, with clients worldwide` },
    { icon: Clock, label: 'Working hours', value: contact.hours },
  ]

  return (
    <>
      <section className="page-hero is-short" id="top">
        <div className="wrap">
          <h1>Get a free quote within 24 hours</h1>
          <p>
            Tell us what you need. We reply on business days with a clear price and delivery date.
          </p>
        </div>
      </section>

      <section className="contact contact-page" id="quote">
        <div className="wrap contact-page-grid">
          <div className="talk glass">
            <h2>Talk to us</h2>
            <p className={open ? 'open-now' : 'open-now is-closed'}>
              {open ? 'We are open now' : 'We are closed now, but you can message any time'}
            </p>
            <ul>
              {ways.map(({ icon: Icon, label, value, href }) => {
                const body = (
                  <>
                    <Icon size={22} aria-hidden="true" />
                    <span>
                      <small>{label}</small>
                      {value}
                    </span>
                  </>
                )
                return <li key={label}>{href ? <a href={href}>{body}</a> : <div>{body}</div>}</li>
              })}
            </ul>
            <a className="btn btn-green" href={contact.quoteWhatsapp} target="_blank" rel="noopener noreferrer">
              WhatsApp us
            </a>
            <a className="btn btn-line" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
              Book a 15-min call
            </a>
          </div>
          <QuoteForm full />
        </div>
      </section>

      <FAQ />
    </>
  )
}
