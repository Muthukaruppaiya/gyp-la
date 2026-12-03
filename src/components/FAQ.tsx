import { faqs } from '../data/content'

export function FAQ() {
  return (
    <section className="sec faq" id="faq">
      <div className="wrap panel glass-dark faq-grid">
        <h2>
            <span className="ink-in">Questions people ask first</span>
          </h2>
        <div>
          {faqs.map((faq, index) => (
            <details key={faq.question} open={index === 0}>
              <summary>{faq.question}</summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
