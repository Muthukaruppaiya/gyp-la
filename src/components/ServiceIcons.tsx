import type { ServiceIcon } from '../data/content'

export function ServiceIconSvg({ name }: { name: ServiceIcon }) {
  switch (name) {
    case 'billing':
      return (
        <svg viewBox="0 0 24 24">
          <path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" />
          <path d="M9 8h6M9 12h6" />
        </svg>
      )
    case 'shop':
      return (
        <svg viewBox="0 0 24 24">
          <path d="M3 4h2l2.5 11h10L20 7H7" />
          <path d="M10 20h.01M17 20h.01" />
        </svg>
      )
    case 'web':
      return (
        <svg viewBox="0 0 24 24">
          <path d="M13 2L4 14h7l-1 8 9-12h-7z" />
        </svg>
      )
    case 'mobile':
      return (
        <svg viewBox="0 0 24 24">
          <rect x="7" y="2" width="10" height="20" rx="2" />
          <path d="M11 18h2" />
        </svg>
      )
    case 'powerbi':
      return (
        <svg viewBox="0 0 24 24">
          <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
        </svg>
      )
    case 'gps':
      return (
        <svg viewBox="0 0 24 24">
          <path d="M12 21s-7-6-7-11a7 7 0 0114 0c0 5-7 11-7 11z" />
          <circle cx="12" cy="10" r="2.5" />
        </svg>
      )
    case 'auto':
      return (
        <svg viewBox="0 0 24 24">
          <path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
        </svg>
      )
  }
}
