import { lazy, Suspense, useEffect, useState } from 'react'
import { contact, stats } from '../data/content'
import './Hero.css'

const HeroScene = lazy(() =>
  import('./HeroScene').then((mod) => ({ default: mod.HeroScene })),
)

export function Hero() {
  const [heroP, setHeroP] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      const h = Math.max(window.innerHeight, 1)
      setHeroP(Math.min(1, Math.max(0, window.scrollY / h)))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className="hero dk" id="top">
      <Suspense fallback={null}>
        <HeroScene scrollProgress={heroP} />
      </Suspense>
      <div className="wrap hg">
        <div className="hero-copy">
          <span className="pill">
            <i className="dot" />
            Freelance developer · open for new projects
          </span>
          <h1>
            Software that ships on <em className="g">the date we agree.</em>
          </h1>
          <p className="sub">
            Billing systems, online shops, apps and dashboards for businesses in India and worldwide.
            You get the price and the delivery date before we write any code.
          </p>
          <div className="cta">
            <a className="btn p" href="#contact">
              Get a free quote →
            </a>
            <a className="btn" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
              Book a 15-min call
            </a>
          </div>
        </div>
        <div className="trust">
          {stats.map((stat) => (
            <div key={stat.label}>
              <b>{stat.value}</b>
              {stat.label}
            </div>
          ))}
        </div>
      </div>
    </header>
  )
}
