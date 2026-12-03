import { contact, projects, services, whatsappLink } from './content'

export type Link = { label: string; href: string }
export type Reply = { text: string; links?: Link[]; next?: string[] }

const START = ['Get a quote', 'What do you build?', 'How much does it cost?', 'See your work', 'Talk to a person']

export const greeting: Reply = {
  text: 'Hi! I\u2019m Gypsy AI. I can explain our services, show our work, or help you ask for a price.',
  next: START,
}

const ask = (title: string): Link => ({
  label: 'Ask on WhatsApp',
  href: whatsappLink(`Hi Gypsy Coder! I'd like to ask about: ${title}.`),
})

/** Words people use for each service, in the same order as `services` */
const words = [
  /bill|invoice|gst|pos\b/,
  /\berp\b|inventory|production|factory/,
  /\bcrm\b|lead|follow.?up/,
  /custom|own software|special/,
  /shop|e-?commerce|store|sell online|cart/,
  /website|web site|landing|web page/,
  /\bapps?\b|android|iphone|ios\b|mobile/,
  /power ?bi|dashboard|report|chart/,
  /gps|track|vehicle|fleet/,
  /automat|cloud|aws|marketing|\bads?\b|seo|google sheet/,
]

const topics: { match: RegExp; reply: Reply }[] = [
  {
    match: /how much|price|pricing|cost|budget|fee|rate|charge|expensive/,
    reply: {
      text: 'It depends on what you need. You get a written price and a delivery date before any code, usually within one business day. The quote is free.',
      next: ['Get a quote', 'How long does it take?'],
    },
  },
  {
    match: /how long|timeline|when|deadline|deliver|days|weeks|fast|urgent/,
    reply: {
      text: 'We agree a delivery date with you before we start. If we miss it for reasons in our control, we extend your support at no cost.',
      next: ['Get a quote', 'How do we start?'],
    },
  },
  {
    match: /abroad|outside|usa|\buk\b|uae|dubai|singapore|australia|canada|remote|country/,
    reply: {
      text: 'Yes. We work remotely with clients in the USA, UK, UAE, Singapore and Australia, with calls at times that suit both sides.',
      next: ['Get a quote', 'Talk to a person'],
    },
  },
  {
    match: /who own|ownership|source code|login/,
    reply: {
      text: 'You own everything. After final payment you receive the source code, logins and documents.',
      next: ['Get a quote'],
    },
  },
  {
    match: /support|maintain|after launch|bug|fix/,
    reply: {
      text: 'Yes. After launch, fixes and small updates are covered for a time we agree with you.',
      next: ['Get a quote', 'How do we start?'],
    },
  },
  {
    match: /start|process|steps|how do (we|you) work/,
    reply: {
      text: 'Five steps: discuss, design, build, launch and support. Just send a short message to begin.',
      links: [{ label: 'See the steps', href: '/#process' }],
      next: ['Get a quote'],
    },
  },
  {
    match: /your work|portfolio|project|example|client|sample|sites? (have )?you/,
    reply: {
      text: 'Here are some sites we have built:',
      links: projects.slice(0, 4).map((p) => ({ label: p.title, href: p.href })),
      next: ['Get a quote', 'What do you build?'],
    },
  },
  {
    match: /who are you|about|team|where|location|coimbatore|experience/,
    reply: {
      text: 'We are a software studio in Coimbatore led by Muthukaruppaiya, with 5+ years of building software. You talk directly to the builder.',
      links: [{ label: 'About us', href: '/about/' }],
      next: ['See your work', 'Get a quote'],
    },
  },
  {
    match: /person|human|whatsapp|call|phone|email|contact|talk/,
    reply: {
      text: `Sure. We are available ${contact.hours}.`,
      links: [
        { label: 'WhatsApp', href: contact.quoteWhatsapp },
        { label: contact.phone, href: contact.phoneHref },
        { label: 'Email', href: `mailto:${contact.email}` },
      ],
    },
  },
  {
    match: /build|service|offer|what (do|can) you|software/,
    reply: { text: 'We build all of these. Which one do you want to know about?', next: services.map((s) => s.title) },
  },
  { match: /^(hi|hello|hey|vanakkam|namaste)\b/, reply: { text: 'Hello! What can I help you with?', next: START } },
  { match: /thank|thanks|ok(ay)?$|bye/, reply: { text: 'You are welcome! Message us any time.', next: ['Get a quote'] } },
]

export function replyTo(input: string): Reply {
  const q = input.toLowerCase().trim()
  const exact = services.find((s) => s.title.toLowerCase() === q)
  const about = (i: number): Reply => ({
    text: `${services[i].title}: ${services[i].description}`,
    links: [ask(services[i].title), { label: 'See all services', href: '/#services' }],
    next: ['Get a quote', 'How much does it cost?'],
  })
  if (exact) return about(services.indexOf(exact))

  // A question about price or time matters more than the service named in it
  const first = topics.slice(0, 2).find((t) => t.match.test(q))
  if (first) return first.reply
  const named = words.findIndex((w) => w.test(q))
  const topic = topics.find((t) => t.match.test(q))
  if (named >= 0) return about(named)
  if (topic) return topic.reply
  return {
    text: 'I am not sure about that one. A person can answer it quickly on WhatsApp.',
    links: [{ label: 'Ask on WhatsApp', href: whatsappLink(`Hi Gypsy Coder! ${input.trim()}`) }],
    next: START,
  }
}

/** The short quote questions, asked one at a time */
export const quoteSteps: { label: string; question: string; options?: string[] }[] = [
  { label: 'Service', question: 'Happy to help. What do you need?', options: [...services.map((s) => s.title), 'Not sure'] },
  { label: 'About', question: 'What is your business, and what should it do? One line is fine.' },
  { label: 'When', question: 'When do you need it?', options: ['This month', '1 to 3 months', 'No rush'] },
  { label: 'Name', question: 'Last one: what is your name?' },
]

export function quoteDone(answers: string[]): Reply {
  const lines = answers.map((a, i) => `${quoteSteps[i].label}: ${a}`)
  return {
    text: `Thanks, ${answers[answers.length - 1]}! Press the button and your message is ready to send.`,
    links: [{ label: 'Send on WhatsApp', href: whatsappLink(["Hi Gypsy Coder! I'd like a quote.", ...lines].join('\n')) }],
    next: ['See your work', 'How long does it take?'],
  }
}
