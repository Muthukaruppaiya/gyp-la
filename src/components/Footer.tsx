import { contact, navLinks, services, whatsappLink } from '../data/content'

export function Footer() {
  return (
    <>
      {/* Open view of the summit camp before the footer */}
      <div className="camp-view" aria-hidden="true" />
      <footer className="site-footer">
        <div className="wrap footer-grid">
          <div className="footer-brand">
            <a href="#top" className="brand">
              <img src="/images/logo.webp" alt="" width={44} height={44} />
              Gypsy Coder
            </a>
            <p>
              {contact.tagline} Websites, apps and business software, built in {contact.location}{' '}
              for clients anywhere.
            </p>
            <a className="btn footer-btn" href={contact.quoteWhatsapp} target="_blank" rel="noopener noreferrer">
              Get a free quote
            </a>
          </div>

          <nav className="footer-services" aria-label="Services">
            <h2>Services</h2>
            <ul>
              {services.map((s) => (
                <li key={s.title}>
                  <a href="#services">{s.title}</a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Footer">
            <h2>Explore</h2>
            <ul>
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
              <li>
                <a href="#about">About us</a>
              </li>
              <li>
                <a href="#contact">Contact</a>
              </li>
            </ul>
          </nav>

          <div>
            <h2>Talk to us</h2>
            <ul>
              <li>
                <a
                  href={whatsappLink('Hi Gypsy Coder! I have a question.')}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp
                </a>
              </li>
              <li>
                <a href={contact.phoneHref}>{contact.phone}</a>
              </li>
              <li>
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
              </li>
              <li>{contact.hours}</li>
            </ul>
          </div>
        </div>

        <div className="wrap">
          <div className="footer-end">
            <p>
              © {new Date().getFullYear()} Gypsy Coder, {contact.location}
            </p>
            <a href="#top">Back to top</a>
          </div>
        </div>
      </footer>
    </>
  )
}
