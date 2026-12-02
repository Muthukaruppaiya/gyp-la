import { contact, navLinks } from '../data/content'
import './Footer.css'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-top">
        <div className="footer-brand">
          <img src="/images/logo.webp" alt="" />
          <div>
            <strong>Gypsy Coder</strong>
            <p>{contact.tagline}</p>
          </div>
        </div>
        <div className="footer-links">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
          <a href="#contact">Contact</a>
        </div>
      </div>
      <div className="wrap footer-bottom">
        <span>
          © {new Date().getFullYear()} Gypsy Coder · {contact.location}
        </span>
        <em>{contact.tagline}</em>
      </div>
    </footer>
  )
}
