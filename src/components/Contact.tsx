import { useState, type FormEvent } from 'react'
import { contact } from '../data/content'
import './Contact.css'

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
      `https://wa.me/916383142368?text=${encodeURIComponent(text)}`,
      '_blank',
      'noopener,noreferrer',
    )
    setOk('Opening WhatsApp with your brief…')
    form.reset()
  }

  return (
    <section className="sec" id="contact" style={{ paddingTop: 20 }}>
      <div className="wrap">
        <div className="big dk rv">
          <div>
            <span className="eyebrow">Start a project</span>
            <h2>
              Tell us what you need. <em className="g">Quote in 24 hours.</em>
            </h2>
            <p className="hours">{contact.hours}</p>
            <p>
              <a href={`mailto:${contact.email}`}>{contact.email}</a>
            </p>
            <p>
              <a href={contact.phoneHref}>{contact.phone}</a>
            </p>
          </div>
          <form className="form" onSubmit={onSubmit}>
            <input name="name" required placeholder="Your name" aria-label="Your name" />
            <input name="email" required type="email" placeholder="Email" aria-label="Email" />
            <select name="service" aria-label="Service needed" defaultValue="Billing software">
              <option>Billing software</option>
              <option>Online shop</option>
              <option>Website or landing page</option>
              <option>Mobile app</option>
              <option>Power BI or GPS</option>
              <option>Something else</option>
            </select>
            <textarea
              name="message"
              rows={3}
              placeholder="What are you building?"
              aria-label="Message"
            />
            <button className="btn p" type="submit" style={{ justifyContent: 'center' }}>
              Send my brief →
            </button>
            <div className="ok" role="status">
              {ok}
            </div>
          </form>
        </div>
      </div>
    </section>
  )
}
