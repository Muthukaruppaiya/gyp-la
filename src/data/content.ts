export const navLinks = [
  { label: 'Services', href: '#services' },
  { label: 'Work', href: '#work' },
  { label: 'Process', href: '#process' },
  { label: 'FAQ', href: '#faq' },
] as const

export const stats = [
  { value: '8', label: 'live client projects' },
  { value: '24h', label: 'to get your quote' },
  { value: '100%', label: 'code and accounts yours' },
] as const

export const aboutStats = [
  { value: '8', label: 'live client projects' },
  { value: '24h', label: 'to get your quote' },
  { value: '100%', label: 'source and accounts handed over' },
  { value: 'USD', label: 'clear quotes before any code' },
] as const

export const clients = [
  'H2R Sports',
  'Jagatha Organics',
  'Vasritha',
  'MediCare Pharmacy',
  'DocOnPlus',
  'Céleste Cakes',
  'MK Loan',
  'Muthukaruppaiya Mobiles',
] as const

export type ServiceIcon =
  | 'billing'
  | 'shop'
  | 'web'
  | 'mobile'
  | 'powerbi'
  | 'gps'
  | 'auto'

export const services: {
  title: string
  description: string
  tags?: string[]
  span: 's2' | 's4'
  icon: ServiceIcon
}[] = [
  {
    title: 'Billing software',
    description:
      'GST invoices, paid and unpaid tracking, stock alerts and simple reports, built around how your shop already bills.',
    tags: ['GST ready', 'Invoice print', 'Expiry tracking'],
    span: 's4',
    icon: 'billing',
  },
  {
    title: 'Online shops',
    description: 'Cart, checkout, UPI and card payments, and order tracking.',
    span: 's2',
    icon: 'shop',
  },
  {
    title: 'Websites',
    description: 'Fast on a phone, found on Google, with a WhatsApp button.',
    span: 's2',
    icon: 'web',
  },
  {
    title: 'Mobile apps',
    description: 'Android and iPhone apps with notifications and offline mode.',
    span: 's2',
    icon: 'mobile',
  },
  {
    title: 'Power BI',
    description: 'Live dashboards from your sales, stock and billing data.',
    span: 's2',
    icon: 'powerbi',
  },
  {
    title: 'GPS tracking',
    description: 'Live vehicle or staff location, route history and alerts.',
    span: 's2',
    icon: 'gps',
  },
  {
    title: 'Automation, cloud and marketing',
    description:
      'Orders into Google Sheets, invoices by email, AWS hosting with backups, plus Google and Meta ads that bring in calls and WhatsApp leads.',
    span: 's4',
    icon: 'auto',
  },
]

export const projects = [
  {
    id: '01',
    title: 'H2R Sports',
    description: 'Cricket bats shipped across India, paid by UPI or card.',
    type: 'Online shop',
    href: 'https://h2rsports.in/',
    live: true,
  },
  {
    id: '02',
    title: 'Jagatha Organics',
    description: 'Millet laddus and health mixes with order tracking.',
    type: 'Online shop',
    href: 'https://jagathaorganics.com/',
    live: true,
  },
  {
    id: '03',
    title: 'Vasritha',
    description: 'Sarees, jewelry and handcrafted pieces in bronze and gold.',
    type: 'Online shop',
    href: 'https://vasritha.com/',
    live: true,
  },
  {
    id: '04',
    title: 'DocOnPlus',
    description: 'Browse specialists, pick a slot and confirm an appointment.',
    type: 'Booking platform',
    href: 'https://doconplus.netlify.app/',
    live: true,
  },
  {
    id: '05',
    title: 'MediCare Pharmacy POS',
    description: 'Sales, purchases, stock alerts, GST reports and expiry tracking. Demo on request.',
    type: 'Billing software',
    href: null,
    live: false,
  },
  {
    id: '06',
    title: 'Céleste Cakes',
    description: 'Pick a category, add to cart and order a cake online.',
    type: 'Online shop',
    href: 'https://hometowncakeshop.netlify.app/',
    live: true,
  },
  {
    id: '07',
    title: 'MK Loan',
    description: 'Loan book, repayment views and clear money workflows. In progress.',
    type: 'Finance',
    href: 'https://mkloan.netlify.app/',
    live: true,
  },
  {
    id: '08',
    title: 'Muthukaruppaiya Mobiles',
    description: 'A repair shop page that shows up on Google, with WhatsApp.',
    type: 'Landing page',
    href: 'https://sri-mobiles.netlify.app/',
    live: true,
  },
] as const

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

export const aiReplies: Record<string, string> = {
  services:
    'We build billing software, online shops, websites, mobile apps, Power BI dashboards, GPS tracking, and automation/cloud/marketing setups.',
  pricing:
    'You get a written USD quote and a delivery date before any code. Most quotes arrive within one business day.',
  abroad:
    'Yes — we work remotely with clients in the USA, UK, UAE, Singapore and Australia, with calls around IST.',
  human: 'Happy to connect. WhatsApp +91 63831 42368 or email sivamkaruppaiya15@gmail.com.',
  default:
    'I can help with our services, pricing, timelines and how to start. For anything specific, message us on WhatsApp at +91 63831 42368.',
}
