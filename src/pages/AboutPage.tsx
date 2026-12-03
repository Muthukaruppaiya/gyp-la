import { contact } from '../data/content'
import { bag, promises, values } from '../data/about'

export function AboutPage() {
  return (
    <>
      <section className="page-hero" id="top">
        <div className="wrap">
          <h1>A Coimbatore studio built for remote clients</h1>
          <p>
            Gypsy Coder is led by Muthukaruppaiya. You speak with the person who designs and builds
            the product, with 5+ years of shipping software for shops and growing brands.
          </p>
          <div className="actions">
            <a className="btn btn-sun" href="/contact/">
              Get a free quote
            </a>
            <a className="btn btn-line glass" href="/#work">
              View our work
            </a>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap panel glass traveller">
          <img
            src="/images/brand-art.webp"
            alt="Gypsy Coder logo: a bearded developer in a feathered hat working on a laptop under a crescent moon."
          />
          <div>
            <h2>
              <span className="ink-in">Laptop in the bag. Date in the diary.</span>
            </h2>
            <p>
              Home base is Coimbatore, India. From here we build billing software, online shops,
              websites and apps for clients across India and abroad.
            </p>
            <p>
              No account manager in the middle. You talk to the person who writes the code, with a
              clear price and a delivery date before the build starts.
            </p>
          </div>
          <ul className="promises">
            {promises.map(({ icon: Icon, title, text }) => (
              <li key={title}>
                <Icon size={28} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="sec-head glass page-head">
            <h2>
              <span className="ink-in">How we work with clients</span>
            </h2>
          </div>
          <ul className="signs">
            {values.map((v) => (
              <li key={v.title}>
                <div>
                  <h3>{v.title}</h3>
                  <p>{v.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="sec">
        <div className="wrap panel glass-dark">
          <div className="sec-head">
            <h2>
              <span className="ink-in">Packed in the bag</span>
            </h2>
            <p>The tools that travel with every project.</p>
          </div>
          <div className="bag">
            {bag.map((pocket) => (
              <div key={pocket.title}>
                <h3>{pocket.title}</h3>
                <ul>
                  {pocket.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap panel glass-dark page-end">
          <h2>
            <span className="ink-in">Tell us what you need. Get a free quote.</span>
          </h2>
          <p>
            Share a short brief. You receive a clear price and delivery date, usually within one
            business day.
          </p>
          <div className="actions">
            <a className="btn btn-pink" href="/contact/">
              Get a free quote
            </a>
            <a className="btn btn-white" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
              Book a 15-min call
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
