import { RotateCcw, Send, X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { greeting, quoteDone, quoteSteps, replyTo, type Link, type Reply } from '../data/chat'

type Msg = { role: 'b' | 'u'; text: string; links?: Link[] }

export function GypsyAI() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [messages, setMessages] = useState<Msg[]>([{ role: 'b', text: greeting.text }])
  const [options, setOptions] = useState(greeting.next ?? [])
  // Answers so far when someone is asking for a quote, otherwise null
  const [quote, setQuote] = useState<string[] | null>(null)
  const list = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const timer = useRef(0)

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight })
  }, [messages, typing, options, open])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const close = () => {
    setOpen(false)
    opener.current?.focus()
  }

  useEffect(() => {
    if (!open) return
    // On a phone this would raise the keyboard over the chat
    if (window.matchMedia('(hover: hover)').matches) field.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const answer = (reply: Reply) => {
    setTyping(true)
    setOptions([])
    timer.current = window.setTimeout(() => {
      setTyping(false)
      setMessages((prev) => [...prev, { role: 'b', text: reply.text, links: reply.links }])
      setOptions(reply.next ?? [])
    }, 650)
  }

  const say = (raw: string) => {
    const text = raw.trim()
    if (!text || typing) return
    setMessages((prev) => [...prev, { role: 'u', text }])
    setInput('')

    if (text === 'Cancel quote') {
      setQuote(null)
      answer({ text: 'No problem. What else can I help with?', next: greeting.next })
      return
    }
    const answers = quote ? [...quote, text] : /\b(quote|estimate|quotation)\b/i.test(text) ? [] : null
    if (!answers) {
      answer(replyTo(text))
    } else if (answers.length === quoteSteps.length) {
      setQuote(null)
      answer(quoteDone(answers))
    } else {
      setQuote(answers)
      const step = quoteSteps[answers.length]
      answer({ text: step.question, next: [...(step.options ?? []), 'Cancel quote'] })
    }
  }

  const restart = () => {
    window.clearTimeout(timer.current)
    setTyping(false)
    setQuote(null)
    setMessages([{ role: 'b', text: greeting.text }])
    setOptions(greeting.next ?? [])
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    say(input)
  }

  return (
    <>
      <button
        ref={opener}
        className="cb"
        aria-label="Gypsy AI chat"
        type="button"
        aria-expanded={open}
        aria-controls="cw"
        onClick={() => setOpen((v) => !v)}
      >
        <img src="/images/logo.webp" alt="" />
        <span>Gypsy AI</span>
      </button>

      <div className={`cw ${open ? 'open' : ''}`} id="cw" role="dialog" aria-label="Chat assistant">
        <div className="ch">
          <img src="/images/logo.webp" alt="" />
          <div>
            <b>Gypsy AI</b>
            <small>Quick answers and quotes</small>
          </div>
          <button type="button" aria-label="Start again" onClick={restart}>
            <RotateCcw size={20} />
          </button>
          <button type="button" aria-label="Close chat" onClick={close}>
            <X size={24} />
          </button>
        </div>

        {quote && (
          <div className="chat-steps" aria-label={`Question ${quote.length + 1} of ${quoteSteps.length}`} role="img">
            {quoteSteps.map((s, i) => (
              <i key={s.label} className={i <= quote.length ? 'is-on' : undefined} />
            ))}
          </div>
        )}

        <div className="cm" aria-live="polite" ref={list}>
          {messages.map((m, i) => (
            <div key={i} className={`m ${m.role}`}>
              <p>{m.text}</p>
              {m.links && (
                <div className="m-links">
                  {m.links.map((l) => (
                    <a
                      key={l.label}
                      href={l.href}
                      {...(l.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      onClick={l.href.startsWith('/#') ? () => setOpen(false) : undefined}
                    >
                      {l.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}
          {typing && (
            <div className="m b dots" role="img" aria-label="Gypsy AI is typing">
              <i />
              <i />
              <i />
            </div>
          )}
          {options.length > 0 && (
            <div className="qr">
              {options.map((o) => (
                <button key={o} type="button" onClick={() => say(o)}>
                  {o}
                </button>
              ))}
            </div>
          )}
        </div>

        <form className="cf" onSubmit={onSubmit}>
          <input
            ref={field}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={quote ? 'Type your answer…' : 'Type your question…'}
            aria-label={quote ? 'Your answer' : 'Your question'}
            autoComplete="off"
          />
          <button type="submit" aria-label="Send" disabled={!input.trim() || typing}>
            <Send size={20} />
          </button>
        </form>
      </div>
    </>
  )
}
