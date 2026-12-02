import { aboutStats, principles, stack } from '../data/content'
import { useCountUp } from '../hooks/useCountUp'
import './Partner.css'

function StatValue({ value, label }: { value: string; label: string }) {
  const numeric = Number.parseInt(value, 10)
  const isNumber = Number.isFinite(numeric) && /^\d+/.test(value)
  const suffix = value.replace(/^\d+/, '')
  const ref = useCountUp({
    end: isNumber ? numeric : 0,
    suffix: isNumber ? suffix : '',
    duration: 1100,
  })

  return (
    <div className="rv">
      <b ref={isNumber ? ref : undefined}>{isNumber ? '0' : value}</b>
      {label}
    </div>
  )
}

export function Partner() {
  return (
    <section className="sec" id="about" style={{ paddingTop: 20 }}>
      <div className="wrap">
        <div className="stats">
          {aboutStats.map((stat) => (
            <StatValue key={stat.label} value={stat.value} label={stat.label} />
          ))}
        </div>

        <div className="brand">
          <div className="lc rv">
            <img
              src="/images/brand-art.webp"
              alt="Gypsy Coder logo: a bearded developer in a feathered hat working on a laptop under a crescent moon. Code. Create. Freedom."
              loading="lazy"
            />
          </div>
          <div>
            <span className="eyebrow">Your freelance partner</span>
            <h2 className="rv">
              One person to talk to. <em>One person who builds it.</em>
            </h2>
            <div className="ck">
              {principles.map((item, index) => (
                <div key={item.id} className={`rv rv-delay-${index + 1}`}>
                  <i>{item.id}</i>
                  <p>
                    <b>{item.title}</b>
                    <span>{item.description}</span>
                  </p>
                </div>
              ))}
            </div>
            <div className="tech rv">
              {stack.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
