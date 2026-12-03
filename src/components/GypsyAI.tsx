import { useState, type FormEvent } from 'react'
import { aiReplies, contact } from '../data/content'

type Msg = { role: 'b' | 'u'; text: string }

const starters = [
  { label: 'What do you build?', key: 'services' },
  { label: 'How does pricing work?', key: 'pricing' },
  { label: 'Do you work abroad?', key: 'abroad' },
  { label: 'Talk to a human', key: 'human' },
] as const

function replyFor(input: string) {
  const q = input.toLowerCase()
  if (/(build|service|shop|billing|erp|crm|custom|software|app|website|dashboard|gps)/.test(q)) return aiReplies.services
  if (/(price|cost|quote|budget|usd|fee)/.test(q)) return aiReplies.pricing
  if (/(abroad|outside|usa|uk|uae|singapore|australia|remote)/.test(q)) return aiReplies.abroad
  if (/(human|whatsapp|call|email|contact)/.test(q)) return aiReplies.human
  return aiReplies.default
}

export function GypsyAI() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [hideQuick, setHideQuick] = useState(false)
  const [messages, setMessages] = useState<Msg[]>([])

  const ensureGreeting = () => {
    setMessages((prev) =>
      prev.length
        ? prev
        : [
            {
              role: 'b',
              text: 'Hi! I’m Gypsy AI. Ask me about our services, pricing or timelines.',
            },
          ],
    )
  }

  const push = (user: string, bot: string) => {
    setHideQuick(true)
    setMessages((prev) => [...prev, { role: 'u', text: user }, { role: 'b', text: bot }])
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    const q = input.trim()
    if (!q) return
    push(q, replyFor(q))
    setInput('')
  }

  return (
    <>
      <button
        className="cb"
        aria-label="Gypsy AI chat"
        type="button"
        aria-expanded={open}
        aria-controls="cw"
        onClick={() => {
          setOpen((v) => {
            const next = !v
            if (next) ensureGreeting()
            return next
          })
        }}
      >
        <img src="/images/logo.webp" alt="" />
        <span>Gypsy AI</span>
      </button>

      <div className={`cw ${open ? 'open' : ''}`} id="cw" role="dialog" aria-label="Chat assistant">
        <div className="ch">
          <img src="/images/logo.webp" alt="" />
          <div>
            <b>Gypsy AI</b>
            <small>Instant answers about our services</small>
          </div>
          <button type="button" aria-label="Close chat" onClick={() => setOpen(false)}>
            ×
          </button>
        </div>

        <div className="cm" aria-live="polite">
          {messages.map((m, i) => (
            <div key={`${m.role}-${i}`} className={`m ${m.role}`}>
              {m.text}
            </div>
          ))}
        </div>

        {!hideQuick ? (
          <div className="qr">
            {starters.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  if (item.key === 'human') {
                    window.open(contact.quoteWhatsapp, '_blank', 'noopener,noreferrer')
                  }
                  push(item.label, aiReplies[item.key])
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        ) : null}

        <form className="cf" onSubmit={onSubmit}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your question…"
            aria-label="Your question"
            autoComplete="off"
          />
          <button type="submit" aria-label="Send">
            ↑
          </button>
        </form>
      </div>
    </>
  )
}
