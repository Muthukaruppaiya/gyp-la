import { Menu, Moon, Sun, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { navLinks } from '../data/content'
import { useTheme } from '../hooks/useTheme'
import './Header.css'

export function Header() {
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const { theme, toggleTheme } = useTheme()
  const navRef = useRef<HTMLElement>(null)

  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 20)
      setHidden(!open && y > 140 && y > last)
      last = y

      const sections = navLinks
        .map((link) => document.querySelector<HTMLElement>(link.href))
        .filter(Boolean) as HTMLElement[]
      let current = ''
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= 140) current = `#${section.id}`
      }
      setActive(current)
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [open])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  useEffect(() => {
    const nav = navRef.current
    if (!nav || !window.matchMedia('(hover:hover)').matches) return

    const onMove = (e: PointerEvent) => {
      const r = nav.getBoundingClientRect()
      const x = ((e.clientX - r.left) / r.width) * 100
      const y = ((e.clientY - r.top) / r.height) * 100
      nav.style.setProperty('--lx', `${x}%`)
      nav.style.setProperty('--ly', `${y}%`)
    }

    nav.addEventListener('pointermove', onMove)
    return () => nav.removeEventListener('pointermove', onMove)
  }, [])

  const close = () => setOpen(false)

  return (
    <>
      <header className={`site-header ${hidden ? 'is-hidden' : ''} ${scrolled ? 'is-scrolled' : ''}`}>
        <nav className="site-nav liquid-glass" ref={navRef} aria-label="Primary">
          <span className="liquid-shine" aria-hidden="true" />
          <span className="liquid-blob" aria-hidden="true" />
          <span className="liquid-edge" aria-hidden="true" />

          <a href="#top" className="nav-brand" onClick={close}>
            <img src="/images/logo.webp" alt="" width={32} height={32} />
            <span>
              Gypsy <em>Coder</em>
            </span>
          </a>

          <div className="nav-links" role="list">
            {navLinks.map((link) => (
              <a
                key={link.href}
                className={`l ${active === link.href ? 'is-active' : ''}`}
                href={link.href}
                role="listitem"
              >
                <span>{link.label}</span>
              </a>
            ))}
          </div>

          <div className="nav-actions">
            <button
              type="button"
              className="glass-btn theme-toggle"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button
              type="button"
              className="glass-btn menu-toggle"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </nav>
      </header>

      <div id="mobile-menu" className={`mobile-menu ${open ? 'is-open' : ''}`} hidden={!open}>
        <div className="mobile-menu-panel liquid-glass">
          <span className="liquid-shine" aria-hidden="true" />
          <span className="liquid-edge" aria-hidden="true" />
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={active === link.href ? 'is-active' : ''}
              onClick={close}
            >
              {link.label}
            </a>
          ))}
          <a href="#contact" className="mobile-contact" onClick={close}>
            Start a project
          </a>
        </div>
      </div>
    </>
  )
}
