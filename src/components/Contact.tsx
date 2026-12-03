import { contact } from '../data/content'
import { QuoteForm } from './QuoteForm'

export function Contact() {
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
            <li>
              <a href="/contact/">All the ways to reach us</a>
            </li>
          </ul>
        </div>
        <QuoteForm />
      </div>
    </section>
  )
}
