import { useState, type FormEvent } from 'react'
import { contact, whatsappLink } from '../data/content'

export function Contact() {
  const [ok, setOk] = useState('')

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const name = String(data.get('name') || '').trim()
    const email = String(data.get('email') || '').trim()
    const service = String(data.get('service') || '').trim()
    const message = String(data.get('message') || '').trim()

    const text = [
      `Hi Gypsy Coder! I'd like a quote.`,
      `Name: ${name}`,
      `Email: ${email}`,
      `Service: ${service}`,
      message ? `Details: ${message}` : null,
    ]
      .filter(Boolean)
      .join('\n')

    window.open(
      whatsappLink(text),
      '_blank',
      'noopener,noreferrer',
    )
    setOk('WhatsApp opens in a new tab. Press send there to finish.')
  }

  return (
    <section className="sec contact" id="contact">
      <div className="wrap panel glass-dark contact-grid">
        <div>
          <h2>
            <span className="ink-in">Tell us what you need. Get a quote in 24 hours.</span>
          </h2>
          <ul>
            <li>
              <a href={`mailto:${contact.email}`}>{contact.email}</a>
            </li>
            <li>
              <a href={contact.phoneHref}>{contact.phone}</a>
            </li>
            <li>{contact.hours}</li>
          </ul>
        </div>
        <form onSubmit={onSubmit}>
          <label>
            Your name
            <input name="name" required autoComplete="name" />
          </label>
          <label>
            Email
            <input name="email" required type="email" autoComplete="email" />
          </label>
          <label>
            What you need
            <select name="service" defaultValue="Billing software">
              <option>Billing software</option>
              <option>ERP software</option>
              <option>CRM software</option>
              <option>Custom software</option>
              <option>Online shop</option>
              <option>Website or landing page</option>
              <option>Mobile app</option>
              <option>Power BI or GPS</option>
              <option>Something else</option>
            </select>
          </label>
          <label>
            Details (optional)
            <textarea name="message" rows={4} />
          </label>
          <button className="btn btn-pink" type="submit">
            Send on WhatsApp
          </button>
          <p role="status">{ok}</p>
        </form>
      </div>
    </section>
  )
}
