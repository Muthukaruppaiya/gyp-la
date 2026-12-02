import { clients } from '../data/content'
import './TrustBar.css'

export function TrustBar() {
  return (
    <div className="mq" aria-hidden="true">
      <div>
        {[...clients, ...clients].map((client, i) => (
          <span key={`${client}-${i}`}>{client}</span>
        ))}
      </div>
    </div>
  )
}
