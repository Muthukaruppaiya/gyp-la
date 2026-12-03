import { useEffect } from 'react'
import { Brands } from './components/Brands'
import { Contact } from './components/Contact'
import { FAQ } from './components/FAQ'
import { Footer } from './components/Footer'
import { GypsyAI } from './components/GypsyAI'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Partner } from './components/Partner'
import { Process } from './components/Process'
import { Reviews } from './components/Reviews'
import { Services } from './components/Services'
import { Trek } from './components/Trek'
import { WhatsApp } from './components/WhatsApp'
import { Work } from './components/Work'
import { AboutPage } from './pages/AboutPage'
import { ContactPage } from './pages/ContactPage'

function HomePage() {
  return (
    <>
      <Hero />
      <Work />
      <Brands />
      <Services />
      <Process />
      <Partner />
      <Reviews />
      <FAQ />
      <Contact />
    </>
  )
}

function App() {
  const path = window.location.pathname
  const page = path.startsWith('/about') ? 'about' : path.startsWith('/contact') ? 'contact' : 'home'

  // Links such as /#work arrive before the page is drawn, so go there once it is
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
  }, [])

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Trek />
      <Header page={page} />
      <main id="main">
        {page === 'about' ? <AboutPage /> : page === 'contact' ? <ContactPage /> : <HomePage />}
      </main>
      <Footer />
      <GypsyAI />
      <WhatsApp />
    </>
  )
}

export default App
