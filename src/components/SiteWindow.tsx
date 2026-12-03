import { Mouse } from 'lucide-react'
import { useState, type UIEvent } from 'react'

type Props = {
  bar: string
  label: string
  href: string
  linkLabel: string
  image: string
  alt: string
}

/** A small browser window. Scrolling inside it moves its own page, not ours. */
export function SiteWindow({ bar, label, href, linkLabel, image, alt }: Props) {
  const [moved, setMoved] = useState(false)

  const onScroll = (e: UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget
    const max = el.scrollHeight - el.clientHeight
    const part = max > 0 ? el.scrollTop / max : 0
    el.parentElement?.style.setProperty('--read', String(part))
    setMoved(el.scrollTop > 8)
  }

  return (
    <div className="window">
      <div className="window-bar">
        <i />
        <i />
        <i />
        <span>{bar}</span>
      </div>
      <div
        className="window-view"
        onScroll={onScroll}
        tabIndex={0}
        role="region"
        aria-label={label}
      >
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={-1}
          draggable={false}
          aria-label={linkLabel}
        >
          <img src={image} alt={alt} loading="lazy" draggable={false} />
        </a>
      </div>
      <div className={moved ? 'window-hint is-off' : 'window-hint'} aria-hidden="true">
        <Mouse size={18} /> Scroll inside
      </div>
      <div className="window-progress" aria-hidden="true" />
    </div>
  )
}
