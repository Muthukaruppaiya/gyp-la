import { faqs } from '../data/content'
import './FAQ.css'

export function FAQ() {
  return (
    <section className="sec" id="faq" style={{ paddingTop: 20 }}>
      <div className="wrap">
        <span className="eyebrow">FAQ</span>
        <h2 style={{ marginBottom: 40 }}>
          Questions buyers <em>ask first.</em>
        </h2>
        {faqs.map((faq, index) => (
          <details key={faq.question} className="rv" open={index === 0}>
            <summary>{faq.question}</summary>
            <p>{faq.answer}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
