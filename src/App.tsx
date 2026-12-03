import { Brands } from './components/Brands'
import { Contact } from './components/Contact'
import { FAQ } from './components/FAQ'
import { Footer } from './components/Footer'
import { GypsyAI } from './components/GypsyAI'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Trek } from './components/Trek'
import { Partner } from './components/Partner'
import { Process } from './components/Process'
import { Reviews } from './components/Reviews'
import { Services } from './components/Services'
import { WhatsApp } from './components/WhatsApp'
import { Work } from './components/Work'

function App() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Trek />
      <Header />
      <main id="main">
        <Hero />
        <Work />
        <Brands />
        <Services />
        <Process />
        <Partner />
        <Reviews />
        <FAQ />
        <Contact />
      </main>
      <Footer />
      <GypsyAI />
      <WhatsApp />
    </>
  )
}

export default App
