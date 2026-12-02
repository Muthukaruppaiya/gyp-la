import { Contact } from './components/Contact'
import { Effects } from './components/Effects'
import { FAQ } from './components/FAQ'
import { Footer } from './components/Footer'
import { GypsyAI } from './components/GypsyAI'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Partner } from './components/Partner'
import { Process } from './components/Process'
import { Services } from './components/Services'
import { TrustBar } from './components/TrustBar'
import { WhatsApp } from './components/WhatsApp'
import { Work } from './components/Work'
import { useMagneticButtons } from './hooks/useMagneticButtons'
import { useReveal } from './hooks/useReveal'

function App() {
  useReveal()
  useMagneticButtons()

  return (
    <>
      <Effects />
      <Header />
      <main>
        <Hero />
        <TrustBar />
        <Services />
        <Work />
        <Process />
        <Partner />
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
