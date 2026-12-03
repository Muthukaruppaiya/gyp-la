export const navLinks = [
  { label: 'Work', href: '#work' },
  { label: 'Services', href: '#services' },
  { label: 'Process', href: '#process' },
  { label: 'FAQ', href: '#faq' },
] as const

export const services: { title: string; description: string; image: string; alt: string }[] = [
  {
    title: 'Billing software',
    description:
      'GST invoices, paid and unpaid tracking, stock alerts and simple reports, built around how your shop already bills.',
    image: '/images/services/billing.webp',
    alt: 'Billing screen with an invoice, payment and stock alerts',
  },
  {
    title: 'ERP software',
    description:
      'Purchase, stock, production, sales, accounts and staff in one system, so every department sees the same numbers.',
    image: '/images/services/erp.webp',
    alt: 'ERP dashboard with sales, production and purchase orders',
  },
  {
    title: 'CRM software',
    description:
      'Keep every lead, call, quote and follow-up in one place, and see which deals are close to winning.',
    image: '/images/services/crm.webp',
    alt: 'CRM board with deals moving from new lead to won',
  },
  {
    title: 'Custom software',
    description:
      'When ready-made software does not fit, we build screens, approvals and reports around your own way of working.',
    image: '/images/services/custom.webp',
    alt: 'Custom workshop software with job cards and approval steps',
  },
  {
    title: 'Online shops',
    description:
      'Cart, checkout, UPI and card payments, and order tracking.',
    image: '/images/services/shop.webp',
    alt: 'Online shop with products, a cart and order tracking',
  },
  {
    title: 'Websites',
    description:
      'Fast on a phone, found on Google, with a WhatsApp button.',
    image: '/images/services/web.webp',
    alt: 'Clinic website beside its Google search result',
  },
  {
    title: 'Mobile apps',
    description:
      'Android and iPhone apps with notifications and offline mode.',
    image: '/images/services/mobile.webp',
    alt: 'Three phone screens: deliveries, booking and notifications',
  },
  {
    title: 'Power BI',
    description:
      'Live dashboards from your sales, stock and billing data.',
    image: '/images/services/powerbi.webp',
    alt: 'Sales dashboard with charts by week, category and region',
  },
  {
    title: 'GPS tracking',
    description:
      'Live vehicle or staff location, route history and alerts.',
    image: '/images/services/gps.webp',
    alt: 'Live map with vehicles, a route and an alert',
  },
  {
    title: 'Automation, cloud and marketing',
    description:
      'Orders into Google Sheets, invoices by email, AWS hosting with backups, plus Google and Meta ads that bring in calls and WhatsApp leads.',
    image: '/images/services/auto.webp',
    alt: 'One order flowing into Google Sheets, email and WhatsApp',
  },
]

export type Project = {
  title: string
  description: string
  type: string
  href: string
  image: string
}

export const projects: Project[] = [
  {
    title: 'Siriz Interiors',
    description: 'An interior design studio site with a room that builds itself as you scroll.',
    type: 'Business website',
    href: 'https://siriz.gypsycoders.in/',
    image: '/images/work/siriz.webp',
  },
  {
    title: 'H2R Sports',
    description: 'Cricket bats shipped across India, paid by UPI or card.',
    type: 'Online shop',
    href: 'https://h2rsports.in/',
    image: '/images/work/h2r.webp',
  },
  {
    title: 'Jagatha Organics',
    description: 'Millet laddus and health mixes with order tracking.',
    type: 'Online shop',
    href: 'https://jagathaorganics.com/',
    image: '/images/work/jagatha.webp',
  },
  {
    title: 'DocOnPlus',
    description: 'Browse specialists, pick a slot and confirm an appointment.',
    type: 'Booking platform',
    href: 'https://doconplus.netlify.app/',
    image: '/images/work/doconplus.webp',
  },
  {
    title: 'Céleste Cakes',
    description: 'Pick a category, add to cart and order a cake online.',
    type: 'Online shop',
    href: 'https://hometowncakeshop.netlify.app/',
    image: '/images/work/cakes.webp',
  },
  {
    title: 'Muthukaruppaiya Mobiles',
    description: 'A repair shop page that shows up on Google, with WhatsApp.',
    type: 'Landing page',
    href: 'https://sri-mobiles.netlify.app/',
    image: '/images/work/mobiles.webp',
  },
]

/** Logos, each on its own brand background */
export const brands = [
  { name: 'Siriz Interiors', logo: '/images/brands/siriz.webp', width: 149, height: 45, background: '#1c130f' },
  { name: 'H2R Sports', logo: '/images/brands/h2r.webp', width: 222, height: 58, background: '#fdffff' },
  { name: 'Jagatha Organics', logo: '/images/brands/jagatha.webp', width: 154, height: 54, background: '#fbf4e6' },
  { name: 'DocOnPlus', logo: '/images/brands/doconplus.webp', width: 90, height: 64, background: '#031d42' },
  { name: 'Céleste Cakes', logo: '/images/brands/cakes.webp', width: 124, height: 44, background: '#911c3c' },
  { name: 'Muthukaruppaiya Mobiles', logo: '/images/brands/mobiles.webp', width: 222, height: 50, background: '#f9fbfc' },
]

/**
 * Paste each customer's real words into `quote` and their name into `person`.
 * Cards without a quote show only on your own computer, never on the live site.
 */
export const reviews: { business: string; person: string; quote: string }[] = [
  { business: 'H2R Sports', person: '', quote: '' },
  { business: 'Jagatha Organics', person: '', quote: '' },
  { business: 'Muthukaruppaiya Mobiles', person: '', quote: '' },
]

export const steps = [
  {
    id: '01',
    title: 'Discuss',
    description: 'Tell us your goals, users and deadline. We reply with questions and a plan.',
  },
  {
    id: '02',
    title: 'Design',
    description: 'We map the screens so you see the product before we build it.',
  },
  {
    id: '03',
    title: 'Build',
    description: 'Weekly check-ins, so changes are requested early.',
  },
  {
    id: '04',
    title: 'Launch',
    description: 'We deploy, test payments and hand over logins and docs.',
  },
  {
    id: '05',
    title: 'Support',
    description: 'Fixes and small updates covered for an agreed window.',
  },
] as const

export const principles = [
  {
    id: 'i',
    title: 'No agency layers',
    description:
      'You talk directly to the developer, in plain English, on WhatsApp, email or a quick call.',
  },
  {
    id: 'ii',
    title: 'Price and date first',
    description: 'A written quote in USD and a handover date before any code.',
  },
  {
    id: 'iii',
    title: 'You own everything',
    description: 'Source code, logins and accounts are yours after final payment.',
  },
] as const

export const stack = [
  'React',
  'Next.js',
  'Three.js',
  'Mobile apps',
  'Power BI',
  'AWS',
  'Google Cloud',
  'Google Sheets',
] as const

export const faqs = [
  {
    question: 'Do you work with clients outside India?',
    answer:
      'Yes. We work remotely with clients in the USA, UK, UAE, Singapore and Australia, with calls scheduled around IST.',
  },
  {
    question: 'What if the deadline slips?',
    answer:
      'If we miss an agreed date for reasons in our control, we extend your support period at no cost. The terms are written into your quote.',
  },
  {
    question: 'Who owns the code and accounts?',
    answer: 'You do. After final payment you receive the source code, logins and documentation.',
  },
  {
    question: 'How do we start?',
    answer:
      'Send a short brief or message us on WhatsApp. You get a price and a delivery date, usually within one business day.',
  },
] as const

export const contact = {
  email: 'sivamkaruppaiya15@gmail.com',
  phone: '+91 63831 42368',
  phoneHref: 'tel:+916383142368',
  whatsapp:
    'https://wa.me/916383142368?text=Hi%20Gypsy%20Coder!%20I%27d%20like%20to%20book%20a%2015-minute%20call.',
  quoteWhatsapp:
    'https://wa.me/916383142368?text=Hi%20Gypsy%20Coder!%20I%27d%20like%20a%20free%20quote.',
  hours: 'Mon–Sat, 9:00–20:00 IST (UTC+5:30)',
  location: 'Coimbatore, India',
  tagline: 'Code. Create. Freedom.',
} as const

export const whatsappLink = (text: string) =>
  `https://wa.me/916383142368?text=${encodeURIComponent(text)}`

export const aiReplies: Record<string, string> = {
  services:
    'We build billing, ERP, CRM and custom software, online shops, websites, mobile apps, Power BI dashboards, GPS tracking, and automation/cloud/marketing setups.',
  pricing:
    'You get a written USD quote and a delivery date before any code. Most quotes arrive within one business day.',
  abroad:
    'Yes — we work remotely with clients in the USA, UK, UAE, Singapore and Australia, with calls around IST.',
  human: 'Happy to connect. WhatsApp +91 63831 42368 or email sivamkaruppaiya15@gmail.com.',
  default:
    'I can help with our services, pricing, timelines and how to start. For anything specific, message us on WhatsApp at +91 63831 42368.',
}
