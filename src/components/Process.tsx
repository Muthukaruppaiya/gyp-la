import { steps } from '../data/content'

export function Process() {
  return (
    <section className="sec process" id="process">
      <div className="wrap panel glass-dark">
        <div className="sec-head">
          <h2>
            <span className="ink-in">Five steps, no surprises</span>
          </h2>
          <p>You always know what happens next, wherever you are.</p>
        </div>
        <ol className="steps">
          {steps.map((step, i) => (
            <li key={step.id}>
              <span aria-hidden="true">{i + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
