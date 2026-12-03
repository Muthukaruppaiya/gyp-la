import { useState, type FormEvent } from 'react'
import { services, whatsappLink } from '../data/content'

const countries = [
  'India', 'United States', 'United Kingdom', 'United Arab Emirates', 'Singapore', 'Australia', 'Canada', 'Germany', 'Other',
]
const budgets = ['Not sure yet', 'Under $1,000', '$1,000 to $3,000', '$3,000 to $8,000', '$8,000 to $20,000', '$20,000 or more']

const desk = String(import.meta.env.VITE_DESK_API || '').replace(/\/$/, '')

const mailKey = String(import.meta.env.VITE_WEB3FORMS_KEY || '')

const post = (url: string, body: object) =>
  fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
  })

/** Emails the enquiry. Says so if the desk did not save it, so nothing is missed. */
async function sendMail(data: FormData, saved: boolean) {
  if (!mailKey) return false
  const get = (key: string) => String(data.get(key) || '').trim()
  try {
    const res = await post('https://api.web3forms.com/submit', {
      access_key: mailKey,
      subject: `New enquiry: ${get('name')}, ${get('service')}`,
      from_name: 'Gypsy Coder website',
      replyto: get('email'),
      name: get('name'),
      email: get('email'),
      mobile: get('mobile') || 'Not given',
      country: get('country') || 'Not given',
      service: get('service'),
      budget: get('budget') || 'Not given',
      message: get('message') || 'No details given',
      gypsy_desk: saved ? 'Saved in Follow-ups' : 'NOT saved. Please add this one by hand.',
    })
    return res.ok
  } catch {
    return false
  }
}

type State = { kind: 'idle' | 'sending' | 'sent' | 'failed'; text?: string; whatsapp?: string }

/** Saves the enquiry in Gypsy Desk and emails it, with WhatsApp as the backup. `full` adds phone, country and budget. */
export function QuoteForm({ full = false }: { full?: boolean }) {
  const [state, setState] = useState<State>({ kind: 'idle' })

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (state.kind === 'sending') return
    const form = event.currentTarget
    const data = new FormData(form)
    const line = (label: string, key: string) => {
      const value = String(data.get(key) || '').trim()
      return value ? `${label}: ${value}` : null
    }
    const text = [
      "Hi Gypsy Coder! I'd like a quote.",
      line('Name', 'name'),
      line('Email', 'email'),
      line('Mobile', 'mobile'),
      line('Country', 'country'),
      line('Service', 'service'),
      line('Budget', 'budget'),
      line('Details', 'message'),
    ]
      .filter(Boolean)
      .join('\n')
    const whatsapp = whatsappLink(text)

    if (!desk && !mailKey) {
      window.open(whatsapp, '_blank', 'noopener,noreferrer')
      setState({ kind: 'idle', text: 'WhatsApp opens in a new tab. Press send there to finish.' })
      return
    }

    setState({ kind: 'sending' })
    let saved = false
    if (desk) {
      try {
        const res = await post(`${desk}/api/enquiries`, Object.fromEntries(data))
        saved = res.ok
        // Something to correct, or too many messages: stop here and say so
        if (res.status === 400 || res.status === 429) {
          const problem = await res.json().catch(() => null)
          setState({ kind: 'failed', text: problem?.error ?? 'Please check the form.', whatsapp })
          return
        }
      } catch {
        // The desk is unreachable, so the email below still carries the enquiry
      }
    }
    const mailed = data.get('website') ? false : await sendMail(data, saved)

    if (saved || mailed) {
      form.reset()
      setState({ kind: 'sent', text: 'Thank you! We got your message and will reply within one business day.' })
    } else {
      setState({ kind: 'failed', text: 'We could not send it just now.', whatsapp })
    }
  }

  return (
    <form className={full ? 'quote-form is-full' : 'quote-form'} onSubmit={onSubmit}>
      <label>
        Your name
        <input name="name" required autoComplete="name" />
      </label>
      <label>
        Email
        <input name="email" required type="email" autoComplete="email" />
      </label>
      {full && (
        <>
          <label>
            Mobile number (optional)
            <input name="mobile" type="tel" autoComplete="tel" />
          </label>
          <label>
            Country
            <select name="country" required defaultValue="">
              <option value="" disabled>
                Select country
              </option>
              {countries.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        </>
      )}
      <label>
        What you need
        <select name="service" required defaultValue="">
          <option value="" disabled>
            Select a service
          </option>
          {services.map((s) => (
            <option key={s.title}>{s.title}</option>
          ))}
          <option>Something else</option>
        </select>
      </label>
      {full && (
        <label>
          Budget (USD)
          <select name="budget">
            {budgets.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </label>
      )}
      <label className="wide">
        Details (optional)
        <textarea name="message" rows={4} maxLength={600} placeholder="What should we build, who is it for, and when do you need it?" />
      </label>
      <input className="trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button className="btn btn-pink wide" type="submit" disabled={state.kind === 'sending'}>
        {state.kind === 'sending' ? 'Sending…' : desk || mailKey ? 'Send message' : 'Send on WhatsApp'}
      </button>
      <p role="status" className={`wide form-${state.kind}`}>
        {state.text}
        {state.whatsapp && (
          <>
            {' '}
            <a href={state.whatsapp} target="_blank" rel="noopener noreferrer">
              Send it on WhatsApp instead
            </a>
          </>
        )}
      </p>
    </form>
  )
}
